# 11 — Decisiones pendientes (para el fundador)

Responder en orden; bloquean Fases 0–1 si no se definen.

1. **Registrar/DNS:** **Resuelto (23-nov-2026).** Dominios en Spaceship, DNS en Cloudflare (autorizado: DNS+CDN+R2).
2. **Servidor Coolify:** **Diferido (23-nov-2026).** Aún no hay VPS; se compra cuando se avance (antes del deploy a QA). Sin decisión de proveedor por ahora.
3. **R2 con tarjeta:** **Resuelto (23-nov-2026).** Sí hay tarjeta: se usa R2 directo, sin MinIO de respaldo.
4. **Billing:** **Resuelta (23-nov-2026).** Trial 30 días con experiencia completa y sin tarjeta; luego cobro mensual o anual 10×. Pasarela **Wompi** (las internacionales no operan como comercio en Colombia). Planes, add-ons, metering y diseño de billing en [`13-planes-precios.md`](./13-planes-precios.md) §9–§10. **Decidido (23-nov-2026):** reintentos 3 en 7 días y bloqueo al fallar el tercero; upgrade cobra la diferencia al momento; plan gratis **Solo** ($0, capado pero funcional); topes de sucursal 2/3/15. Dunning y flujo manual aprobados; falta redactar los avisos y discutir a fondo la factura propia vía Alegra/Siigo.
5. **Roles:** **Resuelto (23-nov-2026, esquema inicial).** Manager sí crea productos; clinician solo ve sus propias historias; 2FA obligatorio para owner y support. (Si tu "así es" no era esto, dime y lo corrijo.)
6. **DIAN:** **Resuelta y pausada (23-nov-2026).** Fuera de v1: se vende POS con ticket/PDF. FE queda como add-on futuro con PT aliado (Alegra primario, Factus secundario), nunca Storely como PT. Se retoma con demanda real o al cerrar Fase 5. Análisis y umbral en §6 de doc 13.
7. **Onboarding:** **Aprobada (23-nov-2026):** registro abierto —el informal no espera aprobaciones—, pero el nivel Scale del trial se desbloquea tras verificar el correo; 1 trial por correo+RUT, fingerprint + límite por IP y cola de revisión en admin.
8. **Nombre/slug:** **Resuelto (23-nov-2026).** Slug único global, con 1 cambio permitido.
9. **Soporte impresión v1:** **Resuelto (23-nov-2026).** Hay térmica genérica de 58 mm para probar; las impresoras las configura el manager desde el sistema.
10. **GitHub:** **Resuelto (23-nov-2026).** El fundador crea los repos (app + agente local) y nos pasa el origin; nosotros solo asociamos el remote manualmente.

11. **Arranque manual pre-pasarela (23-nov-2026).** Mientras no esté Wompi, el admin crea las companies a mano y activa el plan con cobro en efectivo registrado como pago manual. Al integrar la pasarela, esos tenants migran a cobro automático. Ver doc 13 §5.8.

> Responde aunque sea con “decide tú”. Lo marco como aprobado y seguimos a guías de desarrollo.
