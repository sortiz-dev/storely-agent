import type { AgentConfig } from './config';
import { renderDocument, type DocumentKind } from './escpos';
import { corsHeaders, isOriginAllowed, tokenMatches } from './security';
import { listSystemPrinters, sendBytes } from './transport';

export const VERSION = '0.1.0';
export const MAX_BODY_BYTES = 256 * 1024;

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

function isDocument(value: unknown): value is DocumentKind {
    return value === 'ticket' || value === 'label' || value === 'command';
}

async function printersResponse(config: AgentConfig, headers: Record<string, string>): Promise<Response> {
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
        .filter((name) => !config.printers.some((printer) => printer.name === name))
        .map((name) => ({
            id: null,
            name,
            document: null,
            width: null,
            transport: 'system',
            configured: false,
        }));

    return json({ data: [...configured, ...discovered] }, 200, headers);
}

async function printResponse(
    request: Request,
    config: AgentConfig,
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
        payload?: unknown;
    };

    const requestedId = typeof input.printer === 'string' ? input.printer : null;
    const printer = requestedId
        ? config.printers.find((item) => item.id === requestedId)
        : undefined;

    if (requestedId !== null && printer === undefined) {
        return json({ error: 'La impresora no esta configurada', printer: requestedId }, 404, headers);
    }

    const document = isDocument(input.document)
        ? input.document
        : (printer?.document ?? 'ticket');

    const target =
        printer ??
        config.printers.find((item) => item.document === document);

    if (target === undefined) {
        return json(
            {
                error: 'No hay impresora configurada para este documento',
                document,
            },
            409,
            headers,
        );
    }

    if (typeof input.payload !== 'object' || input.payload === null) {
        return json({ error: 'Falta el contenido del documento' }, 422, headers);
    }

    const width = target.width ?? (document === 'command' ? 80 : 58);
    const bytes = renderDocument(document, input.payload, width);

    try {
        await sendBytes(target, bytes);
    } catch (error) {
        return json(
            {
                error: 'No se pudo imprimir',
                detail: error instanceof Error ? error.message : String(error),
                printer: target.id,
            },
            502,
            headers,
        );
    }

    return json(
        {
            ok: true,
            printer: target.id,
            document,
            bytes: bytes.length,
        },
        200,
        headers,
    );
}

/**
 * Servidor HTTP del agente. Escucha solo en loopback: nunca se expone a la
 * red del local.
 */
export function startAgent(config: AgentConfig) {
    return Bun.serve({
        hostname: '127.0.0.1',
        port: config.port,
        maxRequestBodySize: MAX_BODY_BYTES,

        async fetch(request) {
            const origin = request.headers.get('origin');
            const headers = corsHeaders(origin, config.origins);

            if (origin !== null && !isOriginAllowed(origin, config.origins)) {
                return json({ error: 'Origen no permitido' }, 403, headers);
            }

            if (request.method === 'OPTIONS') {
                return new Response(null, { status: 204, headers });
            }

            const url = new URL(request.url);

            if (request.method === 'GET' && url.pathname === '/health') {
                return json(
                    {
                        ok: true,
                        name: 'storely-print-agent',
                        version: VERSION,
                        paired: config.token !== '',
                        printers: config.printers.length,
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

            if (request.method === 'POST' && url.pathname === '/print') {
                return printResponse(request, config, headers);
            }

            return json({ error: 'Ruta no encontrada' }, 404, headers);
        },
    });
}
