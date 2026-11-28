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
};

export type LabelPayload = {
    name: string;
    price?: string | null;
    sku?: string | null;
    code?: string | null;
};

export type CommandPayload = {
    tab?: string | null;
    table?: string | null;
    openedBy?: string | null;
    time?: string | null;
    note?: string | null;
    items?: { name: string; quantity: number; note?: string | null }[];
};

export type DocumentKind = 'ticket' | 'label' | 'command';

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

export function columnsFor(width: 58 | 80): number {
    return width === 80 ? 48 : 32;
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

    cut(): this {
        return this.raw(0x1d, 0x56, 0x42, 0x00);
    }

    drawer(): this {
        return this.raw(0x1b, 0x70, 0x00, 0x19, 0xfa);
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
        for (const line of wrapText(text, this.cols - prefix.length)) {
            this.text(`${prefix}${line}`);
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

    if (business?.name) {
        printer.bold().double().text(toPrinterText(business.name)).double(false).bold(false);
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

export function renderTicket(payload: TicketPayload, width: 58 | 80 = 58): Uint8Array {
    const cols = columnsFor(width);
    const printer = new EscPos(cols);
    const items = payload.items ?? [];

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
        printer.bold().double();
        printer.line('TOTAL', payload.total);
        printer.double(false).bold(false);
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

    if (payload.openDrawer) {
        printer.drawer();
    }

    return printer.cut().toBytes();
}

export function renderLabel(payload: LabelPayload, width: 58 | 80 = 58): Uint8Array {
    const printer = new EscPos(columnsFor(width));

    printer.center();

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

export function renderCommand(payload: CommandPayload, width: 58 | 80 = 80): Uint8Array {
    const printer = new EscPos(columnsFor(width));

    printer.center().bold().double().text('COMANDA').double(false).bold(false);

    for (const line of [payload.tab, payload.table, payload.openedBy]) {
        if (line) {
            printer.text(toPrinterText(line));
        }
    }

    if (payload.time) {
        printer.text(toPrinterText(payload.time));
    }

    printer.center(false).rule();

    for (const item of payload.items ?? []) {
        printer.bold();

        for (const line of wrapText(`${item.quantity}x ${item.name}`, columnsFor(width))) {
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

export function renderDocument(
    document: DocumentKind,
    payload: unknown,
    width: 58 | 80 = 58,
): Uint8Array {
    if (document === 'ticket') {
        return renderTicket(payload as TicketPayload, width);
    }

    if (document === 'label') {
        return renderLabel(payload as LabelPayload, width);
    }

    return renderCommand(payload as CommandPayload, width);
}
