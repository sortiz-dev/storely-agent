# Fase 2 — POS + Inventario + Caja (3 sem)

> Objetivo: un informal vende, cierra turno y ve reportes en QA. Demo vendible.

## Depende de
Fase 1. Mockups `s-inicio`, `s-pos`, `s-cobro`, `s-productos`, `s-producto-form`, `s-caja`, `s-recursos`, `s-reportes`, `s-inventario`, `s-kardex`, `s-conteo`, `s-etiquetas`, `s-devoluciones`, `s-preventas`, `s-proveedores`, `s-caja-mov`, `s-turnos`, `s-reportes-detalle`, `s-reportes-inv`, `s-clientes-ficha`, `s-fiado`, `s-equipo`, `s-onb-import`, `s-onb-packs` (base), `s-traslado`, `s-compra-devolucion`.

## 2.1 Catálogo e importación
- [x] `Modules/Pos` genérico: producto por unidades de un SKU (`price_cents`, `sku`, `barcode`, categoría, stock por sucursal) y `is_visible_in_store` para publicarlo o esconderlo en la tienda. Nada de TCG aquí: sirve igual a retail, cafetería o TCG.
- [x] `Modules/Tcg` como vertical aparte: `tcg_cards` guarda la impresión de Scryfall (`scryfall_id`, set, número, colores, rareza, imágenes, precio de referencia) y `tcg_inventory` la variante vendible por sucursal (condición, idioma, foil, precio, cantidad, visibilidad). La vitrina filtra por set y color.
- [x] Importador Scryfall: `ScryfallClient` + `TcgCardImporter` (idempotente por `scryfall_id`), comando `tcg:import "set:blb"` dentro del tenant con `tenants:run`.
- [x] Panel POS: tabla del catálogo con búsqueda (nombre/SKU/código), filtro por categoría y visibilidad, stock por sucursal, paginación server-side, alta/edición y switch «en tienda» por producto.
- [x] Panel TCG: buscador de Scryfall (nombre, set, color, rareza), alta de singles por condición/idioma/foil/precio/cantidad y decks con sus cartas y precio propio. Singles y sellado no comparten tabla ni filtros.
- [x] Separadores de singles por expansión o con nombre propio; dentro se agrega desde el inventario global, desde una búsqueda en Scryfall o desde una URL de Scryfall.
- [x] Importación de decks desde un enlace público de Moxfield o desde texto plano, con autocompletado de nombres de carta en el buscador de singles.
- [x] Decks publicados en la tienda pública bajo «Decks personalizados» (nombre, descripción, precio y cantidad de cartas), con interruptor de visibilidad por deck.
- [x] Datos de prueba por negocio: `php artisan tenants:seed --class=DemoCatalogSeeder --force` (9 productos, 9 cartas con inventario, 3 separadores y 2 decks).
- [ ] Completar TCG: importación de un set completo y sincronización de precios de referencia.
- [ ] Importador Excel real: drop, stats (crear/actualizar/errores), preview fila a fila, duplicados (omitir/actualizar/crear), sin precio se omiten sin bloquear, reporte errores descargable, reimportar no duplica, job background. Probar con Excel piloto real (1k+ filas).
- [ ] Etiquetas 38×25 con precio/SKU/EAN desde producto, plantilla imprimible. Sin Word.

## 2.2 POS y cobro
- [ ] POS 2 columnas teclado+lector: buscar `F2`, chips (Todos/Singles/Sellado/Accesorios/Cafetería/Cover/Eventos), tiles tag/meta/precio/stock, cover + evento mismo ticket.
- [ ] Carrito #borrador + nota/descuento inline. Totales IVA incluido, desglose. Cobrar `F4`, descuento `F8`, `Esc` limpia.
- [ ] Cobro mixto efectivo+tarjeta+Nequi, vuelto, cobrar+imprimir / cobrar sin imprimir. Idempotency key por venta (reintento no duplica).
- [ ] Inicio dueña: KPIs turno abierto, ventas/hora pico+mezcla, ahora en vivo (mesas/PCs/cover/evento), top productos, necesita atención (stock bajo, cierre con diferencia, filas sin importar, preorder por vencer).

## 2.3 Inventario y compras
- [ ] Stock por sucursal (disponible/mínimo/comprometido/valorizado/pedidos sugeridos). Ajuste deja kardex + motivo, POS lo ve al instante.
- [ ] Kardex por producto con saldo (venta/compra/ajuste/devolución).
- [ ] Conteo por zona/categoría con lector, no bloquea venta, diferencias se aprueban antes de tocar stock.
- [ ] Proveedores con condiciones/plazo/flete/responsable. Recepción contra orden (pedido vs recibido, costo promedio, faltantes).
- [ ] Traslado origen-destino-transportador-bultos + 2 firmas. Sale al despachar, entra al recibir. Faltante = incidencia.
- [ ] Devolución POS contra ticket (vitrina vs baja, efectivo de caja abierta firmado). Devolución a proveedor = nota crédito a deuda o a favor + vínculo orden original.
- [ ] Preventas: abono → unidad comprometida no vendible doble, aviso WhatsApp al llegar.
- [ ] Fiado: límite/vencimiento/abonos/recordatorio digno. Ficha 360 (gasto, juego, deuda, puntos).

## 2.4 Caja y reportes
- [ ] Turnos/arqueos: base, retiros a bóveda, gastos con soporte, vueltos. Todo con motivo+firma. Arqueo por denominación local, servidor confirma. Diferencia obliga nota. 24h+ solo ajuste con motivo.
- [ ] Historial turnos con diferencia/firma, patrón por cajero.
- [ ] Reportes: día (hora/mezcla/top/margen), detalle (filtro cajero/método/producto → ticket, exporta lo visto), inventario-margen (rotación, margen categoría, plata dormida, quiebres).

## 2.5 Transversal
- [ ] Scout/Meilisearch productos (índice por tenant), media R2, `activitylog`, permisos finos (manager crea productos sí/no, cashier no ve margen — definir Q5).
- [ ] Packs base: POS Retail siempre activo; TCG/Cafetería flags que prenden menú (prepara Fase 3/4). Pack Principal define home.

## Demo de salida
- Piloto sube su Excel, vende cover + sobres + gaseosa en un ticket, cobra mixto, cierra turno con arqueo, ve kardex y reportes al centavo. 3 stock bajo aparecen en “atención”.

## Riesgos
- Excel real sucio → no endurecer formato, validar fila a fila.
- IVA incluido vs desglose → precio mostrado = cobrado; ticket desglosa.
