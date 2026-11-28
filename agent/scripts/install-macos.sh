#!/usr/bin/env bash
set -euo pipefail

# Instala el agente compilado en macOS y lo deja arrancando con la sesion.
# No necesita sudo: todo vive en la carpeta del usuario.

LABEL="com.storely.agent"
AGENT_DIR="$HOME/Library/Application Support/Storely/agent"
BIN="$AGENT_DIR/storely-agent"
PLIST="$HOME/Library/LaunchAgents/$LABEL.plist"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

case "$(uname -m)" in
    arm64) SOURCE="$ROOT/dist/storely-agent-macos-arm64" ;;
    x86_64) SOURCE="$ROOT/dist/storely-agent-macos-x64" ;;
    *) echo "Arquitectura no soportada: $(uname -m)" >&2; exit 1 ;;
esac

if [ ! -f "$SOURCE" ]; then
    echo "Falta el binario $SOURCE." >&2
    echo "Compilalo primero con: bun run build:macos" >&2
    exit 1
fi

mkdir -p "$AGENT_DIR" "$HOME/Library/LaunchAgents"
cp "$SOURCE" "$BIN"
chmod 755 "$BIN"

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