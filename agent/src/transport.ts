import { appendFile, unlink, writeFile } from 'node:fs/promises';
import { connect, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PrinterConfig } from './config';
import { printOnWindows, warmUpWindowsPrinter } from './winspool';

/**
 * Envío de bytes a la impresora.
 *
 * `tcp` cubre las térmicas de red (el caso más común en caja) y no depende
 * de drivers. `spool` usa la cola del sistema para USB en macOS/Linux y
 * `file` sirve para desarrollo o para una impresora virtual.
 */
export async function sendBytes(
    printer: PrinterConfig,
    data: Uint8Array,
): Promise<void> {
    const transport = printer.transport;

    if (transport.type === 'tcp') {
        await sendTcp(transport.host, transport.port ?? 9100, data);

        return;
    }

    if (transport.type === 'file') {
        await appendFile(transport.path, data);

        return;
    }

    await sendToQueue(transport.queue, data);
}

/** Prepara la impresión en Windows antes del primer ticket (PowerShell una vez). */
export async function warmUpWindowsPrinterIfNeeded(): Promise<void> {
    if (process.platform !== 'win32') {
        return;
    }

    await warmUpWindowsPrinter();
}

const TCP_TIMEOUT_MS = 15_000;
const CHUNK_BYTES = 1024;

/**
 * Envía el stream por bloques y espera a que el sistema confirme el flush.
 *
 * Antes se escribía todo de golpe y se cerraba el socket en el callback de
 * `write`: en una térmica de red con el buffer lleno, el final del ticket (el
 * corte y las notas) se perdía en silencio aunque el trabajo se marcara como
 * impreso.
 */
function sendTcp(host: string, port: number, data: Uint8Array): Promise<void> {
    return new Promise((resolve, reject) => {
        const socket: Socket = connect({ host, port });
        let settled = false;

        const finish = (error?: Error) => {
            if (settled) {
                return;
            }

            settled = true;
            socket.destroy();

            if (error) {
                reject(error);
            } else {
                resolve();
            }
        };

        socket.setTimeout(TCP_TIMEOUT_MS, () =>
            finish(new Error('La impresora no respondio a tiempo')),
        );
        socket.setNoDelay(true);
        socket.once('error', (error) => finish(error));
        socket.once('connect', () => {
            void (async () => {
                try {
                    await writeAll(socket, data);
                    await flushAndClose(socket);
                    finish();
                } catch (error) {
                    finish(error instanceof Error ? error : new Error(String(error)));
                }
            })();
        });
    });
}

async function writeAll(socket: Socket, data: Uint8Array): Promise<void> {
    for (let offset = 0; offset < data.length; offset += CHUNK_BYTES) {
        const chunk = data.subarray(offset, offset + CHUNK_BYTES);

        if (!socket.write(chunk)) {
            await drained(socket);
        }
    }
}

function drained(socket: Socket): Promise<void> {
    return new Promise((resolve, reject) => {
        const cleanup = () => {
            socket.off('drain', onDrain);
            socket.off('error', onError);
        };

        const onDrain = () => {
            cleanup();
            resolve();
        };

        const onError = (error: Error) => {
            cleanup();
            reject(error);
        };

        socket.once('drain', onDrain);
        socket.once('error', onError);
    });
}

/**
 * `finish` se dispara cuando el sistema ya entregó todos los bytes: la térmica
 * puede seguir consumiéndolos, pero el agente no los pierde al cerar el socket.
 */
function flushAndClose(socket: Socket): Promise<void> {
    return new Promise((resolve) => {
        socket.once('finish', () => resolve());
        socket.once('close', () => resolve());
        socket.end();
    });
}

async function sendToQueue(queue: string, data: Uint8Array): Promise<void> {
    if (process.platform === 'win32') {
        try {
            await printOnWindows(queue, data);
        } catch (error) {
            throw (await explainMissingPrinter(queue, error)) ?? error;
        }

        return;
    }

    const path = join(tmpdir(), `storely-print-${process.pid}-${Date.now()}.bin`);
    await writeFile(path, data);

    try {
        const proc = Bun.spawn(['lp', '-d', queue, '-o', 'raw', path], {
            stdout: 'ignore',
            stderr: 'pipe',
        });
        const error = await new Response(proc.stderr).text();
        const code = await proc.exited;

        if (code !== 0) {
            const failure = error.trim() || `lp termino con codigo ${code}`;

            throw (await explainMissingPrinter(queue, failure)) ?? new Error(failure);
        }
    } finally {
        await unlink(path).catch(() => undefined);
    }
}

/**
 * Traduce el fallo del sistema cuando la cola configurada ya no existe.
 *
 * `lp: No such file or directory` no habla del ticket: es la cola que se borro
 * o se renombro (una impresora USB reinstalada con otro nombre, por ejemplo).
 * Sin traducirlo la caja ve un error de archivo que no dice nada, reintenta
 * cuatro veces y el trabajo queda en rojo. Se consulta la lista real y solo se
 * cambia el mensaje si la impresora de verdad no esta: cualquier otro fallo
 * (sin papel, spooler caido) se devuelve tal cual. `null` = no tocar el error.
 */
async function explainMissingPrinter(
    queue: string,
    error: unknown,
): Promise<Error | null> {
    const message = error instanceof Error ? error.message : String(error);

    if (!/no such file|does not exist|not exist|invalid|no es valido/i.test(message)) {
        return null;
    }

    let names: string[];

    try {
        names = await readSystemPrinterNames();
    } catch {
        return null;
    }

    if (names.includes(queue)) {
        return null;
    }

    const detected =
        names.length > 0
            ? ` Detectadas: ${names.join(', ')}.`
            : ' No hay ninguna impresora instalada en esta caja.';

    return new Error(
        `La impresora "${queue}" ya no esta en esta caja.${detected} Elige la impresora en Ajustes > Agente e impresoras.`,
    );
}

/** Imprime en una cola instalada del sistema (USB) por su nombre. */
export async function sendToSystemPrinter(
    queue: string,
    data: Uint8Array,
): Promise<void> {
    await sendToQueue(queue, data);
}

const COMMAND_TIMEOUT_MS = 5000;
const PRINTER_CACHE_MS = 30_000;

/**
 * Ejecuta un comando del sistema con tope de tiempo.
 *
 * En Windows `Get-Printer` depende del spooler y puede quedarse esperando
 * para siempre: sin timeout la peticion del panel nunca volvia y el agente se
 * veia desconectado aunque estuviera sano. `windowsHide` evita que el proceso
 * (que no tiene consola) abra una ventana negra en cada consulta.
 */
async function runCommand(
    command: string[],
    timeoutMs = COMMAND_TIMEOUT_MS,
): Promise<string> {
    const proc = Bun.spawn(command, {
        stdout: 'pipe',
        stderr: 'ignore',
        windowsHide: true,
    });

    let timedOut = false;
    const timer = setTimeout(() => {
        timedOut = true;

        try {
            proc.kill();
        } catch {
            // Ya habia salido.
        }
    }, timeoutMs);

    try {
        const output = await new Response(proc.stdout).text();

        await proc.exited;

        if (timedOut) {
            throw new Error('El comando del sistema no respondio a tiempo');
        }

        return output;
    } finally {
        clearTimeout(timer);
    }
}

/** Nombres de las colas instaladas, sin cache: se usa al explicar un fallo. */
async function readSystemPrinterNames(): Promise<string[]> {
    if (process.platform === 'win32') {
        const output = await runCommand([
            'powershell',
            '-NoLogo',
            '-NoProfile',
            '-NonInteractive',
            '-Command',
            'Get-Printer | Select-Object -ExpandProperty Name',
        ]);

        return output
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line !== '');
    }

    const output = await runCommand(['lpstat', '-a']);

    return output
        .split(/\r?\n/)
        .map((line) => line.trim().split(/\s+/)[0] ?? '')
        .filter((line) => line !== '');
}

let printersCache: { at: number; names: string[] } | null = null;

/**
 * Nombres de las colas instaladas en el sistema. En Windows se consulta
 * PowerShell; en macOS/Linux, CUPS.
 *
 * El resultado se guarda 30 s: el panel y la topbar consultan seguido y cada
 * consulta en Windows arranca un PowerShell. Los fallos tambien se guardan,
 * para que un spooler caido no dispare un proceso nuevo cada cinco segundos.
 */
export async function listSystemPrinters(): Promise<string[]> {
    if (
        printersCache !== null &&
        Date.now() - printersCache.at < PRINTER_CACHE_MS
    ) {
        return printersCache.names;
    }

    let names: string[] = [];

    try {
        names = await readSystemPrinterNames();
    } catch {
        names = [];
    }

    printersCache = { at: Date.now(), names };

    return names;
}
