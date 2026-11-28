import { chmod, rename, unlink, writeFile } from 'node:fs/promises';
import { basename } from 'node:path';
import type { AgentConfig } from './config';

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

async function fetchManifest(config: AgentConfig): Promise<UpdateManifest | null> {
    if ((config.update_url ?? '') === '') {
        return null;
    }

    const response = await fetch(config.update_url, {
        signal: AbortSignal.timeout(8000),
        headers: { Accept: 'application/json' },
    });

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
): Promise<Uint8Array> {
    const response = await fetch(url, { signal: AbortSignal.timeout(60000) });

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

    const bytes = await downloadAndVerify(asset.url, asset.sha256);
    const next = `${executable}.next`;

    await writeFile(next, bytes);
    await chmod(next, 0o755);

    if (process.platform === 'win32') {
        // Windows no permite pisar un .exe en ejecucion: un script espera a
        // que el proceso salga, mueve el binario y arranca el nuevo.
        const script = [
            'Start-Sleep -Milliseconds 900',
            `Move-Item -Force "${next}" "${executable}"`,
            `Start-Process "${executable}"`,
        ].join('; ');

        Bun.spawn(
            ['powershell', '-NoProfile', '-WindowStyle', 'Hidden', '-Command', script],
            { stdin: 'ignore', stdout: 'ignore', stderr: 'ignore' },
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