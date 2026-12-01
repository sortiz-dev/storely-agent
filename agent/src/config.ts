import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, resolve } from 'node:path';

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

export const PRINTER_WIDTHS = [55, 58, 76, 80, 110] as const;

export type PrinterWidth = (typeof PRINTER_WIDTHS)[number];

export function normalizeWidth(value: unknown): PrinterWidth {
    const width = Number(value);

    return PRINTER_WIDTHS.includes(width as PrinterWidth)
        ? (width as PrinterWidth)
        : 58;
}

export type PrinterConfig = {
    id: string;
    name: string;
    document: PrinterDocument;
    width?: PrinterWidth;
    transport: PrinterTransport;
};

export type AgentConfig = {
    port: number;
    token: string;
    origins: string[];
    printers: PrinterConfig[];
    update_url: string;
    auto_update: boolean;
    /** Ruta a un .pem cuando el manifiesto usa un certificado no publico. */
    update_ca: string;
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
    update_url: '',
    auto_update: false,
    update_ca: '',
};

/**
 * Configuracion estable por usuario, no por carpeta de trabajo: asi el
 * arranque automatico del sistema encuentra el mismo token sin variables.
 */
export function defaultConfigPath(): string {
    if (process.env.STORE_AGENT_CONFIG) {
        return resolve(process.env.STORE_AGENT_CONFIG);
    }

    const home = homedir();

    if (process.platform === 'win32') {
        return join(
            process.env.APPDATA ?? join(home, 'AppData', 'Roaming'),
            'Storely',
            'agent',
            'storely-agent.json',
        );
    }

    if (process.platform === 'darwin') {
        return join(
            home,
            'Library',
            'Application Support',
            'Storely',
            'agent',
            'storely-agent.json',
        );
    }

    return join(
        process.env.XDG_CONFIG_HOME ?? join(home, '.config'),
        'storely-agent',
        'storely-agent.json',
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
                    width: normalizeWidth(printer.width),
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
                    width: normalizeWidth(printer.width),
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
                    width: normalizeWidth(printer.width),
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
        update_url: String(
            process.env.STORE_AGENT_UPDATE_URL ?? stored?.update_url ?? '',
        ),
        auto_update: Boolean(
            process.env.STORE_AGENT_AUTO_UPDATE ?? stored?.auto_update ?? false,
        ),
        update_ca: String(
            process.env.STORE_AGENT_UPDATE_CA ?? stored?.update_ca ?? '',
        ),
    };

    if (generated || stored === null) {
        await mkdir(dirname(path), { recursive: true, mode: 0o700 });
        await writeFile(
            path,
            `${JSON.stringify(config, null, 2)}\n`,
            { mode: 0o600 },
        );
    }

    return { config, path, generated };
}

/**
 * Manifiesto valido: URL http(s) o cadena vacia para apagarlo. `null` cuando
 * el valor recibido no sirve (por ejemplo `file:///etc/passwd`).
 */
export function parseUpdateUrl(value: unknown): string | null {
    if (typeof value !== 'string') {
        return null;
    }

    const raw = value.trim();

    if (raw === '') {
        return '';
    }

    try {
        const url = new URL(raw);

        return url.protocol === 'http:' || url.protocol === 'https:'
            ? url.toString()
            : null;
    } catch {
        return null;
    }
}

/**
 * Ruta de un certificado CA propio (PEM) para verificar el manifiesto.
 *
 * Bun no lee el llavero del sistema: con Valet o un staging con certificado
 * propio hay que darle la CA. Cadena vacia vuelve al repertorio del sistema;
 * `null` si el valor recibido no es una ruta absoluta.
 */
export function parseCaPath(value: unknown): string | null {
    if (typeof value !== 'string') {
        return null;
    }

    const raw = value.trim();

    if (raw === '') {
        return '';
    }

    return isAbsolute(raw) ? raw : null;
}

export type ConfigPatch = {
    update_url?: string;
    auto_update?: boolean;
    update_ca?: string;
    origin?: string;
};

/**
 * Guarda cambios sin perder el token, las impresoras ni los origenes.
 *
 * Es lo que usan el instalador y la app local: volver a instalar o activar las
 * actualizaciones no debe generar un token nuevo ni romper el emparejamiento.
 */
export async function updateStoredConfig(
    path: string,
    base: AgentConfig,
    patch: ConfigPatch,
): Promise<AgentConfig> {
    const next: AgentConfig = { ...base, origins: [...base.origins] };

    if (patch.update_url !== undefined) {
        next.update_url = patch.update_url;
        // Un manifiesto nuevo activa la actualizacion automatica salvo que se
        // pida lo contrario; es lo que espera quien reinstala una caja.
        next.auto_update = patch.update_url !== '';
    }

    if (patch.auto_update !== undefined) {
        next.auto_update = patch.auto_update;
    }

    if (patch.update_ca !== undefined) {
        next.update_ca = patch.update_ca;
    }

    if (patch.origin !== undefined) {
        const origin = patch.origin.trim().replace(/\/+$/, '');

        if (origin !== '' && !next.origins.includes(origin)) {
            next.origins.push(origin);
        }
    }

    await mkdir(dirname(path), { recursive: true, mode: 0o700 });
    await writeFile(path, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });

    return next;
}
