# Fase 0 — Cimientos (1–2 sem)

> Objetivo: entorno reproducible + repo + CI/CD base. Sin negocio todavía.

## Depende de
- Docs 00–11 aprobados por fundador. Dudas en `../11-decisiones-pendientes.md` (registrar, VPS, R2/tarjeta, GitHub org).

## 0.1 Repo y ramas
- [x] Crear repo privado `storely/storely`, ramas `main`/`develop`, protección (PR + CI verde obligatorio).
- [ ] `.gitignore` Laravel + Vite + `code/` temporal. `docs/` versionado siempre.
- [ ] Actions base: `ci.yml` (composer install + pint --test + pest + npm ci + build), `deploy-qa.yml` / `deploy-prod.yml` vía webhook Coolify.

## 0.2 App base
- [ ] `laravel new` 13 + React Starter Kit oficial + Pint + Pest. Verificar `npm run build` y `php artisan test` en verde.
- [ ] Estructura `02-estructura-repo.md`: `Modules/` vacío con `Core` stub, `routes/web-central.php` + `web-tenant.php`, `docker/`, `.github/workflows/`, `public/manifest` placeholder (no PWA aún).

## 0.3 Dev local Docker + Valet
- [ ] `docker/compose.dev.yml`: `pgsql:16`, `redis:7`, `meilisearch:v1`, `minio`, `mailpit`. Volúmenes nombrados, healthchecks.
- [ ] App corre en Valet (PHP local), Docker solo servicios. Guía: `valet link storely` + wildcard `*.storely.test` (dnsmasq / Valet park). Probar `storely.test` + `demo.storely.test` resuelven a 127.0.0.1.
- [ ] `.env.example`: PG, Redis, Meilisearch, S3/MinIO, Mailpit. Nada secreto real.

## 0.4 Coolify + dominios + storage
- [ ] Proyectos qa (`storely.sbs`) / prod (`storely.cc`). Wildcard certs `*.storely.cc`, `*.storely.sbs` (Let's Encrypt vía Traefik).
- [ ] Variables base por entorno en Coolify (nunca en repo). `app.<dominio>` central, `{slug}.<dominio>` tenant.
- [ ] R2 buckets `storely-qa` + `storely-prod` con prefijo `tenant-<id>/`. Si no hay tarjeta: MinIO local + Tigris 5 GB como puente (ver `../07-infraestructura-devops.md`).

## Demo de salida
- `develop` despliega a QA, `https://app.storely.sbs` responde 200, CI verde, `docker compose -f docker/compose.dev.yml ps` todo healthy, wildcard local funciona.

## Riesgos
- Registrar no en Cloudflare → solo mover nameservers, no registrar de nuevo.
- PHP local ≠ Docker PHP → fijar PHP 8.4+ en Valet y `composer.json`, documentar `valet use php@8.4`.
