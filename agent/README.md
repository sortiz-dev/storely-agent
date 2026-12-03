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
el manifiesto de actualizaciones).

## Publicar una version

Un solo comando compila, sube los binarios y los instaladores, y comprueba que
el manifiesto publico quedó con la version nueva:

```bash
cd code/storely-agent/agent
export STORE_AGENT_PANEL=https://storely.cc
export STORE_AGENT_RELEASE_TOKEN=...   # el mismo del .env del panel
bun run release
```

Antes de publicar sube `version` en `package.json` y el valor por defecto de
`config/agent.php` en el panel: el agente compara su version contra el
manifiesto y solo se actualiza si la publicada es mayor.

Opciones: `--skip-build` (publica lo que ya esta en `dist/`), `--version=x.y.z`
(por defecto la de `package.json`), `--panel=` / `--token=` y `--dry-run`.

Al terminar compara el manifiesto publico con los binarios que acaba de
compilar: si no coinciden (por ejemplo porque un deploy estaba reemplazando el
contenedor a mitad de la subida) el comando sale con error, y el workflow de
GitHub marca el run en rojo en vez de dejarlo en verde. `--verify-only` hace
solo esa comparacion, sin compilar ni subir nada, y sirve para revisar un
panel despues de un deploy.

El panel recibe cada archivo en fragmentos de 16 MB por
`POST agent/releases/publish/chunk` con el header `X-Storely-Release`, porque
Cloudflare corta los bodies de mas de 100 MB y el nginx del contenedor en
24 MB. Al completarse los tres binarios el panel reescribe `manifest.json` con
sus hashes. En el servidor hace falta una sola variable:

```dotenv
STORE_AGENT_RELEASE_TOKEN=un-token-largo-y-aleatorio
```

Sin esa variable la ruta de publicacion responde 404. Alternativa en el propio
servidor, cuando los binarios ya estan en el disco del contenedor:

```bash
php artisan agent:publish
```

### Publicar desde GitHub

El workflow `.github/workflows/release-agent.yml` corre `bun run release` en
cada tag `vX.Y.Z`, que tiene que coincidir con `agent/package.json`. Solo hace
falta el secret `STORE_AGENT_RELEASE_TOKEN` en el repo:

```bash
git tag v0.3.11 && git push origin v0.3.11
```

**Run workflow** en la pestana Actions republica la version que ya esta en
`package.json` sin crear un tag. Es lo que hay que usar cuando un despliegue
del panel recrea el contenedor y `/agent/releases/` empieza a responder 404:
el mismo commit vuelve a subir binarios, instaladores y manifiesto.

Los archivos publicados viven en `storage/app/agent` del contenedor, asi que
sin un volumen persistente se pierden en cada despliegue. El negocio necesita
**Persistent Storage** montado en `/var/www/html/storage/app`; en esa misma
carpeta estan las imagenes de marca (`storage/app/public`), que tambien se
perdian en cada deploy.

## App local

El agente sirve una app en `http://127.0.0.1:9100/` (también en `/ui`) para
lo de todos los días, sin entrar al panel de Storely: token listo para copiar,
URL del manifiesto, actualización automática y cola de impresión. Se abre con
`storely-agent --open` o con el botón **Abrir app del agente** de Ajustes →
Agente e impresoras.

La app guarda el manifiesto en el JSON de la caja mediante
`POST /config` (token obligatorio) y mantiene el resto de la configuración.
El instalador usa el mismo camino (`--set-update-url`, `--add-origin`):
reinstalar una caja ya configurada activa las actualizaciones sin generar un
token nuevo ni perder las impresoras.

Compilar a mano (desarrollo):

```bash
cd code/storely-agent/agent
bun run build          # macOS arm64/x64 y Windows x64 en dist/
bash scripts/install-macos.sh --binary-file dist/storely-agent-macos-arm64 --origin http://mi-negocio.storely.test
```

Windows (sin administrador):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install-windows.ps1 -BinaryFile dist\storely-agent-windows-x64.exe -Origin http://mi-negocio.storely.test
```

El instalador copia el binario a la carpeta de datos del usuario, escribe el
origen del panel (para que el navegador pueda hablar con el agente), genera el
token y lo imprime. macOS deja un LaunchAgent con `KeepAlive`.

En Windows deja una tarea programada que arranca al iniciar sesion y ejecuta,
a traves de `wscript.exe`, el lanzador `start-agent.vbs`: abre el agente en
modo supervisor (`--supervise`) **sin ventana**. La tarea se repite cada
minuto; el lanzador consulta `/health` antes de arrancar, asi que si el agente
ya responde no hace nada y si murio lo levanta, sin dos procesos peleando por
el puerto. El supervisor reinicia el proceso si se cae y aplica las
actualizaciones. Nada depende de una terminal abierta. El mismo lanzador
oculto se copia ademas a la carpeta Inicio: si la tarea programada no llega a
arrancar (politicas del equipo, un estado raro del programador), al iniciar
sesion el agente se levanta igual; y si ya esta vivo el lanzador mira `/health`
y no hace nada, asi que no hay dos procesos peleando por el puerto.

El instalador tambien deja **Storely Agente** en el menu Inicio: si la caja se
quedo sin agente, ese acceso lo levanta y abre la app local
(`http://127.0.0.1:9100/`) en el navegador. Si una politica deshabilita el
Windows Script Host, la tarea ejecuta el `.exe` directo: vuelve la ventana de
consola, pero la caja imprime.

Registro en Windows: `%APPDATA%\Storely\agent\agent.log` (rota a 2 MB).
Reinstalar no genera token nuevo ni pierde las impresoras, y ahora detiene la
version anterior antes de copiar (Windows bloquea el `.exe` en ejecucion).

Para revisar una caja:

```powershell
Get-ScheduledTask -TaskName 'Storely Agent' | Format-List State
Get-ScheduledTaskInfo -TaskName 'Storely Agent' | Format-List LastRunTime, LastTaskResult
(Get-ScheduledTask -TaskName 'Storely Agent').Actions | Format-List Execute, Arguments
Invoke-RestMethod http://127.0.0.1:9100/health
Get-Content "$env:APPDATA\Storely\agent\agent.log" -Tail 20
```

`Get-ScheduledTask` no tiene `LastTaskResult`: pedirlo ahi imprime el resultado
en blanco aunque la tarea si haya corrido (parece que nunca arranco). El dato
sale de `Get-ScheduledTaskInfo`.

Lo normal es `State : Ready` y `/health` respondiendo. En una caja con el
instalador viejo puede quedar `LastTaskResult : 3221225786` (`0xC000013A`):
esa consola cerrada mato al agente. Con la tarea actual el proceso ya no tiene
ventana, asi que eso no vuelve a pasar.

Si queda `State : Ready` y `/health` no responde, el agente no llego a
arrancar. El instalador actual ya no termina en un aviso mudo: si la tarea no
lo levanta, prueba el lanzador oculto, despues el binario directo, y siempre
escribe la version instalada, la accion y el ultimo resultado de la tarea y las
ultimas lineas del registro. A mano, el error se ve asi:

```powershell
& "$env:APPDATA\Storely\agent\storely-agent.exe" --supervise
```

Dos pistas que ahora imprime el instalador:

- `Arranque sin ventana: NO · el Windows Script Host esta deshabilitado`: la
  tarea vuelve a ejecutar el `.exe` de consola y esa ventana, al cerrarse, mata
  al agente con `0xC000013A`. Lo habilita un administrador.
- `Execute` de la tarea apuntando al `.exe` en vez de a `wscript.exe`: el
  registro de la tarea fallo (el instalador ya no lo silencia, imprime el
  motivo) y la caja sigue con la tarea vieja.

Las cajas con una version anterior a la 0.3.10 necesitan **volver a ejecutar el
instalador una vez**: el arranque viejo (un `.vbs` de la carpeta Inicio, o la
tarea lanzando el `.exe` de consola) no puede repararse solo. El instalador
nuevo borra ese lanzador y deja la tarea con el lanzador oculto.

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
- `queue.active` cuenta los que se están imprimiendo ahora mismo.
- Los trabajos pendientes sobreviven al reinicio del agente.

## Por qué el agente es confiable

Cuatro comandas seguidas desde cocina dejaban tickets sin cabecera y el panel
tardaba en responder. Las causas y lo que hace el agente ahora:

- **Un turno por impresora física.** Los trabajos de la misma cola se imprimen
  de uno en uno y en orden (con 350 ms de pausa después del corte), aunque se
  pidan con ids distintos (`system:` y la ruta configurada). Antes dos envíos
  simultáneos mezclaban sus bytes en la misma térmica: el `ESC @` y la cabecera
  de uno terminaban dentro del otro ticket, o directamente se perdían.
- **Margen superior en milímetros.** El ticket y la comanda avanzan 20 mm de
  papel antes de la cabecera. La cuchilla está más abajo que el cabezal y dos
  líneas no alcanzaban: la cabecera salía cortada desde la dirección o el
  horario. Si la impresora descarta el arranque del stream, lo que se pierde
  es margen en blanco y no datos.
- **Flush real en TCP.** El stream va por bloques y el socket espera `finish`
  antes de cerrarse; antes se cerraba en el callback de `write` y con el buffer
  de la térmica lleno se perdía el final del ticket.
- **PowerShell una sola vez en Windows.** Un proceso por instalación compila el
  C# de winspool una vez y recibe cada trabajo por stdin. Antes cada ticket
  arrancaba PowerShell y recompilaba el C#, entre uno y tres segundos cada uno.
- **Respuesta corta.** `/print` espera 1,5 s; si el trabajo todavía no salió
  responde `202` con el id del trabajo y el panel lo sigue en la cola. Antes el
  navegador esperaba hasta seis segundos y cortaba a los cinco, marcando como
  fallido un ticket que ya estaba saliendo.
- **Clave de idempotencia.** El panel manda `key` en cada `/print` y reintenta
  con la misma clave si no hubo respuesta: el agente devuelve el trabajo
  original y no manda bytes otra vez a la térmica.

El lenguaje no era el problema: Bun compila un binario único sin instalar Node
en la caja y las pruebas de la cola corren con `bun test`. Lo que fallaba era
la concurrencia y los tiempos, no el runtime.

En Windows se sumaban cuatro problemas de plataforma: el arranque colgaba de
un `.vbs` de la carpeta Inicio (y la tarea lanzaba el `.exe` de consola, asi
que cerrar su ventana mataba al agente con `0xC000013A`), nadie reiniciaba el
agente si se caía, la actualización automática lo relanzaba dentro de una
ventana de PowerShell que se podía cerrar, y la topbar listaba impresoras cada
pocos segundos con un PowerShell nuevo sin timeout (con el spooler colgado el
panel mostraba la caja en rojo aunque el agente estuviera sano). Ahora hay
supervisor, tarea programada con lanzador oculto, registro en archivo,
instancia única, actualización por handshake y listado de impresoras con
timeout y caché de 30 s.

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