import type { AgentConfig, PrinterConfig } from './config';
import { JobLog, type PrintJob } from './jobs';
import { PrintQueue } from './queue';
import { corsHeaders, isOriginAllowed, tokenMatches } from './security';
import { listSystemPrinters } from './transport';
import { applyUpdate, checkForUpdate } from './update';

export const VERSION = '0.3.0';
export const MAX_BODY_BYTES = 256 * 1024;

export type AgentOptions = {
    jobsPath?: string | null;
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

function isDocument(value: unknown): value is PrinterConfig['document'] {
    return value === 'ticket' || value === 'label' || value === 'command';
}

function isWidth(value: unknown): value is 58 | 80 {
    return value === 58 || value === 80;
}

function systemPrinter(
    name: string,
    document: PrinterConfig['document'],
    width: 58 | 80,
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
    });

    const done = await queue.attempt(job.id);

    if (done === null) {
        return json({ error: 'No se pudo encolar el trabajo' }, 500, headers);
    }

    return jobResponse(done, headers);
}

/**
 * Servidor HTTP del agente. Escucha solo en loopback: nunca se expone a la
 * red del local.
 */
export function startAgent(config: AgentConfig, options: AgentOptions = {}) {
    const jobs = new JobLog(options.jobsPath ?? null);
    const queue = new PrintQueue(config, jobs);

    queue.start();

    const server = Bun.serve({
        hostname: '127.0.0.1',
        port: config.port,
        maxRequestBodySize: MAX_BODY_BYTES,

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
                        },
                        update: { configured: (config.update_url ?? '') !== '' },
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

            if (request.method === 'POST' && url.pathname === '/print') {
                return printResponse(request, config, queue, headers);
            }

            return json({ error: 'Ruta no encontrada' }, 404, headers);
        },
    });

    return Object.assign(server, { queue });
}