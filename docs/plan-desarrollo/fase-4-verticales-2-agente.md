# Fase 4 — Verticales 2 + Agente impresión v1 (3–4 sem)

> Objetivo: TCG/gaming + club que retiene + agente que imprime aunque falle internet.

## Depende de
Fase 3. Mockups `s-buylist`, `s-torneo-inscripcion`, `s-evento`, `s-torneo-tv`, `s-singles-scan`, `s-agenda-eventos`, `s-fidelidad-cliente`, `s-fidelidad-programa`, `s-club-premios`, `s-jugador`, `s-battle-arena`, `s-paciente`, `s-pc-kiosk`, `s-pc-lock`, `s-agente`, `s-agente-instalar`, `s-agente-estado`, `s-agente-dispositivos`, `s-agente-offline`, `s-agente-flota`, `s-agente-log`.

## 4.1 TCG Store + Gaming (`Modules/TcgGaming`)
- [ ] Singles por escaneo: código set → condición/idioma → precio mercado propuesto → confirmar. Cada carta = unidad con foto + costo. No carga manual 200 filas.
- [ ] Sellado, preorders, buylist: tasación instantánea, pago efectivo o crédito tienda (+20% puntos si crédito). Crédito vuelve como venta.
- [ ] Torneo: inscripción (cobra, confirma llegada, recibe decklist, lo cobrado en POS aparece sin reteclear) + vivo (mesas/rondas/posiciones, resultados en segundos) + TV (mismo modo vista, Chromecast/mini PC, auto-refresh, sin sesión, legible 3 m — validar en TV real).
- [ ] Eventos calendario público (web + QR) vs privado (link invitados).
- [ ] PCs: cover/hora misma caja. QR dinámico en monitor rota 90 s, tiempo en servidor, solo caja cierra (`s-pc-kiosk`). Bloqueo PC sin sesión: jugador nombre/alias + PIN, invitado puede pedir/pagar sin sumar ni competir (`s-pc-lock`). Panel equipo tras PIN; quiosco no ve impresoras/cola (`s-agente`).

## 4.2 Club fidelidad (`Modules/Loyalty`, settings empresa)
- [ ] Reglas: base venta neta sin IVA/propina, 1pt×$1000, eventos +50 al cerrar ronda, buylist crédito +20%, cover/alquiler no acumulan, canje >2000 pide PIN.
- [ ] Niveles gasto 12m: Bronce $0, Plata $600k, Oro $1,8M, Platino $4M. Solo existencias reales.
- [ ] Cliente timeline con vínculo ticket, vencen 12 m. Canje en POS sin salir. Tarjeta digital QR por WhatsApp. Vitrina pública stock real + “te faltan X”. Jugador público (binder/decks/récord) con venta mediada + consignación.
- [ ] Battle Arena: temporada 6 categorías, mínimo + techo por categoría. Visible web + TV + noche premios. Salud programa: emitidos/canjeados/tasa/vencidos/pasivo $10/pt.

## 4.3 Clínica base + Vet (`Modules/Clinic`, `Modules/Vet`)
- [ ] Citas, consentimientos, notas privadas (permiso por clinician por definir Q5). Vet: paciente = mascota (peso/alergias/vacunas con refuerzo), agenda por veterinario, consulta cobra hoy + refuerzo auto-agenda, recordatorio = retorno.

## 4.4 Agente `storely-print-agent` v1 (repo aparte)
- [ ] Windows USB ESC/POS primero. `http://127.0.0.1:9100`, `GET /printers`, `POST /print` (ticket 58 mm, etiquetas 38×25, comandas 80 mm). Enruta por documento.
- [ ] HMAC por tenant+sucursal, loopback only, allowlist `*.storely.cc/sbs`, token por instalación, código enrolamiento 6 dígitos.
- [ ] Instalación/detección, estado (sesión/impresora/cola/latido/última venta + botón reparar junto al síntoma), offline (caché 1k+ productos, cola L-xxxx, backoff, diagnóstico WiFi/Internet/API/DNS, tarjeta “por confirmar”), flota desde manager (versión/latido/días sin latir), log (gaveta/reimpresiones/errores).
- [ ] PWA detecta agente; si existe imprime local, si no PDF/descarga. Agente NO guarda ventas.
- [ ] Periféricos v1: gaveta, lector, datáfono, báscula (detección; soporte progresivo BT/Android después).

## Demo de salida
- Escaneo 10 singles → buylist en crédito → torneo inscribe y muestra TV → club canjea en POS → agente imprime ticket/etiqueta/comanda con WiFi cortado y sincroniza al volver.

## Riesgos
- TV 1440×900 ≠ TV real → probar legibilidad 3 m + refresh en local.
- Datáfono local sin red → marcar “por confirmar”, no bloquear caja.
