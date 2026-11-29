import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AgentConfig } from './config';
import type { PublicJob } from './jobs';
import { startAgent } from './server';

const outputPath = join(tmpdir(), `storely-agent-test-${process.pid}.bin`);
const jobsPath = join(tmpdir(), `storely-agent-jobs-test-${process.pid}.json`);

const config: AgentConfig = {
    port: 0,
    token: 'test-token',
    origins: [],
    update_url: '',
    auto_update: false,
    printers: [
        {
            id: 'ticket',
            name: 'Termica de prueba',
            document: 'ticket',
            width: 58,
            transport: { type: 'file', path: outputPath },
        },
        {
            id: 'broken',
            name: 'Impresora sin destino',
            document: 'label',
            width: 58,
            transport: {
                type: 'file',
                path: join(tmpdir(), `storely-agent-missing-${process.pid}`, 'x.bin'),
            },
        },
    ],
};

let server: ReturnType<typeof startAgent>;
let base = '';

const headers = {
    'Content-Type': 'application/json',
    'X-Storely-Token': config.token,
};

beforeAll(() => {
    server = startAgent(config, { jobsPath });
    base = `http://127.0.0.1:${server.port}`;
});

afterAll(async () => {
    server.queue.stop();
    server.stop(true);
    await unlink(outputPath).catch(() => undefined);
    await unlink(jobsPath).catch(() => undefined);
});

describe('print agent', () => {
    it('responde health sin token', async () => {
        const response = await fetch(`${base}/health`);
        const body = (await response.json()) as {
            ok: boolean;
            printers: number;
            queue: { pending: number };
        };

        expect(response.status).toBe(200);
        expect(body.ok).toBe(true);
        expect(body.printers).toBe(2);
        expect(body.queue.pending).toBe(0);
    });

    it('exige token en los endpoints de impresion', async () => {
        const response = await fetch(`${base}/printers`);

        expect(response.status).toBe(401);
    });

    it('lista las impresoras configuradas', async () => {
        const response = await fetch(`${base}/printers`, {
            headers: { 'X-Storely-Token': config.token },
        });
        const body = (await response.json()) as {
            data: { id: string; document: string }[];
        };

        expect(response.status).toBe(200);
        expect(body.data).toContainEqual(
            expect.objectContaining({ id: 'ticket', document: 'ticket' }),
        );
    });

    it('imprime un ticket en la impresora por defecto', async () => {
        const response = await fetch(`${base}/print`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                document: 'ticket',
                payload: {
                    business: { name: 'Aurora' },
                    items: [{ name: 'Cafe', quantity: 1, total: '5.000 COP' }],
                    total: '5.000 COP',
                },
            }),
        });

        expect(response.status).toBe(200);

        const output = await readFile(outputPath, 'latin1');

        expect(output).toContain('Aurora');
        expect(output).toContain('5.000 COP');
    });

    it('guarda el historial y las estadisticas del dia', async () => {
        const response = await fetch(`${base}/jobs`, {
            headers: { 'X-Storely-Token': config.token },
        });
        const body = (await response.json()) as {
            data: PublicJob[];
            stats: { jobsToday: number; failedToday: number };
        };

        expect(response.status).toBe(200);
        expect(body.data.length).toBeGreaterThan(0);
        expect(body.data[0]?.document).toBe('ticket');
        expect(body.data[0]?.attempts).toBe(1);
        expect(body.stats.jobsToday).toBeGreaterThan(0);
        expect(body.stats.failedToday).toBe(0);
    });

    it('deja en cola un trabajo que falla y lo reintenta a mano', async () => {
        const response = await fetch(`${base}/print`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                printer: 'broken',
                document: 'label',
                payload: {
                    name: 'Cafe de origen',
                    price: '5.000 COP',
                },
            }),
        });

        expect(response.status).toBe(202);

        const body = (await response.json()) as {
            ok: boolean;
            queued: boolean;
            job: number;
            attempts: number;
            nextAttemptAt: string | null;
        };

        expect(body.ok).toBe(false);
        expect(body.queued).toBe(true);
        expect(body.attempts).toBe(1);
        expect(body.nextAttemptAt).not.toBeNull();

        const jobsResponse = await fetch(`${base}/jobs`, {
            headers: { 'X-Storely-Token': config.token },
        });
        const jobs = (await jobsResponse.json()) as {
            stats: { pending: number; retrying: number };
        };

        expect(jobs.stats.pending).toBeGreaterThan(0);
        expect(jobs.stats.retrying).toBeGreaterThan(0);

        const retry = await fetch(`${base}/jobs/${body.job}/retry`, {
            method: 'POST',
            headers,
        });
        const retried = (await retry.json()) as {
            data: PublicJob | null;
            stats: { pending: number };
        };

        expect(retry.status).toBe(200);
        expect(retried.data?.status).toBe('queued');
        expect(retried.data?.attempts).toBe(1);
        expect(retried.stats.pending).toBeGreaterThan(0);
    });

    it('rechaza reintentar un trabajo inexistente', async () => {
        const response = await fetch(`${base}/jobs/99999/retry`, {
            method: 'POST',
            headers,
        });

        expect(response.status).toBe(404);
    });

    it('imprime en una cola del sistema con el ancho pedido', async () => {
        const response = await fetch(`${base}/print`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
                printer: `system:Storely Test Queue`,
                document: 'command',
                width: 80,
                payload: {
                    tab: 'Camila',
                    items: [{ name: 'Cafe', quantity: 1 }],
                },
            }),
        });

        // En macOS/Linux lp puede no existir en CI: el agente deja el trabajo
        // en cola en vez de responder 404 de configuracion.
        expect([200, 202]).toContain(response.status);
    });

    it('rechaza un documento sin impresora', async () => {
        const response = await fetch(`${base}/print`, {
            method: 'POST',
            headers,
            body: JSON.stringify({ document: 'command', payload: {} }),
        });

        expect(response.status).toBe(409);
    });

    it('rechaza origenes que no son de Storely', async () => {
        const response = await fetch(`${base}/health`, {
            headers: { Origin: 'https://evil.example' },
        });

        expect(response.status).toBe(403);
    });
});