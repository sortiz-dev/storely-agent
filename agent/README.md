# Storely print agent

Agente local de impresión. Corre en la caja del negocio, escucha solo en
`127.0.0.1:9100` y recibe tickets ya armados por la app web. No guarda ventas
ni datos del negocio.

Diseño y alcance: [`../docs/08-agente-impresion.md`](../docs/08-agente-impresion.md).

## Instalar en la caja

La caja no necesita Bun ni Node: el panel entrega el binario ya compilado.

1. En **Storely → Ajustes → Agente e impresoras → Instalar agente** descarga el
   instalador de tu sistema o copia el comando que muestra la guía.
2. Ejecuta ese comando en la terminal de la caja. Descarga el binario correcto
   (arm64/x64), deja el arranque automático y muestra el token.
3. Pega el token en la pantalla y comprueba la conexión.

El panel sirve los archivos con URLs firmadas de 12 horas; si el servidor
define `STORE_AGENT_PUBLIC_URL`, usa esa base pública y estable (también para
el manifiesto de actualizaciones). Para publicar los binarios en el servidor:

```bash
php artisan agent:publish
```

Compilar a mano (desarrollo):

```bash
cd code/storely-agent/agent
bun run build          # macOS arm64/x64 y Windows x64 en dist/
bash scripts/install-macos.sh --binary-file dist/storely-agent-macos-arm64 --origin http://mi-negocio.storely.test
```

Windows (sin administrador, deja el arranque en la carpeta Inicio):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-windows.ps1 -BinaryFile dist\storely-agent-windows-x64.exe -Origin http://mi-negocio.storely.test
```

El instalador copia el binario a la carpeta de datos del usuario, escribe el
origen del panel (para que el navegador pueda hablar con el agente), genera el
token y lo imprime. macOS deja un LaunchAgent con `KeepAlive`; Windows un
lanzador oculto en la carpeta Inicio. Si se cae, macOS lo vuelve a levantar.

Configuración estable (no depende de la carpeta donde se ejecute):

- macOS: `~/Library/Application Support/Storely/agent/storely-agent.json`
- Windows: `%APPDATA%\Storely\agent\storely-agent.json`
- Linux: `~/.config/storely-agent/storely-agent.json`

## Desarrollo

```bash
bun install   # no tiene dependencias; solo valida el paquete
bun start     # o bun --hot src/main.ts
bun test
```

La primera ejecución crea el JSON con un token de instalación. Variables:

| Variable | Uso |
| --- | --- |
| `STORE_AGENT_PORT` | Puerto (default `9100`). |
| `STORE_AGENT_TOKEN` | Pisa el token del archivo. |
| `STORE_AGENT_CONFIG` | Ruta del JSON de configuración. |
| `STORE_AGENT_ORIGINS` | Orígenes extra permitidos, separados por coma. |
| `STORE_AGENT_UPDATE_URL` | Manifiesto de actualizaciones. |
| `STORE_AGENT_AUTO_UPDATE` | `1` para aplicar la actualización al arrancar. |

`storely-agent --init` genera el token y sale sin abrir el puerto; es lo que
usan los instaladores.

## Impresoras

Dos caminos:

- **Colas del sistema**: el panel lista las impresoras instaladas en la caja
  (`lpstat` en macOS/Linux, `Get-Printer` en Windows) con el id
  `system:<nombre>`. Es el camino recomendado para USB.
- **Impresoras del JSON**: TCP/RAW (red), archivo o cola con nombre fijo.

En el panel cada impresora recibe nombre, ancho (58/80 mm) y si abre cajón. El
enrutamiento por documento decide qué impresora recibe ticket, comanda o
etiqueta; el ancho viaja en cada trabajo.

```json
{
  "port": 9100,
  "token": "token-de-esta-caja",
  "printers": [
    {
      "id": "caja",
      "name": "Epson TM-T20",
      "document": "ticket",
      "width": 58,
      "transport": { "type": "tcp", "host": "192.168.1.50", "port": 9100 }
    }
  ],
  "update_url": "https://ejemplo.test/storely-agent/latest.json",
  "auto_update": true
}
```

Transportes del JSON: `tcp` (RAW 9100), `spool` (CUPS en macOS/Linux,
winspool RAW en Windows) y `file` (pruebas sin impresora).

## Cola y reintentos

Cada trabajo se guarda con su contenido en `print-jobs.json` antes de
intentarse, así que no se pierde si la impresora está apagada, sin papel o el
agente se reinicia. El primer intento es inmediato; si falla, el agente
reintenta solo con espera creciente (5 s, 30 s, 2 min) hasta 4 intentos. Los
que agotan los intentos quedan como `error` y el panel los muestra con un
botón **Reintentar**.

- `pending` en `/health` y `/jobs` cuenta los trabajos esperando.
- `retrying` cuenta los que ya fallaron al menos una vez y siguen en cola.
- Los trabajos pendientes sobreviven al reinicio del agente.

## API

Todas las rutas salvo `/health` piden `X-Storely-Token`.

```bash
curl http://127.0.0.1:9100/health
curl -H "X-Storely-Token: $TOKEN" http://127.0.0.1:9100/printers
curl -H "X-Storely-Token: $TOKEN" http://127.0.0.1:9100/jobs?limit=20
curl -H "X-Storely-Token: $TOKEN" http://127.0.0.1:9100/update?force=1

curl -X POST http://127.0.0.1:9100/print \
  -H "Content-Type: application/json" \
  -H "X-Storely-Token: $TOKEN" \
  -d '{
    "printer": "system:EPSON_TM_T20",
    "document": "ticket",
    "width": 58,
    "payload": {
      "business": { "name": "Aurora" },
      "items": [{ "name": "Cafe", "quantity": 1, "total": "5.000 COP" }],
      "total": "5.000 COP",
      "openDrawer": true
    }
  }'
```

- `GET /health` → estado, versión, plataforma y estadísticas del día.
- `GET /printers` → impresoras configuradas y colas detectadas.
- `GET /jobs` → historial de trabajos y contadores (`pending`, `retrying`).
- `POST /jobs/{id}/retry` → reintenta un trabajo fallido ahora mismo.
- `GET /update` → versión actual y disponible (`?force=1` salta la caché).
- `POST /update` → descarga, verifica sha256 y reinicia.
- `POST /print` → `{ printer?, document, width?, payload }`; sin `printer` usa
  la primera configurada para ese documento. Responde `200` si imprimió, `202`
  si quedó en cola para reintentarse y `502` si agotó los intentos.

Documentos: `ticket`, `command` y `label`. El historial vive en
`print-jobs.json`, junto a la configuración.

## Actualizaciones

`update_url` apunta a un manifiesto público:

```json
{
  "version": "0.3.0",
  "notes": "Mejoras de impresión",
  "platforms": {
    "darwin-arm64": {
      "url": "https://ejemplo.test/storely-agent-macos-arm64",
      "sha256": "..."
    },
    "win32-x64": {
      "url": "https://ejemplo.test/storely-agent-windows-x64.exe",
      "sha256": "..."
    }
  }
}
```

El agente solo se reemplaza a sí mismo si es un binario compilado cuyo
ejecutable contiene `storely-agent`; en desarrollo (`bun start`) no toca nada.
Windows usa un script que espera a que el proceso salga y arranca el nuevo.
Con `auto_update: true` aplica la versión nueva al arrancar. Sin `update_url`,
el panel muestra que no hay canal de actualizaciones configurado.

## Seguridad

- Solo escucha en loopback.
- Token por instalación comparado en tiempo constante.
- Allowlist de orígenes: `*.storely.test`, `*.storely.cc`, `localhost` y
  `127.0.0.1`, más los que se agreguen en la configuración.
- Los textos se transliteran a ASCII para que cualquier térmica los imprima.

## Pendiente

- Emparejamiento con código de 6 dígitos en vez de pegar el token.
- Publicar el manifiesto y los binarios en un host estable (`STORE_AGENT_PUBLIC_URL`).