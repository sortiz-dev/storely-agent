# 02 — Estructura del repo (recomendada)

Monorepo único Laravel. Sin microservicios en v1. El agente de impresión es repo aparte (ver `08`).

```
storely/
├── app/                      # Solo central + soporte tenancy (Tenant models, bootstrapping)
├── bootstrap/
├── config/
│   ├── tenancy.php
│   ├── modules.php
│   ├── scout.php
│   └── filesystems.php       # disco s3/r2
├── database/
│   ├── migrations/            # SOLO central (tenants, domains)
│   └── seeders/
├── Modules/                  # nwidart/laravel-modules — TODO el dominio de negocio
│   ├── Core/                 # Company, Branch, User, Role, Audit, Settings, i18n, temas
│   │   ├── App/Models, Http/Controllers, Actions, Enums
│   │   ├── Database/Migrations  # migran en CADA tenant
│   │   ├── Resources/{views → react via Inertia, lang}
│   │   └── Tests/
│   ├── Pos/
│   ├── Restaurant/
│   ├── TcgGaming/
│   ├── Clinic/               # base psicología + nutrición (citas, historia, consentimientos)
│   ├── Gym/
│   └── Parking/
├── resources/
│   ├── js/                   # React + Inertia (starter kit) — pages por módulo
│   │   ├── layouts/
│   │   ├── components/ui/    # shadcn/ui
│   │   ├── pages/Core, pages/Pos, ...
│   │   └── lib/              # i18n, temas, pwa helpers
│   ├── css/
│   └── views/                # solo emails / fallback
├── routes/
│   ├── web-central.php       # landing, registro, login central, admin plataforma
│   └── web-tenant.php        # se cargan dentro del middleware tenancy
├── tests/                    # Feature central + por módulo
├── docker/                   # compose.dev.yml, php/Dockerfile, nginx/caddy
├── .github/workflows/        # ci.yml, deploy-qa.yml, deploy-prod.yml (Coolify webhooks)
├── docs/                     # ESTA documentación (fuente de verdad)
└── public/                   # + manifest PWA, iconos (fase PWA)
```

## Reglas

1. Nada de negocio en `app/` raíz: todo va en `Modules/*`.
2. `database/migrations` raíz = solo central. Migraciones de negocio en cada módulo
   (corren por tenant vía tenancy).
3. Frontend por módulo en `resources/js/pages/<Modulo>` para no mezclar POS con Gym.
4. `Modules/<X>/Database/Migrations` deben ser idempotentes por schema.
5. `docs/` manda: si el código contradice docs, se corrige el código.
