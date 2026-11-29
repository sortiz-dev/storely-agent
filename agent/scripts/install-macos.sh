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

cp "$SOURCE" "$BIN"
chmod 755 "$BIN"

# La primera ejecucion genera el token; el origen y la actualizacion quedan
# guardados para que el navegador de la caja pueda hablar con el agente.
if [ ! -f "$CONFIG" ]; then
    ORIGINS_JSON="[]"

    if [ -n "$ORIGIN" ]; then
        ORIGINS_JSON="[\"$ORIGIN\"]"
    fi

    AUTO_UPDATE="false"

    if [ -n "$UPDATE_URL" ]; then
        AUTO_UPDATE="true"
    fi

    printf '{\n  "origins": %s,\n  "update_url": "%s",\n  "auto_update": %s\n}\n' \
        "$ORIGINS_JSON" "$UPDATE_URL" "$AUTO_UPDATE" > "$CONFIG"
    chmod 600 "$CONFIG"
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
launchctl bootstrap "gui/$UID" "$PLIST"
launchctl enable "gui/$UID/$LABEL" >/dev/null 2>&1 || true

echo "Agente instalado en: $BIN"
echo "Arranque automatico: $PLIST"
echo "Token: $TOKEN"
echo "Pega ese token en Storely > Ajustes > Agente e impresoras."