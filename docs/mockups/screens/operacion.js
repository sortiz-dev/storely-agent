/* 09 Inicio · 10 POS venta · 11 Cobro mixto · 12 Mesas y PCs · 13 Reportes del día */
(function () {
  var PRODUCTS = [
    { n: 'Booster Box', m: 'Sellado · Surging Sparks', p: '$289.000', s: 3, i: 'box', low: true },
    { n: 'Sobre Surging Sparks', m: 'Sellado · 10 cartas', p: '$12.500', s: 38, i: 'layers' },
    { n: 'Charizard ex', m: 'Single · NM · EN', p: '$420.000', s: 1, i: 'star', low: true },
    { n: 'Gaseosa 400 ml', m: 'Cafetería', p: '$5.500', s: 31, i: 'coffee' },
    { n: 'Maní salado', m: 'Cafetería', p: '$3.500', s: 14, i: 'coffee' },
    { n: 'Cover mesa', m: 'Tarifa día · mesa 4', p: '$12.000', s: 6, i: 'users' },
    { n: 'FNM Draft', m: 'Evento · vie 19:00', p: '$25.000', s: 12, i: 'calendar' },
    { n: 'Playmat', m: 'Accesorio', p: '$89.000', s: 6, i: 'grid' },
    { n: 'Sleeves 100', m: 'Accesorio', p: '$28.000', s: 11, i: 'layers' },
    { n: 'Dado d6', m: 'Accesorio', p: '$4.000', s: 24, i: 'box' },
    { n: 'Café americano', m: 'Cafetería · 8 oz', p: '$6.500', s: 40, i: 'coffee' },
    { n: 'Hora PC', m: 'PC 03 · tarifa hora', p: '$8.000', s: 4, i: 'monitor' },
    { n: 'Tabla de quesos', m: 'Cafetería · para 2', p: '$18.000', s: 8, i: 'coffee' },
    { n: 'Bloqueo PC 2 h', m: 'Servicio · PC 04', p: '$16.000', s: 4, i: 'monitor' },
    { n: 'Entrada torneo', m: 'Evento · sábado', p: '$20.000', s: 20, i: 'calendar' },
    { n: 'Sobre Paldean Fates', m: 'Sellado · 10 cartas', p: '$11.900', s: 0, i: 'layers', low: true }
  ];

  var CART = [
    { n: 'Cover mesa 4', m: 'Tarifa día', p: 12000, q: 1 },
    { n: 'Sobre Surging Sparks', m: 'Sellado · IVA incl.', p: 12500, q: 2 },
    { n: 'Gaseosa 400 ml', m: 'Cafetería', p: 5500, q: 1 },
    { n: 'Maní salado', m: 'Cafetería', p: 3500, q: 1 }
  ];

  var money = function (n) { return '$' + n.toLocaleString('es-CO'); };

  function cartLine(l) {
    return '<div class="cart-line"><div class="cl-main"><b>' + l.n + '</b><div class="cl-meta">' + l.m + '</div>' +
      '<div class="qty" style="margin-top:4px"><button>' + M.ic('minus') + '</button><span>' + l.q + '</span><button>' + M.ic('plus') + '</button></div></div>' +
      '<div style="text-align:right"><div class="cl-price">' + money(l.p * l.q) + '</div><div class="cl-meta">' + money(l.p) + ' c/u</div></div></div>';
  }

  function cartPanel() {
    return '<aside class="cart"><div class="cart-head"><div class="grow"><b>Borrador #483</b><div class="meta">Mesa 4 · Ana · 19:24</div></div>' +
      M.badge('Mesa abierta', 'success') + M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true }) + '</div>' +
      '<div class="cart-lines">' + CART.map(cartLine).join('') +
        '<div class="row small muted" style="padding:6px 0">' + M.ic('gift') + ' Cliente: Camila Rojas · Oro · 2.480 pts</div>' +
      '</div>' +
      '<div class="cart-tools">' + M.btn('Nota', 'outline', { size: 'sm', icon: 'message' }) + M.btn('Descuento', 'outline', { size: 'sm', icon: 'percent', kbd: 'F8' }) + '</div>' +
      '<div class="totals">' +
        '<div class="trow"><span>Subtotal</span><span>$38.655</span></div>' +
        '<div class="trow"><span>IVA 19% incluido</span><span>$7.345</span></div>' +
        '<div class="trow"><span>Descuento</span><span>$0</span></div>' +
        '<div class="trow total"><span>Total</span><span>$46.000</span></div>' +
      '</div>' +
      '<div class="cart-cta">' + M.btn('Cobrar', '', { icon: 'wallet', kbd: 'F4', cls: 'btn-block btn-lg' }) +
        '<div class="row" style="gap:6px">' + M.btn('Guardar', 'outline', { size: 'sm', cls: 'grow' }) + M.btn('Imprimir', 'outline', { size: 'sm', icon: 'printer' }) + '</div>' +
        '<div class="tiny muted" style="text-align:center">Idempotencia por ticket: reintentar no cobra dos veces</div>' +
      '</div></aside>';
  }

  function productGrid() {
    return '<div class="prod-grid">' + PRODUCTS.map(function (p) {
      return '<div class="prod-tile"><div class="pt-art">' + M.ic(p.i) + '</div>' +
        '<div class="pt-name">' + p.n + '</div><div class="pt-meta">' + p.m + '</div>' +
        '<div class="pt-foot"><span class="pt-price">' + p.p + '</span><span class="pt-stock' + (p.low ? ' low' : '') + '">stock ' + p.s + '</span></div></div>';
    }).join('') + '</div>';
  }

  function posBody() {
    return '<div class="pos-catbar">' +
      [['Todos', 1248, 1], ['Singles', 412], ['Sellado', 286], ['Accesorios', 194], ['Cafetería', 318], ['Cover', 6], ['Eventos', 2]].map(function (c) {
        return '<span class="chip' + (c[2] ? ' sel' : '') + '">' + c[0] + '<span class="count">' + c[1] + '</span></span>';
      }).join('') +
      '<span class="grow"></span><span class="row tiny muted">' + M.ic('scanner') + ' Escanear agrega 1</span></div>' +
      productGrid() +
      '<div class="pos-foot"><span><kbd class="kbd">F2</kbd>buscar</span><span><kbd class="kbd">F4</kbd>cobrar</span><span><kbd class="kbd">F8</kbd>descuento</span><span><kbd class="kbd">Esc</kbd>limpiar</span>' +
      '<span class="grow"></span><span class="row">' + M.ic('lock') + ' PIN 120 s · impresora lista · agente conectado</span></div>';
  }

  window.S_OPERACION = [
    {
      id: '09',
      group: 'Operación',
      title: 'Inicio del negocio',
      doc: 'doc 12 §3.1',
      purpose: 'El home de la dueña: turno abierto, plata del día, qué está pasando ahora en la tienda y qué necesita atención.',
      blocks: ['Sidebar', 'KPI cards', 'Chart', 'Badge', 'Table', 'Item'],
      render: function () {
        var body =
          '<div class="pagegrid g4">' +
            M.kpi({ label: 'Ventas de hoy', value: '$1.284.000', delta: '+12% vs ayer', icon: 'chart' }) +
            M.kpi({ label: 'Tickets', value: '63', delta: '+6 vs ayer', icon: 'receipt' }) +
            M.kpi({ label: 'Ticket promedio', value: '$20.381', delta: '−4% por comida', tone: 'down', icon: 'wallet' }) +
            M.kpi({ label: 'Margen del turno', value: '34,2%', delta: '+1,8 pts', icon: 'percent' }) +
          '</div>' +

          '<div class="pagegrid g23">' +
            M.card({
              title: 'Ventas por hora', desc: '09:00–20:00 · turno #482',
              actions: '<div class="tabs"><button class="tab sel">Hoy</button><button class="tab">Ayer</button></div>',
              body: '<div class="chartbox">' + M.area('sales', [8, 14, 19, 23, 31, 38, 44, 41, 52, 66, 84, 58], { mark: 10 }) + '</div>' +
                '<div class="chart-x">' + ['09', '11', '13', '15', '17', '19', '20'].map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div>' +
                '<div class="row between" style="margin-top:9px">' +
                  '<div class="legend"><span><i style="background:var(--chart-1)"></i>Ventas</span><span><i style="background:var(--chart-2)"></i>Pico 19:00 · $184.000</span></div>' +
                  '<span class="row small muted">' + M.ic('arrowUpRight') + ' 66% efectivo · 28% tarjeta · 6% Nequi</span>' +
                '</div>' +
                '<div class="mix" style="margin-top:8px"><i style="width:66%;background:var(--chart-1)"></i><i style="width:28%;background:var(--chart-2)"></i><i style="width:6%;background:var(--chart-3)"></i></div>'
            }) +
            M.card({
              title: 'Ahora en la tienda', desc: 'Se abre y cierra desde el POS',
              actions: M.btn('Ver mesas', 'ghost', { size: 'sm', icon: 'arrowRight' }),
              body:
                '<div class="resource"><div class="rline"><b>Mesas</b><span class="badge badge-warning">3 de 6 ocupadas</span><span class="rval">$145.000</span></div><div class="rsub">Cover del día · 29 entradas</div>' + M.meter(50, 'warning') + '</div>' +
                '<div class="resource"><div class="rline"><b>PCs</b><span class="badge badge-success">2 de 4 en sesión</span><span class="rval">$18.400</span></div><div class="rsub">PC 01 y PC 03 · cobra la caja al cerrar</div>' + M.meter(50, 'success') + '</div>' +
                '<div class="resource"><div class="rline"><b>FNM Draft</b><span class="badge badge-info">Hoy 19:00</span><span class="rval">12 / 20</span></div><div class="rsub">Inscripción $25.000 · cupo restante 8</div>' + M.meter(60) + '</div>' +
                '<div class="resource"><div class="rline"><b>Cafetería</b><span class="badge badge-secondary">3 comandas</span><span class="rval">4:12</span></div><div class="rsub">La más antigua lleva 4 min en barra</div></div>'
            }) +
          '</div>' +

          '<div class="pagegrid" style="grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)">' +
            M.card({
              title: 'Necesita tu atención', desc: '4 cosas, ordenadas por plata en riesgo',
              actions: M.badge('4', 'destructive'),
              body: '<div class="list">' +
                [['alert', '3 productos bajo mínimo', 'Booster Box, Charizard ex y Playmat · pedido sugerido $742.000', 'warning'],
                 ['wallet', 'Cierre de ayer con diferencia −$500', 'Sin nota de arqueo. Solo se corrige con motivo dentro de 24 h.', 'destructive'],
                 ['upload', '12 filas sin importar del Excel', 'De 1.284: 9 sin precio y 3 SKU duplicados.', 'info'],
                 ['calendar', 'Preorder vence en 3 días', '6 abonos por $468.000 · avisar por WhatsApp al llegar.', 'warning']].map(function (a) {
                  return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + a[3] + ') 13%, transparent);color:var(--' + a[3] + ')">' + M.ic(a[0]) + '</span>' +
                    '<div class="li-main"><b>' + a[1] + '</b><p>' + a[2] + '</p></div>' + M.btn('', 'ghost', { icon: 'chevronRight', size: 'sm', iconOnly: true }) + '</div>';
                }).join('') +
              '</div>'
            }) +
            M.card({
              title: 'Top de hoy', desc: 'Por ingreso, con unidades y margen',
              actions: M.btn('Reporte', 'outline', { size: 'sm', icon: 'chart' }),
              bodyCls: 'tight', body: M.table({
                head: ['Producto', { label: 'Unid.', align: 'r' }, { label: 'Ingreso', align: 'r' }, { label: 'Margen', align: 'r' }],
                rows: [
                  ['<div class="cellmain">Booster Box</div><div class="cellsub mono">SEA-SSV-BB</div>', '3', '$867.000', '<span class="badge badge-success">31%</span>'],
                  ['<div class="cellmain">Sobre Surging Sparks</div><div class="cellsub mono">SEA-SSV-BST</div>', '38', '$475.000', '<span class="badge badge-success">42%</span>'],
                  ['<div class="cellmain">Charizard ex</div><div class="cellsub mono">SGL-151-006</div>', '1', '$420.000', '<span class="badge badge-warning">18%</span>']
                ]
              })
            }) +
          '</div>';

        return M.app({
          active: 'Inicio',
          title: 'Buenos días, Ana',
          sub: 'Martes 18 de noviembre · Turno #482 abierto 09:12 · Principal, Caja 01',
          actions: '<span class="badge badge-success"><span class="dot"></span>En vivo</span>' +
            '<div class="search" style="width:218px">' + M.ic('search') + '<input class="input" placeholder="Buscar o comando…" readonly><kbd class="kbd">⌘K</kbd></div>' +
            M.btn('Agente', 'outline', { size: 'sm', icon: 'terminal' }) +
            M.btn('Abrir POS', '', { size: 'sm', icon: 'cart' }),
          body: body
        });
      }
    },
    {
      id: '10',
      group: 'Operación',
      title: 'POS venta',
      doc: 'doc 12 §3.2',
      purpose: 'Todo entra al mismo ticket: singles, sellado, cover, evento y cafetería. El cajero cobra, ve fidelidad y no sale de la caja.',
      blocks: ['Tabs', 'Grid', 'Sheet', 'Totals', 'Kbd', 'Badge'],
      render: function () {
        return '<div class="pos">' + M.posTop() +
          '<div class="pos-body"><div class="pos-left">' + posBody() + '</div>' + cartPanel() + '</div></div>';
      }
    },
    {
      id: '11',
      group: 'Operación',
      title: 'Cobro mixto',
      doc: 'doc 12 §3.3 · doc 09',
      purpose: 'Efectivo + tarjeta en un mismo ticket. Si el cajero reintenta, la idempotency key evita el doble cobro; dos salidas de impresión.',
      blocks: ['Dialog', 'Tabs', 'Input Group', 'Alert', 'Button'],
      render: function () {
        var dialog =
          '<div class="dialog" style="width:560px">' +
            '<div class="dialog-h"><div class="row between"><div><h3>Cobrar $46.000</h3><p>Turno #482 · Caja 01 · 4 ítems</p></div>' +
              M.badge('Mesa 4', 'secondary') + '</div></div>' +
            '<div class="dialog-b">' +
              '<div class="tabs" style="display:flex">' + ['Efectivo', 'Tarjeta', 'Nequi', 'Mixto'].map(function (m, i) {
                return '<button class="tab' + (i === 3 ? ' sel' : '') + '" style="flex:1;justify-content:center">' + m + '</button>';
              }).join('') + '</div>' +
              '<div class="pagegrid g2" style="gap:10px">' +
                M.field({ label: 'Efectivo recibido', control: '<div class="search"><input class="input mono" value="30.000" readonly></div>' }) +
                M.field({ label: 'Tarjeta (datáfono local)', control: '<input class="input mono" value="16.000" readonly>', hint: 'Aprobada · sin red queda “por confirmar”.' }) +
              '</div>' +
              '<div class="row wrap" style="gap:5px"><span class="tiny muted">Rápido:</span>' +
                ['$20.000', '$30.000', '$50.000', 'Exacto'].map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div>' +
              '<div class="sep"></div>' +
              '<div style="display:grid;gap:4px">' +
                '<div class="trow"><span>Total del ticket</span><span>$46.000</span></div>' +
                '<div class="trow"><span>Pagado</span><span>$46.000</span></div>' +
                '<div class="trow"><span>Vuelto</span><span>$0</span></div>' +
                '<div class="trow"><span>Propina</span><span>$0 · agregar</span></div>' +
              '</div>' +
              '<div class="alert alert-info">' + M.ic('refresh') + '<div class="body">Reintento seguro: misma <b class="mono">idempotency_key</b> del ticket. La FE va en contingencia con CUFE provisional.</div></div>' +
            '</div>' +
            '<div class="dialog-f">' + M.btn('Cancelar', 'ghost') + M.btn('Cobrar sin imprimir', 'outline', { icon: 'printer' }) + M.btn('Cobrar e imprimir', '', { icon: 'printer', kbd: 'F4' }) + '</div>' +
          '</div>';

        var backdrop = '<div style="opacity:.55;filter:saturate(.75)"><div class="pos">' + M.posTop() +
          '<div class="pos-body"><div class="pos-left">' + posBody() + '</div>' + cartPanel() + '</div></div></div>';

        return '<div style="position:relative;height:100%">' + backdrop +
          '<div class="overlay">' + dialog + '</div></div>';
      }
    },
    {
      id: '12',
      group: 'Operación',
      title: 'Mesas y PCs',
      doc: 'doc 12 §4.15 · §6.41–43',
      purpose: 'Cover es tarifa, no producto. El mapa responde “¿hay mesa?” y el tiempo corre en el servidor: solo la caja cierra la sesión.',
      blocks: ['Card grid', 'Badge', 'Progress', 'Timer', 'Button', 'Alert'],
      render: function () {
        var tables = [
          ['Mesa 1', 'Libre', '', '6 puestos', 0, ''],
          ['Mesa 2', 'Ocupada', '1:12', 'Comanda #480', 1, '$38.500'],
          ['Mesa 3', 'Ocupada', '0:48', '2 personas', 1, '$24.000'],
          ['Mesa 4', 'Ocupada', '1:24', 'Camila · Oro', 1, '$46.000'],
          ['Mesa 5', 'Reservada', '19:40', 'Commander', 2, ''],
          ['Mesa 6', 'Libre', '', '6 puestos', 0, '']
        ];
        var pcs = [
          ['PC 01', 'En sesión', '1:38', 'Nico · $13.066', 1],
          ['PC 02', 'Libre', '', 'Tarifa $8.000/h', 0],
          ['PC 03', 'En sesión', '0:40', 'Sara · $5.333', 1],
          ['PC 04', 'Mantenimiento', '', 'Fuente revisada', 2]
        ];
        function tile(name, status, time, meta, state, total) {
          var tone = state === 1 ? 'success' : state === 2 ? 'warning' : 'secondary';
          return '<div class="res-tile' + (state === 1 ? ' busy' : '') + '">' +
            '<div class="rtt">' + M.ic(name.indexOf('PC') === 0 ? 'monitor' : 'users') + name +
              '<span class="grow"></span><span class="badge badge-' + tone + '">' + status + '</span></div>' +
            '<div class="rtm">' + meta + '</div>' +
            '<div class="row between" style="margin-top:2px"><span class="rtv">' + (total || time || '—') + '</span>' +
              (state === 1 ? '<span class="mono tiny muted">' + time + '</span>' : '') + '</div></div>';
        }
        var body =
          '<div class="pagegrid g4">' +
            M.kpi({ label: 'Mesas ocupadas', value: '3 / 6', delta: '$145.000 en cover', icon: 'users' }) +
            M.kpi({ label: 'PCs en sesión', value: '2 / 4', delta: '$18.400 acumulado', icon: 'monitor' }) +
            M.kpi({ label: 'Cover del día', value: '29', delta: '+8 vs ayer', icon: 'wallet' }) +
            M.kpi({ label: 'Rotación media', value: '42 min', delta: 'Mesa 6 libre 2 h', tone: 'down', icon: 'clock' }) +
          '</div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.42fr) 390px;align-items:start">' +
            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Mapa del local</h3><p>Principal · 19:24 · tocar un puesto lo abre o lo cobra</p></div>' +
                '<div class="tabs"><button class="tab sel">Mesas</button><button class="tab">PCs</button></div></div>' +
                '<div class="card-b"><div class="pagegrid g3" style="gap:9px">' + tables.map(function (t) { return tile(t[0], t[1], t[2], t[3], t[4], t[5]); }).join('') + '</div>' +
                  '<div class="sep" style="margin:12px 0"></div>' +
                  '<div class="row between" style="margin-bottom:7px"><b style="font-size:11.5px">PCs y consolas</b><span class="tiny muted">La sesión la abre el QR o el cajero</span></div>' +
                  '<div class="pagegrid g4" style="gap:9px">' + pcs.map(function (p) { return tile(p[0], p[1], p[2], p[3], p[4], ''); }).join('') + '</div>' +
                  '<div class="cnote">Mesa libre no genera ticket; ocupada sí. PC cobra por minuto y solo la caja cierra: evita que el jugador se autoextienda.</div>' +
                '</div></div>' +
            '</div>' +

            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Mesa 4 · cuenta abierta</h3><p>Abierta 18:00 · Camila Rojas · Oro</p></div><span class="badge badge-success">1:24</span></div>' +
                '<div class="card-b" style="display:grid;gap:6px">' +
                  [['Cover mesa · día', '$12.000'], ['2× Sobre Surging Sparks', '$25.000'], ['Gaseosa 400 ml', '$5.500'], ['Maní salado', '$3.500']].map(function (l) {
                    return '<div class="trow"><span>' + l[0] + '</span><span>' + l[1] + '</span></div>';
                  }).join('') +
                  '<div class="trow total"><span>Total</span><span>$46.000</span></div>' +
                  '<div class="row" style="gap:6px;margin-top:4px">' + M.btn('Agregar ítem', 'outline', { size: 'sm', icon: 'plus', cls: 'grow' }) + M.btn('Cobrar mesa', '', { size: 'sm', icon: 'wallet' }) + '</div>' +
                  '<div class="tiny muted">Cerrar la mesa cobra el cover del día y libera el puesto. Si se cobra en dos partes, quedan dos tickets.</div>' +
                '</div></div>' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>PC 03 · sesión</h3><p>Sara M. · abrió 18:44 con QR</p></div><span class="badge badge-info">0:40</span></div>' +
                '<div class="card-b" style="display:grid;gap:8px">' +
                  '<div class="row between small"><span class="muted">Tarifa</span><span class="mono">$8.000 / hora</span></div>' +
                  '<div class="row between small"><span class="muted">Consumido</span><span class="mono">$5.333</span></div>' +
                  '<div class="row between small"><span class="muted">Bloqueo anticipado</span><span class="mono">$16.000 · 2 h</span></div>' +
                  '<div class="alert alert-warning" style="padding:7px 9px">' + M.ic('monitor') + '<div class="body">Pantalla bloqueada. Sin sesión no hay escritorio; el QR del monitor rota cada 90 s.</div></div>' +
                  '<div class="row" style="gap:6px">' + M.btn('Extender 1 h', 'outline', { size: 'sm', icon: 'plus', cls: 'grow' }) + M.btn('Cerrar y cobrar', '', { size: 'sm', icon: 'wallet' }) + '</div>' +
                '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="row small muted">' + M.ic('info') + ' El tiempo se calcula en el servidor, no en el navegador: cerrar la pestaña no detiene el reloj.' +
            '<span class="grow"></span><span class="mono">doc 12 §6.41–43</span></div>';

        return M.app({
          active: 'Mesas y PCs',
          title: 'Mesas y PCs',
          sub: 'Principal · 6 mesas · 4 PCs · cover y tarifas se cobran en la misma caja',
          actions: '<span class="badge badge-success"><span class="dot"></span>En vivo</span>' + M.btn('Abrir mesa', 'outline', { size: 'sm', icon: 'plus' }) + M.btn('Cobrar sesión', '', { size: 'sm', icon: 'wallet' }),
          body: body
        });
      }
    },
    {
      id: '13',
      group: 'Operación',
      title: 'Reportes del día',
      doc: 'doc 12 §4.16 · §4.26–27',
      purpose: 'Del total al ticket: ventas por hora, mezcla de pagos, top y margen. Se exporta exactamente lo que se ve, sin planilla aparte.',
      blocks: ['KPI cards', 'Chart', 'Table', 'Tabs', 'Progress', 'Button'],
      render: function () {
        var pay = [
          ['Efectivo', '$847.440', 66, 'chart-1'],
          ['Tarjeta', '$359.520', 28, 'chart-2'],
          ['Nequi', '$77.040', 6, 'chart-3']
        ];
        var body =
          '<div class="pagegrid g4">' +
            M.kpi({ label: 'Ventas netas', value: '$1.284.000', delta: '+12% vs ayer', icon: 'chart' }) +
            M.kpi({ label: 'Tickets', value: '63', delta: '4 anulados · $96.000', tone: 'neutral', icon: 'receipt' }) +
            M.kpi({ label: 'Ticket promedio', value: '$20.381', delta: '−4% por cafetería', tone: 'down', icon: 'wallet' }) +
            M.kpi({ label: 'Margen bruto', value: '$439.000', delta: '34,2% · +1,8 pts', icon: 'percent' }) +
          '</div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.5fr) 380px;align-items:start">' +
            '<div class="pagegrid" style="gap:12px">' +
              M.card({
                title: 'Ventas por hora', desc: 'Martes 18 de noviembre · turno #482',
                actions: '<div class="tabs"><button class="tab sel">Hoy</button><button class="tab">Ayer</button><button class="tab">7 días</button></div>',
                body: '<div class="chartbox" style="height:132px">' + M.area('day', [8, 14, 19, 23, 31, 38, 44, 41, 52, 66, 84, 58], { mark: 10 }) + '</div>' +
                  '<div class="chart-x">' + ['09', '11', '13', '15', '17', '19', '20'].map(function (h) { return '<span>' + h + '</span>'; }).join('') + '</div>' +
                  '<div class="row between" style="margin-top:8px"><div class="legend"><span><i style="background:var(--chart-1)"></i>Venta bruta</span><span><i style="background:var(--chart-2)"></i>Pico 19:00 · $184.000</span></div>' +
                    '<span class="tiny muted">24 tickets después de las 18:00</span></div>'
              }) +
              M.card({
                title: 'Top del día', desc: 'Ingreso, unidades y margen real por producto',
                actions: M.btn('Exportar CSV', 'outline', { size: 'sm', icon: 'download' }),
                bodyCls: 'tight', body: M.table({
                  head: ['Producto', 'Categoría', { label: 'Unid.', align: 'r' }, { label: 'Ingreso', align: 'r' }, { label: 'Margen', align: 'r' }],
                  rows: [
                    ['<div class="cellmain">Booster Box</div><div class="cellsub mono">SEA-SSV-BB</div>', 'Sellado', '3', '$867.000', '<span class="mono">31%</span>'],
                    ['<div class="cellmain">Sobre Surging Sparks</div><div class="cellsub mono">SEA-SSV-BST</div>', 'Sellado', '38', '$475.000', '<span class="mono">42%</span>'],
                    ['<div class="cellmain">Charizard ex</div><div class="cellsub mono">SGL-151-006</div>', 'Singles', '1', '$420.000', '<span class="mono">18%</span>'],
                    ['<div class="cellmain">Gaseosa 400 ml</div><div class="cellsub mono">CAF-GAS-400</div>', 'Cafetería', '31', '$170.500', '<span class="mono">54%</span>'],
                    ['<div class="cellmain">Cover mesa</div><div class="cellsub mono">SRV-COVER</div>', 'Servicio', '29', '$348.000', '<span class="mono">100%</span>']
                  ]
                })
              }) +
            '</div>' +
            '<div class="pagegrid" style="gap:12px">' +
              M.card({ title: 'Mezcla de pagos', desc: 'Sobre venta bruta del turno',
                body: pay.map(function (p) {
                  return '<div style="margin-bottom:9px"><div class="row between small" style="margin-bottom:3px"><span>' + p[0] + '</span><span class="mono">' + p[1] + '</span></div>' +
                    M.meter(p[2], p[0] === 'Efectivo' ? 'success' : '') +
                    '<div class="tiny muted" style="margin-top:2px">' + p[2] + '% del total</div></div>';
                }).join('') +
                '<div class="sep" style="margin:6px 0 8px"></div>' +
                '<div class="trow"><span>Ventas brutas</span><span>$1.284.000</span></div>' +
                '<div class="trow"><span>IVA incluido</span><span>$205.042</span></div>' +
                '<div class="trow"><span>Propinas</span><span>$18.000</span></div>' +
                '<div class="trow total"><span>Neto sin IVA</span><span>$1.078.958</span></div>'
              }) +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Lectura del día</h3><p>Sin Excel: el reporte ya dice qué mirar.</p></div></div>' +
                '<div class="card-b" style="display:grid;gap:8px">' +
                  '<div class="row small"><span class="badge badge-success">+12%</span><span class="muted">Mejor martes del mes</span></div>' +
                  '<div class="row small"><span class="badge badge-warning">−4%</span><span class="muted">Ticket promedio: la comida no sube</span></div>' +
                  '<div class="row small"><span class="badge badge-info">66%</span><span class="muted">Efectivo: cuadra el arqueo</span></div>' +
                  '<div class="cnote">El margen usa costo promedio del kardex, no el último costo de compra.</div>' +
                '</div></div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Reportes',
          title: 'Reportes del día',
          sub: 'Martes 18 de noviembre · turno #482 · Principal',
          actions: M.btn('Cierre del turno', 'outline', { size: 'sm', icon: 'wallet' }) + M.btn('Exportar', '', { size: 'sm', icon: 'download' }),
          body: body
        });
      }
    }
  ];

  window.M_CART = CART;
})();
