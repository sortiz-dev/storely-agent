import { describe, expect, it } from 'bun:test';
import {
    columnsFor,
    renderCommand,
    renderLabel,
    renderTicket,
    toPrinterText,
    wrapText,
} from './escpos';

const text = (bytes: Uint8Array): string =>
    Buffer.from(bytes).toString('latin1');

describe('toPrinterText', () => {
    it('quita tildes y simbolos que la termica no imprime', () => {
        expect(toPrinterText('Cafetería · Bogotá')).toBe('Cafeteria - Bogota');
        expect(toPrinterText('2 × 3 — 6')).toBe('2 x 3 - 6');
    });
});

describe('wrapText', () => {
    it('parte por palabras sin pasar el ancho', () => {
        const lines = wrapText('Hamburguesa clasica con papas y gaseosa', 20);

        expect(lines.every((line) => line.length <= 20)).toBe(true);
        expect(lines.join(' ')).toBe('Hamburguesa clasica con papas y gaseosa');
    });

    it('corta palabras mas largas que el ancho', () => {
        expect(wrapText('SUPERCALIFRAGILISTICO', 8)).toEqual([
            'SUPERCAL',
            'IFRAGILI',
            'STICO',
        ]);
    });
});

describe('renderTicket', () => {
    const payload = {
        business: {
            name: 'Cafetería Aurora',
            address: 'Calle 10 # 5-20',
            phone: '300 123 4567',
        },
        number: 'V-00042',
        date: '28/11/2026 14:30',
        seller: 'Ana',
        customer: 'Camila',
        payment: 'Efectivo',
        items: [
            {
                name: 'Hamburguesa clásica',
                quantity: 2,
                unitPrice: '28.000 COP',
                total: '56.000 COP',
            },
        ],
        subtotal: '56.000 COP',
        total: '56.000 COP',
        cashReceived: '60.000 COP',
        change: '4.000 COP',
        points: 12,
        footer: 'Gracias por tu visita',
        openDrawer: true,
    };

    it('imprime negocio, items, total y pie', () => {
        const output = text(renderTicket(payload));

        expect(output).toContain('Cafeteria Aurora');
        expect(output).toContain('Hamburguesa clasica');
        expect(output).toContain('TOTAL');
        expect(output).toContain('56.000 COP');
        expect(output).toContain('Gracias por tu visita');
        expect(output).toContain('Puntos');
    });

    it('imprime cada nota en su propia linea', () => {
        const output = text(
            renderTicket({
                ...payload,
                notes: 'Tickets: 4\nAnuladas: 0\nDevuelto: 0 COP',
            }),
        );

        expect(output).toContain(
            'Tickets: 4\nAnuladas: 0\nDevuelto: 0 COP\n',
        );
    });

    it('no recorta el total cuando no cabe a doble ancho', () => {
        const total = '1.234.567.890,00 COP';
        const output = text(renderTicket({ ...payload, total }));

        expect(output).toContain(total);
    });

    it('abre la gaveta y corta el papel', () => {
        const output = text(renderTicket(payload));

        expect(output).toContain('\x1bp\x00\x19\xfa');
        expect(output.endsWith('\x1dV\x42\x00')).toBe(true);
    });

    it('usa 48 columnas en 80 mm', () => {
        const output = text(renderTicket(payload, 80));
        const rule = '-'.repeat(columnsFor(80));

        expect(columnsFor(80)).toBe(48);
        expect(output).toContain(rule);
    });
});

describe('renderLabel', () => {
    it('incluye nombre, precio y sku', () => {
        const output = text(
            renderLabel({
                name: 'Sobre Bloomburrow',
                price: '18.500 COP',
                sku: 'SEAL-BLB',
            }),
        );

        expect(output).toContain('Sobre Bloomburrow');
        expect(output).toContain('18.500 COP');
        expect(output).toContain('SEAL-BLB');
    });
});

describe('renderCommand', () => {
    it('imprime cantidades y notas de cocina', () => {
        const output = text(
            renderCommand({
                tab: 'Camila',
                table: 'Mesa 4',
                items: [
                    { name: 'Hamburguesa', quantity: 2, note: 'Sin cebolla' },
                ],
                note: 'Cumpleaños',
            }),
        );

        expect(output).toContain('COMANDA');
        expect(output).toContain('2x Hamburguesa');
        expect(output).toContain('Sin cebolla');
        expect(output).toContain('Cumpleanos');
    });

    it('imprime la cabecera del negocio despues de un margen', () => {
        const output = text(
            renderCommand({
                business: {
                    name: 'Aurora Games',
                    address: 'Sede Centro',
                },
                tab: 'Mesa 1',
                items: [{ name: 'Brownie', quantity: 1 }],
            }),
        );

        const header = output.indexOf('Aurora Games');

        expect(header).toBeGreaterThan(0);
        expect(output).toContain('Sede Centro');
        // ESC d 2: el margen que evita que la cuchilla corte el encabezado.
        expect(output.slice(0, header)).toContain('\u001bd\u0002');
    });
});
