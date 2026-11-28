# 12 — Mockups v3 · decisiones de producto

> Fuente del prototipo v3: `mockups/index.html` (74 pantallas) + `mockups/README.md`.
> **Explorador de diseño shadcn:** `docs/mockups/index.html` (35 pantallas, 8 estilos, 7 base colors, 18 temas). Ver `docs/mockups/README.md`.
> Estado: **prototipo de referencia, no especificación pixel-perfect**.
> No hay backend, ni estados de error de red, ni responsive real (lienzo 1440×900).
> Los datos son inventados pero coherentes (Aurora Games, Bogotá, TCG + cafetería + PCs, COP con IVA incluido).
> Abrir con doble clic en `index.html`. Paleta + claro/oscuro se guardan en `localStorage` (`storely-mockup-theme`).

> **Nuestros mockups (lote 1: pantallas 01–11) viven en `mockups/`** (raíz del repo), redibujados con el sistema shadcn: tokens `--primary/--sidebar/--ring`, 6 presets de marca y claro/oscuro. Ver `mockups/README.md`. El explorador de `docs/mockups/` es la referencia visual para comparar estilos y temas. Este doc sigue siendo la referencia de producto para los lotes siguientes.

Recorrido: índice izquierda o flechas ← →. Cada pantalla trae abajo su propósito y doc origen
(F1, F3–F6, `negocio/01`, `negocio/03`, `negocio/05`, `negocio/06`, `negocio/07`, decisiones 32–35).
Esos documentos `F*` / `negocio/*` **no existen aún en `docs/`**; este doc 12 congela lo que los mockups ya decidieron
para no perderlo cuando se redacten.

## 0. Principios que los mockups fijan (respetar en código)

1. **El cliente compra su negocio funcionando, no herramientas.** Se venden packs completos (POS Retail, TCG Store, Cafetería…), no checkboxes de features.
2. **La sucursal es la unidad que abre caja.** Sin sucursal no hay turno. Dirección + horario + recursos se configuran una vez y el POS los hereda.
3. **Los permisos son del rol, no de la persona.** Dueña todo; cajera cobra + cierra turno; cocina ve comandas, no toca caja. Anular venta pagada = PIN manager.
4. **La importación ES el onboarding.** Se acepta el Excel real, se valida fila a fila, reimportar no duplica, nada se guarda hasta confirmar.
5. **La fidelidad se juega en el mostrador.** Cajero ve nivel/puntos/canjes sin salir del cobro.
6. **Superficies de cliente ≠ shell admin.** Tienda pública, perfil jugador, TV torneo, QR mesa, kiosco PC, bloqueo PC, Battle Arena, pedido móvil, check-in gym, reserva web **no llevan menú de administración**.
7. **La caja sigue vendiendo sin internet.** Catálogo en caché + cola local + impresión local + sincronización en orden con idempotencia.
8. **La venta nunca se bloquea por DIAN/red.** Contingencia + reintento automático + aviso.

## 1. Acceso (01–02)

- **Login global contra API** (sesión cookie + CSRF). Después se elige empresa y rol. Dueño multi-negocio = una sola identidad.
- Entrada cajero con **PIN operador** (no TOTP). Bloqueo POS por inactividad 120 s.
- **2FA TOTP** solo para cuentas con contraseña, en equipo nuevo. Equipo de confianza 30 días. Acciones sensibles piden PIN manager aunque haya sesión.
- Copy login: “una caja que sigue vendiendo si se cae el internet / inventario real, kardex y alertas / números del día desde el móvil”.

Implicación docs: completa `03-modelo-tenancy.md` (doble puerta) + `04-roles-permisos.md` (PIN operador ≠ TOTP, 2FA owner/support recomendado obligatorio).

## 2. Onboarding 5 pasos (03–08) — copiar casi tal cual

### 2.1 Tu negocio (03)
- Sin NIT/RUC para operar. Campos: nombre, tipo negocio, ciudad, teléfono/WhatsApp, moneda (COP), timezone (`America/Bogota`).
- **Paleta de marca** elegida aquí; tiñe POS + manager + ticket. 6 paletas curadas (ver §10). Perfil tributario opcional.
- Preview ticket al lado: nombre, ciudad, IVA desglosado, “gracias por jugar aquí · caja 01”.

### 2.2 Sucursal (04)
- Campos: nombre (Principal), dirección, ciudad, teléfono local, horario (Lun–Sáb 10:00–20:00).
- **Recursos cobrables:** mesas (cover/día), PCs (tarifa/hora), barra/cafetería (QR). Con steppers (8/6/12). Regla: mesa libre no genera ticket; ocupada sí. Se abren/cierran desde POS o QR.
- Preview sucursal: mapa, abierta/cerrada, stats mesas/PCs/barra, caja 01 lista, ticket completo.
- Plan incluye 2 sucursales, cada una con su caja.

### 2.3 Packs (05)
- Grid packs: POS Retail (kardex, listas precio, fiado, etiquetas), TCG Store [Principal] (singles, sellado, preorders, cover/mesas, premios), Cafetería (modificadores, combos, propinas), Barbería (reservas, comisiones), Gimnasio (recurrente, clases), Veterinaria (historia, lotes/vencimientos).
- Uno marcado **Principal** define el home. Límite por plan visible: `Growth · 2 packs incluidos` + meter `3 de 2 = +$19.000/mes`. Total mensual $98.000 ($79.000 + $19.000), 14 días prueba, sin cobro hoy.
  - *Actualizado 23-nov-2026:* los límites y el trial del mockup quedaron superseded. Growth trae **1 sucursal** (la segunda se compra) y el trial es de **30 días con nivel Scale**. Precios y add-ons vigentes en [`13-planes-precios.md`](./13-planes-precios.md).
- Regla: packs se activan/desactivan sin perder datos. Catálogo compartido.

### 2.4 Equipo (06)
- Invitar por WhatsApp (+57 3xx), rol + sucursal. Lista: dueña activa, cajera PIN 4821 turno tarde, cocina sin caja, invitación pendiente.
- Matriz visible: cobrar+descuento hasta $20.000, cerrar turno+arqueo, ver reportes/margen, anular pagada (PIN mgr).
- Cómo entra cajero: 1) abre link WhatsApp (misma web, nada que instalar) 2) crea PIN 3) entra al turno abierto. Link vence 48h, 1 solo canje.

### 2.5 Importar catálogo (07)
- Drop `catalogo-aurora-nov.xlsx`: 1.284 filas, 42 cols, 312 KB.
- Stats: 1.189 crear, 83 actualizar, 12 errores. Vista previa con SKU, precio, badge Nuevo/Duplicado/Falta precio.
- Issues: 9 sin precio (se omiten, no bloquean), 2 SKU duplicados (omitir/actualizar/crear), 1 condición inválida (Mint → sugerir NM).
- Acciones: Importar 1.272 + Descargar reporte errores. Corre en background, “puedes seguir usando Storely”.

### 2.6 Todo listo (08)
- No es mensaje éxito: es resumen + **4 pasos que arrancan el negocio** (primera venta). Mantener esa idea.

## 3. Operación diaria (09–11)

### Inicio del negocio (09) — home dueña
- Header: “Buenos días, Ana · Martes 18 · Turno #482 abierto 09:12” + búsqueda `⌘K` + botón Agente + Abrir POS.
- KPIs turno abierto: ventas hoy $1.284.000 (+12% vs ayer), tickets 63, ticket promedio $20.381 (−4% por comida), margen 34,2% (+1,8 pts).
- Ventas por hora 09–20 con pico 19:00 $184.000 + mezcla Efectivo 66% / Tarjeta 28% / Nequi 6%.
- **Ahora en la tienda (en vivo):** mesas 3/6, PCs 2/4 + $18.400 acumulado, cover día 29 entradas $145.000, FNM Draft 19:00 12/20.
- Top hoy: Booster Box $867.000 (3u), Sobre Surging Sparks $642.200 (38u), Charizard ex $420.000, Gaseosa $139.500 (31u).
- **Necesita tu atención (4):** 3 stock bajo, cierre ayer con diferencia −$500 sin nota, 12 filas sin importar, preorder vence en 3 días (6 abonos).

### POS Venta (10)
- Topbar: caja abierta turno #482, Principal Caja 01, reloj 19:24, impresora lista, operadora Ana, Bloquear.
- Búsqueda “producto, SKU o escanear…” `F2`. Chips: Todos 1.248, Singles 412, Sellado 286, Accesorios 194, Cafetería 318, Cover 6, Eventos 2.
- Tiles con tag/meta/precio/stock. Cover y Evento entran al mismo ticket que sobre/gaseosa.
- Carrito #borrador: cover mesa 4, 2× sobre, gaseosa, maní. Nota/descuento inline. Totales: subtotal $38.655, IVA 19% incluido $7.345, descuento $0, total $46.000. Botón Cobrar `F4`. Footer: F2 buscar, F8 descuento, Esc limpiar, PIN 120 s.

### Cobro mixto (11)
- Efectivo + tarjeta, vuelto, dos salidas: cobrar+imprimir / cobrar sin imprimir. **Idempotency key reutilizada si cajero reintenta.**

### Salón: venta del día (nuevo, 28-nov-2026)
- El POS cubre **todo el catálogo**: búsqueda server-side por nombre, SKU o código de barras y filtro por categoría, con paginación de 24 y “cargar más”. Nada de cortar en 200 productos.
- Entrada a **Salón** desde el sidebar. Arriba: cuentas abiertas, por cobrar, abonado hoy y cerradas hoy. Buscador por nombre o nota y tarjetas con tiempo, ítems, total, abonado y saldo.
- **Abrir cuenta** registra nombre, cliente del club opcional y nota (mesa/PC). Los consumos se agregan después, con marca “incluido” para cover/cortesía/premio: descuenta stock y queda en $0.
- La cuenta vive **entre turnos**: se puede abonar una parte y pagar el resto en otra visita. Al saldo $0 se convierte en un solo ticket con todos sus pagos enlazados; los puntos se abonan una vez al cerrar.
- El pago acepta varias líneas (efectivo/tarjeta/transferencia), puntos del club y premios. También se puede cobrar una cuenta de $0 (solo cortesías) para cerrarla.
- **Caja:** el detalle del turno (fondo, efectivo esperado, tickets, cuentas abiertas, totales por método y movimientos) se consulta desde el chip de caja abierta del POS, sin salir de la venta. Solo se cierra a mano; las cuentas abiertas siguen pendientes al cerrar y se cobran en el turno siguiente.

## 4. Gestión, inventario, caja (12–30)

- **Productos lista (12):** una sola DataTable, filtros, stock, estados, paginación server-side. Singles conviven con sellado/cafetería.
- **Alta (13):** distingue producto por cantidad vs single por unidad. Atributos TCG (set, condición, idioma, foil) definen inventario/venta, no son campos sueltos.
- **Caja cierre (14):** arqueo por denominación calculado local, servidor confirma. Diferencia obliga nota. Después 24h solo ajuste con motivo.
- **Mesas y PCs (15):** cover es tarifa, no producto. Vista “¿hay mesa?” + cobro tiempo transcurrido sin salir de caja.
- **Reportes día (16) / Ventas detalle (26) / Inventario-margen (27):** ventas por hora, mezcla pagos, top, margen, plata dormida, quiebres, rotación por categoría. Del total al ticket (filtro cajero/método/producto). Exporta lo que se ve.
- **Inventario existencias (17):** stock por sucursal, mínimo, valorizado, comprometido, pedidos sugeridos. Ajuste deja kardex + motivo; POS lo ve al instante.
- **Kardex (18):** historia por producto (venta, compra, ajuste, devolución) con saldo. Respuesta a “¿dónde está mi stock?”.
- **Conteo físico (19):** por zona/categoría, con celular/lector, **no bloquea venta**, diferencias se aprueban antes de tocar stock.
- **Etiquetas (20):** 38×25 con precio, SKU, EAN. Desde el producto, sin Word. Plantilla imprimible.
- **Devolución POS (21):** contra ticket, movimiento inverso, decide vitrina vs baja, efectivo sale de caja abierta y queda firmado. No borra la venta.
- **Preventas/abonos (22):** deuda de mercancía. Abono → unidad comprometida → no vendible doble. Aviso WhatsApp al llegar pedido.
- **Proveedores (23):** con condiciones, plazo, flete, responsable. Orden se arma sola. Recepción contra orden, no contra factura (24/compras): pedido vs recibido, costo promedio, faltantes.
- **Caja movimientos (24):** base, retiros a bóveda, gastos con soporte, vueltos. Todo pide motivo+firma; arqueo suma sin sorpresas.
- **Turnos/arqueos (25):** historial con diferencia y firma. Comparar turnos sin Excel; detectar patrón por cajero.
- **Clientes ficha 360 (28):** gasto, qué juega, qué debe, puntos. Memoria de mostrador con permiso, no CRM marketing.
- **Fiado (29):** existe y se formaliza: límite por cliente, abonos, vencimiento, recordatorio que no avergüenza. Negarlo lo manda al cuaderno.
- **Equipo y roles (30):** personas, roles, PIN, matriz permisos, sesiones. Quién cobra/anula/ve margen queda con nombre.

Siguientes flujos v3.1 (71–73) ya decididos aquí:
- **Traslado (71):** no es venta/compra. Documento origen-destino-transportador-bultos + 2 firmas. Sale al despachar, entra al recibir. Faltante = incidencia, no ajuste silencioso.
- **Devolución a proveedor (73):** no es ajuste stock. Nota crédito que descuenta deuda o queda a favor. Kardex registra salida + vínculo a orden original.

## 5. Fidelidad y comunidad (31–34, 44)

- **Cliente (31):** timeline puntos con vínculo a ticket (compra #1482 +38, FNM +50, canje −500 ticket #1466, buylist crédito +120, box +289). Vencen 12 meses. Recompensas canjeables en POS (sobre 500, cover+gaseosa 700, entrada evento 1.500, bloqueado 2.400). Tarjeta digital Oro #A-1042 con QR, camino a Platino (2.480/4.000, faltan 1.520). Contacto WhatsApp aceptado.
- **Programa (32):** reglas viven en settings empresa, POS obedece. Base venta neta sin IVA/propina. 1pt×$1.000 (≈1%), eventos +50 al cerrar ronda, buylist crédito +20%, cover/alquiler no acumulan, canje >2.000 pide PIN. Niveles por gasto 12m: Bronce $0 1×, Plata $600k 1,2×, Oro $1,8M 1,3×, Platino $4M 1,5×. Solo existencias reales. Salud: pasivo $1.218.000 (121.800 pts × $10), emitidos 184.200, canjeados 62.400 (34%), vencidos 8.100.
- **Vitrina premios (33):** pública, stock real, “te faltan X”. Compartible WhatsApp. Es lo que da valor a los puntos.
- **Jugador público (34):** binder, decks, récord, reputación. Datos contacto fuera. Venta/intercambio mediada por tienda con consignación.
- **Battle Arena (44):** temporada anual, 6 categorías con métricas distintas, mínimo + techo por categoría para que no gane el que más gasta. Visible web + TV + noche premios.

## 6. Verticales y experiencia en tienda (35–48, 55–61)

| # | Vertical | Decisión a conservar |
|---|----------|----------------------|
| 35 | TCG torneo vivo | Inscripción, mesas, rondas, posiciones, resultados en segundos desde POS/móvil. Caja + comunidad mismo sistema. |
| 36 | TV torneo | Mismo modo vista, Chromecast/mini PC, auto-refresh, sin sesión, legible a 3 m. |
| 37 | Buylist | Compra singles al cliente, tasación instantánea, pago efectivo o crédito tienda. Crédito = menos margen perdido + vuelve como venta. |
| 39 | Cocina comandas | Tablero por estado, tiempo desde envío (no impresión), modificadores. Sin talonarios/gritos. |
| 40 | Mesas QR | QR identifica puesto, no autoriza. Triple condición: mesa abierta por personal + teléfono en local + barra confirma primer pedido. Tarjeta A6 doblada imprimible. |
| 41 | PC autoservicio | QR dinámico en monitor rota 90 s (foto no sirve). Sesión la abre QR o cajero, tiempo en servidor, solo caja cierra. |
| 42 | Agente panel equipo | Ventana local tras PIN. Sin PIN solo “conectado”. Papel equipo decide qué muestra (PC quiosco no ve impresoras/cola). |
| 43 | PC bloqueo | Sin sesión no hay escritorio. Jugador por nombre/alias + PIN; invitado sin cuenta puede pedir/pagar en caja pero no suma ni compite. QR para crear perfil. |
| 45 | Barbería agenda | Por profesional, no local. Dos barberos misma hora sin duplicar. Cita se cobra desde agenda y descuenta comisión. Walk-ins. |
| 46 | Eventos calendario | Público (web + QR tienda) vs privado (link invitados). Misma agenda, cambia visibilidad/inscripción. |
| 47 | Gym socios | No vende productos: vende acceso con vigencia. Quién entra hoy, por vencer, quién dejó de venir antes de cancelar. |
| 48 | Vet paciente | Paciente = mascota (peso, alergias, vacunas con refuerzo). Recordatorio vacuna = retorno. |
| 55 | Torneo inscripción | Cobra inscripción, confirma llegada, recibe decklist. Lo cobrado en POS aparece sin reteclear. |
| 56 | Singles escaneo | No 200 cargas manuales. Escanea código set → condición/idioma → precio mercado propuesto → confirmar. Cada carta = unidad con foto + costo. |
| 57 | Cafetería carta | Carta = lo que cocina puede preparar. Modificadores (sin hielo, doble shot) cambian precio + comanda. Se configuran una vez. |
| 58 | Mesa pedido móvil | Cliente escanea, pide sin instalar nada, cocina recibe. Mesa manda. Requiere mesa abierta (foto en calle no pide). |
| 59 | Gym clases | Cupo, instructor, sala. Reserva móvil/recepción, lista espera auto-avanza al cancelar. |
| 60 | Gym check-in | Kiosco: escanea/escribe cédula → confirma acceso o “pasa a recepción” sin exponer motivo en fila. Decide membresía, no torniquete. |
| 61 | Vet agenda | Por veterinario (consultas, baños, cirugías). Consulta se cobra hoy, refuerzo se agenda solo. |

## 7. Agente escritorio (49–54) — completa `08-agente-impresion.md`

> **Decidido 23-nov-2026: el agente no tiene UI.** Es un servicio headless (bandeja) solo para
> impresoras; la app web se conecta a él y desde ahí se administra todo (enrolar, estado,
> enrutamiento por documento, cola, flota, registro). Las pantallas 49–54 redibujadas en
> `mockups/` reflejan esto: 49 enrolar, 50 equipos e impresoras, 51 enrutamiento, 52 cola offline, 53 flota, 54 registro. Sin ventanas del agente que maquetar.

- **Instalación (49):** 1 por equipo, requisitos + detección, código 6 dígitos para enrolar. Desde entonces imprime aunque falle WiFi. Windows USB ESC/POS primero.
- **Estado (50):** sesión, impresora default, cola, latido, última venta. Botón reparar junto al síntoma.
- **Dispositivos (51):** cada impresora con papel/ancho/trabajo: tickets 58 mm, etiquetas 38×25, comandas 80 mm. Enruta por documento, no por lo conectado. Periféricos: gaveta, lector, datáfono, báscula.
- **Offline (52):** vende con caché (1.248 productos act. 16:08), imprime igual, guarda 7 ventas $284.400 (L-0007…L-0003). Funciona sin red: vender/cobrar (datáfono local), imprimir, buscar. No funciona: anular de otro equipo (requiere servidor). Al volver: 1) sube en orden antigua→nueva 2) descuenta stock de una vez (1 kardex) 3) avisa choques (precio/stock). Tarjeta local = “por confirmar” hasta red. Backoff exponencial, reintento 00:18, diagnóstico WiFi ok / Internet sin salida / API timeout / DNS 192.168.1.1.
- **Flota (53, desde manager):** qué equipos conectados, versión, días sin latir. Sin recorrer local con USB. Actualización centralizada.
- **Registro (54):** quién abrió gaveta, quién reimprimió, por qué falló ticket. Sin esto un faltante es discusión.

## 8. Web pública y ajustes (62–68)

- **Tienda (62):** vitrina compartible WhatsApp: catálogo real, singles con condición, eventos con cupo, carrito. Vende mismo inventario, avisa WhatsApp. No e-commerce aparte.
- **Reserva (63):** 40 s, sin cuenta: servicio → profesional → día/hora. Bloquea cupo real, nadie llega a turno duplicado.
- **Ajustes negocio (64):** identidad, moneda, paleta curada, ticket. Una vez y aparece en todas partes.
- **Sucursales y cajas (65):** cada sucursal abre caja/arqueo; cada caja tiene equipo+impresora. Agregar equipo con código, ver sin latir.
- **Pagos e impuestos (66):** medios se ordenan una vez, POS los ofrece en ese orden. Impuesto incluido en precio; ticket desglosa.
- **Plan (67):** uso real (sucursales, usuarios, packs). Subir no migra ni cobra doble; bajar avisa qué se pierde y cuándo.
- **Seguridad (68):** 2FA, sesiones activas por equipo revocables sin soporte, acciones con PIN, exportación.

## 9. Facturación electrónica (72) + interno (69–70, 74)

- **FE DIAN:** resolución 18764001234567, FE-1 a FE-5000 hasta 31 oct 2028. KPIs: emitidas 412 (+8%), pendientes 3 (reintento 30 min), rechazadas 1, NC $186.000 (4). Tabla FE-413 aceptada … FE-409 contingencia en cola, NC-221 aceptada. Flujo: 1) se vende igual con comprobante contingencia 2) queda en cola con CUFE provisional 3) se envía y avisa (XML/PDF correo). Pasadas 48h en contingencia pierde validez → avisar en la mañana. Rechazo top: NIT adquiriente mal → se corrige desde ticket sin recobrar.
- **Admin empresa (69) / empresas (70):** app Angular aparte, misma identidad, contrato mismo. Ficha: plan, uso, packs, equipos, auditoría, soporte. Tabla: empresas, planes, packs, MRR, estado. Permisos API con `is_internal`. `/admin` **no usa paleta cliente**: tema fijo Storely.
- **Soporte impersonación (74):** sesión 30 min, solo lectura al inicio, registrada, visible al dueño, cierre propio. Ningún soporte necesita contraseña ajena.

## 10. Sistema diseño para portar a shadcn/Spartan

- No color libre. Empresa elige **1 de 6 paletas**; persona elige **claro/oscuro/auto**. Ambos en `tenant_settings` (preset, estilo, base, color, radio y modo). El servidor los pinta en `<html>` antes del primer frame; la landing pública usa el preset por defecto. Se aplican con `documentElement.style.setProperty` sobre `:root` / `.dark`. Una capa `src/styles.css` mapea a `--primary`, `--sidebar`, `--ring`, etc.
- Paletas: Esmeralda (`emerald`, default lima+verde alto contraste), Grafito (`neutral`), Índigo (`indigo`), Borgoña (`rose`), Cobre (`amber`), Océano (`teal`). Cada una trae 7 tokens marca × claro/oscuro (`green`, `green-2`, `green-deep`, `green-soft`, `lime`, `lime-2`, `lime-soft`). Neutros + estados compartidos con variante oscura propia.
- Reglas: texto sobre marca fijo (blanco sobre `--green`, verde casi negro sobre lima; oscuro no lo invierte); estados `ok/warn/danger/info/clay` mismo significado en toda paleta; paneles marca en oscuro se separan con `color-mix` + borde; 12 combos verificados WCAG 4,5:1.
- Tokens base (Esmeralda claro): `--green-deep #0E1B16` (sidebar, carrito POS), `--green #16453A`, `--green-2 #1E5B4B`, `--green-soft #E8F3EC`, `--lime #DCF56B` (acción principal POS/onboarding), `--paper #F6F4EC`, `--card #FFF` / `surface-2 #FBFAF5` / `surface-3 #F1EFE6`, líneas `#E7E3D6/#F0EDE3/#D5D0BF`, texto `#101712/#1B241D/#6B7165/#8F9488`, estados `ok #1C6A4F, amber #8A5B12, danger #A9382D, blue #2B5C80, clay #C8553D` (+soft), radios `r-lg 16 / r-sm 9`.
- Tipo: **Manrope** UI + **IBM Plex Mono** SKU/cantidades. En app: Manrope variable → `--font-sans`.
- TV/quiosco: **oscuro fijo** (fondo `green-deep` + lima). Impreso mesa: papel blanco, tinta fija.

## 11. Qué entra a cada fase (mapeo a `10-plan-fases.md`)

- **Fase 1 Core:** doble login + PIN operador + 2FA + company/branches/branch_user + paletas + i18n es/en + impersonación auditada base.
- **Fase 2 POS+inventario:** POS F2/F4, cobro mixto, cover mismo ticket, kardex, conteo por zona, etiquetas 38×25, traslados doble firma, devoluciones, preventas/abonos, fiado, caja movimientos/turnos, reportes día/detalle/margen, importar Excel real.
- **Fase 3 verticales 1:** cafetería carta/modificadores + comandas + QR mesa triple-check + pedido móvil, barbería agenda por profesional + reserva 40 s sin cuenta, gym socios/check-in/clases, vet paciente/agenda refuerzos, parking (sin mockup detallado: mantener genérico).
- **Fase 4 verticales 2 + agente:** TCG singles escaneo, sellado, buylist efectivo/crédito, torneo inscripción/vivo/TV, club programa/cliente/vitrina, Battle Arena, agente v1 Windows USB + offline + flota + log.
- **Fase 5 hardening:** FE contingencia, PWA outbox idempotente, planes/límites/billing, 2FA obligatorio owner/support, backups.
- **Futuro:** conciliación bancaria, notas débito, multi-moneda, app móvil dueña (mockups lo excluyen explícito).

## 12. Validación pendiente (no codificar sin esto)

Probar con 2 pilotos antes de F4/F5: onboarding con su Excel real, POS con lector, cierre con su conteo, club con sus reglas reales (`negocio/06`), experiencia tienda (`negocio/07`) — empezando por TV torneo + tarjetas mesa sin tocar modelo. Lo que cambia aquí cuesta minutos; en Angular/React cuesta días. TV validar en televisor real (legibilidad 3 m + refresh), no solo 1440×900.
