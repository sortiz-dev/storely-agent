# 05 — Verticales de negocio

## Núcleo común (Modules/Core) — obligatorio para todos

Auth tenant, branches, usuarios, roles, catálogo, inventario por sucursal,
ventas/caja, clientes, impuestos por país, reportes base, auditoría, settings (idioma/tema).

## Verticales (módulos opcionales por tenant)

| Vertical | Entidades extra | Flujos clave |
|----------|-----------------|--------------|
| **POS genérico** | — (solo Core) | venta rápida, caja, código barras |
| **Restaurante** | mesas, modificadores, cocina (KDS), turnos | mesas → comanda → cocina → cuenta dividida |
| **TCG store + PC gaming** | cartas (SKU por condición/idioma), torneos, PCs/consolas + temporizador | buylist, torneo, renta por hora + venta snacks |
| **Psicología** | pacientes, citas, historia, consentimientos | agenda, sesión, notas privadas, recordatorios |
| **Nutrición** | pacientes, planes alimenticios, medidas/antropometría | plan + seguimiento + medidas |
| **Gym** | miembros, membresías, planes, asistencia, rutinas | check-in, vencimientos, pagos recurrentes |
| **Parking** | placas, tarifas por tiempo/tipo, tickets | entrada (placa) → cobro por tiempo → salida |

## Regla de activación

El tenant activa 1..N verticales en onboarding. Cada módulo migra solo si está activo
(evita tablas basura). El POS/Core siempre activo.

## multi-país

Impuestos y documentos por país en `Core/Tax`: Colombia (IVA 19/5/0, DIAN futuro),
tablas por país desde día 1 aunque solo CO tenga datos.
