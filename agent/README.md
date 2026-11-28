# Storely print agent

Agente local de impresión. Corre en la caja del negocio, escucha solo en
`127.0.0.1:9100` y recibe tickets ya armados por la app web. No guarda ventas
ni datos del negocio.

Diseño y alcance: [`../docs/08-agente-impresion.md`](../docs/08-agente-impresion.md).

## Arrancar

```bash
cd code/storely-agent/agent
bun install   # no tiene dependencias; solo valida el paquete
bun start
```

La primera ejecución crea `storely-agent.json` con un token de instalación y lo
imprime en la consola. Ese token se pega en **Storely → Ajustes → Impresión**.

Variables disponibles:

| Variable | Uso |
| --- | --- |
| `STORE_AGENT_PORT` | Puerto (default `9100`). |
| `STORE_AGENT_TOKEN` | Pisa el token del archivo. |
| `STORE_AGENT_CONFIG` | Ruta del JSON de configuración. |
| `STORE_AGENT_ORIGINS` | Orígenes extra permitidos, separados por coma. |

## Impresoras

`storely-agent.json` permite varias impresoras y enruta por documento:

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
    },
    {
      "id": "cocina",
      "name": "Comandas 80 mm",
      "document": "command",
      "width": 80,
      "transport": { "type": "spool", "queue": "EPSON_TM_T20" }
    },
    {
      "id": "pruebas",
      "name": "Archivo local",
      "document": "label",
      "transport": { "type": "file", "path": "/tmp/storely-label.bin" }
    }
  ]
}
```

Transportes:

- `tcp`: térmica de red por el puerto RAW (9100). Es el camino recomendado.
- `spool`: cola de CUPS (`lp -o raw`). macOS/Linux; Windows aún no.
- `file`: escribe los bytes en un archivo. Útil para probar sin impresora.

## API

Todas las rutas salvo `/health` piden `X-Storely-Token`.

```bash
curl http://127.0.0.1:9100/health
curl -H "X-Storely-Token: $TOKEN" http://127.0.0.1:9100/printers

curl -X POST http://127.0.0.1:9100/print \
  -H "Content-Type: application/json" \
  -H "X-Storely-Token: $TOKEN" \
  -d '{
    "document": "ticket",
    "payload": {
      "business": { "name": "Aurora" },
      "items": [{ "name": "Cafe", "quantity": 1, "total": "5.000 COP" }],
      "total": "5.000 COP",
      "openDrawer": true
    }
  }'
```

- `GET /health` → estado, versión y número de impresoras configuradas.
- `GET /printers` → impresoras configuradas y colas detectadas en el sistema.
- `POST /print` → `{ printer?, document, payload }`; si no se indica
  `printer`, usa la primera configurada para ese documento.

Documentos: `ticket` (58/80 mm), `command` (comanda de cocina) y `label`.

## Seguridad

- Solo escucha en loopback.
- Token por instalación comparado en tiempo constante.
- Allowlist de orígenes: `*.storely.test`, `*.storely.cc`, `localhost` y
  `127.0.0.1`, más los que se agreguen en la configuración.
- Los textos se transliteran a ASCII para que cualquier térmica los imprima.

## Pendiente (siguiente rebanada)

- Emparejamiento con código de 6 dígitos y HMAC por tenant + sucursal.
- Cola persistente con reintentos si la impresora está apagada o sin red.
- USB en Windows vía spooler.
- Enrutamiento por sucursal y documentos desde el manager.
