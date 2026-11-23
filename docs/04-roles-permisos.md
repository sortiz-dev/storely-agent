# 04 — Roles y permisos (propuesta v1)

## Niveles

| Nivel | Dónde vive | Ejemplos |
|-------|------------|----------|
| Plataforma | central | `super-admin`, `support` (solo lectura + impersonate con auditoría) |
| Tenant | schema tenant | `owner`, `manager`, `cashier`, `waiter`, `coach`, `clinician`, `receptionist`, `parking-attendant`, `viewer/auditor` |
| Sucursal | pivot `branch_user` | Alcance: qué branches ve cada usuario |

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

- Owner = quien registró la company. Transferible (con confirmación + auditoría).
- Manager rota entre branches asignados; nunca ve otros tenants.
- `support` de plataforma solo entra con impersonation explícita y queda en activitylog.
- Todo permiso chequeado en backend (policies) + reflejado en UI React. Nunca solo frontend.
- Invitaciones por email con expiración; informal = puede invitar sin documentos.

## Por definir con el fundador

- ¿Manager puede crear productos o solo vender?
- ¿Clinician ve historia de otros clinicians?
- ¿Precio/historial visible para cashier?
- 2FA obligatorio para owner/support (recomendado: sí).
