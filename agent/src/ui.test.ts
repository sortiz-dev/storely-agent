import { describe, expect, it } from 'bun:test';
import { renderPanel } from './ui';

describe('app local del agente', () => {
    it('escapa el token para que no cierre el bloque de datos', () => {
        const html = renderPanel({
            version: '0.3.3',
            platform: 'darwin-arm64',
            token: '</script><script>alert(1)</script>',
            configPath: '/tmp/storely-agent.json',
            updateUrl: '',
            autoUpdate: false,
            updateCa: '',
        });

        expect(html).not.toContain('</script><script>alert(1)</script>');
        expect(html).toContain('\\u003c/script');
        expect(html).toContain('Actualizaciones');
        expect(html).toContain('Impresoras y cola');
    });

    it('precarga el manifiesto publicado', () => {
        const html = renderPanel({
            version: '0.3.3',
            platform: 'win32-x64',
            token: 'abc',
            configPath: 'C:\\storely-agent.json',
            updateUrl: 'https://central.test/agent/releases/manifest.json',
            autoUpdate: true,
            updateCa: '/tmp/valet-ca.pem',
        });

        expect(html).toContain(
            'https://central.test/agent/releases/manifest.json',
        );
    });
});
