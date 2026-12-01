import { describe, expect, it } from 'bun:test';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
    parseCaPath,
    parseUpdateUrl,
    updateStoredConfig,
    type AgentConfig,
} from './config';

const base: AgentConfig = {
    port: 9100,
    token: 'token-de-la-caja',
    origins: ['https://aurora.storely.test'],
    printers: [
        {
            id: 'caja',
            name: 'Epson TM-T20',
            document: 'ticket',
            width: 58,
            transport: { type: 'tcp', host: '192.168.1.50' },
        },
    ],
    update_url: '',
    auto_update: false,
    update_ca: '',
};

async function temporaryPath(): Promise<string> {
    const directory = await mkdtemp(join(tmpdir(), 'storely-agent-config-'));

    return join(directory, 'storely-agent.json');
}

describe('configuracion del agente', () => {
    it('guarda el manifiesto y activa la actualizacion automatica', async () => {
        const path = await temporaryPath();
        const saved = await updateStoredConfig(path, base, {
            update_url: 'https://central.test/agent/releases/manifest.json',
        });

        expect(saved.update_url).toBe(
            'https://central.test/agent/releases/manifest.json',
        );
        expect(saved.auto_update).toBe(true);

        const file = JSON.parse(await readFile(path, 'utf8')) as AgentConfig;

        expect(file.token).toBe('token-de-la-caja');
        expect(file.printers).toHaveLength(1);
        expect(file.origins).toEqual(['https://aurora.storely.test']);
    });

    it('guarda la CA de un certificado propio sin tocar el resto', async () => {
        const path = await temporaryPath();
        const saved = await updateStoredConfig(path, base, {
            update_url: 'https://central.test/agent/releases/manifest.json',
            update_ca: '/tmp/valet-ca.pem',
        });

        expect(saved.update_ca).toBe('/tmp/valet-ca.pem');

        const file = JSON.parse(await readFile(path, 'utf8')) as AgentConfig;

        expect(file.update_ca).toBe('/tmp/valet-ca.pem');
        expect(file.token).toBe('token-de-la-caja');
        expect(file.printers).toHaveLength(1);
    });

    it('solo acepta rutas absolutas para la CA', () => {
        expect(parseCaPath('valet-ca.pem')).toBeNull();
        expect(parseCaPath('')).toBe('');
        expect(parseCaPath('/tmp/valet-ca.pem')).toBe('/tmp/valet-ca.pem');
    });

    it('agrega el origen sin duplicarlo', async () => {
        const path = await temporaryPath();
        const saved = await updateStoredConfig(path, base, {
            origin: 'https://aurora-games.storely.test/',
        });

        expect(saved.origins).toEqual([
            'https://aurora.storely.test',
            'https://aurora-games.storely.test',
        ]);

        const again = await updateStoredConfig(path, saved, {
            origin: 'https://aurora-games.storely.test',
        });

        expect(again.origins).toHaveLength(2);
    });

    it('acepta solo manifiestos http(s)', () => {
        expect(parseUpdateUrl('')).toBe('');
        expect(parseUpdateUrl('https://storely.cc/x.json')).toBe(
            'https://storely.cc/x.json',
        );
        expect(parseUpdateUrl('file:///etc/passwd')).toBeNull();
        expect(parseUpdateUrl('no es una url')).toBeNull();
        expect(parseUpdateUrl(42)).toBeNull();
    });
});
