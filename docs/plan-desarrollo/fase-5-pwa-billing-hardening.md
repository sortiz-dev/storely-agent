# Fase 5 — PWA offline + Billing + Hardening (3 sem)

> Objetivo: beta cerrada CO lista para `storely.cc`. Caja vende en modo avión.

## Depende de
Fase 4. Docs `09-pwa-offline.md`, `08-agente-impresion.md`, mockups `s-agente-offline`, `s-ajustes-plan`, `s-ajustes-seguridad`, `s-ajustes-pagos`, `s-ajustes-sucursales`, `s-admin-detalle`, `s-soporte` (base).

## 5.1 PWA offline
- [ ] Installable (manifest + service worker) sobre mismo build Inertia/React. No nativa v1.
- [ ] Outbox IndexedDB: ventas offline con `offline_uuid` + turno + consecutivo local. Push FIFO con idempotency-key, backend rechaza duplicados.
- [ ] Precios/impuestos congelados al momento de venta (auditoría). Stock se reconcilia en servidor (fuente verdad).
- [ ] Alcance: POS + Parking offline. Citas/historias NO (requieren conexión).
- [ ] E2E en QA modo avión real: vender/cobrar/imprimir/buscar sin red, anular de otro equipo bloqueado (requiere servidor), al volver sube en orden + 1 kardex + avisa choques. UI “3 ventas por sincronizar”.

## 5.2 Planes, billing, límites
- [ ] Planes según `13-planes-precios.md`: Starter/Growth/Scale, Growth con 1 sucursal, trial 30 días nivel Scale, anual 10×. Add-ons: pack $19k, sucursal $25k, caja $7k, usuario $9k (5×$35k). Uso real visible. Subir no migra ni cobra doble; bajar avisa qué se pierde.
- [ ] Enforcement por tenant: branches, cajas, usuarios, packs, storage y respuestas del bot. Billing propio sobre **Wompi** (doc 13 §10): fuentes de pago tokenizadas, webhook idempotente, reintentos, dunning y estados de §5. PSE y efectivo renuevan manual.
- [ ] FE **pausada**: no se integra en Fase 5. Dejar el cobro preparado para `tax_document` (tipo, estado, xml, cufe) y el ticket/PDF válido. Retomar con demanda real; análisis en doc 13 §6.
- [ ] Pagos e impuestos: medios ordenados una vez, POS los ofrece en ese orden. Impuesto incluido, ticket desglosa.
- [ ] Sucursales y cajas: cada una abre caja/arqueo, equipo+impresora, agregar con código, ver sin latir.

## 5.3 Seguridad y soporte
- [ ] 2FA obligatorio owner/support, sesiones por equipo revocables sin soporte, acciones con PIN, exportación auditada.
- [ ] Admin empresas (app aparte, `is_internal`, tema fijo): plan/uso/packs/equipos/auditoría/MRR/estado.
- [ ] Impersonación 30 min solo-lectura inicial, registrada, visible al dueño, cierre propio.

## 5.4 Observabilidad y prod
- [ ] Pulse/Horizon/Telescope en QA, backups PG diarios + lifecycle R2, reintentos colas.
- [ ] Beta cerrada CO → `storely.cc`. Checklist prod: wildcard certs, R2 prod, variables, 2 tenants prueba, corte avión, arqueo al centavo.

## Demo de salida
- POS vende 5 tickets en avión, imprime por agente, al volver sincroniza sin duplicar, plan/billing y sesiones/2FA funcionan, beta lista.

## Riesgos
- Conflictos precio/stock offline → servidor manda, avisar choque, nunca perder venta.
