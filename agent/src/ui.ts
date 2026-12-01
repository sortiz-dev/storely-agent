/**
 * Mini app local del agente.
 *
 * Se sirve desde el propio agente en `http://127.0.0.1:9100/`: no hay otro
 * binario ni Electron. La pagina es autocontenida (CSS y JS inline) y lleva el
 * token de la instalacion para poder copiarlo, guardar el manifiesto de
 * actualizaciones y lanzar una actualizacion sin abrir el panel de Storely.
 *
 * El token se inyecta escapado dentro de un `<script type="application/json">`
 * y la respuesta se manda con CSP, `X-Frame-Options: DENY` y `no-store`: solo
 * se abre desde esta computadora.
 */
export type PanelState = {
    version: string;
    platform: string;
    token: string;
    configPath: string;
    updateUrl: string;
    autoUpdate: boolean;
    updateCa: string;
};

function embed(value: unknown): string {
    return JSON.stringify(value)
        .replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

export function renderPanel(state: PanelState): string {
    return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Storely · Agente de impresion</title>
<style>
:root {
    color-scheme: light dark;
    --bg: #f6f6f4;
    --card: #ffffff;
    --text: #1c1c1e;
    --muted: #6b7280;
    --border: #e4e4e7;
    --accent: #0f766e;
    --accent-text: #ffffff;
    --warn: #b45309;
    --ok: #15803d;
}
@media (prefers-color-scheme: dark) {
    :root {
        --bg: #101012;
        --card: #18181b;
        --text: #f4f4f5;
        --muted: #a1a1aa;
        --border: #2a2a2e;
        --accent: #2dd4bf;
        --accent-text: #052e29;
        --warn: #fbbf24;
        --ok: #4ade80;
    }
}
* { box-sizing: border-box; }
body {
    margin: 0;
    padding: 32px 20px 48px;
    background: var(--bg);
    color: var(--text);
    font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
main { max-width: 680px; margin: 0 auto; display: grid; gap: 16px; }
header { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
h1 { margin: 0; font-size: 17px; letter-spacing: -0.01em; }
h1 span { color: var(--muted); font-weight: 500; }
.pill {
    display: inline-flex; align-items: center; gap: 6px;
    border: 1px solid var(--border); border-radius: 999px;
    padding: 3px 10px; font-size: 11px; color: var(--muted);
    background: var(--card);
}
.pill[data-state="online"] { color: var(--ok); border-color: color-mix(in srgb, var(--ok) 40%, transparent); }
.pill[data-state="offline"] { color: var(--warn); border-color: color-mix(in srgb, var(--warn) 40%, transparent); }
.card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 16px;
    display: grid;
    gap: 10px;
}
h2 { margin: 0; font-size: 13px; font-weight: 600; }
.muted { margin: 0; color: var(--muted); font-size: 12px; }
.small { font-size: 11px; }
code {
    display: block; overflow-wrap: anywhere;
    font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    background: color-mix(in srgb, var(--muted) 10%, transparent);
    border-radius: 8px; padding: 8px 10px;
}
.row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.row > code { flex: 1; min-width: 160px; }
input[type="url"], input[type="text"] {
    width: 100%; height: 34px; padding: 0 10px;
    border: 1px solid var(--border); border-radius: 8px;
    background: transparent; color: inherit; font: inherit; font-size: 12px;
}
input[type="url"]:focus, input[type="text"]:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 18%, transparent); }
label.check { display: flex; align-items: center; gap: 8px; font-size: 12px; }
button {
    appearance: none; border: 1px solid var(--border); border-radius: 8px;
    background: transparent; color: inherit; font: inherit; font-size: 12px;
    height: 32px; padding: 0 12px; cursor: pointer;
}
button:hover:not(:disabled) { border-color: var(--accent); }
button:disabled { opacity: 0.5; cursor: not-allowed; }
button.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-text); font-weight: 600; }
.list { display: grid; gap: 6px; }
.item {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    border: 1px solid var(--border); border-radius: 8px; padding: 7px 10px;
    font-size: 12px;
}
.item span { color: var(--muted); font-size: 11px; }
.message { margin: 0; font-size: 12px; color: var(--muted); min-height: 18px; }
.message[data-tone="warn"] { color: var(--warn); }
.message[data-tone="ok"] { color: var(--ok); }
footer { color: var(--muted); font-size: 11px; text-align: center; }
</style>
</head>
<body>
<main>
    <header>
        <h1>Storely <span>· Agente de impresion</span></h1>
        <div class="row">
            <span class="pill" id="status" data-state="checking">Comprobando…</span>
            <span class="pill" id="platform">—</span>
        </div>
    </header>

    <section class="card">
        <h2>Token de esta caja</h2>
        <p class="muted">Pegalo en Storely → Ajustes → Agente e impresoras para conectar esta caja.</p>
        <div class="row">
            <code id="token"></code>
            <button type="button" id="copy">Copiar</button>
        </div>
        <p class="muted small" id="configPath"></p>
    </section>

    <section class="card">
        <h2>Actualizaciones</h2>
        <p class="muted">El agente revisa este manifiesto al arrancar. Con la actualizacion automatica activa, aplica la version nueva sin tocar la caja.</p>
        <label class="muted small" for="manifest">URL del manifiesto</label>
        <input type="url" id="manifest" placeholder="https://…/agent/releases/manifest.json" spellcheck="false" autocomplete="off">
        <label class="check"><input type="checkbox" id="auto"> Actualizar sola al arrancar</label>
        <label class="muted small" for="ca">Certificado CA (opcional)</label>
        <input type="text" id="ca" placeholder="/ruta/al/ca.pem" spellcheck="false" autocomplete="off">
        <p class="muted small">Solo si el manifiesto usa un certificado propio, por ejemplo Valet en local.</p>
        <div class="row">
            <button type="button" class="primary" id="save">Guardar</button>
            <button type="button" id="check">Buscar actualizacion</button>
            <button type="button" id="apply" disabled>Actualizar ahora</button>
        </div>
        <p class="message" id="message"></p>
    </section>

    <section class="card">
        <h2>Impresoras y cola</h2>
        <p class="muted" id="queue">—</p>
        <div class="list" id="printers"></div>
    </section>

    <footer>Esta pagina solo responde en 127.0.0.1: se abre desde esta computadora.</footer>
</main>

<script type="application/json" id="state">${embed(state)}</script>
<script>
(function () {
    var state = JSON.parse(document.getElementById('state').textContent);
    var $ = function (id) { return document.getElementById(id); };
    var DOCUMENTS = { ticket: 'Ticket', command: 'Comanda', label: 'Etiqueta' };

    function message(text, tone) {
        var el = $('message');
        el.textContent = text;
        el.dataset.tone = tone || 'muted';
    }

    function api(path, options) {
        var init = options || {};
        var headers = { 'X-Storely-Token': state.token };

        if (init.body) {
            headers['Content-Type'] = 'application/json';
        }

        return fetch(path, {
            method: init.method || 'GET',
            headers: headers,
            body: init.body,
        }).then(function (response) {
            return response.json().catch(function () { return null; }).then(function (body) {
                if (!response.ok) {
                    throw new Error((body && (body.detail || body.error)) || 'Error ' + response.status);
                }
                return body;
            });
        });
    }

    function refreshHealth() {
        return api('/health').then(function (health) {
            $('status').textContent = 'Conectado · v' + health.version;
            $('status').dataset.state = 'online';
            $('platform').textContent = health.platform;
            $('queue').textContent = health.queue.pending + ' en cola · ' +
                health.queue.retrying + ' reintentando · ' + health.queue.active + ' imprimiendo';
        }).catch(function () {
            $('status').textContent = 'Sin conexion';
            $('status').dataset.state = 'offline';
        });
    }

    function refreshPrinters() {
        return api('/printers').then(function (body) {
            var list = $('printers');
            list.textContent = '';

            if (!body.data.length) {
                var empty = document.createElement('p');
                empty.className = 'muted';
                empty.textContent = 'Todavia no hay impresoras configuradas en esta caja.';
                list.appendChild(empty);
                return;
            }

            body.data.forEach(function (printer) {
                var item = document.createElement('div');
                item.className = 'item';
                var name = document.createElement('strong');
                name.textContent = printer.name;
                var detail = document.createElement('span');
                detail.textContent = printer.configured
                    ? (DOCUMENTS[printer.document] || printer.document) + ' · ' + printer.width + ' mm'
                    : 'Detectada en el sistema';
                item.appendChild(name);
                item.appendChild(detail);
                list.appendChild(item);
            });
        }).catch(function () {
            $('printers').textContent = 'No se pudieron leer las impresoras.';
        });
    }

    function checkUpdate() {
        message('Buscando actualizaciones…');

        return api('/update?force=1').then(function (info) {
            if (!info.configured) {
                $('apply').disabled = true;
                message('Configura el manifiesto para recibir actualizaciones.', 'warn');
                return;
            }

            $('apply').disabled = !info.available;

            if (info.available) {
                message('Hay una version nueva: ' + info.available + ' (tienes ' + info.current + ').', 'warn');
            } else {
                message('El agente esta al dia (' + info.current + ').', 'ok');
            }
        }).catch(function (error) {
            $('apply').disabled = true;
            message(error.message, 'warn');
        });
    }

    function applyUpdate() {
        message('Descargando la actualizacion…');
        $('apply').disabled = true;

        api('/update', { method: 'POST' }).then(function (result) {
            message(result.updated
                ? 'Actualizado a ' + result.version + '. El agente se reinicia solo.'
                : 'No hay una version nueva para instalar.', result.updated ? 'ok' : 'muted');
            setTimeout(refreshHealth, 2000);
        }).catch(function (error) {
            message(error.message, 'warn');
        });
    }

    function save() {
        var updateUrl = $('manifest').value.trim();

        api('/config', {
            method: 'POST',
            body: JSON.stringify({
                update_url: updateUrl,
                auto_update: $('auto').checked,
                update_ca: $('ca').value.trim(),
            }),
        }).then(function (saved) {
            state.update_url = saved.update_url;
            state.auto_update = saved.auto_update;
            state.update_ca = saved.update_ca;
            message('Configuracion guardada.', 'ok');
            return checkUpdate();
        }).catch(function (error) {
            message(error.message, 'warn');
        });
    }

    function copyToken() {
        var done = function () {
            $('copy').textContent = 'Copiado';
            setTimeout(function () { $('copy').textContent = 'Copiar'; }, 2000);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(state.token).then(done).catch(fallback);
        } else {
            fallback();
        }

        function fallback() {
            var area = document.createElement('textarea');
            area.value = state.token;
            document.body.appendChild(area);
            area.select();
            document.execCommand('copy');
            document.body.removeChild(area);
            done();
        }
    }

    $('token').textContent = state.token;
    $('configPath').textContent = state.configPath ? 'Configuracion: ' + state.configPath : '';
    $('manifest').value = state.update_url || new URLSearchParams(location.search).get('manifest') || '';
    $('auto').checked = state.auto_update;
    $('ca').value = state.update_ca || '';

    if (!state.update_url && $('manifest').value) {
        message('Pulsa Guardar para activar las actualizaciones.', 'warn');
    } else if (!state.update_url) {
        message('Sin manifiesto configurado: pega la URL que copia el panel.', 'warn');
    }

    $('copy').addEventListener('click', copyToken);
    $('save').addEventListener('click', save);
    $('check').addEventListener('click', checkUpdate);
    $('apply').addEventListener('click', applyUpdate);

    refreshHealth();
    refreshPrinters();
})();
</script>
</body>
</html>`;
}
