# 09 — PWA offline

## Meta

La caja **vende aunque se caiga el internet**. Sincroniza cuando vuelve.

## Estrategia

- PWA installable (manifest + service worker) sobre el mismo build React/Inertia.
  No app nativa en v1.
- Offline: cola de ventas en IndexedDB (outbox) + catálogo/precios cacheados.
  Al reconectar: push FIFO con idempotency-key por venta → el backend rechaza duplicados.
- Conflictos: inventario se reconcilia en servidor (stock como fuente de verdad);
  ventas offline llevan `offline_uuid`, turno y consecutivo local claramente marcados.
- Alcance v1: POS + Parking pueden vender offline. Citas/historias clínicas NO (requieren conexión).

## Reglas

- Ninguna venta se pierde: outbox persistente + reintento + estado visible (“3 ventas por sincronizar”).
- Precios/impuestos se congelan al momento de la venta offline (auditoría).
- E2E de offline entra en QA antes de prod (modo avión real).
