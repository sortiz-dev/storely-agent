# Mockups shadcn/ui

Explorador navegable de **41 pantallas** de Storely dibujadas con el sistema real de **shadcn/ui**.
Abrir `index.html` con doble clic: sin build, sin dependencias, sin servidor.

## Qué resuelve

- **Preset de shadcn completo:** 8 estilos (Vega, Nova, Maia, Lyra, Mira, Luma, Sera, Rhea),
  7 base colors (neutral, stone, zinc, mauve, olive, mist, taupe), 18 temas (17 + neutral),
  radio none/small/default/large y claro/oscuro/auto.
- **Todo por tokens:** ningún componente usa un color literal (salvo el ticket y las superficies
  de cliente que por decisión son oscuras fijas). Cambiar `--primary` o `--radius` repinta las 41 pantallas.
- **Práctico por componente:** cada pantalla anota los bloques que usa (tabla de productos = Data Table,
  cobro = Dialog, mesa QR = teléfono + QR, TV = modo vista, etc.).
- **Como si estuviera dentro de shadcn:** el panel *Personalizar preset* replica las opciones de
  `shadcn create`, muestra el equivalente CLI y guarda el preset en `localStorage`.

## Navegación

- Índice izquierdo o flechas `←` `→`; la URL usa `#/01`…`#/02a`.
- Arriba a la derecha: **Personalizar preset**. Ahí se cambian estilo, base, tema, radio y modo.
- Los presets de marca dentro de *Onboarding* y *Apariencia* también son clicables.
- Dato de mockup: 1440×900 escalado para caber en la ventana.

## Tokens (orden de resolución)

```
base color  →  tema (primary / chart-1…5 / sidebar-primary)  →  estilo (geometría)  →  radio
```

- Los **neutros, bordes, input y ring** vienen del *base color*. Igual que shadcn: el ring **no** cambia con el tema.
- El **tema** solo mueve `--primary`, `--primary-foreground`, `--sidebar-primary` y `--chart-1…5`.
- Los **estilos** no tocan color: cambian altura de controles, padding, gaps, radio, tipografía y densidad.
  Lyra y Sera fuerzan esquinas rectas; Maia/Luma las amplían; Mira es el más compacto.
- Se agregaron tokens de estado `--success`, `--warning` e `--info` con el patrón *Adding New Tokens*
  de shadcn, porque shadcn solo trae `destructive`. Su significado es fijo en todas las paletas.
- `--chart-*` se reutilizan para los gráficos, la tarjeta de fidelidad y el acento de la TV.
- **Superficies de cliente:** teléfono (pedido QR), quiosco PC y TV de torneo usan fondo oscuro fijo
  (`color-mix` sobre `--primary`), como en doc 12 §10. No siguen el modo claro/oscuro del usuario.

## Pantallas

| # | Pantalla | Documento origen | Por qué ese componente |
|---|---|---|---|
| 01 | Login global | doc 12 §1 | Card + Field para una sola identidad multi-negocio |
| 01a | Recuperar contraseña | doc 12 §1 | Field + Alert: enlace por correo sin revelar si la cuenta existe |
| 01b | Nueva contraseña | doc 12 §1 | Password + Alert de sesiones revocadas |
| 01c | Verificar correo | doc 12 §1 · doc 03 | Alert + Button de reenvío, con el correo como contexto |
| 01d | Segundo factor | doc 12 §1 · doc 04 | Input OTP + códigos de recuperación |
| 01e | Confirmar contraseña | doc 12 §1 | Passkey + Password para acciones sensibles |
| 02 | PIN operador | doc 12 §1 | Input OTP + teclado: el mostrador no escribe claves |
| 02a | Correo de verificación | doc 12 §1 · doc 03 | Plantilla transaccional con destello, un enlace firmado y copy por locale |
| 03 | Tu negocio y paleta | doc 12 §2.1 | Radio cards de marca + ticket preview en vivo |
| 04 | Sucursal y recursos | doc 12 §2.2 | Form + steppers numéricos + preview del local |
| 05 | Packs del negocio | doc 12 §2.3 | Card grid con principal, límites de plan y add-ons |
| 06 | Equipo e invitaciones | doc 12 §2.4 | Field + tabla + matriz de permisos por rol |
| 07 | Importar catálogo | doc 12 §2.5 | Dropzone, validación fila a fila y reporte de errores |
| 08 | Todo listo para vender | doc 12 §2.6 | Resumen + 4 pasos que arrancan la primera venta |
| 09 | Inicio del negocio | doc 12 §3.1 | KPI cards + chart + Item de atención |
| 10 | POS venta | doc 12 §3.2 | Tabs de categorías, grid táctil, sheet de carrito |
| 11 | Cobro mixto | doc 12 §3.3 | Dialog con métodos y aviso de idempotencia |
| 12 | Mesas y PCs | doc 12 §4.15 · §6.41 | Mapa de recursos, timer de sesión y cuenta abierta |
| 13 | Reportes del día | doc 12 §4.16 · §4.26 | KPIs, chart, mezcla de pagos y top con margen |
| 14 | Productos | doc 12 §4.12 | Data Table con filtros server-side y acciones en lote |
| 15 | Inventario y kardex | doc 12 §4.17–18 | Tabla de existencias + timeline de kardex |
| 16 | Cierre de caja | doc 12 §4.14 | Arqueo por denominación, nota y firmas |
| 17 | Ventas y devoluciones | doc 12 §4.21 | Tabla de tickets + devolución inversa contra ticket |
| 18 | Preventas y abonos | doc 12 §4.22 | Progreso de abono y unidades comprometidas |
| 19 | Proveedores y compras | doc 12 §4.23–24 | Orden, recepción contra orden e incidencias |
| 20 | Clientes y fiado | doc 12 §4.28–29 | Ficha, límite, abonos y recordatorio neutro |
| 21 | Equipo y roles | doc 12 §4.30 | Personas, PIN, matriz y sesiones revocables |
| 22 | Club · ficha cliente | doc 12 §5.31–33 | Tarjeta digital, timeline de puntos, recompensas |
| 23 | Club · programa y salud | doc 12 §5.32–33 | Reglas, niveles, pasivo y canje |
| 24 | Comandas | doc 12 §6.39 | Tablero por estado con tiempo desde el envío |
| 25 | Tienda pública | doc 12 §8.62 | Superficie de cliente sin shell admin |
| 26 | Mesa · pedido QR | doc 12 §6.40 · §6.58 | Teléfono + tarjeta A6 + triple condición |
| 27 | PC · kiosco y bloqueo | doc 12 §6.41–43 | Kiosco oscuro, QR rotativo y cierre solo en caja |
| 28 | TV torneo · en vivo | doc 12 §6.35–36 | Modo vista oscuro, standings legibles a 3 m |
| 29 | Buylist | doc 12 §6.37 | Escaneo, tasación y pago efectivo vs crédito |
| 30 | Agente e impresoras | doc 12 §7 | Equipos, enrutamiento por documento y cola |
| 31 | Ajustes del negocio | doc 12 §8.64–67 | Settings shell: identidad, cajas, pagos y plan |
| 32 | Facturación electrónica | doc 12 §9.72 | KPIs, resolución, documentos y contingencia |
| 33 | Apariencia | doc 12 §10 | Presets curados + modo + radio + preview |
| 34 | Componentes | blocks + directory | Inventario práctico: botones, campos, tablas, overlays |
| 35 | Tokens y blocks | theming + blocks | Los 24 tokens del preset y qué block resuelve cada pantalla |

## Decisiones reflejadas

- **6 presets curados** en la app (doc 12 §10) sobre los 18 temas de shadcn; el explorador expone los 18
  para comparar. No se inventan paletas nuevas.
- **El estilo se elige al crear el proyecto**, no por usuario. La pantalla de Apariencia permite compararlos
  solo dentro de este explorador.
- **Agente headless:** no hay UI de agente; equipos, impresoras, cola y flota viven en la web.
- **Superficies de cliente ≠ shell admin:** mesa QR, PC kiosco, TV y tienda no llevan menú de administración.
- **Caja sigue vendiendo offline:** los estados de cola, reintento e idempotencia aparecen en POS, cobro,
  cierre y agente.
- **Precios y límites:** los de `docs/13-planes-precios.md` (Growth $79.000, 2 packs, 1 sucursal,
  trial de 30 días con nivel Scale, add-ons de $19.000/$25.000).

## Agregar una pantalla

1. Crear/editar `screens/<area>.js` con `window.S_<AREA> = [{ id, group, title, doc, purpose, blocks, render }]`.
2. Registrar el script en `index.html` y concatenar el grupo en `app.js`.
3. Usar solo clases del sistema (`btn`, `card`, `table`, `badge`, `input`, `dialog`, `tabs`, `kpi`, etc.)
   y tokens `var(--…)`. Nada de hex sueltos.
4. Si el estilo debe afectar al componente, agregar la regla en la sección *Ajustes propios de cada style*.

## Alcance

Prototipo de referencia, no especificación pixel-perfect. Datos inventados pero coherentes
(Aurora Games, Bogotá, TCG + cafetería + PCs, COP con IVA incluido). Sin backend, sin estados de red reales.
El contraste de las combinaciones está planteado según los tokens de shadcn, pero no se auditó con una
herramienta de accesibilidad.
