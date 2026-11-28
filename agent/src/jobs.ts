import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';

export type PrintJob = {
    id: number;
    document: string;
    printer: string;
    printerName: string | null;
    bytes: number;
    status: 'ok' | 'error';
    error: string | null;
    createdAt: string;
};

export type JobDraft = Omit<PrintJob, 'id' | 'createdAt'>;

export type JobStats = {
    jobsToday: number;
    failedToday: number;
    lastJobAt: string | null;
    pending: number;
};

const MAX_JOBS = 200;

/**
 * Historial corto de trabajos para la cola y el diagnostico del panel.
 *
 * Vive junto a la configuracion del agente; si el archivo no se puede
 * escribir, la impresion sigue funcionando y el historial queda en memoria.
 */
export class JobLog {
    private jobs: PrintJob[] = [];
    private nextId = 1;

    constructor(private readonly path: string | null = null) {
        if (this.path === null) {
            return;
        }

        try {
            const parsed: unknown = JSON.parse(readFileSync(this.path, 'utf8'));

            if (Array.isArray(parsed)) {
                this.jobs = parsed.filter((job): job is PrintJob => {
                    return (
                        typeof job === 'object' &&
                        job !== null &&
                        typeof (job as PrintJob).id === 'number' &&
                        typeof (job as PrintJob).document === 'string'
                    );
                });
                this.nextId =
                    this.jobs.reduce((max, job) => Math.max(max, job.id), 0) + 1;
            }
        } catch {
            this.jobs = [];
        }
    }

    record(draft: JobDraft): PrintJob {
        const job: PrintJob = {
            ...draft,
            id: this.nextId++,
            createdAt: new Date().toISOString(),
        };

        this.jobs = [...this.jobs, job].slice(-MAX_JOBS);
        this.persist();

        return job;
    }

    recent(limit = 20): PrintJob[] {
        return [...this.jobs].reverse().slice(0, Math.max(1, Math.min(limit, 100)));
    }

    stats(): JobStats {
        const today = new Date().toISOString().slice(0, 10);
        const todays = this.jobs.filter((job) => job.createdAt.slice(0, 10) === today);
        const failed = todays.filter((job) => job.status === 'error');

        return {
            jobsToday: todays.length,
            failedToday: failed.length,
            lastJobAt: this.jobs.at(-1)?.createdAt ?? null,
            // v1 imprime en linea; la cola offline llega con el siguiente corte.
            pending: 0,
        };
    }

    private persist(): void {
        if (this.path === null) {
            return;
        }

        void writeFile(
            this.path,
            `${JSON.stringify(this.jobs, null, 2)}\n`,
            { mode: 0o600 },
        ).catch(() => undefined);
    }
}