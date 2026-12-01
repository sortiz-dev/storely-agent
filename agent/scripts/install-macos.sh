#!/usr/bin/env bash
set -euo pipefail

# Instala Storely Print Agent en macOS sin sudo y lo deja arrancando con la
# sesion. El binario se descarga desde el panel (URL firmada) o se toma de una
# ruta local con --binary-file.

LABEL="com.storely.agent"
AGENT_DIR="$HOME/Library/Application Support/Storely/agent"
BIN="$AGENT_DIR/storely-agent"
CONFIG="$AGENT_DIR/storely-agent.json"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"

ARM64_URL=""
X64_URL=""
LOCAL_BIN=""
ORIGIN=""
UPDATE_URL=""

usage() {
    cat <<'USAGE'
Uso: install-macos.sh [opciones]

  --binary-arm64 URL   Binario para Apple Silicon
  --binary-x64 URL     Binario para Intel
  --binary-file RUTA   Usa un binario ya descargado (desarrollo)
  --origin URL         Origen del panel que habla con el agente
  --update-url URL     Manifiesto de actualizaciones
USAGE
}

while [ "$#" -gt 0 ]; do
    case "$1" in
        --binary-arm64) ARM64_URL="${2:-}"; shift 2 ;;
        --binary-x64) X64_URL="${2:-}"; shift 2 ;;
        --binary-file) LOCAL_BIN="${2:-}"; shift 2 ;;
        --origin) ORIGIN="${2:-}"; shift 2 ;;
        --update-url) UPDATE_URL="${2:-}"; shift 2 ;;
        -h|--help) usage; exit 0 ;;
        *) echo "Opcion desconocida: $1" >&2; usage >&2; exit 1 ;;
    esac
done

case "$(uname -m)" in
    arm64) DOWNLOAD_URL="$ARM64_URL" ;;
    x86_64) DOWNLOAD_URL="$X64_URL" ;;
    *) echo "Arquitectura no soportada: $(uname -m)" >&2; exit 1 ;;
esac

mkdir -p "$AGENT_DIR" "$HOME/Library/LaunchAgents"

if [ -n "$LOCAL_BIN" ]; then
    SOURCE="$LOCAL_BIN"
elif [ -n "$DOWNLOAD_URL" ]; then
    SOURCE="$(mktemp "${TMPDIR:-/tmp}/storely-agent.XXXXXX")"
    trap 'rm -f "$SOURCE"' EXIT
    echo "Descargando el agente de Storely..."
    curl -fsSL "$DOWNLOAD_URL" -o "$SOURCE"
else
    ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

    if [ "$(uname -m)" = "arm64" ]; then
        SOURCE="$ROOT/dist/storely-agent-macos-arm64"
    else
        SOURCE="$ROOT/dist/storely-agent-macos-x64"
    fi
fi

if [ ! -f "$SOURCE" ]; then
    echo "No encontramos el binario del agente." >&2
    echo "Abre Storely > Ajustes > Agente e impresoras y usa el comando de instalacion." >&2
    exit 1
fi

# Reemplazo atomico: sobrescribir un binario en ejecucion invalida su firma
# ad-hoc y macOS mata la siguiente ejecucion con SIGKILL.
cp "$SOURCE" "$BIN.new"
chmod 755 "$BIN.new"
mv -f "$BIN.new" "$BIN"

# El origen y el manifiesto se agregan a la configuracion existente: volver a
# correr el instalador habilita las actualizaciones sin generar un token nuevo
# ni perder las impresoras.
if [ -n "$ORIGIN" ]; then
    "$BIN" --add-origin "$ORIGIN" >/dev/null
fi

if [ -n "$UPDATE_URL" ]; then
    "$BIN" --set-update-url "$UPDATE_URL" >/dev/null
fi

INIT_OUTPUT="$("$BIN" --init)"
TOKEN="$(printf '%s\n' "$INIT_OUTPUT" | sed -n 's/^Token: //p' | head -n 1)"

cat > "$PLIST" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>$LABEL</string>
    <key>ProgramArguments</key>
    <array>
        <string>$BIN</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>WorkingDirectory</key>
    <string>$AGENT_DIR</string>
    <key>StandardOutPath</key>
    <string>$AGENT_DIR/agent.log</string>
    <key>StandardErrorPath</key>
    <string>$AGENT_DIR/agent-error.log</string>
</dict>
</plist>
PLIST

launchctl bootout "gui/$UID/$LABEL" >/dev/null 2>&1 || true

# bootout no es instantaneo: si bootstrap llega demasiado pronto responde
# EIO y la caja se queda sin agente. Se reintenta antes de rendirse.
LOADED=0

for attempt in 1 2 3 4 5 6; do
    if launchctl bootstrap "gui/$UID" "$PLIST" >/dev/null 2>&1; then
        LOADED=1

        break
    fi

    sleep 1
done

if [ "$LOADED" -ne 1 ]; then
    echo "No se pudo registrar el agente." >&2
    echo "Ejecuta: launchctl bootstrap gui/$UID \"$PLIST\"" >&2
    exit 1
fi

launchctl enable "gui/$UID/$LABEL" >/dev/null 2>&1 || true
launchctl kickstart -k "gui/$UID/$LABEL" >/dev/null 2>&1 || true

echo "Agente instalado en: $BIN"
echo "Arranque automatico: $PLIST"
echo "Token: $TOKEN"
echo "Pega ese token en Storely > Ajustes > Agente e impresoras."
echo "App local: http://127.0.0.1:9100/"