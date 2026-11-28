import { loadConfig } from './config';
import { startAgent } from './server';

const { config, path, generated } = await loadConfig();
const server = startAgent(config);

console.log(`Storely print agent ${server.port} · http://127.0.0.1:${server.port}`);
console.log(`Configuracion: ${path}`);

if (generated) {
    console.log('Primera ejecucion: se genero el token de esta instalacion.');
    console.log(`Token: ${config.token}`);
    console.log('Copialo en Storely > Ajustes > Impresion.');
}

if (config.printers.length === 0) {
    console.log('Aun no hay impresoras configuradas en storely-agent.json.');
}

const shutdown = () => {
    server.stop(true);
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
