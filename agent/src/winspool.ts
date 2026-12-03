import { unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Impresión RAW en Windows.
 *
 * `lp` no existe y copiar bytes al share no funciona con todas las colas: se
 * usa winspool.drv (la misma API del spooler) desde PowerShell, así el trabajo
 * llega a la térmica como ESC/POS sin pasar por un driver gráfico.
 *
 * Arrancar PowerShell y compilar el C# con `Add-Type` en cada trabajo costaba
 * entre uno y tres segundos por ticket: cuatro comandas seguidas tardaban casi
 * diez segundos y el navegador cortaba la petición a los cinco, dejando el
 * trabajo «fallido» cuando en realidad ya iba camino de la impresora.
 *
 * Ahora hay **un** proceso PowerShell por instalación: compila el C# una vez y
 * recibe cada trabajo por stdin (base64), de modo que un ticket cuesta
 * milisegundos. Si ese proceso no arranca, se usa el camino anterior (un
 * proceso por trabajo) para no perder la impresión nunca.
 */

const CSHARP = `using System;
using System.IO;
using System.Runtime.InteropServices;

public class StorelyRawPrinter {
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    public class DOCINFOA {
        [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
        [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile;
        [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
    }

    [DllImport("winspool.drv", EntryPoint = "OpenPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool OpenPrinter(string src, out IntPtr hPrinter, IntPtr pd);

    [DllImport("winspool.drv", EntryPoint = "ClosePrinter", SetLastError = true)]
    public static extern bool ClosePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "StartDocPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
    public static extern bool StartDocPrinter(IntPtr hPrinter, int level, [In, MarshalAs(UnmanagedType.LPStruct)] DOCINFOA di);

    [DllImport("winspool.drv", EntryPoint = "EndDocPrinter", SetLastError = true)]
    public static extern bool EndDocPrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "StartPagePrinter", SetLastError = true)]
    public static extern bool StartPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "EndPagePrinter", SetLastError = true)]
    public static extern bool EndPagePrinter(IntPtr hPrinter);

    [DllImport("winspool.drv", EntryPoint = "WritePrinter", SetLastError = true)]
    public static extern bool WritePrinter(IntPtr hPrinter, IntPtr pBytes, int dwCount, out int dwWritten);

    public static bool SendBytes(string printer, byte[] bytes) {
        IntPtr handle;
        if (!OpenPrinter(printer, out handle, IntPtr.Zero)) return false;

        var info = new DOCINFOA();
        info.pDocName = "Storely";
        info.pDataType = "RAW";

        bool ok = StartDocPrinter(handle, 1, info) && StartPagePrinter(handle);

        if (ok) {
            IntPtr memory = Marshal.AllocCoTaskMem(bytes.Length);
            Marshal.Copy(bytes, 0, memory, bytes.Length);
            int written;
            ok = WritePrinter(handle, memory, bytes.Length, out written);
            Marshal.FreeCoTaskMem(memory);
            EndPagePrinter(handle);
        }

        EndDocPrinter(handle);
        ClosePrinter(handle);

        return ok;
    }

    public static bool SendFile(string printer, string file) {
        return SendBytes(printer, File.ReadAllBytes(file));
    }
}`;

/** Proceso que vive mientras el agente está abierto y recibe trabajos por stdin. */
const WORKER = `$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false
$code = @"
${CSHARP}
"@
Add-Type -TypeDefinition $code -Language CSharp
[Console]::Out.WriteLine('READY')
[Console]::Out.Flush()
while ($null -ne ($line = [Console]::In.ReadLine())) {
    $line = $line.Trim()
    if ($line.Length -eq 0) { continue }
    $parts = $line.Split([char]9)
    if ($parts.Length -ne 2) {
        [Console]::Out.WriteLine('ERR formato de trabajo invalido')
        [Console]::Out.Flush()
        continue
    }
    try {
        $name = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($parts[0]))
        $bytes = [Convert]::FromBase64String($parts[1])
        $ok = [StorelyRawPrinter]::SendBytes($name, $bytes)
        if ($ok) {
            [Console]::Out.WriteLine('OK')
        } else {
            [Console]::Out.WriteLine('ERR la cola no acepto el trabajo')
        }
    } catch {
        [Console]::Out.WriteLine('ERR ' + $_.Exception.Message)
    }
    [Console]::Out.Flush()
}`;

/** Camino de respaldo: un proceso por trabajo, como antes. */
const ONESHOT = `param([string]$PrinterName, [string]$FilePath)
$ErrorActionPreference = 'Stop'
$code = @"
${CSHARP}
"@
Add-Type -TypeDefinition $code -Language CSharp
if (-not [StorelyRawPrinter]::SendFile($PrinterName, $FilePath)) { exit 1 }`;

/** El worker no se pudo abrir: se puede reintentar por el camino de respaldo. */
class WorkerUnavailable extends Error {
    constructor(message: string) {
        super(message);
        this.name = 'WorkerUnavailable';
    }
}

type Subprocess = ReturnType<typeof Bun.spawn>;

type Pending = {
    resolve: () => void;
    reject: (error: Error) => void;
    timer: ReturnType<typeof setTimeout>;
};

const READY_TIMEOUT_MS = 12_000;
const JOB_TIMEOUT_MS = 25_000;

function toBase64(value: string | Uint8Array): string {
    return Buffer.from(value).toString('base64');
}

/**
 * Worker de PowerShell con C# ya compilado.
 *
 * Un trabajo en vuelo a la vez: el spooler de Windows ya ordena por cola y así
 * el agente no compite consigo mismo.
 */
class RawWorker {
    private proc: Subprocess | null = null;
    private starting: Promise<void> | null = null;
    private settleReady: ((error?: Error) => void) | null = null;
    private buffer = '';
    private ready = false;
    private readonly waiters: Pending[] = [];

    async warmUp(): Promise<void> {
        await this.start();
    }

    async print(printer: string, data: Uint8Array): Promise<void> {
        const proc = await this.start();
        const stdin = proc.stdin as unknown as {
            write(chunk: string): unknown;
            flush(): unknown;
        };

        const done = new Promise<void>((resolve, reject) => {
            const timer = setTimeout(() => {
                this.drop();
                reject(new Error('La impresora no respondio a tiempo'));
            }, JOB_TIMEOUT_MS);

            this.waiters.push({ resolve, reject, timer });
        });

        try {
            stdin.write(`${toBase64(printer)}\t${toBase64(data)}\n`);
            await stdin.flush();
        } catch {
            this.drop();

            throw new WorkerUnavailable('El proceso de impresion se cerro');
        }

        return done;
    }

    private async start(): Promise<Subprocess> {
        if (this.proc !== null && this.ready) {
            return this.proc;
        }

        if (this.starting === null) {
            this.starting = this.spawn();
        }

        try {
            await this.starting;
        } finally {
            this.starting = null;
        }

        if (this.proc === null) {
            throw new WorkerUnavailable('No se pudo abrir el proceso de impresion');
        }

        return this.proc;
    }

    private async spawn(): Promise<void> {
        const script = join(tmpdir(), 'storely-agent-raw.ps1');

        try {
            await writeFile(script, WORKER, 'utf8');
        } catch {
            throw new WorkerUnavailable('No se pudo escribir el script de impresion');
        }

        let proc: Subprocess;

        try {
            proc = Bun.spawn(
                [
                    'powershell',
                    '-NoProfile',
                    '-ExecutionPolicy',
                    'Bypass',
                    '-File',
                    script,
                ],
                {
                    stdin: 'pipe',
                    stdout: 'pipe',
                    stderr: 'ignore',
                    // El agente corre sin consola: sin esto Windows abre una
                    // ventana negra cada vez que se prepara la impresion.
                    windowsHide: true,
                },
            );
        } catch {
            throw new WorkerUnavailable('No se pudo arrancar PowerShell');
        }

        this.proc = proc;
        this.ready = false;
        this.buffer = '';

        const ready = new Promise<void>((resolve, reject) => {
            const timer = setTimeout(
                () =>
                    reject(
                        new WorkerUnavailable('PowerShell no arranco a tiempo'),
                    ),
                READY_TIMEOUT_MS,
            );

            this.settleReady = (error) => {
                clearTimeout(timer);

                if (error === undefined) {
                    resolve();
                } else {
                    reject(error);
                }
            };
        });

        this.watch(proc);

        try {
            await ready;
        } catch (error) {
            this.drop();

            throw error;
        } finally {
            this.settleReady = null;
        }
    }

    private watch(proc: Subprocess): void {
        const stdout = proc.stdout as ReadableStream<Uint8Array>;
        const reader = stdout.getReader();

        void (async () => {
            const decoder = new TextDecoder();

            try {
                for (;;) {
                    const { done, value } = await reader.read();

                    if (done) {
                        break;
                    }

                    if (value !== undefined) {
                        this.buffer += decoder.decode(value, { stream: true });
                        this.drain();
                    }
                }
            } catch {
                // El pipe se cerró: se cierra el worker abajo.
            }

            this.drop();
        })();
    }

    private drain(): void {
        for (;;) {
            const index = this.buffer.indexOf('\n');

            if (index < 0) {
                return;
            }

            const line = this.buffer.slice(0, index).trim();

            this.buffer = this.buffer.slice(index + 1);

            if (line === 'READY') {
                this.ready = true;
                this.settleReady?.();

                continue;
            }

            const waiter = this.waiters.shift();

            if (waiter === undefined) {
                continue;
            }

            clearTimeout(waiter.timer);

            if (line === 'OK') {
                waiter.resolve();
            } else {
                waiter.reject(
                    new Error(
                        line.replace(/^ERR\s*/, '') ||
                            'No se pudo imprimir en esa cola',
                    ),
                );
            }
        }
    }

    /**
     * Suelta el proceso. Un trabajo en vuelo se rechaza con error normal (no
     * con `WorkerUnavailable`): no sabemos si alcanzó a llegar a la impresora y
     * reintentarlo por otro camino podría duplicar el papel.
     */
    private drop(): void {
        const proc = this.proc;

        this.proc = null;
        this.ready = false;
        this.buffer = '';
        this.settleReady?.(
            new WorkerUnavailable('PowerShell se cerro al arrancar'),
        );
        this.settleReady = null;

        if (proc !== null) {
            try {
                proc.kill();
            } catch {
                // Ya había salido.
            }
        }

        for (const waiter of this.waiters.splice(0)) {
            clearTimeout(waiter.timer);
            waiter.reject(
                new Error('PowerShell se cerro mientras imprimia'),
            );
        }
    }
}

let worker: RawWorker | null = null;

function rawWorker(): RawWorker {
    worker ??= new RawWorker();

    return worker;
}

/** Deja PowerShell listo con el C# compilado antes del primer ticket. */
export async function warmUpWindowsPrinter(): Promise<void> {
    if (process.platform !== 'win32') {
        return;
    }

    await rawWorker().warmUp();
}

export async function printOnWindows(
    printer: string,
    data: Uint8Array,
): Promise<void> {
    try {
        await rawWorker().print(printer, data);

        return;
    } catch (error) {
        // Solo se cae al camino lento cuando el worker no se pudo abrir: si
        // falló imprimiendo, el papel pudo haber salido y reintentarlo aquí
        // imprimiría dos veces.
        if (!(error instanceof WorkerUnavailable)) {
            throw error;
        }
    }

    await printOneShot(printer, data);
}

/** Un proceso de PowerShell por trabajo (respaldo). */
async function printOneShot(printer: string, data: Uint8Array): Promise<void> {
    const stamp = `${process.pid}-${Date.now()}`;
    const dataPath = join(tmpdir(), `storely-raw-${stamp}.bin`);
    const scriptPath = join(tmpdir(), `storely-raw-${stamp}.ps1`);

    await writeFile(dataPath, data);
    await writeFile(scriptPath, ONESHOT, 'utf8');

    try {
        const proc = Bun.spawn(
            [
                'powershell',
                '-NoProfile',
                '-ExecutionPolicy',
                'Bypass',
                '-File',
                scriptPath,
                '-PrinterName',
                printer,
                '-FilePath',
                dataPath,
            ],
            { stdout: 'ignore', stderr: 'pipe', windowsHide: true },
        );
        const error = await new Response(proc.stderr).text();
        const code = await proc.exited;

        if (code !== 0) {
            throw new Error(
                error.trim() || `No se pudo imprimir en la cola ${printer}`,
            );
        }
    } finally {
        await unlink(dataPath).catch(() => undefined);
        await unlink(scriptPath).catch(() => undefined);
    }
}
