# 04 — Roles y permisos (propuesta v1)

## Niveles

| Nivel | Dónde vive | Ejemplos |
|-------|------------|----------|
| Plataforma | central `users` (guard `web`) | `super-admin`, `support` (solo lectura + impersonate con auditoría) |
| Negocio | `company_users` (schema tenant, guard `staff`) | `owner`, `manager`, `cashier`, `waiter`, `coach`, `clinician`, `receptionist`, `parking-attendant`, `viewer/auditor` |
| Sucursal | pivot `branch_user` | Alcance: qué branches ve cada usuario |

El sujeto de los permisos dentro del tenant es `company_users`, no `users`: las
tablas de spatie ya viven en el schema, así que la misma persona puede tener roles
distintos en cada company. Los roles de spatie se crean con `guard_name = staff`.

`company_users` es autenticable en el guard `staff`, con sesión propia dentro del
subdominio. Por eso el personal provisional tiene permisos y auditoría completos
aunque no tenga cuenta central: `activity_log.causer` apunta a su `company_users`.
El owner y el manager viven ahí con email + password; el personal de terminal usa
PIN. `tenant_memberships` queda deprecada y no participa en el flujo nuevo.

## Matriz base (tenant)

| Capacidad | owner | manager | operativo* | viewer |
|-----------|:-----:|:-------:|:----------:|:------:|
| Gestionar branches/usuarios/roles | ✅ | ❌ (solo invitar operativos) | ❌ | ❌ |
| Ver/editar catálogo e inventario | ✅ | ✅ | ver / vender | ver |
| Vender / cerrar turno | ✅ | ✅ | ✅ | ❌ |
| Ver reportes globales | ✅ | ✅ (su(s) branch) | solo propios | ✅ (lectura) |
| Configurar tema/idioma/verticales | ✅ | ✅ parcial | ❌ | ❌ |
| Facturación/plan del tenant | ✅ | ❌ | ❌ | ❌ |

\* `operativo` = cashier, waiter, clinician, coach, etc. según vertical. Permisos finos por módulo.

## Reglas

- Owner = quien registró la company. Vive solo en `company_users` del tenant; no
  tiene cuenta central ni membership. Transferible (con confirmación + auditoría).
- Manager = `company_users` con `role = manager`; entra por el mismo login del
  tenant (`/auth/login`) y nunca ve otros tenants. No hay panel central de managers.
- El alta del negocio queda `pending` hasta que un admin de plataforma la aprueba;
  recién entonces el owner puede entrar y arranca el trial.
- El personal operativo entra con PIN en el terminal de la sucursal (hash, único por
  company, límite de intentos, atado al dispositivo). Acciones sensibles (descuentos,
  anulaciones, cierre de caja) piden PIN de manager como aprobación, sin cambiar de
  sesión.
- Todo permiso se chequea en backend (policies) + se refleja en UI React. Nunca solo frontend.
- Invitaciones por email con expiración; informal = puede invitar sin documentos.
- Editar el copy de la landing y el tema es exclusivo del owner.
- Passkeys/2FA del tenant son por origen: se registran y verifican en el subdominio
  del negocio, no en el dominio central.

## Por definir con el fundador

- ¿Manager puede crear productos o solo vender?
- ¿Clinician ve historia de otros clinicians?
- ¿Precio/historial visible para cashier?
- 2FA obligatorio para owner/support (recomendado: sí).
- Permisos finos de spatie por rol y módulo (después de mover el panel al guard `staff`).
