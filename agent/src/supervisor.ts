import { rename } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { log, logError } from './log';

/**
 * Supervisor del agente.
 *
 * En Windows no hay launchd: una tarea programada solo arranca el proceso una
 * vez, y si el agente se cae (o una actualizacion lo reinicia) la caja se
 * queda sin impresion hasta el siguiente inicio de sesion. Este proceso es el
 * que arranca el sistema (`--supervise`) y se encarga de:
 *
 * - volver a levantar al agente si sale con error, con espera creciente;
 * - aplicar una actualizacion cuando el agente pide reiniciar (codigo 75);
 * - no reiniciar nada cuando el agente sale limpio (0), por ejemplo porque ya
 *   habia otra instancia escuchando en el puerto.
 *
 * El hijo escribe su propio `agent.log`: el supervisor no hereda consola, asi
 * que cerrar una terminal ya no mata la impresion.
 */

/** Codigo con el que el agente pide que se reemplace el binario. */
export const RESTART_FOR_UPDATE = 75;

/** Espera entre reinicios: un fallo al arrancar no debe girar en vacio. */
const BACKOFF_MS = [1000, 2000, 5000, 10000, 30000];

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

/**
 * Windows bloquea el .exe de un proceso en ejecucion, y el supervisor corre
 * justamente desde ese archivo. Por eso el cambio de binario lo hace un
 * pequeño .cmd que espera a que la imagen se libere: sin PowerShell y sin
 * ventanas visibles.
 */
async function restartThroughHelper(
    executable: string,
    args: string[],
): Promise<void> {
    const next = `${executable}.next`;
    const script = join(dirname(executable), 'update.cmd');
    const relaunch = ['--supervise', ...args];

    const body = [
        '@echo off',
        'setlocal',
        'set tries=0',
        ':attempt',
        'ping -n 2 127.0.0.1 >nul',
        `move /y "${next}" "${executable}" >nul 2>&1`,
        'if not errorlevel 1 goto restart',
        'set /a tries+=1',
        'if %tries% geq 20 goto giveup',
        'goto attempt',
        ':restart',
        // Se arranca por la tarea programada para que el nuevo supervisor siga
        // bajo su control (y sus reinicios). Si no hay tarea registrada, se
        // arranca directo.
        'schtasks /run /tn "Storely Agent" >nul 2>&1',
        `if errorlevel 1 start "" "${executable}" ${relaunch.join(' ')}`.trimEnd(),
        'exit /b 0',
        ':giveup',
        // Ultimo recurso: si el binario sigue bloqueado, la tarea programada
        // arranca la version anterior en vez de dejar la caja sin agente.
        'schtasks /run /tn "Storely Agent" >nul 2>&1',
        'exit /b 1',
        '',
    ].join('\r\n');

    await Bun.write(script, body);

    Bun.spawn(['cmd', '/c', script], {
        stdin: 'ignore',
        stdout: 'ignore',
        stderr: 'ignore',
        windowsHide: true,
        detached: true,
    });
}

export async function runSupervisor(args: string[]): Promise<never> {
    const executable = process.execPath;
    // En desarrollo el "ejecutable" es Bun: hay que volver a pasarle el
    // archivo de entrada para no arrancar un REPL.
    const compiled = basename(executable).toLowerCase().includes('storely-agent');
    // `--open` abre el navegador: no debe repetirse en cada reinicio.
    const childArgs = [
        ...(compiled ? [] : [Bun.main]),
        ...args.filter(
            (entry) => entry !== '--supervise' && entry !== '--open',
        ),
    ];

    let running: ReturnType<typeof Bun.spawn> | null = null;
    let failures = 0;

    const shutdown = () => {
        try {
            running?.kill();
        } catch {
            // Ya habia salido.
        }

        process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

    log(`Supervisor iniciado (${executable}).`);

    for (;;) {
        const startedAt = Date.now();

        try {
            running = Bun.spawn([executable, ...childArgs], {
                stdin: 'ignore',
                stdout: 'ignore',
                stderr: 'ignore',
                windowsHide: true,
                env: { ...process.env, STORE_AGENT_SUPERVISED: '1' },
            });
        } catch (error) {
            logError('El supervisor no pudo arrancar el agente', error);
            await sleep(5000);

            continue;
        }

        const code = await running.exited;
        const mode = code === null ? 'senal' : `codigo ${code}`;
        const uptime = Date.now() - startedAt;

        running = null;

        if (code === 0) {
            log('El agente termino normalmente; el supervisor no lo reinicia.');

            process.exit(0);
        }

        if (code === RESTART_FOR_UPDATE) {
            log('El agente pidio reiniciar para aplicar una actualizacion.');

            if (process.platform === 'win32') {
                await restartThroughHelper(executable, childArgs);
                process.exit(0);
            }

            try {
                await rename(`${executable}.next`, executable);
            } catch (error) {
                logError('No se pudo reemplazar el binario del agente', error);
            }

            failures = 0;

            continue;
        }

        // Un proceso que vivio mas de un minuto cuenta como sano: el siguiente
        // fallo vuelve a esperar poco en vez de saltar a 30 s.
        failures = uptime > 60_000 ? 0 : failures + 1;

        const wait =
            BACKOFF_MS[Math.min(failures - 1, BACKOFF_MS.length - 1)] ?? 30_000;

        log(
            `El agente salio con ${mode} tras ${Math.round(uptime / 1000)} s; se reintenta en ${Math.round(wait / 1000)} s.`,
        );

        await sleep(wait);
    }
}
