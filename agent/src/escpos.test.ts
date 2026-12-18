import { describe, expect, it } from 'bun:test';
import {
    columnsFor,
    renderCommand,
    renderDocument,
    renderLabel,
    renderTicket,
    toPrinterText,
    wrapText,
} from './escpos';

const text = (bytes: Uint8Array): string =>
    Buffer.from(bytes).toString('latin1');

const countOf = (bytes: Uint8Array, needle: number[]): number => {
    let total = 0;

    outer: for (let i = 0; i <= bytes.length - needle.length; i += 1) {
        for (let j = 0; j < needle.length; j += 1) {
            if (bytes[i + j] !== needle[j]) {
                continue outer;
            }
        }

        total += 1;
    }

    return total;
};

const indexOf = (bytes: Uint8Array, needle: number[]): number => {
    outer: for (let i = 0; i <= bytes.length - needle.length; i += 1) {
        for (let j = 0; j < needle.length; j += 1) {
            if (bytes[i + j] !== needle[j]) {
                continue outer;
            }
        }

        return i;
    }

    return -1;
};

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

describe('lineas extra configurables', () => {
    it('agrega las lineas pedidas antes y despues del ticket', () => {
        const base = renderTicket({
            business: { name: 'Aurora Games' },
            total: '1.000 COP',
        });
        const spaced = renderTicket({
            business: { name: 'Aurora Games' },
            total: '1.000 COP',
            feedBefore: 2,
            feedAfter: 3,
        });

        // ESC d 2 antes de la cabecera y un ESC d 3 extra despues del pie.
        expect(indexOf(spaced, [0x1b, 0x64, 0x02])).toBeGreaterThan(-1);
        expect(countOf(spaced, [0x1b, 0x64, 0x03])).toBe(2);

        // Sin config el ticket se comporta igual que siempre: 0 y 3 lineas.
        expect(indexOf(base, [0x1b, 0x64, 0x00])).toBeGreaterThan(-1);
        expect(countOf(base, [0x1b, 0x64, 0x03])).toBe(1);
    });

    it('ignora valores invalidos y los acota al maximo de la impresora', () => {
        const invalid = renderTicket({
            business: { name: 'Aurora Games' },
            total: '1.000 COP',
            feedBefore: -5,
            feedAfter: Number.NaN,
        });

        expect(indexOf(invalid, [0x1b, 0x64, 0x00])).toBeGreaterThan(-1);
        expect(countOf(invalid, [0x1b, 0x64, 0x03])).toBe(1);

        const capped = renderTicket({
            business: { name: 'Aurora Games' },
            total: '1.000 COP',
            feedBefore: 99,
        });

        expect(indexOf(capped, [0x1b, 0x64, 0x08])).toBeGreaterThan(-1);
    });
});

describe('renderDocument', () => {
    it('antepone un preludio que la termica puede descartar sin perder datos', () => {
        const output = renderDocument('ticket', {
            business: { name: 'Aurora Games' },
            number: 'V-1',
            total: '1.000 COP',
        });

        // 256 bytes de ESC @: dos paquetes USB de 64 bytes con margen.
        expect(output.length).toBeGreaterThan(256);

        for (let offset = 0; offset < 256; offset += 2) {
            expect(output[offset]).toBe(0x1b);
            expect(output[offset + 1]).toBe(0x40);
        }

        expect(text(output.slice(256))).toContain('Aurora Games');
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
        // ESC J: margen en puntos (20 mm) para que la cuchilla no corte el
        // encabezado ni se pierda el arranque del stream.
        expect(output.slice(0, header)).toContain('\u001bJ');
    });
});

describe('renderTicket con logo', () => {
    const RASTER = [0x1d, 0x76, 0x30, 0x00];

    it('manda el logo como raster antes del nombre', () => {
        const logo = {
            width: 8,
            height: 2,
            data: Buffer.from([0b10000001, 0b01111110]).toString('base64'),
        };
        const bytes = renderTicket(
            { business: { name: 'Aurora', logo }, total: '$ 10.000' },
            58,
        );
        // 8 puntos son 1 byte por fila, no 8.
        const header = indexOf(bytes, [
            ...RASTER, 0x01, 0x00, 0x02, 0x00,
        ]);
        const name = indexOf(bytes, Buffer.from('Aurora', 'latin1'));

        expect(header).toBeGreaterThan(-1);
        expect(name).toBeGreaterThan(header);
        expect(Array.from(bytes.slice(header + 8, header + 10))).toEqual([
            0b10000001, 0b01111110,
        ]);

        // Aire entre el logo y el nombre (ESC J): sin margen salían pegados.
        const gap = Buffer.from(bytes).indexOf(Buffer.from([0x1b, 0x4a]), header);

        expect(gap).toBeGreaterThan(header);
        expect(gap).toBeLessThan(name);
    });

    it('imprime el mensaje de arriba bajo el nombre', () => {
        const bytes = renderTicket(
            {
                business: {
                    name: 'Aurora',
                    header: 'NIT 900.123.456-7',
                },
                total: '$ 10.000',
            },
            58,
        );
        const output = Buffer.from(bytes).toString('latin1');
        const name = output.indexOf('Aurora');
        const header = output.indexOf('NIT 900.123.456-7');

        expect(header).toBeGreaterThan(name);
    });

    it('manda los bytes por fila en el comando raster', () => {
        const logo = {
            width: 16,
            height: 2,
            data: Buffer.from([0b10000000, 0b00000000, 0b00000001, 0b00000001]).toString('base64'),
        };
        const bytes = renderTicket(
            { business: { name: 'Aurora', logo }, total: '$ 10.000' },
            58,
        );
        // width 16 puntos son 2 bytes por fila, no 16.
        const header = indexOf(bytes, [...RASTER, 0x02, 0x00, 0x02, 0x00]);

        expect(header).toBeGreaterThan(-1);
        expect(Array.from(bytes.slice(header + 8, header + 12))).toEqual([
            0b10000000, 0b00000000, 0b00000001, 0b00000001,
        ]);
    });

    it('omite un logo con menos bytes de los que pide', () => {
        const bytes = renderTicket({
            business: {
                name: 'Aurora',
                logo: { width: 16, height: 2, data: Buffer.from([1]).toString('base64') },
            },
        });

        expect(indexOf(bytes, RASTER)).toBe(-1);
    });
});
