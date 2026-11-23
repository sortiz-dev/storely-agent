# 00 — Visión y alcance

## Qué es Storely

SaaS multi-tenant para negocios formales **e informales**. Cualquiera se registra sin exigir
RUT/cámara de comercio. Flujo base:

```
registro → cuenta → company (tenant) → branches (sucursales)
```

Cada `company` es un tenant con su subdominio: `{slug}.storely.cc` (prod), `{slug}.storely.sbs` (qa).

## Dominios

- Prod: `storely.cc`
- QA: `storely.sbs`
- Central: `app.storely.cc` / `app.storely.sbs` (landing, registro, login central, admin plataforma).
- Tenant: `{slug}.storely.cc`.

> Registrar y DNS se definen en `07-infraestructura-devops.md`. Por ahora ambos dominios ya existen.

## Cobertura inicial

- País: **Colombia**, moneda **COP (es-CO)**.
- Diseño multi-país desde día 1: `country`, `currency`, `locale`, `timezone` en central + tenant.
  No se hardcodea nada colombiano en el core.
- Idiomas: **es (defecto) + en**. Todo string visible va por archivos de traducción.

## Verticales v1

POS genérico, restaurante, TCG store + PC gaming, psicología, nutrición, gym, parking.
Detalle en `05-verticales-negocio.md`. Principio: **un core común fuerte + módulos por vertical**,
no 7 apps distintas.

## Principios

1. Una sola base de código, módulos por dominio (`nwidart/laravel-modules`).
2. Tenancy con schemas PostgreSQL (ver `03-modelo-tenancy.md`).
3. Usuarios a nivel de company, rotan entre sucursales.
4. Login por subdominio de tenant; login central solo plataforma/admin.
5. Offline-first progresivo (PWA), impresión local vía agente.
6. Personalización (tema, idioma) es configuración de cuenta.
7. Informales bienvenidos: onboarding sin fricción fiscal. Facturación electrónica (DIAN)
   se deja como módulo futuro, no bloquea el MVP.
