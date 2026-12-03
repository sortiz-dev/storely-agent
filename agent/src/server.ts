import {
    PRINTER_WIDTHS,
    parseCaPath,
    parseUpdateUrl,
    updateStoredConfig,
    type AgentConfig,
    type PrinterConfig,
    type PrinterWidth,
} from './config';
import { JobLog, type PrintJob } from './jobs';
import { logError } from './log';
import { PrintQueue } from './queue';
import { corsHeaders, isOriginAllowed, tokenMatches } from './security';
import { listSystemPrinters, warmUpWindowsPrinterIfNeeded } from './transport';
import { renderPanel } from './ui';
import { applyUpdate, checkForUpdate } from './update';

export const VERSION = '0.3.10';
export const MAX_BODY_BYTES = 256 * 1024;

/**
 * Cuánto espera `/print` antes de responder 202: con un ticket normal alcanza
 * de sobra, y con cuatro comandas seguidas el navegador no se queda colgado.
 */
const WAIT_FOR_PRINT_MS = 1500;

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
        const timer = setTimeout(resolve, ms);

        timer.unref?.();
    });
}

export type AgentOptions = {
    jobsPath?: string | null;
    /** Ruta del JSON para que la app local pueda guardar el manifiesto. */
    configPath?: string | null;
};

function json(
    body: unknown,
    status = 200,
    headers: Record<string, string> = {},
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            ...headers,
        },
    });
}

/**
 * Pagina local con el token y las actualizaciones. Se bloquea el encuadre y
 * cualquier recurso externo: solo la abre el navegador de esta caja.
 */
function html(body: string): Response {
    return new Response(body, {
        status: 200,
        headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Frame-Options': 'DENY',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'no-referrer',
            'Content-Security-Policy':
                "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'",
        },
    });
}

function isDocument(value: unknown): value is PrinterConfig['document'] {
    return value === 'ticket' || value === 'label' || value === 'command';
}

function isWidth(value: unknown): value is PrinterWidth {
    return PRINTER_WIDTHS.includes(value as PrinterWidth);
}

function systemPrinter(
    name: string,
    document: PrinterConfig['document'],
    width: PrinterWidth,
): PrinterConfig {
    return {
        id: `system:${name}`,
        name,
        document,
        width,
        transport: { type: 'spool', queue: name },
    };
}

async function printersResponse(
    config: AgentConfig,
    headers: Record<string, string>,
): Promise<Response> {
    const system = await listSystemPrinters();

    const configured = config.printers.map((printer) => ({
        id: printer.id,
        name: printer.name,
        document: printer.document,
        width: printer.width ?? 58,
        transport: printer.transport.type,
        configured: true,
    }));

    const discovered = system
        .filter(
            (name) =>
                !config.printers.some(
                    (printer) =>
                        printer.name === name ||
                        printer.transport.type === 'spool' &&
                            printer.transport.queue === name,
                ),
        )
        .map((name) => ({
            id: `system:${name}`,
            name,
            document: null,
            width: null,
            transport: 'system',
            configured: false,
        }));

    return json(
        {
            data: [...configured, ...discovered],
            platform: `${process.platform}-${process.arch}`,
            version: VERSION,
        },
        200,
        headers,
    );
}

/**
 * Respuesta de un trabajo: 200 si salio, 202 si quedo en cola para
 * reintentarse y 502 si agoto los intentos.
 */
function jobResponse(job: PrintJob, headers: Record<string, string>): Response {
    if (job.status === 'ok') {
        return json(
            {
                ok: true,
                job: job.id,
                printer: job.printer,
                document: job.document,
                width: job.width,
                bytes: job.bytes,
                attempts: job.attempts,
            },
            200,
            headers,
        );
    }

    const body = {
        ok: false,
        job: job.id,
        printer: job.printer,
        document: job.document,
        error: job.error ?? 'No se pudo imprimir',
        detail: job.error ?? 'No se pudo imprimir',
        attempts: job.attempts,
        nextAttemptAt: job.nextAttemptAt,
    };

    return job.status === 'queued'
        ? json({ ...body, queued: true }, 202, headers)
        : json({ ...body, queued: false }, 502, headers);
}

async function printResponse(
    request: Request,
    config: AgentConfig,
    queue: PrintQueue,
    jobs: JobLog,
    headers: Record<string, string>,
): Promise<Response> {
    const length = Number.parseInt(request.headers.get('content-length') ?? '0', 10);

    if (Number.isFinite(length) && length > MAX_BODY_BYTES) {
        return json({ error: 'El trabajo de impresion es demasiado grande' }, 413, headers);
    }

    const body: unknown = await request.json().catch(() => null);

    if (typeof body !== 'object' || body === null) {
        return json({ error: 'Cuerpo JSON invalido' }, 400, headers);
    }

    const input = body as {
        printer?: unknown;
        document?: unknown;
        width?: unknown;
        payload?: unknown;
        // Clave de idempotencia: el mismo trabajo reintentado no se imprime
        // dos veces.
        key?: unknown;
    };

    const requestedId = typeof input.printer === 'string' ? input.printer : null;
    const requestedDocument = isDocument(input.document)
        ? input.document
        : null;
    const width = isWidth(input.width)
        ? input.width
        : requestedDocument === 'command'
          ? 80
          : 58;

    let target: PrinterConfig | undefined;

    if (requestedId !== null) {
        target = config.printers.find((item) => item.id === requestedId);

        if (target === undefined && requestedId.startsWith('system:')) {
            const name = requestedId.slice('system:'.length).trim();

            if (name !== '') {
                target = systemPrinter(
                    name,
                    requestedDocument ?? 'ticket',
                    width,
                );
            }
        }

        if (target === undefined) {
            return json(
                { error: 'La impresora no esta configurada', printer: requestedId },
                404,
                headers,
            );
        }
    } else {
        target = config.printers.find(
            (item) => item.document === (requestedDocument ?? 'ticket'),
        );
    }

    if (target === undefined) {
        return json(
            {
                error: 'No hay impresora configurada para este documento',
                document: requestedDocument ?? 'ticket',
            },
            409,
            headers,
        );
    }

    const document = requestedDocument ?? target.document;

    if (typeof input.payload !== 'object' || input.payload === null) {
        return json({ error: 'Falta el contenido del documento' }, 422, headers);
    }

    const printWidth = isWidth(input.width)
        ? input.width
        : (target.width ?? width);

    const job = queue.enqueue({
        document,
        printer: target.id,
        printerName: target.name,
        width: printWidth,
        payload: input.payload as Record<string, unknown>,
        key:
            typeof input.key === 'string' && input.key.trim() !== ''
                ? input.key.trim()
                : null,
    });

    // Se espera un momento corto por el resultado: los tickets normales
    // responden al instante, y cuatro comandas seguidas no dejan al navegador
    // esperando seis segundos detrás de la cola.
    const done = await Promise.race([
        queue.attempt(job.id),
        delay(WAIT_FOR_PRINT_MS).then(() => null),
    ]);

    if (done === null) {
        const current = jobs.publicJob(job.id);

        return json(
            {
                ok: false,
                queued: true,
                job: job.id,
                printer: job.printer,
                document: job.document,
                error: 'El trabajo quedo en la cola del agente',
                detail: 'El trabajo quedo en la cola del agente',
                attempts: current?.attempts ?? 0,
                nextAttemptAt: current?.nextAttemptAt ?? null,
            },
            202,
            headers,
        );
    }

    return jobResponse(done, headers);
}

/**
 * Servidor HTTP del agente. Escucha solo en loopback: nunca se expone a la
 * red del local.
 */
export function startAgent(config: AgentConfig, options: AgentOptions = {}) {
    const jobs = new JobLog(options.jobsPath ?? null);
    const configPath = options.configPath ?? null;
    const queue = new PrintQueue(config, jobs);

    // En Windows se deja PowerShell listo (compila el C# una vez) antes del
    // primer ticket: así la primera comanda no espera dos segundos.
    void warmUpWindowsPrinterIfNeeded().catch(() => undefined);

    queue.start();

    const server = Bun.serve({
        hostname: '127.0.0.1',
        port: config.port,
        maxRequestBodySize: MAX_BODY_BYTES,

        // Una peticion que revienta se registra y devuelve 500: el agente
        // sigue atendiendo la cola en vez de caerse entero.
        error(error) {
            logError('Error atendiendo una peticion', error);

            return json({ error: 'Error interno del agente' }, 500);
        },

        async fetch(request) {
            const origin = request.headers.get('origin');
            const headers = corsHeaders(origin, config.origins);
            const url = new URL(request.url);

            if (origin !== null && !isOriginAllowed(origin, config.origins)) {
                return json({ error: 'Origen no permitido' }, 403, headers);
            }

            if (request.method === 'OPTIONS') {
                return new Response(null, { status: 204, headers });
            }

            // App local: se sirve sin token porque es una pagina del propio
            // agente en loopback; el token viaja dentro para poder copiarlo.
            if (
                request.method === 'GET' &&
                (url.pathname === '/' || url.pathname === '/ui')
            ) {
                return html(
                    renderPanel({
                        version: VERSION,
                        platform: `${process.platform}-${process.arch}`,
                        token: config.token,
                        configPath: configPath ?? '',
                        updateUrl: config.update_url,
                        autoUpdate: config.auto_update,
                        updateCa: config.update_ca,
                    }),
                );
            }

            if (request.method === 'GET' && url.pathname === '/health') {
                const stats = jobs.stats();

                return json(
                    {
                        ok: true,
                        name: 'storely-print-agent',
                        version: VERSION,
                        platform: `${process.platform}-${process.arch}`,
                        paired: config.token !== '',
                        printers: config.printers.length,
                        jobs: stats,
                                queue: {
                            pending: stats.pending,
                            retrying: stats.retrying,
                            active: queue.active,
                        },
                        update: {
                            configured: (config.update_url ?? '') !== '',
                            auto_update: config.auto_update,
                        },
                    },
                    200,
                    headers,
                );
            }

            if (!tokenMatches(config.token, request.headers.get('x-storely-token'))) {
                return json({ error: 'Token invalido' }, 401, headers);
            }

            if (request.method === 'GET' && url.pathname === '/printers') {
                return printersResponse(config, headers);
            }

            if (request.method === 'GET' && url.pathname === '/jobs') {
                const requested = Number.parseInt(url.searchParams.get('limit') ?? '20', 10);

                return json(
                    {
                        data: jobs.recent(Number.isFinite(requested) ? requested : 20),
                        stats: jobs.stats(),
                        queue: {
                            pending: jobs.pending(),
                            retrying: jobs.stats().retrying,
                            active: queue.active,
                        },
                    },
                    200,
                    headers,
                );
            }

            const retryMatch = url.pathname.match(/^\/jobs\/(\d+)\/retry$/);

            if (request.method === 'POST' && retryMatch !== null) {
                const id = Number.parseInt(retryMatch[1] ?? '', 10);

                if (!Number.isFinite(id)) {
                    return json({ error: 'Trabajo invalido' }, 400, headers);
                }

                const job = jobs.get(id);

                if (job === undefined) {
                    return json({ error: 'El trabajo no existe' }, 404, headers);
                }

                if (job.status === 'ok') {
                    return json(
                        { error: 'Ese trabajo ya se imprimio' },
                        409,
                        headers,
                    );
                }

                queue.retry(id);
                await queue.attempt(id);

                return json(
                    { data: jobs.publicJob(id), stats: jobs.stats() },
                    200,
                    headers,
                );
            }

            if (request.method === 'GET' && url.pathname === '/update') {
                try {
                    return json(
                        await checkForUpdate(
                            config,
                            VERSION,
                            url.searchParams.get('force') === '1',
                        ),
                        200,
                        headers,
                    );
                } catch (error) {
                    return json(
                        {
                            error: 'No se pudo consultar la actualizacion',
                            detail: error instanceof Error ? error.message : String(error),
                        },
                        502,
                        headers,
                    );
                }
            }

            if (request.method === 'POST' && url.pathname === '/update') {
                try {
                    return json(
                        await applyUpdate(config, VERSION),
                        200,
                        headers,
                    );
                } catch (error) {
                    return json(
                        {
                            error: 'No se pudo actualizar el agente',
                            detail: error instanceof Error ? error.message : String(error),
                        },
                        502,
                        headers,
                    );
                }
            }

            // La app local guarda el manifiesto aqui: el token ya se valido
            // arriba, asi que solo se tocan actualizacion y origenes.
            if (request.method === 'POST' && url.pathname === '/config') {
                const body: unknown = await request.json().catch(() => null);

                if (typeof body !== 'object' || body === null) {
                    return json({ error: 'Cuerpo JSON invalido' }, 400, headers);
                }

                const input = body as {
                    update_url?: unknown;
                    auto_update?: unknown;
                    update_ca?: unknown;
                };

                const updateUrl =
                    input.update_url === undefined
                        ? undefined
                        : parseUpdateUrl(input.update_url);

                if (updateUrl === null) {
                    return json(
                        { error: 'El manifiesto debe ser una URL http(s)' },
                        422,
                        headers,
                    );
                }

                let updateCa: string | undefined;

                if (input.update_ca !== undefined) {
                    const parsedCa = parseCaPath(input.update_ca);

                    if (parsedCa === null) {
                        return json(
                            {
                                error: 'El certificado CA debe ser una ruta absoluta a un .pem',
                            },
                            422,
                            headers,
                        );
                    }

                    updateCa = parsedCa;
                }

                if (configPath === null) {
                    return json(
                        { error: 'Esta instalacion no tiene archivo de configuracion' },
                        409,
                        headers,
                    );
                }

                try {
                    const saved = await updateStoredConfig(configPath, config, {
                        update_url: updateUrl,
                        update_ca: updateCa,
                        auto_update:
                            typeof input.auto_update === 'boolean'
                                ? input.auto_update
                                : undefined,
                    });

                    // Misma referencia: la cola y /update leen este objeto.
                    Object.assign(config, saved);

                    return json(
                        {
                            update_url: saved.update_url,
                            auto_update: saved.auto_update,
                            update_ca: saved.update_ca,
                        },
                        200,
                        headers,
                    );
                } catch (error) {
                    return json(
                        {
                            error: 'No se pudo guardar la configuracion',
                            detail:
                                error instanceof Error
                                    ? error.message
                                    : String(error),
                        },
                        500,
                        headers,
                    );
                }
            }

            if (request.method === 'POST' && url.pathname === '/print') {
                return printResponse(request, config, queue, jobs, headers);
            }

            return json({ error: 'Ruta no encontrada' }, 404, headers);
        },
    });

    return Object.assign(server, { queue });
}