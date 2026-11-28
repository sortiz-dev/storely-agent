import { afterAll, beforeAll, describe, expect, it } from 'bun:test';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { AgentConfig } from './config';
import { startAgent } from './server';

const outputPath = join(tmpdir(), `storely-agent-test-${process.pid}.bin`);

const config: AgentConfig = {
    port: 0,
    token: 'test-token',
    origins: [],
    printers: [
        {
            id: 'ticket',
            name: 'Termica de prueba',
            document: 'ticket',
            width: 58,
            transport: { type: 'file', path: outputPath },
        },
    ],
};

let server: ReturnType<typeof startAgent>;
let base = '';

beforeAll(() => {
    server = startAgent(config);
    base = `http://127.0.0.1:${server.port}`;
});

afterAll(async () => {
    server.stop(true);
    await unlink(outputPath).catch(() => undefined);
});

describe('print agent', () => {
    it('responde health sin token', async () => {
        const response = await fetch(`${base}/health`);
        const body = (await response.json()) as { ok: boolean; printers: number };

        expect(response.status).toBe(200);
        expect(body.ok).toBe(true);
        expect(body.printers).toBe(1);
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
            headers: {
                'Content-Type': 'application/json',
                'X-Storely-Token': config.token,
            },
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

    it('rechaza un documento sin impresora', async () => {
        const response = await fetch(`${base}/print`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Storely-Token': config.token,
            },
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
