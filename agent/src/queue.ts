import type { AgentConfig, PrinterConfig, PrinterDocument } from './config';
import { renderDocument, type DocumentKind } from './escpos';
import { JobLog, type JobDraft, type PrintJob } from './jobs';
import { sendBytes } from './transport';

function isDocumentKind(value: string): value is DocumentKind {
    return value === 'ticket' || value === 'label' || value === 'command';
}

/**
 * Procesa la cola de impresion.
 *
 * Cada intento renderiza el documento guardado y lo manda a la impresora. Si
 * falla, `JobLog` decide si se reintenta con espera o queda como error. La
 * cola se revisa cada segundo y los trabajos pendientes sobreviven al reinicio
 * del agente.
 */
export class PrintQueue {
    private timer: ReturnType<typeof setInterval> | null = null;
    private readonly inFlight = new Set<number>();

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

    /** Imprime todos los trabajos cuya espera ya vencio. */
    async tick(): Promise<void> {
        for (const job of this.jobs.due()) {
            await this.attempt(job.id);
        }
    }

    /**
     * Intenta un trabajo ahora. Devuelve el trabajo actualizado, o null si no
     * existe. Si ya se esta imprimiendo en otro intento, no lo duplica.
     */
    async attempt(id: number): Promise<PrintJob | null> {
        const current = this.jobs.get(id);

        if (current === undefined) {
            return null;
        }

        if (this.inFlight.has(id)) {
            return current;
        }

        if (current.status !== 'queued') {
            return current;
        }

        this.inFlight.add(id);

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
            this.inFlight.delete(id);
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
}