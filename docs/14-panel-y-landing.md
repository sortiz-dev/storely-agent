# 14 — Panel del negocio y landing pública

> Decidido 26-nov-2026. Este documento fija el **esqueleto** de las dos superficies
> que ve un negocio en su dominio: el panel de gestión (`/panel`) y la tienda
> pública (`/`). Los mockups son las páginas reales de `resources/js/pages/tenant/`
> y `layouts/`; no hay un lienzo aparte que mantener sincronizado.

## 1. Dos superficies, dos layouts

| Superficie | Layout | Navegación | Quién la ve |
|---|---|---|---|
| Panel | `tenant-app-layout.tsx` | Sidebar vertical con grupos | Staff autenticado (`guard staff`) |
| Tienda | `tenant-layout.tsx` | Barra horizontal con anclas | Público, sin sesión |

`tenant/welcome` (tienda) y `tenant/panel` (dashboard) **no comparten shell**: el
cliente no debe ver menús de administración y el staff no debe perder tiempo en
una barra de marketing (principio 6 de `12-mockups-v3.md`).

Las páginas de acceso (`auth/login`, `invitation/*`, onboarding) usan este mismo
layout horizontal pero sin menú de tienda: el menú se arma solo cuando la página
recibe `packs`. El onboarding sigue con su propio layout de pasos.

## 2. Panel: shell con sidebar

Estructura del sidebar, de arriba a abajo:

1. **Marca**: logo del negocio, nombre y verticales activos (máximo dos nombres).
2. **Sucursal principal**: nombre de la sucursal con `is_primary`; si aún no
   existe, “Sin sucursal todavía”.
3. **Grupos de navegación** (solo se pinta el grupo que tenga ítems).
4. **Cuenta**: nombre del miembro y salir.

### 2.1 Grupos y visibilidad

| Grupo | Ítem | Ruta | Visibilidad |
|---|---|---|---|
| Operación | Inicio | `/panel` | Siempre |
| Gestión | Equipo | — | “Pronto” hasta que exista la pantalla de equipo propia |
| Gestión | Cuenta | `/panel/settings/profile` | Siempre |
| Comunidad | Tienda pública | `/` | Siempre |
| Comunidad | Personalizar landing | `/panel/settings/landing` | Solo `owner` |
| Verticales | Productos | — | “Pronto”. Retail, TCG o cafetería |
| Verticales | Calendario de eventos | — | “Pronto”. Solo `tcg` |
| Verticales | Listado de singles | — | “Pronto”. Solo `tcg` |
| Verticales | Menú de cafetería | — | “Pronto”. Solo `cafe` |
| Sistema | Seguridad | `/panel/settings/security` | Siempre |
| Sistema | Apariencia | `/panel/settings/appearance` | Solo `owner` |

Reglas:

- **Vertical = pack activo.** El menú lee `workspace.packs`, que comparte
  `HandleInertiaRequests` en todas las páginas del panel. No se consulta el
  schema en cada página ni se duplica la lista en el frontend.
- **Ítem “Pronto” no es un enlace**: se pinta deshabilitado con badge y
  `aria-disabled`. No se inventan rutas que respondan 404.
- **Apariencia** se oculta a manager/cajero porque el backend ya responde 403;
  ocultarla evita ofrecer algo que no pueden usar.
- Móvil (`< lg`): el mismo menú vive en un `Sheet` disparado por el botón de
  hamburguesa; la sucursal y la cuenta se repiten dentro del panel deslizante.

### 2.2 Dashboard (`/panel`)

Orden de bloques, de arriba abajo:

1. **Encabezado**: fecha del servidor, saludo, negocio · sucursal · días de
   prueba, estado de la cuenta y botón “Ver tienda”.
2. **KPIs**: ventas de hoy, tickets, ticket promedio y margen del turno. Mientras
   no exista POS muestran `—` y “Disponible con el POS”; **no se inventan cifras**.
3. **Ventas por hora** (placeholder) y **Ahora en la tienda** (mapa de la
   sucursal, dirección, horario y aviso de turno cerrado).
4. **Necesita tu atención**: pendientes reales de configuración con enlace a la
   pantalla que los resuelve (sucursal, equipo, apariencia). Si no hay
   pendientes muestra “Todo en orden”.
5. **Top de hoy**: tabla vacía hasta que haya ventas.
6. **Negocio / Equipo / Ajustes**: datos reales de la cuenta (empresa, packs,
   miembros e invitaciones) y accesos a ajustes.
7. Nota de fase: qué llega con el POS.

El dashboard **no promete** módulos futuros como si existieran: cada bloque sin
datos lo dice y explica de dónde saldrá la información.

## 3. Tienda pública: barra horizontal y esqueleto

### 3.1 Barra horizontal

Orden: marca → anclas → WhatsApp → tema/idioma → acceso del equipo.

| Ancla | Etiqueta | Se muestra si… |
|---|---|---|
| `#inicio` | Inicio | Siempre |
| `#servicios` | (sin ancla en la barra) | — |
| `#productos` | Productos | Pack `retail`, `tcg` o `cafe` |
| `#eventos` | Eventos | Pack `tcg` |
| `#singles` | Singles | Pack `tcg` |
| `#menu` | Menú | Pack `cafe` |
| `#nosotros` | Nosotros | La cuenta guardó texto en `landing_about` |
| `#contacto` | Contáctenos | Siempre |

En móvil la barra se convierte en una fila desplazable debajo de la marca.
El botón de WhatsApp solo aparece si la empresa tiene teléfono.

### 3.2 Orden fijo de secciones

Todas las tiendas comparten el mismo esqueleto; los verticales **agregan** una
sección y se ocultan si el pack no está activo. No hay page builder ni orden
libre: la consistencia es lo que hace barata la configuración.

1. **Hero** (`#inicio`): badge del pack principal, título, subtítulo, CTA a
   productos/servicios y CTA de WhatsApp.
2. **Lo que ofrece** (`#servicios`): tarjetas que escribe el negocio (título,
   descripción y hasta 4 puntos). Si no configuró ninguna, se muestran las
   tarjetas de los packs activos con sus features del catálogo central.
3. **Productos** (`#productos`, condicional): inventario que el negocio decide
   mostrar. Sin plugin de e-commerce: el cliente pregunta por WhatsApp.
4. **Calendario de eventos** (`#eventos`, solo TCG).
5. **Singles** (`#singles`, solo TCG): cartas sueltas con set, condición y precio.
6. **Menú** (`#menu`, solo cafetería).
7. **Nosotros** (`#nosotros`, condicional): texto libre del owner.
8. **Contáctenos** (`#contacto`): dirección con número, ciudad/departamento,
   horario, mapa Leaflet/OSM y botón de WhatsApp de la comunidad.

Cada sección de vertical, cuando no tiene filas, muestra un **estado vacío
honesto** con el botón de WhatsApp. Así la tienda se puede publicar desde el
primer día y el contenido aparece cuando el módulo lo alimente.

### 3.3 Contrato de datos (`storefront`)

`HomeController` entrega `storefront` junto a `packs`, `primaryPack` y
`landing`. La landing es pública: **no** inicializa tenancy para el resto de la
petición; abre el schema del negocio, lee empresa y sucursal, y lo cierra.

```php
[
    'branchName' => ?string,
    'address'    => ?string,
    'city'       => ?string,
    'department' => ?string,
    'phone'      => ?string,   // con indicativo
    'whatsapp'   => ?string,   // solo dígitos, para wa.me
    'schedule'   => ?string,   // resumen legible de opening_hours
    'latitude'   => ?float,
    'longitude'  => ?float,
    'catalog'    => list<array{name: string, price: ?string, note: ?string}>,
    'events'     => list<array{title: string, date: ?string, note: ?string}>,
    'singles'    => list<array{name: string, set: ?string, condition: ?string, price: ?string}>,
    'menu'       => list<array{name: string, price: ?string, note: ?string}>,
]
```

Hoy los cuatro listados llegan vacíos: inventario, agenda, singles y carta son
módulos posteriores. La forma ya está congelada para que esos módulos solo
cambien el origen de los datos, no la página. Si el schema del tenant todavía no
existe, `storefront` vuelve vacío y la tienda sigue respondiendo: una vitrina
nunca debe caerse por un alta recién aprobada.

### 3.4 Copy, logo y apariencia

- El owner edita **título** (120), **subtítulo** (300), **servicios** y
  **nosotros** (600) en `/panel/settings/landing`, dentro del panel y con el
  guard `staff` (el middleware `tenant.owner` responde 403 al resto). Vacío =
  texto por defecto traducido.
- **Logo**: PNG, JPG o WebP hasta 2 MB, guardado en `tenants.logo_url` y en el
  disco público, una carpeta por negocio (`storage/app/public/logos/{tenant}`)
  con un único archivo `logo.{ext}`. Se usa en la tienda, el panel, el login y
  el directorio central; al reemplazarlo se descarta la imagen anterior, y
  quitarlo vuelve a la inicial del negocio. Solo el owner puede subirlo o
  borrarlo. La marca se pinta con el componente compartido `CompanyLogo`.
- **Servicios**: hasta 4 tarjetas, cada una con título (60), descripción
  opcional (200) y hasta 4 puntos (60 cada uno). Una tarjeta sin título no se
  publica, y los puntos vacíos se descartan al guardar. Si la lista queda
  vacía, la tienda cae en las tarjetas de los packs y el editor lo dice.
- Contrato en la página pública:

```php
'landing' => [
    'title'    => ?string,
    'subtitle' => ?string,
    'about'    => ?string,
    'services' => list<array{title: string, description: ?string, items: list<string>}>,
]
```
- La paleta, el modo claro/oscuro y el radio se editan en
  `/panel/settings/appearance` (solo owner).
- La tienda pública usa el preset por defecto de Storely, nunca el tema de la
  cuenta: el tema personalizado no se filtra al visitante ni después de cerrar
  sesión.

## 4. Lo que falta (y por qué no se simula)

| Pieza | Estado | Dónde entra |
|---|---|---|
| Inventario / productos | No existe módulo | `storefront.catalog` |
| Agenda y eventos TCG | No existe módulo | `storefront.events` |
| Listado de singles | No existe módulo | `storefront.singles` |
| Carta de cafetería | No existe módulo | `storefront.menu` |
| Pantalla de equipo en el panel | Solo onboarding | Ítem “Equipo” del sidebar |
| 2FA/passkeys del staff | No implementado | `/panel/settings/security` |

Mientras esas piezas no existan, el panel y la tienda muestran estados vacíos y
“Pronto”, no datos falsos.
