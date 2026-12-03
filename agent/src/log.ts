import { appendFileSync, renameSync, statSync } from 'node:fs';

/**
 * Registro del agente.
 *
 * En Windows el agente corre oculto y sin terminal: si algo falla no queda
 * ningun rastro y la caja se ve "en rojo" sin forma de saber por que. Todo lo
 * que escribe el agente va a `agent.log` junto a la configuracion.
 *
 * En macOS el LaunchAgent ya redirige stdout a `agent.log`, asi que ahi no se
 * activa el archivo: seria el mismo registro escrito dos veces.
 */

const MAX_LOG_BYTES = 2 * 1024 * 1024;

let logPath: string | null = null;

export function setLogFile(path: string | null): void {
    logPath = path;
}

function stamp(): string {
    return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

/**
 * Un solo archivo con tope de 2 MB: cuando se llena se guarda como `.1`.
 * Se escribe en modo sincrono porque un fallo del proceso no puede dejar el
 * mensaje en un buffer sin vaciar.
 */
function write(message: string): void {
    const text = `[${stamp()}] ${message}\n`;

    // Un proceso oculto puede quedarse sin consola valida: una escritura que
    // falla no puede tumbar al agente.
    try {
        process.stdout.write(text);
    } catch {
        // Sin consola.
    }

    if (logPath === null) {
        return;
    }

    try {
        if (statSync(logPath).size >= MAX_LOG_BYTES) {
            renameSync(logPath, `${logPath}.1`);
        }
    } catch {
        // El archivo todavia no existe.
    }

    try {
        appendFileSync(logPath, text);
    } catch {
        // Disco lleno o sin permisos: se sigue atendiendo la impresion.
    }
}

export function log(message: string): void {
    write(message);
}

export function logError(message: string, error?: unknown): void {
    if (error === undefined) {
        write(`ERROR ${message}`);

        return;
    }

    const detail =
        error instanceof Error
            ? `${error.name}: ${error.message}${error.stack ? `\n${error.stack}` : ''}`
            : String(error);

    write(`ERROR ${message}\n${detail}`);
}
