import type { AgentConfig, PrinterConfig, PrinterDocument } from './config';
import { renderDocument, type DocumentKind } from './escpos';
import { JobLog, type JobDraft, type PrintJob } from './jobs';
import { sendBytes } from './transport';

function isDocumentKind(value: string): value is DocumentKind {
    return value === 'ticket' || value === 'label' || value === 'command';
}

/**
 * Pausa entre dos trabajos seguidos a la misma impresora.
 *
 * La térmica necesita unos milisegundos después del corte: si el `ESC @` y la
 * cabecera del trabajo siguiente llegan mientras la cuchilla se mueve, la
 * impresora descarta el arranque del stream y el papel sale sin cabecera.
 */
const SETTLE_MS = 350;

/**
 * Procesa la cola de impresión.
 *
 * Cada intento renderiza el documento guardado y lo manda a la impresora. Si
 * falla, `JobLog` decide si se reintenta con espera o queda como error.
 *
 * Los trabajos de una misma impresora se imprimen **de uno en uno y en orden**:
 * dos envíos simultáneos (cuatro comandas seguidas desde cocina) mezclaban sus
 * bytes en la misma térmica y una cabecera terminaba dentro del otro ticket.
 * La cola se revisa cada segundo y los trabajos pendientes sobreviven al
 * reinicio del agente.
 */
export class PrintQueue {
    private timer: ReturnType<typeof setInterval> | null = null;
    private ticking = false;
    private readonly running = new Set<number>();
    private readonly chains = new Map<string, Promise<void>>();

    constructor(
        private readonly config: AgentConfig,
        private readonly jobs: JobLog,
        private readonly intervalMs = 1000,
    ) {}

    start(): void {
        if (this.timer !== null) {
            return;
        }

        this.timer = setInterval(() => {
            void this.tick();
        }, this.intervalMs);

        // En Bun, el timer del agente no debe impedir que el proceso cierre.
        this.timer.unref?.();
    }

    stop(): void {
        if (this.timer === null) {
            return;
        }

        clearInterval(this.timer);
        this.timer = null;
    }

    enqueue(draft: JobDraft): PrintJob {
        return this.jobs.enqueue(draft);
    }

    retry(id: number): PrintJob | null {
        return this.jobs.retry(id);
    }

    /** Trabajos que se están imprimiendo ahora mismo. */
    get active(): number {
        return this.running.size;
    }

    /** Imprime todos los trabajos cuya espera ya venció. */
    async tick(): Promise<void> {
        if (this.ticking) {
            return;
        }

        this.ticking = true;

        try {
            for (const job of this.jobs.due()) {
                await this.attempt(job.id);
            }
        } finally {
            this.ticking = false;
        }
    }

    /**
     * Intenta un trabajo ahora. Devuelve el trabajo actualizado, o null si no
     * existe. Si ya se está imprimiendo en otro intento, no lo duplica.
     */
    async attempt(id: number): Promise<PrintJob | null> {
        const current = this.jobs.get(id);

        if (current === undefined) {
            return null;
        }

        if (current.status !== 'queued') {
            return current;
        }

        if (this.running.has(id)) {
            return current;
        }

        // El turno es por impresora física: dos ids distintos (la ruta
        // configurada y `system:`) pueden apuntar a la misma térmica y, si se
        // serializara por id, sus bytes se mezclarían.
        return this.serialize(this.deviceKey(current.printer), () => this.run(id));
    }

    private async run(id: number): Promise<PrintJob | null> {
        const queued = this.jobs.get(id);

        if (queued === undefined) {
            return null;
        }

        // Mientras esperaba su turno otro intento ya lo imprimió.
        if (queued.status !== 'queued' || this.running.has(id)) {
            return queued;
        }

        this.running.add(id);

        try {
            const job = this.jobs.begin(id);

            if (job === null) {
                return null;
            }

            if (job.payload === null) {
                return this.jobs.fail(id, 'El trabajo no tiene contenido para imprimir');
            }

            if (!isDocumentKind(job.document)) {
                return this.jobs.fail(id, `Documento desconocido: ${job.document}`);
            }

            const target = this.target(job);

            if (target === null) {
                return this.jobs.fail(
                    id,
                    'La impresora asignada ya no esta disponible en esta caja',
                );
            }

            const bytes = renderDocument(job.document, job.payload, job.width);

            await sendBytes(target, bytes);

            return this.jobs.succeed(id, bytes.length);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);

            return this.jobs.fail(id, message);
        } finally {
            this.running.delete(id);
        }
    }

    private target(job: PrintJob): PrinterConfig | null {
        const configured = this.config.printers.find(
            (printer) => printer.id === job.printer,
        );

        if (configured !== undefined) {
            return configured;
        }

        if (!job.printer.startsWith('system:')) {
            return null;
        }

        const name = job.printer.slice('system:'.length).trim();

        if (name === '') {
            return null;
        }

        return {
            id: job.printer,
            name: job.printerName ?? name,
            document: job.document as PrinterDocument,
            width: job.width,
            transport: { type: 'spool', queue: name },
        };
    }

    /**
     * Impresora física detrás de un id. La misma térmica puede pedirse por su
     * nombre configurado o como `system:NOMBRE`; ambas rutas comparten cola.
     */
    private deviceKey(printer: string): string {
        const configured = this.config.printers.find(
            (item) => item.id === printer,
        );

        if (configured !== undefined) {
            return transportKey(configured.transport);
        }

        if (printer.startsWith('system:')) {
            return `spool:${printer.slice('system:'.length).trim()}`;
        }

        return printer;
    }

    /**
     * Encola una tarea detrás de las anteriores de la misma impresora. La
     * cadena nunca se rompe: un trabajo que falla no cancela a los siguientes.
     */
    private serialize<T>(printer: string, task: () => Promise<T>): Promise<T> {
        const previous = this.chains.get(printer) ?? Promise.resolve();
        const run = previous.then(task, task);
        const settled = run.then(
            () => undefined,
            () => undefined,
        );
        const tail = settled.then(() => pause());

        this.chains.set(printer, tail);

        void tail.then(() => {
            if (this.chains.get(printer) === tail) {
                this.chains.delete(printer);
            }
        });

        return run;
    }
}

/** Identifica el destino físico, no el nombre con el que se pidió. */
function transportKey(transport: PrinterConfig['transport']): string {
    switch (transport.type) {
        case 'tcp':
            return `tcp:${transport.host}:${transport.port ?? 9100}`;
        case 'spool':
            return `spool:${transport.queue}`;
        case 'file':
            return `file:${transport.path}`;
    }
}

/** Espera entre trabajos seguidos a la misma impresora. */
function pause(): Promise<void> {
    return new Promise((resolve) => {
        const timer = setTimeout(resolve, SETTLE_MS);

        timer.unref?.();
    });
}
