# 03 — Modelo de tenancy

## Decisión

- Paquete: `stancl/tenancy` v3.
- Provider: **PostgreSQL schema per tenant** (un schema = un company/tenant).
  Motivo: aislamiento fuerte, backups por tenant posibles, costo de una sola BD,
  escala bien hasta miles de tenants pequeños (caso Storely).
- Identificación: **subdominio** (`{slug}.storely.cc`). Middleware tenancy en rutas tenant.

## Entidades

### Central (public schema)

- `tenants` — cuenta/negocio: slug, company_name, país, moneda, locale, plan, estado,
  trial y `packs` / `primary_pack` (virtuales en `data`, para pintar la landing sin abrir el schema).
- `domains` — `{slug}.storely.cc`, custom domains futuro.
- `users` — **solo staff de Storely** (plataforma: super-admin/support). Fortify,
  2FA, passkeys y verificación; guard `web`; vive en `admin.*`. No se crea un
  `User` por negocio.
- `tenant_settings` — preferencias de la cuenta: `brand_preset`, `theme_style`,
  `theme_base`, `theme_color`, `theme_radius`, `appearance`, `locale`, `timezone`,
  `currency_code`, copy público de la landing (`landing_title`, `landing_subtitle`,
  `landing_about`) y `data` para lo que crezca por vertical.
- Catálogos (`countries`, `departments`, `cities`, `currencies`, `timezones`, `packs`, `plans`).
- `tenant_memberships` — **deprecada**. La identidad del negocio vive en
  `company_users`; no se crean memberships nuevas. Se conserva la tabla solo hasta
  retirar el flujo central anterior.

### Tenant (schema `tenant_<id>`)

- `companies` (1 por schema en v1), `branches`, `company_packs`, `company_invitations`,
  `company_users`, `roles`, `permissions`, `products`, `inventory_stocks`
  (por branch), `sales`, `appointments`, etc. según módulo.
- `company_users` — identidad única del negocio (ver “Identidad por superficie”).

## Identidad por superficie (decisión 25-nov-2026)

Storely separa **quién eres** de **dónde entras**:

| Superficie | Quién entra | Guard | Credencial |
|------------|-------------|-------|------------|
| `admin.storely.cc` | Staff de Storely | `web` (central) | email + password, 2FA, passkey |
| `{slug}.storely.cc/auth/login` | Owner, manager | `staff` (tenant) | email + password, 2FA, passkey |
| Terminal del POS | Cajero, cocina, mesero | `staff` | PIN + terminal registrado |
| `storely.cc` | Nadie (landing/directorio) | — | — |

- **Central `users`** es solo plataforma. Fortify sigue siendo su login.
- **`company_users`** (schema del tenant) es la identidad de owner, manager y
  personal. Ahí viven `password`, `two_factor_*`, `pin_hash` y, cuando se habilite,
  la tabla `passkeys`. Permisos (spatie) y auditoría (`activity_log.causer`) apuntan
  a `company_users`, no a `users`: dentro del tenant no hay joins contra central.
- **Owner**: se crea recién cuando el admin aprueba la solicitud, como
  `company_users` con `role = owner` y `status = active`. Antes de aprobar no hay
  tenant, schema ni cuenta: solo una fila en `tenant_requests` (central). No tiene
  cuenta central ni membership y entra por el login del negocio.
- **Manager**: `company_users` con `role = manager`, mismo login del tenant y
  permisos acotados. No existe un panel central de managers.
- **Cajero, mesero, recepcionista**: `company_users` con PIN y sesión `staff` en el
  terminal; no necesitan correo. Si después necesitan el panel, se les agrega
  `password` y pasan por el mismo login del tenant.
- `company_users.user_id` queda nullable y reservado para un enlace futuro con una
  cuenta central; hoy no se usa en el flujo normal.
- **Multi-negocio**: el mismo correo puede existir en varios tenants, cada uno con
  su `company_users`. No hay sesión compartida entre subdominios; el directorio
  central solo enlaza a cada login.

## Alta y aprobación

1. `storely.cc/signup` (público): nombre del owner, correo, contraseña, nombre
   del negocio y slug. El formulario lleva honeypot, token firmado con la hora de
   carga y rate limit por IP para que un bot no llene `tenant_requests`.
2. La app **solo** guarda la solicitud en la tabla central `tenant_requests`, con
   la contraseña hasheada. No crea tenant, schema, dominio, company ni `User`
   central: el alta pública no puede multiplicar tenants.
3. El admin de plataforma ve la solicitud en `admin.storely.cc` y aprueba o rechaza.
   Aprobar crea el `tenant` (`status = onboarding`) + schema + dominio + settings +
   `companies` mínimo + `company_users` del owner (`status = active`) y arranca el
   trial. Rechazar elimina la solicitud sin dejar rastro. En ambos casos se envía
   un correo al owner: la aprobación con el enlace al login del negocio y el
   rechazo sin crear nada.
4. El owner entra en `{slug}.storely.cc/auth/login`.
5. **Entrega 2 implementada**: signup con solicitud, aprobación, login
   `/auth/login`, recuperación de contraseña del tenant, onboarding
   (`/onboarding/*`) y panel (`/panel`) ya corren dentro del subdominio con guard
   `staff`. El registro central `/register` está cerrado; `/dashboard` central solo
   redirige. Settings sigue en central hasta la siguiente entrega; después vienen
   2FA/passkeys del tenant y el PIN del terminal.

## Passkeys y 2FA

Fortify ata passkeys, 2FA, verificación y reset al guard `web` y al dominio central.
Por eso el login del tenant no reutiliza sus rutas tal cual:

- **2FA**: `CompanyUser` usa el trait `TwoFactorAuthenticatable`; secreto y códigos
  viven en el schema del tenant. Falta el endpoint de challenge del tenant.
- **Passkeys**: `CompanyUser` implementa `PasskeyUser`. Se registran rutas propias
  (`guest:staff`) con `relying_party_id` y `allowed_origins` del host del tenant, y
  la tabla `passkeys` corre dentro del schema. WebAuthn es por origen: una passkey
  del dominio central no sirve en el subdominio.
- **PIN**: credencial del personal operativo, hash + lookup HMAC único por company,
  límite de intentos y terminal registrado. También sirve como aprobación de manager
  (descuentos, anulaciones, cierre de caja) sin cambiar de sesión.

## Por qué no hay `organizations` (todavía)

Un tenant ya es una company: el schema `tenant_<id>` contiene su `companies`,
`branches` y todo lo operativo. Una capa `organizations` hoy solo añadiría un tercer
nombre para lo mismo. Si un grupo necesita facturación o reportes consolidados, se
añade en central `organizations` + `organization_id` nullable en `tenants` y se
resuelve leyendo central + fan-out por schema (igual que el admin de plataforma),
sin migrar datos existentes. Se difiere hasta que exista un cliente con varias marcas.

## Login (superficies)

1. **Plataforma:** `admin.storely.cc/admin/login` — staff de Storely, guard `web`.
2. **Negocio:** `{slug}.storely.cc/auth/login` — owner/manager/personal, guard `staff`.
   La sesión es host-only: entrar a un negocio no abre otro.
3. **Central:** `storely.cc` es solo landing y directorio; no autentica negocios.

El registro central `/register` ya está cerrado: todo negocio nuevo nace en
`/signup` como solicitud. El `/login` de Fortify queda solo como compatibilidad del
staff de plataforma; el panel operativo de un negocio vive en su subdominio. El
acceso del negocio tiene recuperación propia en `{slug}/auth/forgot-password`, con
token en el schema del tenant y enlace al subdominio.

## Landing del tenant

`{slug}.storely.cc/` es la landing pública de la company: nombre/logo, packs
habilitados y sus features (leídos de `tenants.packs` + catálogo central) y un CTA a
los servicios. El acceso del equipo queda como enlace secundario a `/auth/login`. No
muestra el welcome de la plataforma ni el tema personalizado de la cuenta.

El copy de la portada (título, subtítulo y “sobre el negocio”) se edita en
**Ajustes → Landing** y vive en `tenant_settings`, igual que el tema. Si un campo
está vacío, la landing usa el texto de marketing por defecto; los packs y sus
features se siguen armando desde el catálogo central.

## Directorio en la landing central

`storely.cc/` lista los tenants con onboarding completo (`active` / `trial`) leyendo
solo la base central: nombre, logo, packs y dominio. Cada tarjeta lleva a la landing
del negocio. Los tenants a medio onboarding, los `pending` y el login central no
aparecen en la raíz.

## Tema, idioma y zona horaria

- Se guardan en `tenant_settings` (nivel cuenta), no en `localStorage`.
- El servidor comparte `theme` en cada respuesta Inertia y lo pinta en el `<html>`
  antes del primer frame; el panel lo consume y lo actualiza con
  `PATCH /settings/appearance`.
- Superficies públicas (landing, login) reciben `theme = null` y usan el preset por
  defecto: cerrar sesión nunca deja el landing con la marca del cliente.
- `locale`: cookie del navegador → `tenant_settings.locale` → `es`.
  Cambiar idioma con sesión abierta actualiza la cuenta.
- `timezone` y `currency_code` salen de settings; los formularios de onboarding los
  preseleccionan (Colombia / Bogotá / COP) mientras no haya más catálogo activo.

## Ciclo de vida tenant

Registro → `pending` + schema + dominio + owner `company_users` → aprobación del
admin (`onboarding`, trial) → el owner completa negocio, sucursal, packs y equipo →
`active` / `trial` con `onboarding_completed_at`. Suspender = flag `status`, no borra
schema. Eliminar = borrado diferido (soft + retención 30 días).

## Pendiente de definir (ver doc 11)

- Mover settings (perfil, seguridad, apariencia, landing) al guard `staff`.
- 2FA y passkeys del tenant (entrega 3); tabla `passkeys` en el schema.
- PIN del terminal: registro de dispositivos, intentos y aprobación de manager.
- `spatie/permission` con roles propios por tenant y `guard_name = staff`.
- Custom domains por tenant (fase posterior).
- Límites por plan (branches, usuarios, storage) y enforcement.
