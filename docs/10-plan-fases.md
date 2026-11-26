# 10 — Plan por fases

> Nada de código hasta aprobar Fases 0–1. Cada fase cierra con demo en QA (`storely.sbs`).
>
> Detalle ejecutable por fase en [`plan-desarrollo/`](plan-desarrollo/README.md). Este doc es el resumen.

## Fase 0 — Cimientos (1–2 sem)

- [ ] Aprobar docs 00–11 con el fundador.
- [ ] Crear GitHub repo `storely/storely` (privado), ramas `main`/`develop`, protección + Actions base.
- [ ] `laravel new` 13 + React starter kit + Pint/Pest; verificar build.
- [ ] `docker/compose.dev.yml` (pgsql, redis, meilisearch, minio, mailpit) + guía Valet wildcard `*.test`.
- [ ] Coolify: proyectos qa/prod, wildcard certs, variables base.
- [ ] R2 bucket `storely-qa` + `storely-prod` (o MinIO primero si no hay tarjeta aún).

## Fase 1 — Tenancy + Core (2–3 sem)

- [ ] `stancl/tenancy` v3 + schemas PG, `tenants/domains`, registro → tenant + subdominio.
- [ ] Doble login (tenant por subdominio + central `app.*`), `Modules/Core` (company, branches, users, branch_user).
- [ ] `spatie/permission` + `activitylog`, i18n es/en base, temas base shadcn.
- [ ] CI verde + deploy a QA con 2 tenants de prueba.

## Fase 2 — POS + inventario (3 sem)

- [ ] Catálogo, stock por sucursal, caja/turnos, venta, impuestos CO, reportes base.
- [ ] Scout/Meilisearch productos, media en R2, auditoría.
- [ ] Demo vendible: un negocio informal vende en QA.

## Fase 3 — Verticales 1 (restaurante + parking + gym) (3–4 sem)

- [ ] Mesas/KDS, placas/tarifas, membresías/check-in. Un módulo por vez, con QA real.

## Fase 4 — Verticales 2 + agente impresión v1 (3–4 sem)

- [ ] TCG/gaming (cartas, torneos, renta PC), clínica base (citas, consentimientos).
- [ ] `storely-print-agent` v1 (Windows USB ESC/POS) + integración PWA.

## Fase 5 — PWA offline + billing + hardening (3 sem)

- [ ] Outbox offline POS/parking, idempotencia, reconciliación.
- [ ] Planes/límites, billing propio sobre Wompi (doc 13 §10), 2FA, backups, observabilidad.
- [ ] Beta cerrada CO → prod `storely.cc`.

## Futuro (no MVP)

DIAN electrónica, custom domains, app móvil nativa, multi-moneda real, marketplace de temas.
