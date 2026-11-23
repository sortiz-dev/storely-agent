# 08 — Agente local de impresión

## Problema

Los navegadores no hablan directo con térmicas (USB/Bluetooth) de forma fiable multi-marca.
Solución: **agente propio liviano** instalado en el PC/caja del negocio.

## Diseño v1

- App aparte (`storely-print-agent`, repo separado): corre en `http://127.0.0.1:9100`,
  lista impresoras del SO (ESC/POS), expone `POST /print` (ticket 80/58mm) y `GET /printers`.
- La PWA detecta el agente; si existe, imprime local. Si no, ofrece PDF/descarga.
- Protocolo: JSON firmado (HMAC por tenant+sucursal) → el agente solo acepta trabajos de tu cuenta.
- Soporte progresivo: primero USB Windows (Epson/Xprinter genéricas ESC/POS), luego Bluetooth/Android,
  luego cash drawer + display. Cola con reintentos offline.
- Stack sugerido: Tauri o Go+WebView (binario pequeño, sin Node). A definir en Fase 4.

## Alcance explícito

El agente NO guarda ventas ni datos: solo renderiza el ticket que le manda la app.
Seguridad: loopback only, token por instalación, allowlist de orígenes `*.storely.cc`.
