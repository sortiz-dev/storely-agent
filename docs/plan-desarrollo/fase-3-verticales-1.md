# Fase 3 — Verticales 1: Cafetería + Barbería + Gym + Parking (3–4 sem)

> Objetivo: un módulo por vez, con QA real en local piloto. No mezclar menús: el pack activo cambia el sidebar.

## Depende de
Fase 2. Mockups `s-comanda`, `s-cafeteria-carta`, `s-mesas-qr`, `s-pedido-mesa`, `s-agenda`, `s-web-reserva`, `s-clases`, `s-checkin`, `s-socios`, `s-vet-agenda` (base vet), `s-recursos`.

## 3.1 Cafetería / Restaurante (`Modules/Restaurant`)
- [ ] Carta = lo que cocina puede preparar. Modificadores (sin hielo, doble shot) cambian precio + comanda. Combos, propinas, consumo en mesa.
- [ ] KDS comandas por estado, tiempo desde envío (no impresión).
- [ ] Mesas: cover es tarifa, no producto. Vista “¿hay mesa?” + cobro tiempo sin salir de caja.
- [ ] QR mesa: identifica puesto, no autoriza. Triple-check: mesa abierta por personal + teléfono en local + barra confirma primer pedido. Tarjeta A6 doblada imprimible.
- [ ] Pedido móvil: escanea, pide sin instalar nada, cocina recibe. Mesa manda. Foto en calle no pide.

## 3.2 Barbería (`Modules/Clinic` base agenda o `Modules/Barber`)
- [ ] Agenda por profesional (no local). Dos barberos misma hora sin duplicar. Walk-ins.
- [ ] Cita se cobra desde agenda y descuenta comisión.
- [ ] Reserva pública 40 s sin cuenta: servicio → profesional → día/hora. Bloquea cupo real.

## 3.3 Gym (`Modules/Gym`)
- [ ] Socios: vende acceso con vigencia (no productos). Quién entra hoy, por vencer, quién dejó de venir.
- [ ] Clases: cupo/instructor/sala, reserva móvil/recepción, lista espera auto-avanza al cancelar.
- [ ] Check-in kiosco: escanea/escribe cédula → confirma o “pasa a recepción” sin exponer motivo en fila. Decide membresía.

## 3.4 Parking (`Modules/Parking`, sin mockup detallado — mantener genérico)
- [ ] Placas, tarifas por tiempo/tipo, ticket entrada (placa) → cobro por tiempo → salida. Alcance v1 solo online (offline en Fase 5 solo POS/parking según `09`).

## 3.5 Web pública base
- [ ] Vitrina compartible WhatsApp: catálogo real + eventos con cupo + carrito. Mismo inventario, aviso WhatsApp. No e-commerce aparte.

## Demo de salida
- Mesa QR pide desde móvil → cocina ve comanda → caja cobra. Reserva barbería bloquea agenda. Check-in gym valida membresía. Parking cobra por tiempo.

## Riesgos
- QR fotografiado → exigir triple-check mesa y QR dinámico (PC en Fase 4).
- KDS en cocina con mala red → preparar caché/cola (adelanto Fase 5, no completo aquí).
