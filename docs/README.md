# Storely — Índice de documentación

Documentos fuente de verdad del proyecto. Sin código todavía; primero se aprueban estos docs.

| # | Documento | Qué define |
|---|-----------|------------|
| 00 | [Visión y alcance](./00-vision-alcance.md) | Qué es Storely, dominios, países, principios |
| 01 | [Arquitectura y stack](./01-arquitectura-stack.md) | Laravel 13 + React, tenancy, módulos, librerías, servicios |
| 02 | [Estructura del repo](./02-estructura-repo.md) | Estructura de carpetas recomendada |
| 03 | [Modelo de tenancy](./03-modelo-tenancy.md) | Central vs tenant, company → branches, login por subdominio |
| 04 | [Roles y permisos](./04-roles-permisos.md) | Roles propuestos y matriz de acceso |
| 05 | [Verticales de negocio](./05-verticales-negocio.md) | Núcleo común + cada vertical |
| 06 | [i18n + temas](./06-i18n-temas.md) | es/en, multi-moneda, personalización shadcn |
| 07 | [Infraestructura y DevOps](./07-infraestructura-devops.md) | Dominios, Coolify, Docker, Valet, Redis, Meilisearch, Storage |
| 08 | [Agente de impresión](./08-agente-impresion.md) | Agente local para térmicas |
| 09 | [PWA offline](./09-pwa-offline.md) | Estrategia offline-first |
| 10 | [Plan por fases](./10-plan-fases.md) | Resumen roadmap (detalle en `plan-desarrollo/`) |
| 11 | [Decisiones pendientes](./11-decisiones-pendientes.md) | Preguntas abiertas para el fundador |
| 12 | [Mockups v3 · decisiones de producto](./12-mockups-v3.md) | Lo validado en los 74 mockups, listo para portar |
| 13 | [Planes, precios y add-ons](./13-planes-precios.md) | Starter/Growth/Scale, add-ons, FE, WhatsApp y reglas de cobro |
| — | [Mockups shadcn](./mockups/README.md) | Explorador de 35 pantallas con 8 estilos, 7 base colors y 18 temas |
| — | [README proyecto](./README-proyecto.md) | Presentación general (movido desde raíz) |
| — | [Plan desarrollo detallado](./plan-desarrollo/README.md) | Fases 0–5 + futuro, paso a paso |

Flujo de trabajo: leer en orden 00 → 11. Pulir docs → aprobar plan → recién ahí generar guías de desarrollo y código.
