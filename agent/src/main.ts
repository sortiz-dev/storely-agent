import { dirname, join } from 'node:path';
import { loadConfig } from './config';
import { startAgent, VERSION } from './server';
import { applyUpdate, checkForUpdate } from './update';

const { config, path, generated } = await loadConfig();

// Los instaladores lo usan para generar el token sin dejar el server vivo.
if (process.argv.includes('--init')) {
    console.log(`Storely print agent ${VERSION}`);
    console.log(`Configuracion: ${path}`);
    console.log(`Token: ${config.token}`);
    process.exit(0);
}

const server = startAgent(config, {
    jobsPath: join(dirname(path), 'print-jobs.json'),
});

console.log(`Storely print agent ${VERSION} · http://127.0.0.1:${server.port}`);
console.log(`Plataforma: ${process.platform}-${process.arch}`);
console.log(`Configuracion: ${path}`);

if (generated) {
    console.log('Primera ejecucion: se genero el token de esta instalacion.');
    console.log(`Token: ${config.token}`);
    console.log('Copialo en Storely > Ajustes > Impresion.');
}

if (config.printers.length === 0) {
    console.log('Aun no hay impresoras configuradas en storely-agent.json.');
    console.log('Las colas del sistema se pueden usar desde el panel de Storely.');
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