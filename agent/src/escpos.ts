import type { PrinterWidth } from './config';

/**
 * Render de tickets en ESC/POS.
 *
 * El navegador manda datos ya formateados (textos y totales); el agente solo
 * compone las líneas, cambia el tamaño y corta el papel. Se transliteran los
 * acentos porque las térmicas arrancan en una página de códigos distinta y un
 * ticket con caracteres raros es peor que uno sin tildes.
 */

export type TicketItem = {
    name: string;
    quantity: number;
    unitPrice?: string | null;
    total?: string | null;
    note?: string | null;
};

export type TicketPayload = {
    business?: {
        name?: string | null;
        address?: string | null;
        city?: string | null;
        phone?: string | null;
        schedule?: string | null;
        /** Línea corta antes de los datos (NIT, mensaje del negocio). */
        header?: string | null;
        /** Logo ya convertido a una tinta: ancho y alto en puntos. */
        logo?: { width: number; height: number; data: string } | null;
    } | null;
    number?: string | null;
    date?: string | null;
    seller?: string | null;
    customer?: string | null;
    payment?: string | null;
    status?: string | null;
    items?: TicketItem[];
    subtotal?: string | null;
    discount?: string | null;
    total?: string | null;
    cashReceived?: string | null;
    change?: string | null;
    notes?: string | null;
    points?: number | null;
    footer?: string | null;
    openDrawer?: boolean;
    /** Líneas en blanco extra antes de la cabecera (config del negocio). */
    feedBefore?: number | null;
    /** Líneas en blanco extra después del pie, antes del corte. */
    feedAfter?: number | null;
};

export type LabelPayload = {
    name: string;
    price?: string | null;
    sku?: string | null;
    code?: string | null;
};

export type CommandPayload = {
    // Cabecera del negocio: sin esto la comanda salía solo con la mesa y el
    // mesero, y en cocina no se sabía de qué sucursal venía el papel.
    business?: TicketPayload['business'];
    station?: string | null;
    tab?: string | null;
    table?: string | null;
    openedBy?: string | null;
    time?: string | null;
    note?: string | null;
    items?: { name: string; quantity: number; note?: string | null }[];
};

export type DocumentKind = 'ticket' | 'label' | 'command';

/** Puntos por milímetro de las térmicas de 58/80 mm (203 ppp). */
const DOTS_PER_MM = 8;

/**
 * Margen superior antes de la cabecera. La cuchilla de algunas térmicas queda
 * más abajo que el cabezal; un poco de papel en blanco evita que el nombre del
 * negocio salga pegado al borde.
 */
const TOP_MARGIN_MM = 6;

/**
 * Relleno sacrificial al inicio del stream.
 *
 * Las térmicas USB baratas (Caysn/JP-58H y clones) descartan el primer
 * paquete de 64 bytes cuando el trabajo llega mientras siguen ocupadas. El
 * ticket empezaba justo ahí y se perdía la cabecera: nombre, dirección y
 * ciudad desaparecían y la primera línea impresa era el final del teléfono.
 * Se anteponen 256 bytes de `ESC @` (reinicios que no imprimen nada): si la
 * impresora los descarta, no se pierde contenido; si no los descarta, solo
 * reinician el formato que igual se reinicia al empezar el documento.
 */
const PRELUDE_BYTES = 256;

/** En etiquetas de 25 mm un margen de ticket se comería media etiqueta. */
const LABEL_TOP_MARGIN_MM = 6;

/** Tope de las líneas extra configurables: más que esto es papel tirado. */
const MAX_EXTRA_FEED = 8;

/**
 * Aire entre el logo y el nombre del negocio. El raster termina en el borde
 * de la tinta y el texto arranca en la línea siguiente, así que sin este
 * margen el nombre salía pegado al logo.
 */
const LOGO_GAP_MM = 4;

/**
 * Líneas extra del negocio. Un valor ausente, raro o fuera de rango se trata
 * como 0 para que un ticket viejo o un agente desactualizado imprima igual.
 */
function extraFeed(value: number | null | undefined): number {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
        return 0;
    }

    return Math.min(Math.max(Math.trunc(value), 0), MAX_EXTRA_FEED);
}

const SPECIAL: Record<string, string> = {
    '€': 'EUR',
    '—': '-',
    '–': '-',
    '“': '"',
    '”': '"',
    '‘': "'",
    '’': "'",
    '×': 'x',
    '·': '-',
    '¿': '?',
    '¡': '!',
};

/**
 * Deja solo ASCII imprimible: la térmica no necesita elegir página de códigos
 * y el ticket se ve igual en cualquier marca.
 */
export function toPrinterText(input: string): string {
    return input
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .split('')
        .map((char) => SPECIAL[char] ?? char)
        .map((char) => (char.charCodeAt(0) >= 0x20 && char.charCodeAt(0) <= 0x7e) ? char : ' ')
        .join('')
        .replace(/[ \t]+/g, ' ')
        .trimEnd();
}

export function columnsFor(width: PrinterWidth): number {
    switch (width) {
        case 110:
            return 64;
        case 80:
            return 48;
        case 76:
            return 42;
        default:
            return 32;
    }
}

export function wrapText(text: string, cols: number): string[] {
    const clean = toPrinterText(text);
    const words = clean.split(/\s+/).filter((word) => word !== '');

    if (words.length === 0) {
        return [''];
    }

    const lines: string[] = [];
    let current = '';

    for (const word of words) {
        if (word.length > cols) {
            if (current !== '') {
                lines.push(current);
                current = '';
            }

            for (let index = 0; index < word.length; index += cols) {
                lines.push(word.slice(index, index + cols));
            }

            continue;
        }

        const candidate = current === '' ? word : `${current} ${word}`;

        if (candidate.length > cols) {
            lines.push(current);
            current = word;
        } else {
            current = candidate;
        }
    }

    if (current !== '') {
        lines.push(current);
    }

    return lines.length > 0 ? lines : [''];
}

class EscPos {
    private readonly bytes: number[] = [];

    constructor(private readonly cols: number) {
        this.raw(0x1b, 0x40);
    }

    raw(...values: number[]): this {
        this.bytes.push(...values);

        return this;
    }

    text(line = ''): this {
        this.raw(...Buffer.from(`${line}\n`, 'ascii'));

        return this;
    }

    center(on = true): this {
        return this.raw(0x1b, 0x61, on ? 1 : 0);
    }

    bold(on = true): this {
        return this.raw(0x1b, 0x45, on ? 1 : 0);
    }

    double(on = true): this {
        return this.raw(0x1d, 0x21, on ? 0x11 : 0x00);
    }

    feed(lines = 1): this {
        return this.raw(0x1b, 0x64, Math.min(Math.max(lines, 0), 8));
    }

    /**
     * Avance de papel exacto en milímetros (ESC J). La altura de línea cambia
     * entre térmicas, así que el margen no se puede medir en líneas si se
     * quiere cubrir siempre la distancia hasta la cuchilla.
     */
    feedMm(millimeters: number): this {
        const dots = Math.round(
            Math.min(Math.max(millimeters, 0), 30) * DOTS_PER_MM,
        );

        return dots > 0 ? this.raw(0x1b, 0x4a, Math.min(dots, 255)) : this;
    }

    cut(): this {
        return this.raw(0x1d, 0x56, 0x42, 0x00);
    }

    drawer(): this {
        return this.raw(0x1b, 0x70, 0x00, 0x19, 0xfa);
    }

    /**
     * Imagen de una tinta (GS v 0). Los bytes llegan ya empaquetados desde el
     * servidor: el agente no decodifica PNG ni SVG.
     */
    image(width: number, height: number, data: string): this {
        const bytes = Buffer.from(data, 'base64');

        // GS v 0 pide BYTES por fila, no puntos. Con el ancho en puntos la
        // térmica leía ocho filas como una sola y el logo salía en blanco o
        // como una banda negra.
        const rowBytes = Math.ceil(width / 8);
        const expected = rowBytes * height;

        // Un logo con bits de menos imprimiría basura: se omite.
        if (width < 1 || height < 1 || bytes.length < expected) {
            return this;
        }

        return this.raw(
            0x1d, 0x76, 0x30, 0x00,
            rowBytes & 0xff, (rowBytes >> 8) & 0xff,
            height & 0xff, (height >> 8) & 0xff,
        ).raw(...bytes.subarray(0, expected));
    }

    line(left: string, right: string): this {
        const rightText = toPrinterText(right);
        const leftText = toPrinterText(left);
        const available = Math.max(0, this.cols - rightText.length - 1);
        const clipped =
            leftText.length > available ? leftText.slice(0, available) : leftText;
        const padding = Math.max(
            1,
            this.cols - clipped.length - rightText.length,
        );

        return this.text(`${clipped}${' '.repeat(padding)}${rightText}`);
    }

    paragraphs(text: string, prefix = ''): this {
        // Cada salto de línea es una entrada de la lista: el resumen manda
        // "tickets / anuladas / devuelto / top" en líneas separadas y antes
        // se unían en un párrafo corrido.
        for (const block of text.split(/\r?\n/)) {
            for (const line of wrapText(block, this.cols - prefix.length)) {
                this.text(`${prefix}${line}`);
            }
        }

        return this;
    }

    rule(): this {
        return this.text('-'.repeat(this.cols));
    }

    toBytes(): Uint8Array {
        return Uint8Array.from(this.bytes);
    }
}

function renderHeader(printer: EscPos, business: TicketPayload['business']): void {
    printer.center();

    if (business?.logo) {
        printer
            .image(business.logo.width, business.logo.height, business.logo.data)
            .feedMm(LOGO_GAP_MM)
            .feed(1);
    }

    if (business?.name) {
        printer.bold().double().text(toPrinterText(business.name)).double(false).bold(false);
    }

    if (business?.header) {
        printer.paragraphs(business.header);
    }

    for (const line of [business?.address, business?.city, business?.phone, business?.schedule]) {
        if (line) {
            printer.paragraphs(line);
        }
    }

    printer.center(false);
}

function renderItems(printer: EscPos, items: TicketItem[], cols: number): void {
    for (const item of items) {
        printer.bold();

        for (const line of wrapText(item.name, cols)) {
            printer.text(line);
        }

        printer.bold(false);

        const quantity = `${item.quantity} x ${item.unitPrice ?? ''}`.trim();

        if (item.total) {
            printer.line(quantity, item.total);
        } else if (item.unitPrice) {
            printer.text(quantity);
        }

        if (item.note) {
            printer.paragraphs(item.note, '  ');
        }
    }
}

export function renderTicket(payload: TicketPayload, width: PrinterWidth = 58): Uint8Array {
    const cols = columnsFor(width);
    const printer = new EscPos(cols);
    const items = payload.items ?? [];

    // Margen superior: si el ticket anterior se cortó justo aquí, el encabezado
    // de este quedaba debajo de la cuchilla y salía incompleto.
    printer.feedMm(TOP_MARGIN_MM).feed(extraFeed(payload.feedBefore));
    renderHeader(printer, payload.business);
    printer.rule();

    if (payload.number) {
        printer.line('Ticket', payload.number);
    }

    if (payload.date) {
        printer.line('Fecha', payload.date);
    }

    if (payload.seller) {
        printer.line('Atendio', payload.seller);
    }

    if (payload.customer) {
        printer.line('Cliente', payload.customer);
    }

    if (payload.payment) {
        printer.line('Pago', payload.payment);
    }

    if (payload.status) {
        printer.line('Estado', payload.status);
    }

    printer.rule();
    renderItems(printer, items, cols);
    printer.rule();

    if (payload.subtotal) {
        printer.line('Subtotal', payload.subtotal);
    }

    if (payload.discount) {
        printer.line('Descuento', payload.discount);
    }

    if (payload.total) {
        // El total va en negrita a tamaño normal, en una sola línea. A doble
        // ancho se partía en térmicas de 58 mm y se veía colapsado.
        const amount = toPrinterText(payload.total);

        printer.bold();

        if (amount.length + 6 <= cols) {
            printer.line('TOTAL', amount);
        } else {
            printer.text('TOTAL');
            printer.paragraphs(amount);
        }

        printer.bold(false);
    }

    if (payload.cashReceived) {
        printer.line('Recibido', payload.cashReceived);
    }

    if (payload.change) {
        printer.line('Cambio', payload.change);
    }

    if (payload.notes) {
        printer.rule();
        printer.paragraphs(payload.notes);
    }

    if (typeof payload.points === 'number' && payload.points >= 0) {
        printer.rule();
        printer.line('Puntos', String(payload.points));
    }

    printer.feed().center();

    if (payload.footer) {
        printer.paragraphs(payload.footer);
    }

    printer.text('Storely').center(false);
    printer.feed(3);

    const feedAfter = extraFeed(payload.feedAfter);

    if (feedAfter > 0) {
        printer.feed(feedAfter);
    }

    if (payload.openDrawer) {
        printer.drawer();
    }

    return printer.cut().toBytes();
}

export function renderLabel(payload: LabelPayload, width: PrinterWidth = 58): Uint8Array {
    const printer = new EscPos(columnsFor(width));

    // Misma razón que en el ticket: el corte anterior deja el borde del papel
    // justo en la cuchilla y la primera línea sale a medias.
    printer.feedMm(LABEL_TOP_MARGIN_MM).center();

    for (const line of wrapText(payload.name, columnsFor(width))) {
        printer.bold().text(line);
    }

    printer.bold(false);

    if (payload.price) {
        printer.double().text(toPrinterText(payload.price)).double(false);
    }

    if (payload.sku) {
        printer.text(toPrinterText(payload.sku));
    }

    if (payload.code) {
        printer.text(toPrinterText(payload.code));
    }

    printer.center(false).feed(2);

    return printer.cut().toBytes();
}

export function renderCommand(payload: CommandPayload, width: PrinterWidth = 80): Uint8Array {
    const cols = columnsFor(width);
    const printer = new EscPos(cols);

    // Sin este margen la comanda se imprimía pegada al corte anterior y la
    // cabecera (negocio y sucursal) salía cortada o directamente en blanco.
    printer.feedMm(TOP_MARGIN_MM);
    renderHeader(printer, payload.business);

    printer.center().bold().text('COMANDA').bold(false);

    for (const line of [payload.station, payload.tab, payload.table, payload.openedBy]) {
        if (line) {
            printer.paragraphs(line);
        }
    }

    if (payload.time) {
        printer.text(toPrinterText(payload.time));
    }

    printer.center(false).rule();

    for (const item of payload.items ?? []) {
        printer.bold();

        for (const line of wrapText(`${item.quantity}x ${item.name}`, cols)) {
            printer.text(line);
        }

        printer.bold(false);

        if (item.note) {
            printer.paragraphs(item.note, '  ');
        }
    }

    printer.rule();

    if (payload.note) {
        printer.paragraphs(payload.note);
    }

    printer.feed(3);

    return printer.cut().toBytes();
}

function withPrelude(bytes: Uint8Array): Uint8Array {
    const output = new Uint8Array(PRELUDE_BYTES + bytes.length);

    for (let offset = 0; offset < PRELUDE_BYTES; offset += 2) {
        output[offset] = 0x1b;
        output[offset + 1] = 0x40;
    }

    output.set(bytes, PRELUDE_BYTES);

    return output;
}

export function renderDocument(
    document: DocumentKind,
    payload: unknown,
    width: PrinterWidth = 58,
): Uint8Array {
    const bytes =
        document === 'ticket'
            ? renderTicket(payload as TicketPayload, width)
            : document === 'label'
              ? renderLabel(payload as LabelPayload, width)
              : renderCommand(payload as CommandPayload, width);

    return withPrelude(bytes);
}
