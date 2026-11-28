import { appendFile, unlink, writeFile } from 'node:fs/promises';
import { connect, type Socket } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PrinterConfig } from './config';
import { printOnWindows } from './winspool';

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

        socket.setTimeout(5000, () => finish(new Error('La impresora no respondio a tiempo')));
        socket.once('error', (error) => finish(error));
        socket.once('connect', () => {
            socket.write(data, (error) => {
                if (error) {
                    finish(error);

                    return;
                }

                socket.end();
                finish();
            });
        });
    });
}

async function sendToQueue(queue: string, data: Uint8Array): Promise<void> {
    if (process.platform === 'win32') {
        await printOnWindows(queue, data);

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
            throw new Error(error.trim() || `lp termino con codigo ${code}`);
        }
    } finally {
        await unlink(path).catch(() => undefined);
    }
}

/** Imprime en una cola instalada del sistema (USB) por su nombre. */
export async function sendToSystemPrinter(
    queue: string,
    data: Uint8Array,
): Promise<void> {
    await sendToQueue(queue, data);
}

async function runCommand(command: string[]): Promise<string> {
    const proc = Bun.spawn(command, { stdout: 'pipe', stderr: 'ignore' });
    const output = await new Response(proc.stdout).text();
    await proc.exited;

    return output;
}

/**
 * Nombres de las colas instaladas en el sistema. En Windows se consulta
 * PowerShell; en macOS/Linux, CUPS.
 */
export async function listSystemPrinters(): Promise<string[]> {
    try {
        if (process.platform === 'win32') {
            const output = await runCommand([
                'powershell',
                '-NoProfile',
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
    } catch {
        return [];
    }
}
