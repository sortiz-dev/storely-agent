#!/usr/bin/env bun
/**
 * Publica una version del agente en el panel, sin navegador ni VPS.
 *
 * Compila los binarios, sube los instaladores y los binarios por fragmentos
 * (Cloudflare corta los bodies de mas de 100 MB y el nginx del contenedor en
 * 24 MB) y comprueba que el manifiesto publico quedo con la version nueva.
 *
 *   STORE_AGENT_PANEL=https://storely.cc \
 *   STORE_AGENT_RELEASE_TOKEN=... \
 *   bun run release
 *
 * Opciones:
 *   --skip-build      publica lo que ya esta en dist/
 *   --version=x.y.z   publica otra version (por defecto, package.json)
 *   --panel=<url>     pisa STORE_AGENT_PANEL
 *   --token=...       pisa STORE_AGENT_RELEASE_TOKEN
 *   --dry-run         compila y lista lo que subiria, sin tocar la red
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

/** Mismo tamano que acepta el panel: 16 MB por fragmento. */
const CHUNK = 16 * 1024 * 1024;

const ROOT = join(import.meta.dir, '..');
const args = process.argv.slice(2);

function option(name: string): string | undefined {
    const inline = args.find((arg) => arg.startsWith(`--${name}=`));

    if (inline !== undefined) {
        return inline.slice(name.length + 3);
    }

    const index = args.indexOf(`--${name}`);

    return index >= 0 ? args[index + 1] : undefined;
}

function fail(message: string): never {
    console.error(`\n✗ ${message}`);
    process.exit(1);
}

const dryRun = args.includes('--dry-run');
const skipBuild = args.includes('--skip-build');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as {
    version: string;
};
const version = option('version') ?? pkg.version;
const panel = (option('panel') ?? process.env.STORE_AGENT_PANEL ?? '').replace(
    /\/+$/,
    '',
);
const token = option('token') ?? process.env.STORE_AGENT_RELEASE_TOKEN ?? '';

if (!/^\d+\.\d+\.\d+$/.test(version)) {
    fail(`Version invalida: "${version}". Usa x.y.z.`);
}

// La version que reporta el binario vive en src/server.ts. Si no coincide con
// la que se publica, el manifiesto dice una cosa y la caja responde otra: el
// agente se vuelve a bajar la "actualizacion" en cada arranque.
const declared = /export const VERSION = '([^']+)'/.exec(
    readFileSync(join(ROOT, 'src/server.ts'), 'utf8'),
)?.[1];

if (declared !== version) {
    fail(
        `src/server.ts declara VERSION ${declared ?? '(no encontrada)'} y se ` +
            `intenta publicar ${version}. Igualalas antes de publicar.`,
    );
}

if (!dryRun && (panel === '' || token === '')) {
    fail(
        'Faltan STORE_AGENT_PANEL y STORE_AGENT_RELEASE_TOKEN. ' +
            'El token es el mismo STORE_AGENT_RELEASE_TOKEN del .env del panel.',
    );
}

/** Instaladores primero: la guia del panel deja de dar 404 antes que nada. */
const files = [
    { name: 'install-macos.sh', path: join(ROOT, 'scripts/install-macos.sh') },
    { name: 'install-windows.ps1', path: join(ROOT, 'scripts/install-windows.ps1') },
    { name: 'storely-agent-macos-arm64', path: join(ROOT, 'dist/storely-agent-macos-arm64') },
    { name: 'storely-agent-macos-x64', path: join(ROOT, 'dist/storely-agent-macos-x64') },
    { name: 'storely-agent-windows-x64.exe', path: join(ROOT, 'dist/storely-agent-windows-x64.exe') },
];

if (!skipBuild) {
    console.log('Compilando macOS arm64/x64 y Windows x64...');

    const build = Bun.spawnSync(['bun', 'run', 'build'], {
        cwd: ROOT,
        stdout: 'inherit',
        stderr: 'inherit',
    });

    if (build.exitCode !== 0) {
        fail('La compilacion fallo.');
    }
}

for (const file of files) {
    if (!existsSync(file.path)) {
        fail(`Falta ${file.path}. Corre sin --skip-build para compilarlo.`);
    }
}

const sha256 = (path: string): string =>
    createHash('sha256').update(readFileSync(path)).digest('hex');

async function upload(file: { name: string; path: string }): Promise<string> {
    const size = statSync(file.path).size;
    const uploadId = crypto.randomUUID().replaceAll('-', '').slice(0, 16);
    let offset = 0;

    while (offset < size) {
        const end = Math.min(offset + CHUNK, size);
        const form = new FormData();

        form.set('version', version);
        form.set('name', file.name);
        form.set('upload', uploadId);
        form.set('offset', String(offset));
        form.set('size', String(size));
        form.set('chunk', Bun.file(file.path).slice(offset, end), file.name);

        const response = await fetch(`${panel}/agent/releases/publish/chunk`, {
            method: 'POST',
            headers: {
                'X-Storely-Release': token,
                Accept: 'application/json',
            },
            body: form,
        });

        if (!response.ok) {
            fail(
                `${file.name}: el panel respondio ${response.status} ` +
                    `${await response.text()}`,
            );
        }

        offset = end;
        process.stdout.write(
            `\r  ${file.name} ${Math.round((offset / size) * 100)}%   `,
        );
    }

    process.stdout.write('\n');

    return sha256(file.path);
}

if (dryRun) {
    for (const file of files) {
        console.log(`  ${file.name} (${statSync(file.path).size} bytes)`);
    }

    console.log('\nDry run: no se subio nada.');

    process.exit(0);
}

for (const file of files) {
    console.log(`Subiendo ${file.name}...`);

    const digest = await upload(file);

    console.log(`  sha256 ${digest}`);
}

const finished = await fetch(`${panel}/agent/releases/publish/finish`, {
    method: 'POST',
    headers: {
        'X-Storely-Release': token,
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
    body: JSON.stringify({ version }),
});

if (!finished.ok) {
    fail(
        `No se pudo cerrar la publicacion: ${finished.status} ` +
            `${await finished.text()}`,
    );
}

// Lo que ve una caja: el manifiesto publico tiene que traer la version nueva
// y el hash de cada binario que acaba de subirse.
const manifestResponse = await fetch(
    `${panel}/agent/releases/manifest.json`,
    { headers: { Accept: 'application/json' } },
);

if (!manifestResponse.ok) {
    fail(`El manifiesto publico respondio ${manifestResponse.status}.`);
}

const manifest = (await manifestResponse.json()) as {
    version: string;
    platforms: Record<string, { url: string; sha256: string }>;
};

if (manifest.version !== version) {
    fail(
        `El manifiesto quedo en ${manifest.version}, se esperaba ${version}.`,
    );
}

for (const [platform, entry] of Object.entries(manifest.platforms)) {
    if (!entry.sha256) {
        fail(`El manifiesto no trae el hash de ${platform}.`);
    }
}

console.log(`\n✓ Agente ${version} publicado.`);
console.log(`  Manifiesto: ${panel}/agent/releases/manifest.json`);
console.log(
    '  Las cajas con actualizacion activa lo toman al reiniciar el agente.',
);
