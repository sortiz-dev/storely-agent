# 06 — i18n + temas

## Idiomas

- Soportados: `es` (defecto) + `en`.
- Backend: archivos `lang/es|en` por módulo. Frontend: diccionarios espejo en `resources/js/lib/i18n`.
- Fuente de verdad de claves = backend; el frontend reutiliza mismas claves.
- Precedencia de `locale`: cookie del navegador → `tenant_settings.locale` → `es`.
  El default sigue siendo español aunque el navegador esté en inglés.
- Con sesión abierta, cambiar idioma actualiza `tenant_settings` y la cookie.
- Formato moneda/fecha con `Intl` + `country/currency/timezone` de settings (COP es-CO primero).

## Temas (shadcn/ui)

- Base: Tailwind + variables CSS. La cuenta elige **preset, estilo, color base, color
  de tema, radio y modo**; nada se hardcodea en componentes.
- Persistencia: tabla central `tenant_settings` (`brand_preset`, `theme_style`,
  `theme_base`, `theme_color`, `theme_radius`, `appearance`). **No** `localStorage`:
  el tema es de la cuenta, no del navegador.
- Render: `HandleInertiaRequests` comparte `theme` en cada respuesta Inertia y lo
  pinta en `<html data-style data-base data-theme data-radius>` antes del primer
  frame. El cliente lo sincroniza en navegaciones Inertia y lo edita con
  `PATCH /settings/appearance`.
- Alcance: solo el espacio autenticado del negocio (panel y ajustes). Landing del
  tenant, login, registro y welcome de plataforma reciben `theme = null` y usan el
  preset por defecto → cerrar sesión nunca deja el landing con la marca del cliente.
- El modo claro/oscuro del invitado se conserva en cookie (`appearance`), pero sin
  preset ni colores de la cuenta.
- Regla: ningún color hardcodeado; todo por tokens CSS. El tema no rompe contraste
  ni accesibilidad, y aplica igual en PWA/offline porque es CSS puro.
