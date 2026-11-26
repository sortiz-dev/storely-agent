# 08 — Agente local de impresión

## Problema

Los navegadores no hablan directo con térmicas (USB/Bluetooth) de forma fiable multi-marca.
Solución: **agente propio liviano** instalado en el PC/caja del negocio.

## Diseño v1 — headless, sin UI (decidido 23-nov-2026)

- App aparte (`storely-print-agent`, repo separado): corre en `http://127.0.0.1:9100`,
  lista impresoras del SO (ESC/POS), expone `POST /print` (ticket 80/58mm) y `GET /printers`.
- **Sin ventana ni UI propia**: corre como servicio / icono de bandeja. Todo se administra
  desde la app web (manager): enrolar, ver estado, enrutar por documento, ver cola y logs.
- Enrolamiento: el manager muestra un **código de 6 dígitos**; el instalador lo pide una vez
  y queda vinculado al equipo+sucursal. Reinstalar = nuevo código.
- La PWA detecta el agente; si existe, imprime local. Si no, ofrece PDF/descarga.
- Protocolo: JSON firmado (HMAC por tenant+sucursal) → el agente solo acepta trabajos de tu cuenta.
- Soporte progresivo: primero USB Windows (Epson/Xprinter genéricas ESC/POS), luego Bluetooth/Android,
  luego cash drawer + display. Cola con reintentos offline.
- Stack sugerido: Tauri o Go+WebView (binario pequeño, sin Node). A definir en Fase 4.
- **Fuera del agente v1**: control de sesión en PCs (bloqueo/quiosco) y modo quiosco.
  Las pantallas de quiosco (PC autoservicio/bloqueo, check-in gym) quedan como superficies
  web servidas por la app y se activan cuando exista control de sesión (agente v2 o MDM).

## Alcance explícito

El agente NO guarda ventas ni datos: solo renderiza el ticket que le manda la app.
Seguridad: loopback only, token por instalación, allowlist de orígenes `*.storely.cc`.
Pantallas 49–54 de los mockups muestran el enrolamiento y la administración web (flota,
  enrutamiento, cola offline, registro): no hay ventanas del agente que maquetar.
