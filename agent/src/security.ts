import { timingSafeEqual } from 'node:crypto';

/**
 * Orígenes permitidos.
 *
 * El agente solo escucha en loopback, pero cualquier página podría intentar
 * hablarle desde el navegador. Se aceptan la app central, los subdominios de
 * cada negocio y el desarrollo local; el token sigue siendo obligatorio.
 */
export function isOriginAllowed(
    origin: string | null,
    extraOrigins: string[] = [],
): boolean {
    if (!origin) {
        return false;
    }

    if (extraOrigins.includes(origin)) {
        return true;
    }

    try {
        const url = new URL(origin);

        if (url.protocol !== 'http:' && url.protocol !== 'https:') {
            return false;
        }

        const host = url.hostname;

        if (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
            return true;
        }

        return /(^|\.)storely\.(test|cc)$/i.test(host);
    } catch {
        return false;
    }
}

/**
 * Compara el token del encabezado con el de la instalación sin filtrar el
 * largo por tiempo de respuesta.
 */
export function tokenMatches(expected: string, received: string | null): boolean {
    if (received === null || expected === '') {
        return false;
    }

    const left = Buffer.from(expected);
    const right = Buffer.from(received);

    if (left.length !== right.length) {
        return false;
    }

    return timingSafeEqual(left, right);
}

export function corsHeaders(
    origin: string | null,
    extraOrigins: string[],
): Record<string, string> {
    if (!isOriginAllowed(origin, extraOrigins)) {
        return {
            Vary: 'Origin',
        };
    }

    return {
        'Access-Control-Allow-Origin': origin ?? '',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, X-Storely-Token',
        'Access-Control-Max-Age': '600',
        Vary: 'Origin',
    };
}
