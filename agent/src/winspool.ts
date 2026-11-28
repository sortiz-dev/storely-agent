import { unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Impresion RAW en Windows.
 *
 * `lp` no existe y copiar bytes al share no funciona con todas las colas. Se
 * usa winspool.drv (la misma API del spooler) desde PowerShell: el trabajo
 * llega a la termica como ESC/POS, sin pasar por un driver grafico.
 */
const SCRIPT = `param([string]$PrinterName, [string]$FilePath)
$code = @"
using System;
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

    public static bool SendFile(string printer, string file) {
        IntPtr handle;
        if (!OpenPrinter(printer, out handle, IntPtr.Zero)) return false;

        var info = new DOCINFOA();
        info.pDocName = "Storely";
        info.pDataType = "RAW";

        bool ok = StartDocPrinter(handle, 1, info) && StartPagePrinter(handle);

        if (ok) {
            byte[] bytes = File.ReadAllBytes(file);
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
}
"@
Add-Type -TypeDefinition $code -Language CSharp
if (-not [StorelyRawPrinter]::SendFile($PrinterName, $FilePath)) { exit 1 }
`;

export async function printOnWindows(
    printer: string,
    data: Uint8Array,
): Promise<void> {
    const stamp = `${process.pid}-${Date.now()}`;
    const dataPath = join(tmpdir(), `storely-raw-${stamp}.bin`);
    const scriptPath = join(tmpdir(), `storely-raw-${stamp}.ps1`);

    await writeFile(dataPath, data);
    await writeFile(scriptPath, SCRIPT, 'utf8');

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
            { stdout: 'ignore', stderr: 'pipe' },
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