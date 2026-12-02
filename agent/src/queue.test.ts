import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AgentConfig } from './config';
import { renderDocument } from './escpos';
import { JobLog } from './jobs';
import { PrintQueue } from './queue';

/**
 * Impresora falsa: junta todo lo que llega, como haría una térmica de red.
 * Las cuatro comandas seguidas de cocina llegaban a la vez y sus streams se
 * mezclaban en el mismo buffer.
 */
const received: number[] = [];
let port = 0;
let printer: ReturnType<typeof Bun.listen>;

const jobsPath = join(tmpdir(), `storely-queue-test-${process.pid}.json`);

const config: AgentConfig = {
    port: 0,
    token: 'test',
    origins: [],
    update_url: '',
    auto_update: false,
    update_ca: '',
    printers: [
        {
            id: 'cocina',
            name: 'Termica de cocina',
            document: 'command',
            width: 80,
            transport: { type: 'tcp', host: '127.0.0.1', port: 0 },
        },
    ],
};

beforeAll(() => {
    printer = Bun.listen({
        hostname: '127.0.0.1',
        port: 0,
        socket: {
            data(_socket, chunk) {
                received.push(...chunk);
            },
        },
    });

    port = printer.port;

    const transport = config.printers[0]?.transport;

    if (transport?.type === 'tcp') {
        transport.port = port;
    }
});

afterAll(async () => {
    printer.stop(true);
    await unlink(jobsPath).catch(() => undefined);
});

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const command = (name: string) =>
    renderDocument(
        'command',
        {
            business: { name: 'Aurora Games', address: 'Sede Centro' },
            tab: 'Mesa 1',
            items: [{ name, quantity: 1 }],
        },
        80,
    );

describe('PrintQueue', () => {
    it('imprime en orden los trabajos simultaneos de la misma impresora', async () => {
        received.length = 0;

        const jobs = new JobLog(jobsPath);
        const queue = new PrintQueue(config, jobs, 60_000);
        const names = ['Brownie', 'Capuchino', 'Torta', 'Jugo'];

        const queued = names.map((name) =>
            queue.enqueue({
                document: 'command',
                printer: 'cocina',
                printerName: 'Termica de cocina',
                width: 80,
                payload: {
                    business: { name: 'Aurora Games', address: 'Sede Centro' },
                    tab: 'Mesa 1',
                    items: [{ name, quantity: 1 }],
                },
            }),
        );

        // Los cuatro salen a la vez, como cuando cocina toca imprimir seguido.
        await Promise.all(queued.map((job) => queue.attempt(job.id)));
        await wait(200);

        const output = Buffer.from(received).toString('latin1');
        const expected = names.map((name) => Buffer.from(command(name)).toString('latin1')).join('');

        // Cada trabajo llega completo y en orden: ninguno se mezcla con otro.
        expect(output).toBe(expected);
        expect(queued.every((job) => jobs.get(job.id)?.status === 'ok')).toBe(true);
        expect(queue.active).toBe(0);
    }, 20_000);

    it('no imprime dos veces el mismo trabajo reintentado', async () => {
        received.length = 0;

        const jobs = new JobLog(jobsPath);
        const queue = new PrintQueue(config, jobs, 60_000);
        const draft = {
            document: 'command',
            printer: 'cocina',
            printerName: 'Termica de cocina' as string | null,
            width: 80 as const,
            payload: { tab: 'Mesa 2', items: [{ name: 'Cafe', quantity: 1 }] },
            key: 'peticion-1',
        };

        const first = queue.enqueue(draft);
        const again = queue.enqueue(draft);

        expect(again.id).toBe(first.id);

        await queue.attempt(first.id);
        await queue.attempt(again.id);
        await wait(100);

        const output = Buffer.from(received).toString('latin1');

        expect(output.split('COMANDA').length).toBe(2);
    }, 20_000);
});
