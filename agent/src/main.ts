import { dirname, join } from 'node:path';
import {
    loadConfig,
    parseCaPath,
    parseUpdateUrl,
    updateStoredConfig,
} from './config';
import { startAgent, VERSION } from './server';
import { applyUpdate, checkForUpdate } from './update';

function flag(name: string): string | null {
    const index = process.argv.indexOf(name);

    return index === -1 ? null : (process.argv[index + 1] ?? null);
}

const { config, path, generated } = await loadConfig();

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

const server = startAgent(config, {
    jobsPath: join(dirname(path), 'print-jobs.json'),
    configPath: path,
});

console.log(`Storely print agent ${VERSION} · http://127.0.0.1:${server.port}`);
console.log(`Plataforma: ${process.platform}-${process.arch}`);
console.log(`Configuracion: ${path}`);
console.log(`App local: http://127.0.0.1:${server.port}/`);

if (generated) {
    console.log('Primera ejecucion: se genero el token de esta instalacion.');
    console.log(`Token: ${config.token}`);
    console.log('Copialo en Storely > Ajustes > Impresion.');
}

if (config.printers.length === 0) {
    console.log('Aun no hay impresoras configuradas en storely-agent.json.');
    console.log('Las colas del sistema se pueden usar desde el panel de Storely.');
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
    });
}

if ((config.update_url ?? '') !== '') {
    void checkForUpdate(config, VERSION)
        .then(async (info) => {
            if (info.available === null) {
                return;
            }

            console.log(`Actualizacion disponible: ${info.available}`);

            if (config.auto_update) {
                await applyUpdate(config, VERSION);
            }
        })
        .catch((error: unknown) => {
            console.error(
                'No se pudo actualizar el agente:',
                error instanceof Error ? error.message : error,
            );
        });
}

const shutdown = () => {
    server.stop(true);
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
