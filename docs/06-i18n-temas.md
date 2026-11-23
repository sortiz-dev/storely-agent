# 06 — i18n + temas

## Idiomas

- Soportados: `es` (defecto) + `en`.
- Backend: archivos `lang/es|en` por módulo. Frontend: diccionarios espejo en `resources/js/lib/i18n`.
- Fuente de verdad de claves = backend; el frontend reutiliza mismas claves.
- `locale` a nivel company + override por usuario. Detección: preferencia usuario → company → `es`.
- Formato moneda/fecha con `Intl` + `country/currency/timezone` del tenant (COP es-CO primero).

## Temas (shadcn/ui)

- Base: starter kit React ya trae Tailwind + shadcn/ui. Se extiende con CSS variables por tenant.
- Personalización por cuenta: preset (zinc/slate/stone…), modo claro/oscuro, radio, color primario,
  logo, densidad. Guardado en `tenant_settings`.
- Alcance: solo look del dashboard del tenant, no rompe accesibilidad ni PWA.
- Regla: ningún color hardcodeado en componentes; todo por tokens CSS.
