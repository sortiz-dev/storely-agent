# 01 — Arquitectura y stack

## Stack acordado

- **Backend:** Laravel 13 (PHP 8.4+), React Starter Kit oficial (Inertia + React 19 + TS + Tailwind + shadcn/ui).
  Fuente: starter kit React usa Inertia, React 19, TS, Tailwind y shadcn/ui.
- **Tenancy:** `stancl/tenancy` v3 (estable, soporta Laravel 10–13). v4 aún sin tag estable a nov-2026,
  solo `dev-master`; no usar en prod todavía. Provider: **PostgreSQL schema per tenant**.
- **Módulos:** `nwidart/laravel-modules` para verticales (`POS`, `Restaurant`, `TcgGaming`, `Clinic`, `Gym`, `Parking`, etc.) + `Core`.
- **DB:** PostgreSQL (una sola instancia lógica; central + 1 schema por tenant).
- **Cola/Caché:** Redis (caché, sesiones tenant-aware, colas).
- **Búsqueda:** Meilisearch + Laravel Scout.
- **Storage:** S3-compatible. **Recomendado: Cloudflare R2** (10 GB/mes gratis + egress gratis,
  S3-compatible, ideal para PDFs, logos, fotos). Alternativas: Backblaze B2 (10 GB free, egress 3x),
  Tigris (5 GB, sin tarjeta). Decisión documentada en `07-infraestructura-devops.md`.
- **Infra:** Coolify + GitHub Actions. Registro/DNS pendiente de definir (Cloudflare recomendado).
- **Dev local:** Docker (servicios: pgsql, redis, meilisearch, mailpit/minio) + Valet para subdominios `*.test`.
- **Tiempo real / offline:** PWA (ver `09-pwa-offline.md`), agente local impresión (ver `08-agente-impresion.md`).

## Librerías Laravel / Spatie previstas

- `stancl/tenancy` — tenancy, identificación por subdominio, bootstrappers (DB, cache, storage, queue).
- `nwidart/laravel-modules` — modularización por vertical.
- `spatie/laravel-permission` — roles/permisos (con teams o scope por company; a definir).
- `spatie/laravel-activitylog` — auditoría.
- `spatie/laravel-medialibrary` — media sobre R2/S3 (alternativa a gestión manual).
- `spatie/laravel-data` o API Resources — DTOs.
- Laravel oficiales según necesidad: Scout, Socialite (Google login futuro), billing propio sobre Wompi (fuentes de pago + webhooks; Cashier no soporta Wompi),
  Pulse/Horizon/Telescope (observabilidad en dev/QA).

> Regla: ninguna librería nueva entra sin caso de uso en `05` o `10`. Evitar sobre-ingeniería.

## Frontera central / tenant

- **Central:** `domains`, `tenants`, `users`, `tenant_memberships`, `tenant_settings`, planes/billing futuro.
- **Tenant (schema):** companies, branches, company_packs, company_invitations, roles/permissions,
  inventory, sales, appointments, etc.
- La identidad vive **en central** (`users` + `tenant_memberships`); el schema del tenant guarda
  el perfil operativo y los datos del negocio (ver `03-modelo-tenancy.md`).
