# 07 — Infraestructura y DevOps

## Dominios y DNS

- `storely.cc` (prod), `storely.sbs` (qa). Ambos ya en tu poder.
- **Recomendado:** Cloudflare como registrar/DNS/CDN (gratis, wildcard `*.storely.cc` → Coolify,
  + R2 sin egress). Si el registrar actual es otro, migrar nameservers a Cloudflare es suficiente.
- Rutas: `app.<dominio>` (central), `{slug}.<dominio>` (tenant), `api` interno vía Inertia.
- Certificados: wildcard `*.storely.cc` + `*.storely.sbs` (Let's Encrypt vía Coolify/Traefik).

## Storage — decisión

**Elegido: Cloudflare R2 (Standard).** Motivos (precios verificados oct-nov 2026):
10 GB-mes + 1M ops A + 10M ops B gratis/mes, **egress gratis**, S3-compatible,
mismo `flysystem-s3` de Laravel. Activa con tarjeta en archivo.
Alternativas descartadas como principal: Backblaze B2 (10 GB + egress 3x, bien como backup),
Tigris (5 GB sin tarjeta, buena si no quieres dar tarjeta), Supabase (1 GB, insuficiente).
Estrategia: R2 principal + prefijo por tenant (`tenant-<id>/...`) + CDN; MinIO local en Docker
para dev (misma API S3).

## Servicios

- PostgreSQL 16+, Redis 7, Meilisearch v1.x. Un stack por entorno (qa/prod) en Coolify.
- Scout con prefijo de índice por tenant (`products_<tenantId>`) + API key con filtro por tenant.

## Dev local: Docker + Valet

- `docker/compose.dev.yml`: `pgsql`, `redis`, `meilisearch`, `minio`, `mailpit`.
  La app Laravel corre en Valet (PHP local), no en Docker, para iterar rápido.
- Valet: `valet link storely` + DNS local para `*.storely.test` (ver guía en `10-plan-fases.md` Fase 0).
  Docker solo da servicios, no la app.

## Despliegue: Coolify + GitHub Actions

- Ramas: `main` → prod (`storely.cc`), `develop` → qa (`storely.sbs`).
- CI: pint + pest + build Vite. CD: GitHub Action → webhook Coolify → migrate central + tenancy.
- Secretos en Coolify, nunca en repo. Backups PG diarios + lifecycle R2.

## Pendiente

- Elegir servidor Coolify (región + tamaño) y confirmar registrar actual.
- Definir política de backups/retención.
