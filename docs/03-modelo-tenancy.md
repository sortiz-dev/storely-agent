# 03 — Modelo de tenancy

## Decisión

- Paquete: `stancl/tenancy` v3.
- Provider: **PostgreSQL schema per tenant** (un schema = un company/tenant).
  Motivo: aislamiento fuerte, backups por tenant posibles, costo de una sola BD,
  escala bien hasta miles de tenants pequeños (caso Storely).
- Identificación: **subdominio** (`{slug}.storely.cc`). Middleware tenancy en rutas tenant.

## Entidades

### Central (public schema)

- `tenants` (id, slug, company_name, country, currency, locale, plan, status)
- `domains` (domain, tenant_id) — `{slug}.storely.cc`, custom domains futuro
- `central_users` — solo owner del tenant (para login y facturación) + staff plataforma.
  Tabla mínima; el perfil operativo vive en tenant.

### Tenant (schema `tenant_<id>`)

- `companies` (1 por schema en v1), `branches`, `branch_user` (rotación),
  `users`, `roles`, `permissions`, `products`, `inventory_stocks` (por branch),
  `sales`, `appointments`, etc. según módulo.

## Login (doble puerta)

1. **Tenant:** `{slug}.storely.cc/login` — usuarios operativos de la company.
   Sesión NO compartida entre subdominios. Rol/branch se resuelve dentro del tenant.
   Soporta rotación: un `user` tiene acceso a N `branches`.
2. **Central:** `app.storely.cc/login` — (a) super-admin plataforma (yo/staff),
   (b) “busca tu negocio”: el usuario escribe email y se le lista sus companies con links
   a cada subdominio. Registro crea tenant + dominio + membership owner en una transacción.

Nunca mezclar sesiones admin-plataforma con sesiones tenant.

## Ciclo de vida tenant

Registro → crea `tenant` + schema + `domain` + migraciones del Core → seed roles base →
owner entra a onboarding (crear branches, invitar usuarios, elegir verticales).
Suspender = flag `status`, no borra schema. Eliminar = borrado diferido (soft + retención 30 días).

## Pendiente de definir (ver doc 11)

- `spatie/permission` con teams vs roles propios por tenant.
- Custom domains por tenant (fase posterior).
- Límites por plan (branches, usuarios, storage) y enforcement.
