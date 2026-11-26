# Plan de desarrollo Storely — índice por fase

> Detalle ejecutable de `../10-plan-fases.md`. Ese doc es el resumen; aquí vive el cómo.
> Fuente de producto: `../12-mockups-v3.md` (74 pantallas). Fuente técnica: `../01-arquitectura-stack.md` a `../09-pwa-offline.md`.
> Regla: nada de código hasta aprobar Fases 0–1. Cada fase cierra con demo en QA (`storely.sbs`).

## Fases

| Fase | Archivo | Duración | Sale cuando |
|------|---------|----------|-------------|
| 0 Cimientos | [fase-0-cimientos.md](./fase-0-cimientos.md) | 1–2 sem | Repo + Laravel 13 + Docker/Valet + Coolify QA + CI verde |
| 1 Tenancy + Core | [fase-1-tenancy-core.md](./fase-1-tenancy-core.md) | 2–3 sem | Registro crea tenant + doble login + 2 tenants prueba en QA |
| 2 POS + Inventario | [fase-2-pos-inventario.md](./fase-2-pos-inventario.md) | 3 sem | Negocio informal vende, cierra turno y ve reportes en QA |
| 3 Verticales 1 | [fase-3-verticales-1.md](./fase-3-verticales-1.md) | 3–4 sem | Cafetería + barbería + gym + parking operando con QA real |
| 4 Verticales 2 + Agente | [fase-4-verticales-2-agente.md](./fase-4-verticales-2-agente.md) | 3–4 sem | TCG/gaming + club + agente Windows USB imprimiendo |
| 5 PWA offline + billing + hardening | [fase-5-pwa-billing-hardening.md](./fase-5-pwa-billing-hardening.md) | 3 sem | Venta offline idempotente + planes + 2FA + beta cerrada → prod |
| Futuro | [futuro.md](./futuro.md) | — | DIAN, custom domains, móvil nativa, multi-moneda |

## Convenciones para todas las fases

- **Stack fijo:** Laravel 13 + React Starter Kit (Inertia + React 19 + TS + Tailwind + shadcn), `stancl/tenancy` v3 schemas PG, `nwidart/laravel-modules`, Spatie, PG 16+, Redis 7, Meilisearch v1, R2 (MinIO local), Coolify + Actions. Ver `../01-arquitectura-stack.md`.
- **Repo:** monorepo `storely/storely` privado, ramas `main` → prod, `develop` → qa. Negocio solo en `Modules/*`. `database/migrations` raíz = solo central.
- **Definición de hecho (DoD) por fase:** código + migraciones tenant/central según caso + Pest feature + Pint + build Vite verde + deploy QA + demo guionada + doc actualizada si cambió alcance.
- **Pruebas mínimas:** Pest por módulo, E2E manual guionada en QA (modo avión para offline), 2 tenants para aislar schemas, arqueo cuadra al centavo.
- **Trazabilidad mockups:** cada tarea cita pantallas `s-*` (ej. `s-pos`, `s-kardex`, `s-agente-offline`). El ID es el del `index.html`.
