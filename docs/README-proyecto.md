# Storely — SaaS multi-negocio multi-tenant

Plataforma SaaS para pequeños y medianos negocios en Colombia (expansible a más países):
POS, restaurante, TCG store + PC gaming, consultorio psicología, nutrición, gym, parking, etc.

- Prod: `storely.cc` — QA: `storely.sbs`
- Moneda inicial: COP (es-CO). Multi-país / multi-moneda desde el diseño.
- Idiomas: Español (defecto) + Inglés.
- Stack previsto: Laravel 13 + React Starter Kit (Inertia, React 19, TS, Tailwind, shadcn/ui), `stancl/tenancy`, `nwidart/laravel-modules`, Spatie, PostgreSQL (schema per tenant), Redis, Meilisearch + Scout, storage S3-compatible (recomendado: Cloudflare R2), Coolify + GitHub Actions, Docker (dev) + Valet (subdominios locales).
- PWA con soporte offline. Agente local para impresoras térmicas (soporte progresivo).

> Estado actual: **fase de estructuración y documentación. Aún no hay código de aplicación.**

## Documentación

Toda la definición vive en [`docs/`](README.md):

1. Visión y alcance
2. Arquitectura y stack
3. Estructura del repo
4. Modelo de tenancy (company → branches, login por subdominio)
5. Roles y permisos
6. Verticales de negocio
7. i18n + temas
8. Infraestructura y DevOps
9. Agente de impresión
10. PWA offline
11. Plan por fases (resumen) + `plan-desarrollo/` (detalle por fase)
12. Decisiones pendientes
13. Mockups v3 · decisiones de producto

## Reglas de trabajo

- No se escribe código de aplicación hasta aprobar los docs y el plan por fases.
- `docs/11-decisiones-pendientes.md` es la lista oficial de preguntas abiertas.
- Todo cambio de alcance se documenta primero.
