#!/usr/bin/env bun
/**
 * Publica una version del agente en el panel, sin navegador ni VPS.
 *
 * Compila los binarios, sube los instaladores y los binarios por fragmentos
 * (Cloudflare corta los bodies de mas de 100 MB y el nginx del contenedor en
 * 24 MB) y comprueba que el manifiesto publico quedo con la version nueva y
 * con el mismo sha256 de cada binario: si un deploy recreo el contenedor a
 * mitad de la publicacion, el run falla en vez de quedar en verde.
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
 *   --verify-only     no sube nada: solo compara lo publicado con dist/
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
const verifyOnly = args.includes('--verify-only');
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

if (!dryRun && !verifyOnly && (panel === '' || token === '')) {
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

if (!skipBuild && !verifyOnly) {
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

/**
 * Plataformas del manifiesto y el binario local del que sale cada hash.
 *
 * Es lo que compara la verificacion final: si un deploy recreo el contenedor a
 * mitad de la publicacion, el manifiesto queda apuntando a otro archivo y las
 * cajas rechazan la actualizacion ("no coincide con el sha256 publicado").
 */
const platforms: Record<string, string> = {
    'darwin-arm64': join(ROOT, 'dist/storely-agent-macos-arm64'),
    'darwin-x64': join(ROOT, 'dist/storely-agent-macos-x64'),
    'win32-x64': join(ROOT, 'dist/storely-agent-windows-x64.exe'),
};

type Manifest = {
    version: string;
    platforms: Record<string, { url: string; sha256: string }>;
};

/** Manifiesto publico sin cache: una copia vieja daria un verde falso. */
async function publicManifest(): Promise<Manifest> {
    const response = await fetch(
        `${panel}/agent/releases/manifest.json?verify=${Date.now()}`,
        { headers: { Accept: 'application/json', 'Cache-Control': 'no-cache' } },
    );

    if (!response.ok) {
        fail(`El manifiesto publico respondio ${response.status}.`);
    }

    return (await response.json()) as Manifest;
}

/** Lo que no coincide entre el manifiesto publicado y los binarios de dist/. */
function differences(manifest: Manifest): string[] {
    const problems: string[] = [];

    if (manifest.version !== version) {
        problems.push(
            `version: el manifiesto dice ${manifest.version}, ` +
                `se publico ${version}`,
        );
    }

    for (const [platform, path] of Object.entries(platforms)) {
        const published = manifest.platforms[platform]?.sha256 ?? '';

        if (published === '') {
            problems.push(`${platform}: el manifiesto no lo trae`);
            continue;
        }

        const compiled = sha256(path);

        if (published !== compiled) {
            problems.push(
                `${platform}: publicado ${published.slice(0, 12)}, ` +
                    `compilado ${compiled.slice(0, 12)}`,
            );
        }
    }

    return problems;
}

if (!verifyOnly) {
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
}

// Lo que ve una caja: el manifiesto publico tiene que traer la version nueva y
// el mismo sha256 de cada binario. Si un deploy estaba reemplazando el
// contenedor, lo subido puede haber caido en el que se apaga; dos reintentos
// separados por 10 s descartan un corte momentaneo antes de fallar.
let problems = differences(await publicManifest());

for (let attempt = 1; problems.length > 0 && attempt <= 2; attempt++) {
    console.log('\nEl manifiesto publico no coincide:');

    for (const problem of problems) {
        console.log(`  · ${problem}`);
    }

    console.log(`Reintento ${attempt} de 2 en 10 s...`);

    await Bun.sleep(10_000);
    problems = differences(await publicManifest());
}

if (problems.length > 0) {
    fail(
        'Lo publicado no coincide con los binarios compilados:\n' +
            problems.map((problem) => `  · ${problem}`).join('\n') +
            '\n\nSuele pasar cuando la publicacion corre mientras un deploy ' +
            'reemplaza el contenedor: lo subido quedo en el que se apago. ' +
            'Repite el workflow con el deploy terminado y confirma que ' +
            'storage/app/agent este en un volumen persistente.',
    );
}

console.log(`\n✓ Agente ${version} publicado y verificado.`);

for (const [platform, path] of Object.entries(platforms)) {
    console.log(`  ${platform.padEnd(12)} ${sha256(path).slice(0, 16)}...`);
}

console.log(`  Manifiesto: ${panel}/agent/releases/manifest.json`);
console.log(
    '  Las cajas con actualizacion activa lo toman al reiniciar el agente.',
);
