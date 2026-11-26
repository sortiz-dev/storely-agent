# Fase 1 — Tenancy + Core (2–3 sem)

> Objetivo: registrar crea tenant real; doble login funciona; Core mínimo opera.

## Depende de
Fase 0 verde. Decisiones 1, 8, 10 (`11-decisiones-pendientes.md`).

## 1.1 Tenancy (`stancl/tenancy` v3, schemas PG)
- [ ] Instalar v3 (no v4), `tenancy.php`, bootstrappers: DB, cache (Redis prefix por tenant), storage (prefijo `tenant-<id>`), queue.
- [ ] Tablas central: `tenants` (slug, company_name, country, currency, locale, plan, status), `domains`, `central_users` (owner + staff plataforma mínimo).
- [ ] Identificación por subdominio. Middleware tenancy en `web-tenant.php`. Sesiones NO compartidas entre subdominios.
- [ ] Registro transaccional: crea `tenant` + schema + `domain {slug}.storely.sbs` + migraciones Core + seed roles + membership owner. Slug único global, normalizado. Suspender = flag, eliminar = soft + 30 días.
- [ ] Scout prefijo `products_<tenantId>`, R2 prefijo por tenant. Backups PG diarios (política en `07`).

## 1.2 Modules/Core (mínimo)
- Modelos tenant: `Company` (1 por schema v1, settings `brand_preset`, `locale`, `country/currency/timezone`), `Branch` (nombre, dirección, ciudad, teléfono, horario, recursos), `User`, `branch_user`, `Role/Permission`, `Audit`.
- [ ] CRUD company/branches/branch_user. Usuario rota entre N branches asignadas.
- [ ] Onboarding base (sin packs aún, ver Fase 2): pasos 03 Tu negocio + 04 Sucursal + 06 Equipo mínimo (mockups `s-onb-negocio`, `s-onb-sucursal`, `s-onb-equipo`). Paleta elegida aquí, preview ticket.
- [ ] Invitación WhatsApp: link 48h 1 uso, crea PIN 4 dígitos. Matriz visible cobrar/cerrar/ver-margen/anular-con-PIN.

## 1.3 Auth + roles + i18n + temas
- [ ] Doble puerta: `{slug}.sbs/login` (operativos) + `app.sbs/login` (super-admin + “busca tu negocio” lista companies con links). Nunca mezclar sesiones (`03-modelo-tenancy.md`).
- [ ] `spatie/permission` (scope tenant) + `activitylog`. Policies en backend + reflejo UI. `support` solo impersonate explícito auditado.
- [ ] Login global cookie+CSRF, PIN operador para caja, TOTP para contraseña (equipo confianza 30 días), bloqueo POS 120 s inactividad, PIN manager para anular (`s-login`, `s-twofa`, `s-equipo`). 2FA obligatorio owner/support.
- [ ] i18n es (defecto) + en: `lang/es|en` por módulo, espejo `resources/js/lib/i18n`, `Intl` moneda/fecha con tenant `country/currency/timezone`. Ningún string hardcodeado.
- [ ] Temas: 6 paletas curadas (Esmeralda default, Grafito, Índigo, Borgoña, Cobre, Océano) × claro/oscuro. `companies.brand_preset` + `users.appearance`. Solo tokens CSS (`:root`/`.dark` → `--primary` etc.), sin colores hardcodeados. `/admin` tema fijo Storely. Validar 12 combos WCAG 4,5:1 (ver `12-mockups-v3.md` §10).

## Demo de salida
- Registro crea `demo.storely.sbs` con sucursal Principal, invita cajero por link, cajero entra con PIN, owner ve companies en `app.storely.sbs`. 2 tenants en QA sin verse entre sí. CI verde.

## Riesgos
- `spatie/permission` con teams vs roles propios → decidir antes de migrar (ver doc 11 Q5).
- Custom domains → fuera, solo subdominios en esta fase.
