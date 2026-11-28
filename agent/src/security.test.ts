import { describe, expect, it } from 'bun:test';
import { corsHeaders, isOriginAllowed, tokenMatches } from './security';

describe('isOriginAllowed', () => {
    it('acepta la app central, los negocios y el desarrollo local', () => {
        expect(isOriginAllowed('https://storely.test')).toBe(true);
        expect(isOriginAllowed('https://aurora-games.storely.test')).toBe(true);
        expect(isOriginAllowed('https://storely.cc')).toBe(true);
        expect(isOriginAllowed('https://aurora.storely.cc')).toBe(true);
        expect(isOriginAllowed('http://localhost:8000')).toBe(true);
        expect(isOriginAllowed('http://127.0.0.1:9100')).toBe(true);
    });

    it('rechaza otros dominios y origenes vacios', () => {
        expect(isOriginAllowed(null)).toBe(false);
        expect(isOriginAllowed('https://evil.example')).toBe(false);
        expect(isOriginAllowed('https://storely.test.evil.example')).toBe(false);
        expect(isOriginAllowed('https://evil-storely.test')).toBe(false);
    });

    it('permite origenes extra configurados', () => {
        expect(isOriginAllowed('https://caja.local', ['https://caja.local'])).toBe(
            true,
        );
    });
});

describe('tokenMatches', () => {
    it('solo acepta el token exacto', () => {
        expect(tokenMatches('abc123', 'abc123')).toBe(true);
        expect(tokenMatches('abc123', 'abc124')).toBe(false);
        expect(tokenMatches('abc123', 'abc')).toBe(false);
        expect(tokenMatches('abc123', null)).toBe(false);
        expect(tokenMatches('', '')).toBe(false);
    });
});

describe('corsHeaders', () => {
    it('devuelve el origen solo cuando esta permitido', () => {
        expect(corsHeaders('https://aurora.storely.test', [])).toMatchObject({
            'Access-Control-Allow-Origin': 'https://aurora.storely.test',
        });
        expect(corsHeaders('https://evil.example', [])).toEqual({
            Vary: 'Origin',
        });
    });
});
