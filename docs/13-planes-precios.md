# 13 — Planes, precios y add-ons

> Estado: **v2 aprobada** en conversación con el fundador (23-nov-2026). **FE pausada** (§6) y **WhatsApp para tenants fuera de v1** (§7). Reemplaza los límites de plan que aparecían en `12-mockups-v3.md`.

## 1. Principios

- Precio en **COP con IVA incluido**; el ticket desglosa impuesto. Sin NIT para operar.
- **Sin costo de implementación.** El cliente entra, prueba y vende el mismo día.
- **30 días de prueba con la experiencia completa**, sin tarjeta. Al vencer no se borra nada: lo que exceda el plan queda solo-lectura 15 días.
- **Anual = 10 meses** (2 gratis). Aplica igual a add-ons.
- Todo límite se valida en **backend por tenant** (`plan_limits`), no solo en UI.
- Apagar un pack o bajar de plan **oculta el módulo, no borra datos**; se bloquea crear nuevo y el historial sigue consultable.
- El cobro por usuario es de **usuarios operativos**. Clientes, socios del club y asistentes de un evento no cuentan.

## 2. Nombres

**Starter / Growth / Scale.** Se descarta Basic / Pro / Enterprise: "Enterprise" promete venta corporativa y SLA que no vamos a dar en v1, y "Basic" suena a versión recortada justo al segmento informal que queremos atraer. Starter no ofende a nadie y Growth describe el salto real (club + web + inventario avanzado).

El nombre vive en la tabla de planes, no en el código: si más adelante se cambia, es un `UPDATE`.

## 3. Planes

| Límite | Starter | Growth | Scale |
|---|---|---|---|
| Precio mensual | **$49.000** | **$79.000** | **$149.000** |
| Precio anual (10×) | $490.000 | $790.000 | $1.490.000 |
| Sucursales incluidas | 1 | 1 | 5 |
| Tope de sucursales (con add-ons) | 2 | 3 | 15 |
| Cajas | 1 | 3 | ilimitadas (fair use 15) |
| Usuarios | 3 | 5 | 10 |
| Packs incluidos | 1 | 2 | 4 |
| Productos | 1.000 | 5.000 | 20.000 |
| Storage (R2) | 10 GB | 30 GB | 100 GB |
| Equipos con agente | 1 | 3 | 10 |
| Docs FE incluidas *(pausada)* | — | — | 300 |
| Bot in-app (respuestas/mes) | 200 | 1.000 | 3.000 |

**Starter** — POS + inventario base, fiado, gastos, cierre de caja, reportes del día, importador Excel, ticket/PDF, 1 pack.

**Growth** — todo lo de Starter más kardex, conteo, etiquetas, traslados, compras/proveedores, preventas, devoluciones, club de fidelidad base (puntos + vitrina de premios + eventos), web de tienda con reserva, reportes avanzados, bot in-app.

**Scale** — todo lo de Growth más Battle Arena + TV de torneo + PCs/quiosco, multi-caja, API y flota de agentes, auditoría extendida, bot ampliado, soporte dedicado. Las 300 docs FE quedan reservadas hasta que se retome el add-on.

**Solo ($0, decidido 23-nov-2026)** — gancho de entrada, no demo: POS funcional con 1 sucursal, 1 caja, 1 usuario (owner), 300 productos, 200 tickets/mes, 1 GB de storage, reportes básicos. Sin bot, sin packs, sin FE/WhatsApp, sin API. Al 80% del cupo avisa, al 100% bloquea crear (nunca consultar) con botón de upgrade. Ticket sin marca: al tendero no se le ensucia la cara frente a sus clientes; el límite lo convierte, no el logo. Costo marginal por tenant casi nulo; si el free supera el 30% de la base activa, se revisa.

## 4. Add-ons

| Add-on | Precio | Qué incluye |
|---|---|---|
| Pack adicional | $19.000/mes | Prende un vertical más (migraciones incluidas) |
| Sucursal adicional | $25.000/mes | Incluye 1 caja + 1 equipo con agente |
| Caja adicional | $7.000/mes | Punto de venta extra en sucursal existente |
| Usuario adicional | $9.000/mes · paquete 5 por $35.000/mes | Usuario operativo |
| e-Invoicing Lite *(pausado)* | $39.900/mes | 200 docs/mes, certificado, contingencia, XML+PDF |
| e-Invoicing Plus *(pausado)* | $79.900/mes | 1.000 docs/mes, excedente $19.900 por 500 |
| Storage +50 GB | $12.000/mes | R2 |
| Onboarding asistido | $150.000 único | Subimos el Excel y configuramos el local contigo |
| WhatsApp Connect *(futuro)* | $25.000/mes | Número Business + plantillas + bandeja |
| WhatsApp AI *(futuro)* | $35.000/mes | 1.000 respuestas del bot en WhatsApp |
| Dominio propio *(futuro)* | $39.000 único + $9.000/mes | SSL y DNS incluidos |

Los add-ons de WhatsApp quedan **congelados** hasta que exista el bot de tienda; ver §7.

## 5. Reglas de ciclo de vida

1. **Trial 30 días** con nivel Scale: 5 sucursales, 4 packs, 10 usuarios y bot in-app. Sin tarjeta y sin FE (pausada).
2. **Fin de trial**: pasa al plan elegido. Lo que exceda (sucursales, packs, usuarios) queda **solo-lectura 15 días** con aviso y botón de compra; después se desactiva sin borrar.
3. **Upgrade**: inmediato; la diferencia del ciclo se **cobra al momento** como cargo único en Wompi. No migra datos ni cobra dos veces.
4. **Downgrade**: aplica al siguiente ciclo; antes muestra qué se pierde y qué quedará en solo-lectura.
5. **Add-on apagado**: se oculta el menú, se bloquea creación, historial y reportes siguen.
6. **Impago (decidido 23-nov-2026)**: 3 reintentos en 7 días (días 1, 3 y 7) con aviso por correo y WhatsApp en cada intento. Si el tercero falla, la cuenta pasa a **bloqueada (solo-lectura: no vende)**. Datos conservados 90 días; al pagar se reactiva de inmediato sin perder nada. Quien paga con PSE o efectivo no entra en reintentos: renueva a mano con recordatorio (días −5, −1, +3).
7. **Precio congelado**: quien entra con precio de lanzamiento lo conserva 6 meses (decidido 23-nov-2026).
8. **Arranque manual pre-pasarela (23-nov-2026)**: mientras no esté Wompi, el admin crea la company y activa el plan a mano; el efectivo se registra como pago manual con comprobante. Al integrar la pasarela, el tenant migra a cobro automático sin perder datos.

## 6. Facturación electrónica (add-on)

### 6.1 Storely no es Proveedor Tecnológico

La FE se emite **bajo el NIT y el software ID del cliente**, con un PT autorizado respondiendo ante la DIAN. Storely es **canal/aliado**: vende, integra, hace soporte L1 y orquesta la contingencia. Ser PT propio exige patrimonio ≥ 20.000 UVT (~$1.047 millones con UVT 2026), póliza, ISO 27001 y habilitación por 5 años. **No es un add-on, es otra compañía.**

Regla comercial: nunca presentar Storely como PT. En el contrato debe quedar quién es el PT de registro, el software ID, el certificado, el SLA y la contingencia.

### 6.2 Proveedores y costo real (público, 2025–2026)

| Proveedor | PT detrás | API | Precio público | Fit |
|---|---|---|---|---|
| **Alegra e-Provider** | Soluciones Alegra S.A.S. (en catálogo DIAN) | REST + OpenAPI + webhooks, token principal que administra compañías asociadas, sandbox real | **No publica precio de API** (retail desde $17.900/mes ilimitado) | **Mejor para lanzar**: multi-tenant nativo, sandbox, onboarding de NIT por API |
| **Factus** | Factus S.A.S. — *verificar habilitación PT documental* | REST, bolsa compartida entre varios NIT, sandbox gratis | **No publica**: cotización, pago anual anticipado. Certificado en bolsa $130.000/año por NIT | **Mejor para volumen**: modelo de aliado SaaS explícito, sin mínimos |
| **Facturatech** | Cadena S.A. (PT) | SOAP/UBL 2.1, multiempresa | Sí: 100 folios $169.900 · 1.000 $642.900 (1 año) · 10.000 $4.279.900 (2 años) | Fallback con precio verificable, pero SOAP y prepago |
| **Cadena** | Propio | Enterprise, sin sandbox público | Retail: $62.900/100 docs · $88.900/200 · $113.900 ilimitado | Solo si hay volumen alto y relación directa |
| **Siigo** | Propio | API contable, cada cliente con su suscripción | Incluida en plan Siigo Nube | Bajo: no es motor white-label |
| **DIAN directo** | — | Web Services UBL, sin REST | $0 en software, costo en desarrollo y cumplimiento | No: nos convertiría en PT de facto |

**La matemática que decide el precio.** A lista de Facturatech, 10.000 folios válidos 2 años cuestan $4.279.900. Un local que emite 500 docs/mes consume esa bolsa en 20 meses ⇒ **~$214.000/mes de costo por tenant**. Un local de 200 docs/mes necesita igual 5.000 folios ($2.347.900 / 2 años) ⇒ **~$98.000/mes**. Es decir: **a precio de lista, la FE no se puede revender a $39.900**. El add-on solo es negocio con bolsa mayorista de Alegra o Factus; por eso el precio de §6.4 es condicional.

Referencia de mercado para no salirse: Cadena cobra $62.900 por 100 docs y $113.900 ilimitado; Alegra retail $17.900 ilimitado (producto de autoservicio, sin API).

### 6.3 Recomendación

1. **Primario: Alegra e-Provider.** Pedir cotización por tramos (50/200/500 NITs, 500/1.000 docs por NIT), confirmar si el certificado va incluido y quién lo renueva, rate limits, SLA 99,9%, y carta que identifique a Alegra como PT de registro y a Storely como canal.
2. **Secundario: Factus**, condicionado a que entreguen resolución de habilitación PT o convenio con el PT que firma. Ellos no hacen soporte al cliente final ni reenvío de contingencia: eso queda de nuestro lado.
3. **Fallback: Facturatech/Cadena** si falla la cotización mayorista y aceptamos SOAP + prepago.

### 6.4 Precio propuesto y puerta de decisión

> **PAUSADO (23-nov-2026).** No se cotiza ni se construye ahora. Se retoma cuando exista demanda real (varios tenants pidiéndolo) o al cerrar Fase 5. Lo de abajo queda como está para no rehacer el análisis.

Precio objetivo al cliente: **Lite $39.900 (200 docs)** y **Plus $79.900 (1.000 docs)**, con Scale incluyendo 300 docs.

**Puerta:** el add-on sale solo si el costo aterrizado queda **≤ $15.000 por NIT/mes a 500 docs** (bolsa + certificado + soporte L1). Si la cotización supera eso:
- se sube a Lite $59.900 / Plus $99.900, o
- se lanza solo Plus, o
- la FE se queda fuera de v1 y se vende como servicio asistido aparte.

Ninguna de esas salidas bloquea el POS: sin add-on se vende con ticket/PDF válido y la contingencia nunca impide cobrar.

### 6.5 Lo que hay que construir (es nuestro, no del PT)

- Cola persistente e idempotente por `reference_code`; reintento con backoff.
- **Tipo 04** (cae DIAN): emitir sin validación, guardar evidencia, reintentar y transmitir ≤ 48 h con marca tipo 04.
- **Tipo 03** (cae el facturador/PT): numeración de contingencia previamente autorizada, talonario y transcripción ≤ 48 h.
- Conciliación de folios, alertas de saldo bajo, panel de documentos rechazados y reenvío manual.
- Aislamiento por tenant: certificado y credenciales de cada NIT nunca se mezclan ni salen del servidor.

## 7. WhatsApp y bot

### 7.1 Bot in-app (v1, decidido)

El bot vive **dentro de Storely**, por tenant. Lee datos reales: horario y dirección de sucursal, carta/menú, PCs y mesas libres, eventos, puntos y premios, estado de un pedido. Responde en es/en. No cobra ni agenda en v1: informa y escala a humano.

Costo marginal: solo tokens. Con tope diario por tenant y caché de respuestas frecuentes (horario, dirección, carta) que no necesitan LLM. Incluido en los tres planes con fair use (§3).

### 7.2 Alternativas de WhatsApp

El arranque no es caro por los mensajes (Colombia: $2,95 por mensaje de servicio, $46,02 por marketing). Es caro por **tiempo y peaje de entrada**: verificación de negocio en Meta, aprobación de plantillas, un número que no esté en uso en la app, y —si se conecta el número de cada tenant— app review + Embedded Signup como Tech Provider. Un BSP (360dialog, Twilio, Wati) cobra USD 49–99/mes solo por evitarnos operar Meta.

| Alternativa | Arranque | Mensual | Bot | Veredicto |
|---|---|---|---|---|
| **Bot in-app** | $0, ya es parte de la app | tokens $10k–60k | Sí | **v1** |
| **Web chat en la web pública del tenant** | 1 sprint | ~$0 (mismo motor) | Sí | **v1.5**, mejor costo/valor |
| **Click-to-WhatsApp (`wa.me`)** en web y ticket | 1 hora | $0 | No, atiende humano | **v1.5**, cubre al informal |
| **Alertas internas por Telegram** | 1 día | $0 | Solo push | **v1.5**, pedido listo / stock bajo |
| WhatsApp Business App (manual) | $0 | $0 | No | ya disponible |
| Cloud API directo, número de Storely | verificación + número | mensajes + tokens | Sí | cuando haya leads |
| BSP (360dialog/Twilio/Wati) | rápido | USD 49–99 + markup | Sí | solo si no operamos Meta |
| Cloud API para tenants (Tech Provider) | alto: review + Embedded Signup | Meta + soporte L1 | Sí | fase 6+ |

**Recomendación:** v1 solo bot in-app. En v1.5 sumar web chat (mismo motor, costo casi nulo), click-to-WhatsApp con el número real de la tienda atendido a mano y alertas internas por Telegram. El WhatsApp con bot para tenants se retoma cuando el bot in-app demuestre buena tasa de respuesta y haya demanda explícita; ahí sí vale el Tech Provider.

Si se monta el número propio de Storely, con Cloud API directo y sin BSP:

| Concepto | Tarifa Colombia (desde 1-oct-2026) | Ejemplo mensual |
|---|---|---|
| Servicio (respuesta ≤ 24 h) | primeras 1.000 gratis, luego $2,95 | 3.000 ⇒ ~$5.900 |
| Marketing (plantilla proactiva) | $46,02 | 500 ⇒ $23.010 |
| Tokens del bot | — | ~$15.000–35.000 |

Total ~**$50.000–90.000/mes**, se paga con un cliente Growth.

Riesgo a validar antes de construir sobre WhatsApp: desde ene-2026 Meta restringe asistentes de IA de propósito general en la API. Un asistente acotado a la tienda (horarios, menú, disponibilidad) entra en la categoría de negocio, pero hay que confirmar la política vigente y redactar el prompt con ese límite.

### 7.3 WhatsApp para tenants (futuro)

Cuando el bot in-app esté maduro: conectar el número Business del cliente para que sus clientes pregunten horarios, menú, PCs libres o premios. **Siempre con cupo de mensajes incluido** (1.000 respuestas/mes) y bolsas prepago para el excedente, para que el costo de Meta nunca nos sorprenda. Requiere verificación del número por el cliente, plantillas aprobadas y traspaso de costo. No entra en v1.

## 8. Pendientes para pulir

**Bloquean Fase 5 (billing):**

1. **Dunning: textos y canales.** Esquema decidido (§5.6: 3 intentos días 1/3/7, bloqueo al fallar el tercero; upgrade cobra al momento). Esquema y canales aprobados (correo + WhatsApp desde el día 1). Falta redactar los 3 avisos.
2. **Renovación manual PSE/efectivo.** Flujo y pantallas: recordatorios −5/−1/+3 con link de pago; si al día +3 no pagó, bloqueo igual que impago. El estado `past_due` distingue `auto` (reintentando tarjeta) de `manual` (esperando al cliente). **Aprobado (23-nov-2026).**
3. **Anti-abuso del trial — APROBADO (23-nov-2026).** El trial abre de inmediato pero el nivel Scale se desbloquea tras verificar el correo; 1 trial por correo+RUT; fingerprint de dispositivo + límite por IP; cola de revisión en admin para altas sospechosas.
4. **Solo: revisar conversión a 90 días.** Decidido y definido en §3. Si el free supera el 30% de la base activa sin convertir, se endurece (menos tickets/mes) o se retira.
5. **Modelo de datos de precios.** Versionado con vigencia: quien entra con precio de lanzamiento lo conserva 6 meses; los cambios no deben tocar tenants activos.

**Definiciones de producto que faltan:**

6. **"Caja" = punto de venta** (terminal/dispositivo POS, no turno) — decidido 23-nov-2026. Falta fijar el fair use de Scale.
7. Alcance del **onboarding asistido** de $150.000: cuántos productos, cuántas sesiones, cuánto tiempo. **A discutir.**
8. Definir **soporte** por plan: canal, horario y primera respuesta (async 48 h / prioritario 8 h / dedicado 2 h). Hoy dice "async" y "dedicado" sin números. **A discutir.**
9. **Multi-país — diferido (23-nov-2026):** por ahora solo Colombia. La regla COP/USD se define al salir.
10. **Salida del cliente — APROBADO (23-nov-2026):** exportación de datos al cancelar y retención de 90 días, escrito en los términos.
11. **Facturación propia de Storely — A DISCUTIR A FONDO.** Storely también tiene que facturar sus suscripciones con IVA. Propuesta: no construir FE para eso, usar Alegra o Siigo retail (~$17.900/mes) y emitir desde ahí.
12. **Arranque manual pre-pasarela (23-nov-2026).** El admin crea companies a mano y activa planes con pago en efectivo registrado como pago manual (con comprobante y fecha). Pantalla mínima en el panel central: crear tenant, asignar plan, registrar pago, suspender/reactivar. Al integrar Wompi, migración a cobro automático.

**Cuando se retome FE:** cotización de Alegra e-Provider y Factus, verificación PT de Factus, y umbral de §6.4.

Revisar toda la tabla de precios a los 90 días de beta con uso real.

## 9. Medición de uso — metering (decidido 23-nov-2026)

No se necesita ninguna API externa: el panel admin es central y lee los schemas de cada tenant directamente (stancl). El diseño:

- **Contadores por tenant y mes** (`usage_counters`: métrica, período, usado, límite). Métricas: respuestas del bot, tickets, productos, storage en bytes, cajas, usuarios, sucursales.
- **Incremento en el punto de uso**, en la misma transacción cuando es barato (crear producto, ticket, usuario, caja). Para el bot (alta frecuencia) se suma en Redis y se vuelca cada noche.
- **Rollup nocturno**: un comando central recorre los tenants, entra a cada schema, calcula lo pesado (storage real en R2) y escribe `tenant_usage_monthly`. Eso es lo que lee el admin; el enforcement en caliente lee el contador, nunca el rollup.
- **Política 80/100**: al 80% banner in-app + bandera en admin; al 100% se bloquea crear (nunca consultar) con botón de upgrade. Los add-ons comprados amplían el límite automáticamente.
- **Admin muestra**: uso vs límite por tenant, banderas (cerca del límite, en mora, trial sospechoso) y acciones manuales (extender trial, regalar cupo, bloquear).

## 10. Pasarela de pagos: Wompi

**Decidido (23-nov-2026).** Ni Paddle ni Stripe operan como comercio para una empresa colombiana, así que esa comparación no aplicaba. Wompi (Bancolombia) cubre el mercado real: tarjetas Visa/Mastercard/Amex, Botón Bancolombia, Nequi, PSE, Daviplata, efectivo en corresponsales y QR.

### 10.1 Costo real

Plan Avanzado: **2,65% + $700 + IVA por transacción aprobada**. QR y Nequi al 1%. El fijo de $700 pega fuerte en tickets bajos: por eso el anual conviene también por comisión, no solo por los 2 meses gratis.

| Cobro | Comisión aprox. (con IVA) | % del ticket |
|---|---|---|
| Starter $49.000/mes | ~$2.378 | 4,85% |
| Growth $79.000/mes | ~$3.325 | 4,21% |
| Scale $149.000/mes | ~$5.532 | 3,71% |
| Growth anual $790.000 | ~$25.746 | 3,26% |

### 10.2 Lo que Wompi no hace

No es Stripe Billing. Entrega **fuentes de pago** (tokenización) y ejecuta el cargo; la suscripción la administramos nosotros: calendario, reintentos, prorrateo, dunning, comprobante, gracia y suspensión. **Laravel Cashier no sirve** (solo Stripe/Paddle): va módulo `Billing` propio.

**Solo tarjeta, Nequi y Daviplata tokenizados se cobran solos.** PSE y efectivo son pago único: el cliente renueva a mano con recordatorio. Eso hay que diseñarlo desde el principio, no descubrirlo con el primer cliente que paga por PSE.

### 10.3 Diseño

- Contrato `PaymentGateway` con driver `Wompi` hoy y `MercadoPago` cuando salgamos de Colombia (Wompi solo cubre CO, PA, GT y SV).
- Estados: `trial → active → past_due (reintentando) → blocked (solo-lectura) → archived`, según §5. Pagar en cualquier punto anterior a `archived` reactiva sin pérdida.
- Webhook idempotente por `transaction.id`; la verdad es el webhook, nunca el redirect.
- Sandbox con llaves `pub_test_`; jamás llaves de producción en el repo.
- No se guardan datos de tarjeta: solo el token de Wompi y los últimos 4 dígitos.
- La factura con IVA de la suscripción la emite Alegra/Siigo (§8.11); el sistema solo guarda el número y el PDF.
