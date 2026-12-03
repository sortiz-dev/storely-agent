import { chmod, rename, unlink, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import type { AgentConfig } from './config';
import { RESTART_FOR_UPDATE } from './supervisor';

export type UpdateManifest = {
    version: string;
    notes?: string | null;
    platforms?: Record<string, { url: string; sha256: string }>;
};

export type UpdateInfo = {
    configured: boolean;
    current: string;
    available: string | null;
    notes: string | null;
};

export type UpdateResult = {
    updated: boolean;
    version: string;
};

let cached: { at: number; info: UpdateInfo } | null = null;

export function versionParts(version: string): number[] {
    return version
        .replace(/^v/i, '')
        .split('.')
        .map((part) => Number.parseInt(part, 10))
        .map((part) => (Number.isFinite(part) ? part : 0));
}

export function isNewer(candidate: string, current: string): boolean {
    const left = versionParts(candidate);
    const right = versionParts(current);

    for (let index = 0; index < Math.max(left.length, right.length); index++) {
        const a = left[index] ?? 0;
        const b = right[index] ?? 0;

        if (a !== b) {
            return a > b;
        }
    }

    return false;
}

type TlsOptions = { ca: string };

async function tlsOptions(config: AgentConfig): Promise<TlsOptions | undefined> {
    const path = (config.update_ca ?? '').trim();

    if (path === '') {
        return undefined;
    }

    try {
        return { ca: await Bun.file(path).text() };
    } catch {
        throw new Error(`No se pudo leer el certificado CA en ${path}`);
    }
}

/**
 * Bun no usa el llavero del sistema: con un certificado propio (Valet en
 * local, staging) el fetch falla con "unable to verify the first certificate".
 * Conviene decirlo con palabras que se entiendan desde la app local.
 */
function describeFetchError(error: unknown): string {
    const message = error instanceof Error ? error.message : String(error);

    return /certificate|cert_|self.signed|unable to verify/i.test(message)
        ? 'No se pudo verificar el certificado del manifiesto. Si el servidor usa un certificado propio (Valet en local, por ejemplo), indica su archivo .pem en "Certificado CA".'
        : message;
}

async function request(
    url: string,
    config: AgentConfig,
    timeout: number,
    accept: string,
): Promise<Response> {
    const tls = await tlsOptions(config);
    const init: RequestInit & { tls?: TlsOptions } = {
        signal: AbortSignal.timeout(timeout),
        headers: { Accept: accept },
    };

    if (tls !== undefined) {
        init.tls = tls;
    }

    try {
        return await fetch(url, init);
    } catch (error) {
        throw new Error(describeFetchError(error));
    }
}

async function fetchManifest(config: AgentConfig): Promise<UpdateManifest | null> {
    if ((config.update_url ?? '') === '') {
        return null;
    }

    const response = await request(config.update_url, config, 8000, 'application/json');

    if (!response.ok) {
        throw new Error(`El manifiesto de actualizacion respondio ${response.status}`);
    }

    const manifest: unknown = await response.json();

    if (
        typeof manifest !== 'object' ||
        manifest === null ||
        typeof (manifest as UpdateManifest).version !== 'string'
    ) {
        throw new Error('El manifiesto de actualizacion no tiene version');
    }

    return manifest as UpdateManifest;
}

export async function checkForUpdate(
    config: AgentConfig,
    current: string,
    force = false,
): Promise<UpdateInfo> {
    if ((config.update_url ?? '') === '') {
        return {
            configured: false,
            current,
            available: null,
            notes: null,
        };
    }

    if (!force && cached !== null && Date.now() - cached.at < 5 * 60 * 1000) {
        return cached.info;
    }

    const manifest = await fetchManifest(config);
    const latest = manifest?.version ?? current;
    const info: UpdateInfo = {
        configured: true,
        current,
        available: isNewer(latest, current) ? latest : null,
        notes: manifest?.notes ?? null,
    };

    cached = { at: Date.now(), info };

    return info;
}

function platformKey(): string {
    return `${process.platform}-${process.arch}`;
}

async function downloadAndVerify(
    url: string,
    sha256: string,
    config: AgentConfig,
): Promise<Uint8Array> {
    const response = await request(url, config, 60000, '*/*');

    if (!response.ok) {
        throw new Error(`La descarga de la actualizacion respondio ${response.status}`);
    }

    const bytes = new Uint8Array(await response.arrayBuffer());
    const digest = new Bun.CryptoHasher('sha256').update(bytes).digest('hex');

    if (digest.toLowerCase() !== sha256.toLowerCase()) {
        throw new Error('La actualizacion no coincide con el sha256 publicado');
    }

    return bytes;
}

/**
 * Reemplaza el binario compilado y lo vuelve a arrancar.
 *
 * En desarrollo (`bun src/main.ts`) no se toca el runtime: solo se actualiza
 * una instalacion compilada cuyo ejecutable se llama storely-agent.
 */
export async function applyUpdate(
    config: AgentConfig,
    current: string,
): Promise<UpdateResult> {
    const executable = process.execPath;

    if (!basename(executable).toLowerCase().includes('storely-agent')) {
        throw new Error(
            'La actualizacion automatica solo aplica al binario compilado del agente',
        );
    }

    const manifest = await fetchManifest(config);

    if (manifest === null) {
        return { updated: false, version: current };
    }

    if (!isNewer(manifest.version, current)) {
        return { updated: false, version: current };
    }

    const asset = manifest.platforms?.[platformKey()];

    if (asset === undefined) {
        throw new Error(`No hay actualizacion publicada para ${platformKey()}`);
    }

    const bytes = await downloadAndVerify(asset.url, asset.sha256, config);
    const next = `${executable}.next`;

    await writeFile(next, bytes);
    await chmod(next, 0o755);

    if (process.env.STORE_AGENT_SUPERVISED === '1') {
        // El supervisor espera a que este proceso salga, reemplaza el binario
        // y vuelve a arrancar el agente. Es el camino normal en Windows: no
        // depende de una ventana de PowerShell que alguien pueda cerrar.
        setTimeout(() => process.exit(RESTART_FOR_UPDATE), 300);

        return { updated: true, version: manifest.version };
    }

    if (process.platform === 'win32') {
        // Sin supervisor, Windows no permite pisar un .exe en ejecucion: un
        // script espera a que el proceso salga, mueve el binario y arranca el
        // nuevo en modo supervisor para que quede protegido.
        const script = [
            'Start-Sleep -Milliseconds 900',
            `Move-Item -Force "${next}" "${executable}"`,
            `Start-Process -WindowStyle Hidden "${executable}" "--supervise"`,
        ].join('; ');

        Bun.spawn(
            ['powershell', '-NoProfile', '-WindowStyle', 'Hidden', '-Command', script],
            {
                stdin: 'ignore',
                stdout: 'ignore',
                stderr: 'ignore',
                windowsHide: true,
                detached: true,
            },
        );
    } else {
        await rename(next, executable);
        Bun.spawn([executable], {
            stdin: 'ignore',
            stdout: 'ignore',
            stderr: 'ignore',
        });
    }

    setTimeout(() => process.exit(0), 300);

    return { updated: true, version: manifest.version };
}

export async function cleanupUpdate(): Promise<void> {
    await unlink(`${process.execPath}.next`).catch(() => undefined);
}