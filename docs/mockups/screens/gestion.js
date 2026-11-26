/* 14 Productos · 15 Inventario · 16 Cierre de caja · 17 Ventas y devoluciones
   18 Preventas y abonos · 19 Proveedores y compras · 20 Clientes y fiado · 21 Equipo y roles */
(function () {
  window.S_GESTION = [
    {
      id: '14',
      group: 'Gestión',
      title: 'Productos',
      doc: 'doc 12 §4.12–13',
      purpose: 'Una sola tabla para singles, sellado, cafetería y servicios. Filtros server-side, acciones en lote y condición como atributo de inventario.',
      blocks: ['Data Table', 'Input', 'Select', 'Badge', 'Checkbox', 'Pagination', 'Dropdown'],
      render: function () {
        var rows = [
          ['Booster Box', 'SEA-SSV-BB', 'Sellado', '—', '3', '$289.000', '<span class="badge badge-warning">Bajo mínimo</span>'],
          ['Sobre Surging Sparks', 'SEA-SSV-BST', 'Sellado', '—', '38', '$12.500', '<span class="badge badge-success">Activo</span>'],
          ['Charizard ex', 'SGL-151-006', 'Singles', 'NM · EN · Foil', '1', '$420.000', '<span class="badge badge-warning">Última</span>'],
          ['Gaseosa 400 ml', 'CAF-GAS-400', 'Cafetería', '—', '31', '$5.500', '<span class="badge badge-success">Activo</span>'],
          ['Cover mesa', 'SRV-COVER', 'Servicio', '—', '—', '$12.000', '<span class="badge badge-success">Activo</span>'],
          ['FNM Draft', 'EVT-FNM-01', 'Evento', '—', '12 cupos', '$25.000', '<span class="badge badge-success">Activo</span>'],
          ['Playmat', 'ACC-PLAY-01', 'Accesorio', '—', '6', '$89.000', '<span class="badge badge-warning">Bajo mínimo</span>'],
          ['Sobre Paldean Fates', 'SEA-PAL-BST', 'Sellado', '—', '0', '$11.900', '<span class="badge badge-destructive">Agotado</span>']
        ];
        var body =
          '<div class="card"><div class="card-b tight"><div class="row wrap" style="gap:7px">' +
            '<div class="search" style="width:260px">' + M.ic('search') + '<input class="input" placeholder="Producto, SKU o código de barras…" readonly><kbd class="kbd">/</kbd></div>' +
            '<select class="select" style="width:132px"><option>Todas las categorías</option></select>' +
            '<select class="select" style="width:124px"><option>Condición: todas</option></select>' +
            '<select class="select" style="width:120px"><option>Stock: todos</option></select>' +
            M.btn('Filtros', 'outline', { size: 'sm', icon: 'filter' }) +
            '<span class="grow"></span>' +
            '<span class="tiny muted">1.248 productos · 6 packs activos</span>' +
            M.btn('Columnas', 'ghost', { size: 'sm', icon: 'grid' }) +
          '</div></div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Catálogo</h3><p>El precio incluye IVA. El costo promedio vive en el kardex, no en la ficha.</p></div>' +
            '<div class="tabs"><button class="tab sel">Activos</button><button class="tab">Archivados</button><button class="tab">Sin precio<span class="count">9</span></button></div></div>' +
            '<div class="card-b tight">' + M.table({
              head: ['<span class="check"></span>', 'Producto', 'Categoría', 'Condición', { label: 'Stock', align: 'r' }, { label: 'Precio', align: 'r' }, 'Estado', ''],
              rows: rows.map(function (r, i) {
                return {
                  cls: i === 1 ? 'selected' : '',
                  cells: [
                    '<span class="check' + (i === 1 ? ' on' : '') + '">' + (i === 1 ? M.ic('check') : '') + '</span>',
                    '<div class="cellmain">' + r[0] + '</div><div class="cellsub mono">' + r[1] + '</div>',
                    r[2], r[3], { align: 'r', html: '<span class="mono">' + r[4] + '</span>' },
                    { align: 'r', html: '<span class="mono">' + r[5] + '</span>' }, r[6],
                    M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true })
                  ]
                };
              })
            }) + '</div>' +
            '<div class="card-f" style="justify-content:space-between">' +
              '<div class="row small"><span class="badge badge-brand">1 seleccionado</span><span class="muted">Ajustar stock · Etiquetas 38×25 · Exportar</span></div>' +
              '<div class="row small muted"><span class="mono">1–8 de 1.248</span>' + M.btn('', 'outline', { size: 'sm', icon: 'chevronRight', iconOnly: true }) + M.btn('', 'outline', { size: 'sm', icon: 'chevronRight', iconOnly: true }) + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="row small muted" style="gap:8px">' + M.ic('info') +
            'Los singles no son “productos con campos sueltos”: set, condición, idioma y foil definen inventario y precio.' +
            '<span class="grow"></span><span class="mono">server-side pagination · 60/página</span></div>';

        return M.app({
          active: 'Productos',
          title: 'Productos',
          sub: 'Catálogo compartido entre packs · Principal',
          actions: M.btn('Importar Excel', 'outline', { size: 'sm', icon: 'upload' }) + M.btn('Nuevo producto', '', { size: 'sm', icon: 'plus' }),
          body: body
        });
      }
    },
    {
      id: '15',
      group: 'Gestión',
      title: 'Inventario y kardex',
      doc: 'doc 12 §4.17–18',
      purpose: 'Stock por sucursal con comprometido, mínimo y pedido sugerido. El kardex responde “¿dónde está mi stock?” con saldo y motivo.',
      blocks: ['KPI cards', 'Data Table', 'Sheet', 'Progress', 'Timeline', 'Select'],
      render: function () {
        var rows = [
          ['Booster Box', 'SEA-SSV-BB', '3', '0', '6', 22, 'warning', '$867.000', 'Pedir 6'],
          ['Sobre Surging Sparks', 'SEA-SSV-BST', '38', '6', '24', 78, 'success', '$475.000', '—'],
          ['Charizard ex', 'SGL-151-006', '1', '1', '1', 8, 'destructive', '$420.000', 'Pedir 2'],
          ['Playmat', 'ACC-PLAY-01', '6', '0', '8', 30, 'warning', '$534.000', 'Pedir 4'],
          ['Gaseosa 400 ml', 'CAF-GAS-400', '31', '4', '18', 68, 'success', '$170.500', '—'],
          ['FNM Draft cupo', 'EVT-FNM-01', '12', '12', '—', 60, 'success', '$300.000', '—'],
          ['Sobre Paldean Fates', 'SEA-PAL-BST', '0', '0', '10', 0, 'destructive', '$0', 'Pedir 12']
        ];
        var kardex = [
          ['Venta', '−1', '1', 'Hoy 19:08 · ticket #1482', 'destructive'],
          ['Ajuste', '−1', '2', 'Ayer 16:40 · “carta doblada, baja” · Ana', 'warning'],
          ['Compra', '+2', '3', '12 nov · orden OC-118 · costo $328.000', 'success'],
          ['Venta', '−1', '1', '10 nov · ticket #1441', 'destructive'],
          ['Alta', '+2', '2', '01 nov · importación Excel', 'info']
        ];
        var body =
          '<div class="pagegrid g3">' +
            M.kpi({ label: 'Inventario valorizado', value: '$18.420.000', delta: '+$642.000 este mes', icon: 'layers' }) +
            M.kpi({ label: 'Quiebres', value: '12', delta: '3 bajo mínimo', tone: 'down', icon: 'alert' }) +
            M.kpi({ label: 'Plata dormida', value: '$2.180.000', delta: 'Sin venta en 90 días', tone: 'neutral', icon: 'clock' }) +
          '</div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)">' +
            M.card({
              title: 'Existencias', desc: 'Principal · actualizado 19:23',
              actions: '<select class="select" style="width:132px;height:28px;font-size:11px"><option>Principal</option><option>Chapinero</option></select>',
              bodyCls: 'tight',
              body: M.table({
                head: ['Producto', { label: 'En mano', align: 'r' }, { label: 'Comp.', align: 'r' }, { label: 'Mín.', align: 'r' }, 'Nivel', { label: 'Valor', align: 'r' }, 'Sugerido'],
                rows: rows.map(function (r) {
                  return [r[0] + '<div class="cellsub mono">' + r[1] + '</div>',
                    { align: 'r', html: '<b class="mono">' + r[2] + '</b>' }, { align: 'r', html: '<span class="mono muted">' + r[3] + '</span>' },
                    { align: 'r', html: '<span class="mono muted">' + r[4] + '</span>' },
                    '<div style="min-width:74px">' + M.meter(r[5], r[6]) + '</div>',
                    { align: 'r', html: '<span class="mono">' + r[7] + '</span>' },
                    r[8] === '—' ? '<span class="muted">—</span>' : '<span class="badge badge-warning">' + r[8] + '</span>'];
                })
              }),
              foot: '<span class="small muted grow">Ajuste siempre deja kardex + motivo. El POS lo ve al instante.</span>' + M.btn('Conteo físico', 'outline', { size: 'sm', icon: 'grid' })
            }) +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Kardex · Charizard ex</h3><p class="mono">SGL-151-006 · NM · EN · Foil</p></div><span class="badge badge-warning">1 en mano</span></div>' +
              '<div class="card-b" style="display:grid;gap:0">' +
                kardex.map(function (k) {
                  return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + k[4] + ') 13%, transparent);color:var(--' + k[4] + ')">' + M.ic(k[4] === 'success' ? 'plus' : k[4] === 'warning' ? 'edit' : 'receipt') + '</span>' +
                    '<div class="li-main"><b>' + k[0] + ' <span class="mono">' + k[1] + '</span></b><p>' + k[3] + '</p></div>' +
                    '<span class="mono small">saldo ' + k[2] + '</span></div>';
                }).join('') +
                '<div class="alert alert-info" style="margin-top:8px">' + M.ic('info') + '<div class="body">El costo promedio se recalcula al recibir compras, no al vender.</div></div>' +
              '</div>' +
              '<div class="card-f"><span class="small muted grow">5 movimientos en 30 días</span>' + M.btn('Historial completo', 'outline', { size: 'sm', icon: 'arrowRight' }) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="row small muted">' + M.ic('truck') + ' Sugerido = mínimo − (en mano − comprometido), agrupado por proveedor.' +
            '<span class="grow"></span>' + M.btn('Pedido sugerido', 'outline', { size: 'sm', icon: 'download' }) + '</div>';

        return M.app({
          active: 'Inventario',
          title: 'Inventario',
          sub: 'Existencias por sucursal · kardex con saldo y motivo',
          actions: M.btn('Traslado', 'outline', { size: 'sm', icon: 'truck' }) + M.btn('Exportar', '', { size: 'sm', icon: 'download' }),
          body: body
        });
      }
    },
    {
      id: '16',
      group: 'Gestión',
      title: 'Cierre de caja',
      doc: 'doc 12 §4.14 · §4.25',
      purpose: 'El arqueo se calcula local y el servidor confirma. Cualquier diferencia exige nota y firma; después de 24 h solo se ajusta con motivo.',
      blocks: ['Card', 'Table', 'Input Group', 'Alert', 'Textarea', 'Signature', 'Button'],
      render: function () {
        var denoms = [
          ['$100.000', 2, 200000], ['$50.000', 2, 100000], ['$20.000', 2, 40000],
          ['$10.000', 1, 10000], ['$5.000', 2, 10000], ['$2.000', 2, 4000],
          ['$1.000', 1, 1000], ['$500', 1, 500]
        ];
        var body =
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)">' +
            M.card({
              title: 'Arqueo por denominación', desc: 'Cuenta física en caja 01 · se guarda local primero',
              actions: '<span class="badge badge-outline">' + M.ic('lock') + ' turno #482</span>',
              bodyCls: 'tight',
              body: M.table({
                head: ['Denominación', { label: 'Cantidad', align: 'c' }, { label: 'Subtotal', align: 'r' }],
                rows: denoms.map(function (d) {
                  return ['<span class="mono">' + d[0] + '</span>',
                    '<div class="row" style="justify-content:center"><input class="input mono" style="width:58px;height:26px;text-align:center" value="' + d[1] + '"></div>',
                    { align: 'r', html: '<span class="mono">$' + d[2].toLocaleString('es-CO') + '</span>' }];
                })
              }),
              foot: '<div class="grow small muted">Servidor confirma el arqueo; si no hay red, queda en cola y suma al volver.</div>' +
                '<span class="mono" style="font-size:15px;font-weight:700">$365.500</span>'
            }) +
            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Resumen del turno</h3><p>09:12 → 19:24 · Ana Restrepo</p></div></div>' +
                '<div class="card-b" style="display:grid;gap:5px">' +
                  '<div class="trow"><span>Base inicial</span><span>$200.000</span></div>' +
                  '<div class="trow"><span>Ventas en efectivo</span><span>$684.000</span></div>' +
                  '<div class="trow"><span>Retiros a bóveda</span><span>−$500.000</span></div>' +
                  '<div class="trow"><span>Gastos con soporte</span><span>−$18.000</span></div>' +
                  '<div class="trow"><span>Esperado en caja</span><span>$366.000</span></div>' +
                  '<div class="trow"><span>Contado</span><span>$365.500</span></div>' +
                  '<div class="trow total"><span>Diferencia</span><span style="color:var(--destructive)">−$500</span></div>' +
                '</div>' +
              '</div>' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Nota obligatoria</h3><p>La diferencia no se puede ignorar</p></div></div>' +
                '<div class="card-b" style="display:grid;gap:9px">' +
                  '<div class="alert alert-warning">' + M.ic('alert') + '<div class="body">Faltan $500. Escribe qué pasó antes de cerrar: el arqueo queda firmado.</div></div>' +
                  '<textarea class="textarea" rows="3" placeholder="Ej: propina pagada de la caja sin registrar en el turno…" readonly></textarea>' +
                  '<div class="row" style="gap:8px"><div style="flex:1;border-bottom:1px dashed var(--border);height:34px;display:flex;align-items:flex-end;font-size:10px;color:var(--muted-foreground)">Firma Ana</div>' +
                    '<div style="flex:1;border-bottom:1px dashed var(--border);height:34px;display:flex;align-items:flex-end;font-size:10px;color:var(--muted-foreground)">Firma testigo</div></div>' +
                '</div>' +
                '<div class="card-f" style="justify-content:space-between">' + M.btn('Guardar borrador', 'outline', { size: 'sm' }) + M.btn('Cerrar turno', 'destructive', { size: 'sm', icon: 'lock' }) + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Cierre de caja',
          title: 'Cierre de turno #482',
          sub: 'Principal · Caja 01 · abierto 09:12 · 63 tickets',
          actions: '<span class="badge badge-warning">' + M.ic('alert') + ' Diferencia −$500</span>' + M.btn('Imprimir arqueo', 'outline', { size: 'sm', icon: 'printer' }),
          body: body
        });
      }
    },

    {
      id: '17',
      group: 'Gestión',
      title: 'Ventas y devoluciones',
      doc: 'doc 12 §4.21 · §4.26',
      purpose: 'La venta no se borra: la devolución es un movimiento inverso. Efectivo sale de la caja abierta, la unidad decide vitrina o baja y queda firmado.',
      blocks: ['Data Table', 'Dialog', 'Radio cards', 'Select', 'Badge', 'Alert'],
      render: function () {
        var tickets = [
          ['19:24', '#1483', 'Mesa 4 · Camila Rojas', 'Mixto', 'Ana', '$46.000', '<span class="badge badge-success">Pagada</span>'],
          ['19:10', '#1482', 'Mostrador', 'Efectivo', 'Ana', '$46.000', '<span class="badge badge-info">Dev. parcial</span>'],
          ['18:52', '#1481', 'Mesa 2', 'Tarjeta', 'Ana', '$64.500', '<span class="badge badge-success">Pagada</span>'],
          ['18:31', '#1480', 'Evento FNM', 'Nequi', 'Laura', '$25.000', '<span class="badge badge-success">Pagada</span>'],
          ['18:04', '#1479', 'Mostrador', 'Efectivo', 'Laura', '$12.500', '<span class="badge badge-success">Pagada</span>'],
          ['17:40', '#1478', 'Mesa 6', 'Efectivo', 'Ana', '$22.000', '<span class="badge badge-warning">Fiado</span>'],
          ['17:12', '#1477', 'PC 03', 'Tarjeta', 'Ana', '$16.000', '<span class="badge badge-success">Pagada</span>']
        ];
        var body =
          '<div class="card"><div class="card-b tight"><div class="row wrap" style="gap:7px">' +
            '<div class="search" style="width:240px">' + M.ic('search') + '<input class="input" placeholder="Ticket, cliente o producto…" readonly><kbd class="kbd">/</kbd></div>' +
            '<select class="select" style="width:126px"><option>Hoy</option></select>' +
            '<select class="select" style="width:136px"><option>Todos los cajeros</option></select>' +
            '<select class="select" style="width:150px"><option>Todos los métodos</option></select>' +
            '<span class="grow"></span>' +
            '<span class="badge badge-success">$1.284.000</span><span class="tiny muted">63 tickets · 4 anulados</span>' +
          '</div></div></div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.42fr) 408px;align-items:start">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Ventas del turno</h3><p>Del total al ticket: quién cobró, cómo y con qué estado.</p></div>' +
              '<div class="tabs"><button class="tab sel">Todas</button><button class="tab">Con devolución<span class="count">2</span></button></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Hora', 'Ticket', 'Cliente / mesa', 'Método', 'Cajero', { label: 'Total', align: 'r' }, 'Estado'],
                rows: tickets.map(function (t, i) {
                  return {
                    cls: i === 1 ? 'selected' : '',
                    cells: [
                      '<span class="mono tiny">' + t[0] + '</span>',
                      '<span class="mono">' + t[1] + '</span>',
                      '<span class="cellmain">' + t[2] + '</span>', t[3], t[4],
                      { align: 'r', html: '<span class="mono">' + t[5] + '</span>' }, t[6]
                    ]
                  };
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Selecciona un ticket para devolver, reimprimir o ver su FE.</span>' +
                '<span class="mono tiny">1–7 de 63</span>' + M.btn('', 'outline', { size: 'sm', icon: 'chevronRight', iconOnly: true }) + '</div>' +
            '</div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Devolución · #1482</h3><p>Hoy 19:10 · efectivo · Ana · no borra la venta</p></div>' +
              '<span class="badge badge-outline">parcial</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:9px;display:grid;gap:4px">' +
                  '<div class="row between small"><span>2× Sobre Surging Sparks</span><span class="mono">$25.000</span></div>' +
                  '<div class="row between small muted"><span>1× Cover mesa · día</span><span class="mono">$12.000</span></div>' +
                  '<div class="row between small muted"><span>1× Gaseosa 400 ml</span><span class="mono">$5.500</span></div>' +
                  '<div class="row between small muted"><span>1× Maní salado</span><span class="mono">$3.500</span></div>' +
                  '<div class="sep" style="margin:3px 0"></div>' +
                  '<div class="row between small" style="color:var(--primary)"><span class="row" style="gap:5px">' + M.ic('check') + ' 1 sobre seleccionado</span><span class="mono">$12.500</span></div>' +
                '</div>' +
                '<div class="pagegrid g2" style="gap:9px">' +
                  M.field({ label: 'Cantidad', control: '<input class="input mono" value="1" readonly>' }) +
                  M.field({ label: 'Motivo', control: '<select class="select"><option>Carta dañada</option><option>Producto equivocado</option><option>Cliente desistió</option></select>' }) +
                '</div>' +
                '<div><div class="tiny muted" style="margin-bottom:5px">Destino de la unidad</div>' +
                  '<div class="chips"><span class="chip sel">' + M.ic('box') + ' Vitrina · NM</span><span class="chip">' + M.ic('trash') + ' Baja con foto</span></div></div>' +
                '<div><div class="tiny muted" style="margin-bottom:5px">Cómo se devuelve</div>' +
                  '<div class="chips"><span class="chip sel">Efectivo de caja</span><span class="chip">Nota crédito</span></div></div>' +
                '<div class="alert alert-warning" style="padding:7px 9px">' + M.ic('alert') + '<div class="body">El efectivo sale de la caja abierta y queda firmado. Anular una venta pagada pide <b>PIN de manager</b>.</div></div>' +
              '</div>' +
              '<div class="card-f" style="justify-content:space-between"><span class="mono" style="font-size:15px;font-weight:700">$12.500</span>' +
                M.btn('Reimprimir', 'outline', { size: 'sm', icon: 'printer' }) + M.btn('Registrar devolución', '', { size: 'sm', icon: 'refresh' }) + '</div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Ventas',
          title: 'Ventas',
          sub: 'Martes 18 de noviembre · turno #482 · 63 tickets · $1.284.000',
          actions: M.btn('Cierre del turno', 'outline', { size: 'sm', icon: 'wallet' }) + M.btn('Exportar', '', { size: 'sm', icon: 'download' }),
          body: body
        });
      }
    },
    {
      id: '18',
      group: 'Gestión',
      title: 'Preventas y abonos',
      doc: 'doc 12 §4.22',
      purpose: 'Una preventa es deuda de mercancía: el abono compromete la unidad para que no se venda doble. Al llegar, WhatsApp avisa sin perseguir a nadie.',
      blocks: ['KPI cards', 'Data Table', 'Progress', 'Timeline', 'Badge', 'Button'],
      render: function () {
        var preorders = [
          ['Booster Box · 151', 'SEA-151-BB', 'Camila Rojas', '$180.000', '$289.000', 62, '22 nov', 'warning'],
          ['ETB Surging Sparks', 'SEA-SSV-ETB', 'Jorge Méndez', '$120.000', '$189.000', 63, '21 nov', 'warning'],
          ['Charizard ex · JP', 'SGL-JP-006', 'Nico Salazar', '$420.000', '$420.000', 100, 'Listo', 'success'],
          ['Booster Box · Prismatic', 'SEA-PRE-BB', 'Laura Díaz', '$100.000', '$310.000', 32, '05 dic', 'info'],
          ['Playmat Aurora', 'ACC-PLAY-01', 'Andrés Ruiz', '$40.000', '$89.000', 45, '28 nov', 'secondary']
        ];
        var body =
          '<div class="pagegrid g3">' +
            M.kpi({ label: 'Preventas abiertas', value: '6', delta: '9 unidades comprometidas', icon: 'calendar' }) +
            M.kpi({ label: 'Abonado', value: '$2.840.000', delta: '+$320.000 esta semana', icon: 'wallet' }) +
            M.kpi({ label: 'Saldo por cobrar', value: '$1.960.000', delta: '2 vencen esta semana', tone: 'down', icon: 'clock' }) +
          '</div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.45fr) 400px;align-items:start">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Preventas abiertas</h3><p>El abono reserva la unidad: el POS la descuenta de lo vendible.</p></div>' +
              '<div class="tabs"><button class="tab sel">Abiertas</button><button class="tab">Listas</button><button class="tab">Entregadas</button></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Producto', 'Cliente', 'Abonado', { label: 'Total', align: 'r' }, 'Progreso', 'Llega'],
                rows: preorders.map(function (p, i) {
                  return {
                    cls: i === 0 ? 'selected' : '',
                    cells: [
                      '<div class="cellmain">' + p[0] + '</div><div class="cellsub mono">' + p[1] + '</div>',
                      p[2],
                      '<span class="mono tiny">' + p[3] + '</span>',
                      { align: 'r', html: '<span class="mono">' + p[4] + '</span>' },
                      '<div style="min-width:74px">' + M.meter(p[5], p[7]) + '<div class="tiny muted" style="margin-top:2px">' + p[5] + '%</div></div>',
                      M.badge(p[6], p[7] === 'success' ? 'success' : 'outline')
                    ]
                  };
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Abono → unidad comprometida → no vendible doble.</span>' +
                M.btn('Nueva preventa', 'outline', { size: 'sm', icon: 'plus' }) + '<span class="mono tiny">5 de 6</span></div>' +
            '</div>' +

            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Booster Box · 151</h3><p class="mono">SEA-151-BB · Camila Rojas · Oro</p></div><span class="badge badge-warning">62%</span></div>' +
                '<div class="card-b" style="display:grid;gap:9px">' +
                  '<div class="row between"><span class="small muted">Abonado</span><span class="mono">$180.000</span></div>' +
                  M.meter(62, 'warning') +
                  '<div class="row between small"><span class="muted">Saldo al recibir</span><span class="mono">$109.000</span></div>' +
                  '<div class="sep"></div>' +
                  '<div style="display:grid;gap:0">' +
                    [['22 nov', '+$60.000', 'Efectivo · Ana'], ['08 nov', '+$70.000', 'Nequi · Laura'], ['01 nov', '+$50.000', 'Efectivo · Ana']].map(function (a) {
                      return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--success) 13%, transparent);color:var(--success)">' + M.ic('wallet') + '</span>' +
                        '<div class="li-main"><b>' + a[1] + '</b><p>' + a[0] + ' · ' + a[2] + '</p></div><span class="mono tiny">3 abonos</span></div>';
                    }).join('') +
                  '</div>' +
                  '<div class="row" style="gap:6px">' + M.btn('Registrar abono', '', { size: 'sm', icon: 'plus', cls: 'grow' }) + M.btn('Avisar llegada', 'outline', { size: 'sm', icon: 'message' }) + '</div>' +
                  '<div class="tiny muted">El aviso sale por WhatsApp con enlace de pago del saldo. No se cobra dos veces la misma unidad.</div>' +
                '</div></div>' +
              '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
                '<div class="row small">' + M.ic('box') + ' 1 unidad comprometida de 3 en camino</div>' +
                '<div class="row small">' + M.ic('calendar') + ' Llega el 22 de noviembre</div>' +
                '<div class="row small">' + M.ic('alert') + ' Si no llega, se ofrece reembolso o cambio</div>' +
                '<div class="cnote">La preventa no entra al arqueo hasta que se cobra el saldo y se entrega.</div>' +
              '</div></div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Ventas',
          title: 'Preventas y abonos',
          sub: 'Mercancía comprometida · 6 abiertas · $2.840.000 abonado',
          actions: M.btn('Exportar', 'outline', { size: 'sm', icon: 'download' }) + M.btn('Nueva preventa', '', { size: 'sm', icon: 'plus' }),
          body: body
        });
      }
    },
    {
      id: '19',
      group: 'Gestión',
      title: 'Proveedores y compras',
      doc: 'doc 12 §4.23–24',
      purpose: 'La orden se arma con el pedido sugerido y se recibe contra orden, no contra factura. Faltantes y sobrecostos son incidencia, no ajuste silencioso.',
      blocks: ['Card', 'Data Table', 'Select', 'Badge', 'Progress', 'Alert', 'Button'],
      render: function () {
        var suppliers = [
          ['Distribuidora Andina', 'TCG y sellado', '30 días', 'Flete $18.000', 'success'],
          ['Café La Esquina', 'Cafetería', '8 días', 'Retoma envases', 'success'],
          ['Import Card Co.', 'Singles y accesorios', 'Contado', 'Flete $42.000', 'warning']
        ];
        var lines = [
          ['Booster Box Surging Sparks', '3', '3', '$232.000', '$696.000', '<span class="badge badge-success">Completo</span>'],
          ['Sobre Paldean Fates', '12', '10', '$8.400', '$84.000', '<span class="badge badge-warning">Faltan 2</span>'],
          ['Playmat Aurora', '4', '4', '$52.000', '$208.000', '<span class="badge badge-success">Completo</span>'],
          ['Charizard ex · 151', '2', '1', '$344.000', '$344.000', '<span class="badge badge-destructive">No llegó</span>']
        ];
        var body =
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.45fr) 390px;align-items:start">' +
            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Orden de compra OC-118</h3><p>Distribuidora Andina · creada 12 nov · llega hoy</p></div>' +
                '<span class="badge badge-warning">Recepción parcial</span></div>' +
                '<div class="card-b tight">' + M.table({
                  head: ['Producto', { label: 'Pedido', align: 'c' }, { label: 'Recibido', align: 'c' }, { label: 'Costo', align: 'r' }, { label: 'Subtotal', align: 'r' }, 'Estado'],
                  rows: lines.map(function (l) {
                    return [l[0], { align: 'c', html: '<span class="mono">' + l[1] + '</span>' }, { align: 'c', html: '<span class="mono">' + l[2] + '</span>' }, { align: 'r', html: '<span class="mono">' + l[3] + '</span>' }, { align: 'r', html: '<span class="mono">' + l[4] + '</span>' }, l[5]];
                  })
                }) + '</div>' +
                '<div class="card-f" style="justify-content:space-between">' +
                  '<span class="small muted">Total orden <b class="mono" style="color:var(--foreground)">$1.332.000</b> · recibido <b class="mono" style="color:var(--foreground)">$988.000</b></span>' +
                  M.btn('Reportar incidencia', 'outline', { size: 'sm', icon: 'alert' }) + M.btn('Confirmar recepción', '', { size: 'sm', icon: 'check' }) + '</div>' +
              '</div>' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Recepciones recientes</h3><p>Cada entrada recalcula el costo promedio del kardex.</p></div>' +
                M.btn('Ver kardex', 'ghost', { size: 'sm', icon: 'arrowRight' }) + '</div>' +
                '<div class="card-b tight">' + M.table({
                  head: ['Orden', 'Proveedor', { label: 'Recibido', align: 'r' }, { label: 'Costo', align: 'r' }, 'Estado'],
                  rows: [
                    ['OC-117', 'Café La Esquina', '18 de 18', '$284.000', '<span class="badge badge-success">Cerrada</span>'],
                    ['OC-116', 'Import Card Co.', '24 de 24', '$1.480.000', '<span class="badge badge-success">Cerrada</span>'],
                    ['OC-115', 'Distribuidora Andina', '10 de 12', '$1.248.000', '<span class="badge badge-warning">Parcial</span>']
                  ]
                }) + '</div></div>' +
            '</div>' +

            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Proveedores</h3><p>Condiciones visibles al armar la orden.</p></div><span class="badge badge-outline">14</span></div>' +
                '<div class="card-b" style="display:grid;gap:0">' +
                  suppliers.map(function (s) {
                    return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic('truck') + '</span>' +
                      '<div class="li-main"><b>' + s[0] + '</b><p>' + s[1] + ' · ' + s[2] + ' · ' + s[3] + '</p></div>' +
                      M.badge(s[2] === 'Contado' ? 'contado' : 'crédito', s[4]) + '</div>';
                  }).join('') +
                  '<div class="cnote">El pedido sugerido se agrupa por proveedor y por plazo de entrega, no por categoría.</div>' +
                '</div></div>' +
              '<div class="card"><div class="card-b" style="display:grid;gap:8px">' +
                '<div class="row small">' + M.ic('check') + ' Se recibe contra orden, no contra factura</div>' +
                '<div class="row small">' + M.ic('check') + ' Faltante = incidencia con foto</div>' +
                '<div class="row small">' + M.ic('check') + ' Devolver al proveedor es nota crédito</div>' +
                '<div class="alert alert-warning">' + M.ic('alert') + '<div class="body">Charizard ex no llegó: no entra stock ni cuenta por pagar. Se avisa al proveedor y queda en la orden.</div></div>' +
              '</div></div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Proveedores',
          title: 'Compras y proveedores',
          sub: 'OC-118 · recepción contra orden · costo promedio al recibir',
          actions: M.btn('Pedido sugerido', 'outline', { size: 'sm', icon: 'download' }) + M.btn('Nueva orden', '', { size: 'sm', icon: 'plus' }),
          body: body
        });
      }
    },
    {
      id: '20',
      group: 'Gestión',
      title: 'Clientes y fiado',
      doc: 'doc 12 §4.28–29',
      purpose: 'El fiado existe y se formaliza: límite por cliente, abonos y vencimiento. Recordar sin avergonzar es lo que evita que vuelva al cuaderno.',
      blocks: ['KPI cards', 'Data Table', 'Progress', 'Timeline', 'Badge', 'Dialog'],
      render: function () {
        var clients = [
          ['Camila Rojas', 'Oro · #A-1042', '$0', 'Hoy 18:40', 'success', 'Sin deuda'],
          ['Jorge Méndez', 'Plata · #A-0871', '$186.000', 'Ayer 17:12', 'warning', 'Vence 22 nov'],
          ['Nico Salazar', 'Bronce · #A-1120', '$0', '12 nov', 'success', 'Sin deuda'],
          ['Laura Díaz', 'Oro · #A-0955', '$42.000', 'Hoy 12:04', 'destructive', 'Vencido 6 días'],
          ['Andrés Ruiz', 'Plata · #A-0912', '$0', '08 nov', 'success', 'Sin deuda']
        ];
        var body =
          '<div class="pagegrid g3">' +
            M.kpi({ label: 'Clientes activos', value: '412', delta: '+18 este mes', icon: 'users' }) +
            M.kpi({ label: 'Fiado vigente', value: '$186.000', delta: '7 clientes', icon: 'wallet' }) +
            M.kpi({ label: 'Vencido', value: '$42.000', delta: '1 cliente · 6 días', tone: 'down', icon: 'clock' }) +
          '</div>' +
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.45fr) 390px;align-items:start">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Clientes</h3><p>Memoria de mostrador con permiso: qué gasta, qué debe y cuándo vino.</p></div>' +
              '<div class="search" style="width:210px">' + M.ic('search') + '<input class="input" placeholder="Nombre, teléfono o #…" readonly></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Cliente', 'Nivel', { label: 'Fiado', align: 'r' }, 'Última visita', 'Estado'],
                rows: clients.map(function (c, i) {
                  return {
                    cls: i === 1 ? 'selected' : '',
                    cells: [
                      '<div class="row" style="gap:7px">' + M.avatar(c[0], 'brand') + '<div><div class="cellmain">' + c[0] + '</div><div class="cellsub mono">' + c[1] + '</div></div></div>',
                      c[1].split(' · ')[0],
                      { align: 'r', html: '<span class="mono">' + c[2] + '</span>' },
                      '<span class="small muted">' + c[3] + '</span>',
                      M.badge(c[5], c[4])
                    ]
                  };
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">El límite de fiado se define por cliente, no por rol.</span><span class="mono tiny">1–5 de 412</span></div>' +
            '</div>' +

            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Fiado · Jorge Méndez</h3><p>Plata · cliente desde jun 2023 · +57 310 555 0114</p></div><span class="badge badge-warning">vigente</span></div>' +
                '<div class="card-b" style="display:grid;gap:8px">' +
                  '<div class="row between"><span class="small muted">Saldo</span><span class="mono" style="font-size:17px;font-weight:700">$186.000</span></div>' +
                  '<div class="row between tiny muted"><span>Límite $250.000</span><span>74% usado</span></div>' +
                  M.meter(74, 'warning') +
                  '<div class="row between small"><span class="muted">Vence</span><span class="mono">22 nov 2026</span></div>' +
                  '<div class="sep"></div>' +
                  '<div style="display:grid;gap:0">' +
                    [['12 nov', '+$120.000', 'Sobre + protector'], ['28 oct', '−$50.000', 'Abono efectivo'], ['14 oct', '+$116.000', 'Booster Box']].map(function (m) {
                      return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + (m[1].indexOf('−') === 0 ? 'success' : 'warning') + ') 13%, transparent);color:var(--' + (m[1].indexOf('−') === 0 ? 'success' : 'warning') + ')">' + M.ic('wallet') + '</span>' +
                        '<div class="li-main"><b>' + m[1] + '</b><p>' + m[0] + ' · ' + m[2] + '</p></div></div>';
                    }).join('') +
                  '</div>' +
                  '<div class="row" style="gap:6px">' + M.btn('Registrar abono', '', { size: 'sm', icon: 'plus', cls: 'grow' }) + M.btn('Recordar', 'outline', { size: 'sm', icon: 'message' }) + '</div>' +
                '</div></div>' +
              '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
                '<div class="row small">' + M.ic('message') + ' Recordatorio neutro por WhatsApp</div>' +
                '<div class="tiny muted">“Hola Jorge, te queda un saldo de $186.000. Puedes pasar cuando quieras.” Sin cobrar ni bloquear la venta.</div>' +
                '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Si el fiado se niega, el cliente vuelve al cuaderno. Formalizarlo protege la caja y la relación.</div></div>' +
              '</div></div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Clientes',
          title: 'Clientes',
          sub: '412 activos · club y fiado en la misma ficha · datos con permiso',
          actions: M.btn('Exportar', 'outline', { size: 'sm', icon: 'download' }) + M.btn('Nuevo cliente', '', { size: 'sm', icon: 'plus' }),
          body: body
        });
      }
    },
    {
      id: '21',
      group: 'Gestión',
      title: 'Equipo y roles',
      doc: 'doc 12 §4.30 · doc 04',
      purpose: 'Quién cobra, quién anula y quién ve margen queda con nombre. Roles del sistema, PIN por persona y sesiones revocables sin soporte.',
      blocks: ['Data Table', 'Badge', 'Avatar', 'Table', 'Alert', 'Button'],
      render: function () {
        var team = [
          ['Ana Restrepo', 'ana@auroragames.co', 'Dueña', 'Todo', 'PIN 1204', 'Ahora', '2'],
          ['Laura Gómez', 'laura@auroragames.co', 'Cajera', 'Cobrar · cerrar turno', 'PIN 4821', 'Hace 2 min', '1'],
          ['Cocina', 'cocina@auroragames.co', 'Cocina', 'Comandas', 'PIN 5510', 'Hace 12 min', '1'],
          ['Andrés Ruiz', 'andres@auroragames.co', 'Cajero', 'Cobrar · turno mañana', 'Invitación', '—', '0']
        ];
        var body =
          '<div class="pagegrid" style="grid-template-columns:minmax(0,1.45fr) 390px;align-items:start">' +
            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Personas con acceso</h3><p>4 usuarios de 5 incluidos en Growth · 1 sucursal.</p></div>' +
                '<span class="badge badge-outline">doc 04</span></div>' +
                '<div class="card-b tight">' + M.table({
                  head: ['Persona', 'Rol', 'Permisos', 'Acceso', 'Última sesión', { label: 'Sesiones', align: 'c' }, ''],
                  rows: team.map(function (t) {
                    return { cells: [
                      '<div class="row" style="gap:7px">' + M.avatar(t[0], 'brand') + '<div><div class="cellmain">' + t[0] + '</div><div class="cellsub">' + t[1] + '</div></div></div>',
                      t[2], '<span class="small muted">' + t[3] + '</span>', '<span class="mono tiny">' + t[4] + '</span>',
                      '<span class="small muted">' + t[5] + '</span>',
                      { align: 'c', html: '<span class="mono">' + t[6] + '</span>' },
                      M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true })
                    ] };
                  })
                }) + '</div>' +
                '<div class="card-f"><span class="small muted grow">Los permisos son del rol: cambiar a una persona no cambia el rol de todas.</span>' + M.btn('Invitar', 'outline', { size: 'sm', icon: 'message' }) + '</div>' +
              '</div>' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Sesiones activas</h3><p>Revocables sin llamar a soporte. Cada equipo, su huella.</p></div><span class="badge badge-success">4 activas</span></div>' +
                '<div class="card-b" style="display:grid;gap:0">' +
                  [['MacBook Pro · Ana', 'Bogotá · 181.55.12.4', 'Ahora', 'success'],
                   ['POS Caja 01 · Laura', 'Windows · agente 1.8.2', 'Hace 2 min', 'success'],
                   ['iPhone · Laura', 'Bogotá · 4G', 'Hace 40 min', 'success'],
                   ['Barra · Cocina', 'Tablet · kiosco', 'Hace 12 min', 'success'],
                   ['MacBook · Andrés', 'Invitación sin canjear', 'Vence 41 h', 'warning']].map(function (s) {
                    return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + s[3] + ') 13%, transparent);color:var(--' + s[3] + ')">' + M.ic(s[0].indexOf('POS') === 0 ? 'monitor' : 'key') + '</span>' +
                      '<div class="li-main"><b>' + s[0] + '</b><p>' + s[1] + ' · ' + s[2] + '</p></div>' +
                      (s[3] === 'warning' ? '<span class="badge badge-warning">pendiente</span>' : M.btn('Revocar', 'ghost', { size: 'sm' })) + '</div>';
                  }).join('') +
                '</div></div>' +
            '</div>' +

            '<div class="pagegrid" style="gap:12px">' +
              '<div class="card"><div class="card-h"><div class="grow"><h3>Matriz de permisos</h3><p>Rol del sistema, no checkboxes sueltos.</p></div></div>' +
                '<div class="card-b tight">' + M.table({
                  head: ['Acción', { label: 'Dueña', align: 'c' }, { label: 'Cajera', align: 'c' }, { label: 'Cocina', align: 'c' }],
                  rows: [
                    ['Cobrar y reimprimir', 1, 1, 0],
                    ['Descuento ≤ $20.000', 1, 1, 0],
                    ['Cerrar turno y arquear', 1, 1, 0],
                    ['Ver reportes y margen', 1, 0, 0],
                    ['Anular venta pagada', 1, 0, 0],
                    ['Ajustar inventario', 1, 0, 0]
                  ].map(function (p) {
                    function cell(v) {
                      return v ? '<span class="check on" style="margin:0 auto">' + M.ic('check') + '</span>' : '<span class="muted tiny">—</span>';
                    }
                    return [p[0], { align: 'c', html: cell(p[1]) }, { align: 'c', html: cell(p[2]) }, { align: 'c', html: cell(p[3]) }];
                  })
                }) + '</div></div>' +
              '<div class="card"><div class="card-b" style="display:grid;gap:8px">' +
                '<div class="row small">' + M.ic('lock') + ' Anular pagada = PIN de manager</div>' +
                '<div class="row small">' + M.ic('clock') + ' Bloqueo del POS a los 120 s</div>' +
                '<div class="row small">' + M.ic('shield') + ' 2FA solo para cuentas con contraseña</div>' +
                '<div class="alert alert-info">' + M.ic('info') + '<div class="body">El PIN no es TOTP: identifica a la persona en el mostrador, no protege la cuenta en internet.</div></div>' +
              '</div></div>' +
            '</div>' +
          '</div>';

        return M.app({
          active: 'Equipo',
          title: 'Equipo y roles',
          sub: '4 personas · 2 cajeros · 1 sucursal · sesiones revocables',
          actions: M.btn('Auditoría', 'outline', { size: 'sm', icon: 'receipt' }) + M.btn('Invitar persona', '', { size: 'sm', icon: 'plus' }),
          body: body
        });
      }
    }
  ];
})();
