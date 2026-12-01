import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { normalizeWidth, type PrinterWidth } from './config';

export type JobStatus = 'queued' | 'ok' | 'error';

export type JobPayload = Record<string, unknown>;

export type PrintJob = {
    id: number;
    /** Clave de idempotencia del panel: evita imprimir dos veces al reintentar. */
    key: string | null;
    document: string;
    printer: string;
    printerName: string | null;
    width: PrinterWidth;
    payload: JobPayload | null;
    bytes: number;
    status: JobStatus;
    attempts: number;
    maxAttempts: number;
    error: string | null;
    createdAt: string;
    updatedAt: string;
    nextAttemptAt: string | null;
};

/** Trabajo sin el contenido: es lo que ve el panel. */
export type PublicJob = Omit<PrintJob, 'payload'>;

export type JobDraft = {
    document: string;
    printer: string;
    printerName: string | null;
    width: PrinterWidth;
    payload: JobPayload;
    /** Clave de idempotencia: el panel la manda y el agente no repite. */
    key?: string | null;
};

export type JobStats = {
    jobsToday: number;
    failedToday: number;
    lastJobAt: string | null;
    pending: number;
    retrying: number;
};

/** Intentos totales: el primero en linea y tres reintentos con espera. */
export const MAX_ATTEMPTS = 4;

/** Espera entre reintentos, en milisegundos. */
const BACKOFF_MS = [5_000, 30_000, 120_000, 600_000];

const MAX_FINISHED = 200;

function isoNow(now = Date.now()): string {
    return new Date(now).toISOString();
}

function toPublic(job: PrintJob): PublicJob {
    const { payload, ...rest } = job;

    return rest;
}

function isStatus(value: unknown): value is JobStatus {
    return value === 'queued' || value === 'ok' || value === 'error';
}

/**
 * Cola de impresion persistente.
 *
 * Los trabajos se guardan con su contenido para poder reintentarlos cuando la
 * impresora vuelve, incluso si el agente se reinicia entre medio. Si el
 * archivo no se puede escribir, la impresion sigue funcionando y la cola vive
 * solo en memoria.
 */
export class JobLog {
    private jobs: PrintJob[] = [];
    private nextId = 1;

    constructor(private readonly path: string | null = null) {
        if (this.path === null) {
            return;
        }

        try {
            this.restore(JSON.parse(readFileSync(this.path, 'utf8')));
        } catch {
            this.jobs = [];
        }
    }

    enqueue(draft: JobDraft): PrintJob {
        const key = draft.key ?? null;

        // Si el panel reintenta el mismo trabajo (la respuesta no llegó pero
        // el papel sí salió), no se imprime dos veces.
        if (key !== null) {
            const existing = this.jobs.find(
                (job) =>
                    job.key === key &&
                    (job.status === 'queued' || job.status === 'ok'),
            );

            if (existing !== undefined) {
                return existing;
            }
        }

        const { key: _draftKey, ...rest } = draft;
        const now = isoNow();
        const job: PrintJob = {
            ...rest,
            key,
            id: this.nextId++,
            bytes: 0,
            status: 'queued',
            attempts: 0,
            maxAttempts: MAX_ATTEMPTS,
            error: null,
            createdAt: now,
            updatedAt: now,
            nextAttemptAt: now,
        };

        this.jobs = [...this.jobs, job];
        this.prune();
        this.persist();

        return job;
    }

    get(id: number): PrintJob | undefined {
        return this.jobs.find((job) => job.id === id);
    }

    /** Trabajo sin el contenido, para devolverlo al panel. */
    publicJob(id: number): PublicJob | null {
        const job = this.get(id);

        return job === undefined ? null : toPublic(job);
    }

    /** Trabajos que ya toca intentar. */
    due(now = Date.now()): PrintJob[] {
        return this.jobs.filter((job) => {
            if (job.status !== 'queued') {
                return false;
            }

            return (
                job.nextAttemptAt === null ||
                Date.parse(job.nextAttemptAt) <= now
            );
        });
    }

    begin(id: number): PrintJob | null {
        const job = this.get(id);

        if (job === undefined) {
            return null;
        }

        job.attempts += 1;
        job.updatedAt = isoNow();
        this.persist();

        return job;
    }

    succeed(id: number, bytes: number): PrintJob | null {
        const job = this.get(id);

        if (job === undefined) {
            return null;
        }

        job.status = 'ok';
        job.bytes = bytes;
        job.error = null;
        job.nextAttemptAt = null;
        job.updatedAt = isoNow();
        this.persist();

        return job;
    }

    /**
     * Marca el intento como fallido: si quedan intentos vuelve a la cola con
     * espera creciente; si no, queda como error para reintentar a mano.
     */
    fail(id: number, error: string): PrintJob | null {
        const job = this.get(id);

        if (job === undefined) {
            return null;
        }

        job.error = error;
        job.updatedAt = isoNow();

        if (job.attempts >= job.maxAttempts) {
            job.status = 'error';
            job.nextAttemptAt = null;
        } else {
            const wait =
                BACKOFF_MS[Math.min(job.attempts - 1, BACKOFF_MS.length - 1)] ??
                BACKOFF_MS[BACKOFF_MS.length - 1] ??
                30_000;

            job.status = 'queued';
            job.nextAttemptAt = isoNow(Date.now() + wait);
        }

        this.persist();

        return job;
    }

    /** Vuelve a poner en cola un trabajo fallido, sin esperar. */
    retry(id: number): PrintJob | null {
        const job = this.get(id);

        if (job === undefined) {
            return null;
        }

        job.status = 'queued';
        job.attempts = 0;
        job.error = null;
        job.nextAttemptAt = isoNow();
        job.updatedAt = isoNow();
        this.persist();

        return job;
    }

    pending(): number {
        return this.jobs.filter((job) => job.status === 'queued').length;
    }

    recent(limit = 20): PublicJob[] {
        return [...this.jobs]
            .reverse()
            .slice(0, Math.max(1, Math.min(limit, 100)))
            .map(toPublic);
    }

    stats(): JobStats {
        const today = new Date().toISOString().slice(0, 10);
        const todays = this.jobs.filter(
            (job) => job.createdAt.slice(0, 10) === today,
        );
        const failed = this.jobs.filter(
            (job) =>
                job.status === 'error' && job.updatedAt.slice(0, 10) === today,
        );
        const queued = this.jobs.filter((job) => job.status === 'queued');

        return {
            jobsToday: todays.length,
            failedToday: failed.length,
            lastJobAt: this.jobs.at(-1)?.createdAt ?? null,
            pending: queued.length,
            retrying: queued.filter((job) => job.attempts > 0).length,
        };
    }

    private restore(parsed: unknown): void {
        if (!Array.isArray(parsed)) {
            return;
        }

        const jobs: PrintJob[] = [];

        for (const entry of parsed) {
            if (typeof entry !== 'object' || entry === null) {
                continue;
            }

            const job = entry as Partial<PrintJob>;

            if (typeof job.id !== 'number' || typeof job.document !== 'string') {
                continue;
            }

            const status = isStatus(job.status) ? job.status : 'ok';
            const createdAt =
                typeof job.createdAt === 'string' ? job.createdAt : isoNow();

            jobs.push({
                id: job.id,
                key: typeof job.key === 'string' ? job.key : null,
                document: job.document,
                printer: String(job.printer ?? ''),
                printerName:
                    typeof job.printerName === 'string'
                        ? job.printerName
                        : null,
                width: normalizeWidth(job.width),
                payload:
                    typeof job.payload === 'object' && job.payload !== null
                        ? (job.payload as JobPayload)
                        : null,
                bytes: typeof job.bytes === 'number' ? job.bytes : 0,
                status,
                attempts:
                    typeof job.attempts === 'number'
                        ? job.attempts
                        : status === 'queued'
                          ? 0
                          : 1,
                maxAttempts:
                    typeof job.maxAttempts === 'number'
                        ? job.maxAttempts
                        : MAX_ATTEMPTS,
                error: typeof job.error === 'string' ? job.error : null,
                createdAt,
                updatedAt:
                    typeof job.updatedAt === 'string'
                        ? job.updatedAt
                        : createdAt,
                nextAttemptAt:
                    typeof job.nextAttemptAt === 'string'
                        ? job.nextAttemptAt
                        : null,
            });
        }

        this.jobs = jobs;
        this.nextId = jobs.reduce((max, job) => Math.max(max, job.id), 0) + 1;
    }

    /** Conserva toda la cola y el historial reciente. */
    private prune(): void {
        const queued = this.jobs.filter((job) => job.status === 'queued');
        const finished = this.jobs
            .filter((job) => job.status !== 'queued')
            .slice(-MAX_FINISHED);

        this.jobs = [...finished, ...queued].sort((left, right) => left.id - right.id);
    }

    private persist(): void {
        if (this.path === null) {
            return;
        }

        void writeFile(this.path, `${JSON.stringify(this.jobs, null, 2)}\n`, {
            mode: 0o600,
        }).catch(() => undefined);
    }
}