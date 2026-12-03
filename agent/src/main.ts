import { dirname, join } from 'node:path';
import {
    loadConfig,
    parseCaPath,
    parseUpdateUrl,
    updateStoredConfig,
} from './config';
import { log, logError, setLogFile } from './log';
import { startAgent, VERSION } from './server';
import { runSupervisor } from './supervisor';
import { applyUpdate, checkForUpdate } from './update';

function flag(name: string): string | null {
    const index = process.argv.indexOf(name);

    return index === -1 ? null : (process.argv[index + 1] ?? null);
}

/**
 * Modo supervisor: es lo que arranca el sistema en Windows (tarea programada
 * o lanzador de inicio). Mantiene vivo al agente y aplica actualizaciones sin
 * depender de que alguien tenga una terminal abierta.
 */
if (process.argv.includes('--supervise')) {
    const { path } = await loadConfig();

    setLogFile(join(dirname(path), 'agent.log'));
    await runSupervisor(process.argv.slice(2));
}

const { config, path, generated } = await loadConfig();

// En Windows el agente corre oculto y sin terminal: el archivo es el unico
// rastro de lo que paso. En macOS el LaunchAgent ya redirige stdout al mismo
// archivo, asi que ahi no se duplica.
if (process.platform === 'win32') {
    setLogFile(join(dirname(path), 'agent.log'));
}

process.on('uncaughtException', (error) => {
    logError('Excepcion no controlada', error);
});

process.on('unhandledRejection', (reason) => {
    logError('Promesa rechazada sin manejar', reason);
});

/**
 * El instalador escribe el manifiesto y el origen sobre la configuracion que
 * ya existe: reinstalar una caja vieja habilita las actualizaciones sin perder
 * el token ni las impresoras. La app local usa el mismo mecanismo por HTTP.
 */
const updateUrl = flag('--set-update-url');
const updateCa = flag('--set-update-ca');
const addOrigin = flag('--add-origin');

if (updateUrl !== null || updateCa !== null || addOrigin !== null) {
    const parsed = updateUrl === null ? undefined : parseUpdateUrl(updateUrl);
    const manifestUrl = typeof parsed === 'string' ? parsed : undefined;

    if (updateUrl !== null && manifestUrl === undefined) {
        console.error('El manifiesto debe ser una URL http(s).');
        process.exit(1);
    }

    let caPath: string | undefined;

    if (updateCa !== null) {
        const parsedCa = parseCaPath(updateCa);

        if (parsedCa === null) {
            console.error('El certificado CA debe ser una ruta absoluta a un .pem.');
            process.exit(1);
        }

        caPath = parsedCa;
    }

    const saved = await updateStoredConfig(path, config, {
        update_url: manifestUrl,
        update_ca: caPath,
        auto_update:
            manifestUrl === undefined
                ? undefined
                : !process.argv.includes('--no-auto-update'),
        origin: addOrigin ?? undefined,
    });

    console.log(`Configuracion: ${path}`);
    console.log(`Manifiesto: ${saved.update_url || '(sin configurar)'}`);
    console.log(`Certificado CA: ${saved.update_ca || '(el del sistema)'}`);
    console.log(
        `Actualizacion automatica: ${saved.auto_update ? 'si' : 'no'}`,
    );
    console.log(`Origenes: ${saved.origins.join(', ') || '(ninguno)'}`);
    process.exit(0);
}

// Los instaladores lo usan para generar el token sin dejar el server vivo.
if (process.argv.includes('--init')) {
    console.log(`Storely print agent ${VERSION}`);
    console.log(`Configuracion: ${path}`);
    console.log(`Token: ${config.token}`);
    process.exit(0);
}

/**
 * Si ya hay un agente sano en el puerto, esta instancia sale en silencio.
 *
 * Antes el segundo proceso moria con EADDRINUSE y, con arranque automatico y
 * actualizaciones, eso se veia como un agente "en rojo" que en realidad
 * estaba funcionando: el que fallaba era el duplicado.
 */
async function agentAlreadyRunning(port: number): Promise<boolean> {
    try {
        const response = await fetch(`http://127.0.0.1:${port}/health`, {
            signal: AbortSignal.timeout(1500),
        });
        const body = (await response.json()) as { name?: unknown };

        return response.ok && body.name === 'storely-print-agent';
    } catch {
        return false;
    }
}

if (await agentAlreadyRunning(config.port)) {
    log(
        `Ya hay un agente atendiendo 127.0.0.1:${config.port}; esta instancia no arranca.`,
    );
    process.exit(0);
}

const server = startAgent(config, {
    jobsPath: join(dirname(path), 'print-jobs.json'),
    configPath: path,
});

log(`Storely print agent ${VERSION} · http://127.0.0.1:${server.port}`);
log(`Plataforma: ${process.platform}-${process.arch}`);
log(`Configuracion: ${path}`);
log(`App local: http://127.0.0.1:${server.port}/`);

if (generated) {
    log('Primera ejecucion: se genero el token de esta instalacion.');
    log(`Token: ${config.token}`);
    log('Copialo en Storely > Ajustes > Impresion.');
}

if (config.printers.length === 0) {
    log('Aun no hay impresoras configuradas en storely-agent.json.');
    log('Las colas del sistema se pueden usar desde el panel de Storely.');
}

// `--open` abre la app local en el navegador (lo usan los accesos directos).
if (process.argv.includes('--open')) {
    const url = `http://127.0.0.1:${server.port}/`;
    const command =
        process.platform === 'win32'
            ? ['cmd', '/c', 'start', '', url]
            : process.platform === 'darwin'
              ? ['open', url]
              : ['xdg-open', url];

    Bun.spawn(command, {
        stdin: 'ignore',
        stdout: 'ignore',
        stderr: 'ignore',
        windowsHide: true,
    });
}

if ((config.update_url ?? '') !== '') {
    void checkForUpdate(config, VERSION)
        .then(async (info) => {
            if (info.available === null) {
                return;
            }

            log(`Actualizacion disponible: ${info.available}`);

            if (config.auto_update) {
                await applyUpdate(config, VERSION);
            }
        })
        .catch((error: unknown) => {
            logError('No se pudo actualizar el agente', error);
        });
}

const shutdown = () => {
    server.stop(true);
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
