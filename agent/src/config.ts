import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Configuración del agente.
 *
 * El archivo vive junto al ejecutable y guarda el token de esta instalación.
 * Las variables de entorno pisan lo que haya en el archivo para poder correr
 * pruebas o una segunda caja sin tocar el JSON.
 */
export type PrinterTransport =
    | { type: 'tcp'; host: string; port?: number }
    | { type: 'file'; path: string }
    | { type: 'spool'; queue: string };

export type PrinterDocument = 'ticket' | 'label' | 'command';

export type PrinterConfig = {
    id: string;
    name: string;
    document: PrinterDocument;
    width?: 58 | 80;
    transport: PrinterTransport;
};

export type AgentConfig = {
    port: number;
    token: string;
    origins: string[];
    printers: PrinterConfig[];
};

export type LoadedConfig = {
    config: AgentConfig;
    path: string;
    generated: boolean;
};

const DEFAULT_ORIGINS = ['https://storely.cc', 'https://*.storely.cc'];

export const DEFAULT_CONFIG: AgentConfig = {
    port: 9100,
    token: '',
    origins: DEFAULT_ORIGINS,
    printers: [],
};

export function defaultConfigPath(): string {
    return resolve(
        process.env.STORE_AGENT_CONFIG ??
            resolve(process.cwd(), 'storely-agent.json'),
    );
}

function readFileConfig(path: string): Partial<AgentConfig> | null {
    try {
        const raw = readFileSync(path, 'utf8');
        const parsed: unknown = JSON.parse(raw);

        return typeof parsed === 'object' && parsed !== null
            ? (parsed as Partial<AgentConfig>)
            : null;
    } catch {
        return null;
    }
}

function normalizePrinters(value: unknown): PrinterConfig[] {
    if (!Array.isArray(value)) {
        return [];
    }

    return value.flatMap((entry, index): PrinterConfig[] => {
        if (typeof entry !== 'object' || entry === null) {
            return [];
        }

        const printer = entry as Partial<PrinterConfig>;
        const transport = printer.transport;
        const document = printer.document;

        if (
            document !== 'ticket' &&
            document !== 'label' &&
            document !== 'command'
        ) {
            return [];
        }

        if (transport?.type === 'tcp' && typeof transport.host === 'string') {
            return [
                {
                    id: String(printer.id ?? `printer-${index + 1}`),
                    name: String(printer.name ?? `Impresora ${index + 1}`),
                    document,
                    width: printer.width === 80 ? 80 : 58,
                    transport: {
                        type: 'tcp',
                        host: transport.host,
                        port: transport.port ?? 9100,
                    },
                },
            ];
        }

        if (transport?.type === 'file' && typeof transport.path === 'string') {
            return [
                {
                    id: String(printer.id ?? `printer-${index + 1}`),
                    name: String(printer.name ?? `Archivo ${index + 1}`),
                    document,
                    width: printer.width === 80 ? 80 : 58,
                    transport: { type: 'file', path: transport.path },
                },
            ];
        }

        if (
            transport?.type === 'spool' &&
            typeof transport.queue === 'string'
        ) {
            return [
                {
                    id: String(printer.id ?? `printer-${index + 1}`),
                    name: String(printer.name ?? transport.queue),
                    document,
                    width: printer.width === 80 ? 80 : 58,
                    transport: { type: 'spool', queue: transport.queue },
                },
            ];
        }

        return [];
    });
}

function envNumber(name: string): number | null {
    const raw = process.env[name];

    if (raw === undefined || raw.trim() === '') {
        return null;
    }

    const value = Number.parseInt(raw, 10);

    return Number.isFinite(value) ? value : null;
}

/**
 * Carga la configuración y, si es la primera ejecución, genera el token de la
 * instalación y lo guarda en el archivo con permisos de dueño.
 */
export async function loadConfig(path = defaultConfigPath()): Promise<LoadedConfig> {
    const stored = readFileConfig(path);
    let generated = false;

    const envToken = process.env.STORE_AGENT_TOKEN?.trim();
    let token = envToken ?? String(stored?.token ?? '');

    if (token === '') {
        token = randomBytes(16).toString('hex');
        generated = true;
    }

    const envOrigins = process.env.STORE_AGENT_ORIGINS?.split(',')
        .map((entry) => entry.trim())
        .filter((entry) => entry !== '');

    const config: AgentConfig = {
        port:
            envNumber('STORE_AGENT_PORT') ??
            (typeof stored?.port === 'number' ? stored.port : DEFAULT_CONFIG.port),
        token,
        origins:
            envOrigins !== undefined && envOrigins.length > 0
                ? envOrigins
                : Array.isArray(stored?.origins) && stored.origins.length > 0
                  ? stored.origins.map(String)
                  : DEFAULT_ORIGINS,
        printers: normalizePrinters(stored?.printers),
    };

    if (generated || stored === null) {
        await writeFile(
            path,
            `${JSON.stringify(config, null, 2)}\n`,
            { mode: 0o600 },
        );
    }

    return { config, path, generated };
}
