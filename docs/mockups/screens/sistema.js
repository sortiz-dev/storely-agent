/* 30 Agente e impresoras · 31 Ajustes del negocio · 32 FE DIAN
   33 Apariencia · 34 Componentes · 35 Tokens y blocks */
window.S_SISTEMA = [
  {
    id: '30',
    group: 'Sistema',
    title: 'Agente e impresoras',
    doc: 'doc 12 §7 · doc 08',
    purpose: 'El agente no tiene UI: es un servicio headless que imprime aunque falle el WiFi. La web lo administra, lo enruta por documento y muestra la cola.',
    blocks: ['KPI cards', 'Table', 'Badge', 'Alert', 'Card', 'Button'],
    render: function () {
      var body =
        '<div class="pagegrid g4">' +
          M.kpi({ label: 'Equipos conectados', value: '2 / 3', delta: 'Caja 02 sin latir 4 h', tone: 'down', icon: 'monitor' }) +
          M.kpi({ label: 'Trabajos hoy', value: '412', delta: '0 fallidos', icon: 'printer' }) +
          M.kpi({ label: 'Cola pendiente', value: '0', delta: 'Último 19:24', icon: 'clock' }) +
          M.kpi({ label: 'Cobertura offline', value: '7 ventas', delta: '$284.400 en cola local', tone: 'neutral', icon: 'wifi' }) +
        '</div>' +
        '<div class="pagegrid" style="grid-template-columns:minmax(0,1.45fr) 390px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Equipos</h3><p>Un agente por equipo. Se enrola con un código de 6 dígitos.</p></div>' +
              '<span class="badge badge-success"><span class="dot"></span>2 en línea</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Equipo', 'Versión', 'Impresoras', 'Último latido', 'Estado', ''],
                rows: [
                  ['Caja 01 · Windows', '1.8.2', '3', 'Hace 12 s', '<span class="badge badge-success">Conectado</span>'],
                  ['Barra · Windows', '1.8.2', '1', 'Hace 28 s', '<span class="badge badge-success">Conectado</span>'],
                  ['Caja 02 · Windows', '1.7.9', '1', 'Hace 4 h', '<span class="badge badge-destructive">Sin latir</span>']
                ].map(function (r) {
                  return [r[0], '<span class="mono tiny">' + r[1] + '</span>', '<span class="mono">' + r[2] + '</span>', '<span class="small muted">' + r[3] + '</span>', r[4], M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true })];
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Actualización centralizada: no se recorre el local con USB.</span>' + M.btn('Enrolar equipo', 'outline', { size: 'sm', icon: 'key' }) + '</div>' +
            '</div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Enrutamiento por documento</h3><p>No por lo conectado: cada trabajo sabe a dónde va.</p></div>' +
              '<span class="badge badge-brand">3 destinos</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Documento', 'Impresora', 'Ancho', 'Cuándo'],
                rows: [
                  ['Ticket de venta', 'Epson TM-T20 · USB', '58 mm', 'Al cobrar · 2 copias'],
                  ['Comanda de cafetería', 'Star TSP100 · Barra', '80 mm', 'Al enviar a cocina'],
                  ['Etiqueta de producto', 'Zebra ZD220', '38 × 25 mm', 'Desde productos o alta']
                ]
              }) + '</div>' +
              '<div class="card-f"><span class="tiny muted grow">Si la impresora falla, el trabajo queda en la cola local y se reintenta al volver.</span><span class="mono tiny">ESC/POS</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Cola de impresión</h3><p>Caja 01 · últimos trabajos</p></div><span class="badge badge-outline">0 pendientes</span></div>' +
              '<div class="card-b" style="display:grid;gap:0">' +
                [['Ticket #1483', 'Impreso 19:24 · 58 mm', 'success', 'printer'],
                 ['Comanda #483', 'Barra · 80 mm · 19:23', 'success', 'coffee'],
                 ['Etiqueta · Charizard', '38×25 · 19:18', 'success', 'tag'],
                 ['Ticket #1479 (reimpresión)', '19:04 · autorizada por Ana', 'info', 'refresh']].map(function (q) {
                  return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + q[2] + ') 13%, transparent);color:var(--' + q[2] + ')">' + M.ic(q[3]) + '</span>' +
                    '<div class="li-main"><b>' + q[0] + '</b><p>' + q[1] + '</p></div><span class="badge badge-' + q[2] + '">ok</span></div>';
                }).join('') +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Reparar junto al síntoma</h3><p>Caja 02 · sin latir desde 15:12</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:8px">' +
                '<div class="alert alert-warning">' + M.ic('wifi') + '<div class="body">WiFi ok · Internet sin salida · API timeout. El agente sigue imprimiendo local.</div></div>' +
                '<div class="row small">' + M.ic('check') + ' Reiniciar servicio</div>' +
                '<div class="row small">' + M.ic('check') + ' Revisar proxy del equipo</div>' +
                '<div class="row small">' + M.ic('check') + ' Volver a enrolar con código</div>' +
                M.btn('Diagnóstico completo', 'outline', { size: 'sm', cls: 'btn-block', icon: 'terminal' }) +
                '<div class="tiny muted">El agente nunca muestra la cola ni las impresoras sin PIN: es una bandeja, no una app.</div>' +
              '</div></div>' +
          '</div>' +
        '</div>';

      return M.app({
        active: 'Agente',
        title: 'Agente e impresoras',
        sub: 'Servicio headless · 2 equipos en línea · tickets 58 mm · comandas 80 mm',
        actions: '<span class="badge badge-success">' + M.ic('check') + ' Caja 01 lista</span>' + M.btn('Registro', 'outline', { size: 'sm', icon: 'receipt' }) + M.btn('Enrolar equipo', '', { size: 'sm', icon: 'plus' }),
        body: body
      });
    }
  },

  {
    id: '31',
    group: 'Sistema',
    title: 'Ajustes del negocio',
    doc: 'doc 12 §8.64–67',
    purpose: 'Identidad, sucursales, cajas, pagos y plan en un solo lugar. Se configura una vez y aparece en POS, ticket y tienda pública.',
    blocks: ['Settings shell', 'Field', 'Table', 'Segmented', 'Progress', 'Alert'],
    render: function () {
      var nav = [['Negocio', 'settings'], ['Sucursales y cajas', 'grid'], ['Pagos e impuestos', 'wallet'], ['Apariencia', 'palette'], ['Seguridad', 'lock'], ['Plan y uso', 'star']];
      var body = '<div class="settings">' +
        '<nav class="settings-nav">' + nav.map(function (n) {
          return '<a class="sn' + (n[0] === 'Negocio' ? ' on' : '') + '">' + M.ic(n[1]) + n[0] + '</a>';
        }).join('') + '</nav>' +
        '<div class="settings-body"><div class="pagegrid" style="grid-template-columns:minmax(0,1fr) 340px;align-items:start;gap:10px">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Identidad del negocio</h3><p>Aparece en POS, ticket, tienda pública y WhatsApp.</p></div>' +
              '<span class="badge badge-success">' + M.ic('check') + ' Guardado</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div class="pagegrid g2" style="gap:10px">' +
                  M.field({ label: 'Nombre', control: '<input class="input" value="Aurora Games" readonly>' }) +
                  M.field({ label: 'NIT (opcional)', control: '<input class="input mono" value="901.555.014-2" readonly>', hint: 'Sin NIT se vende igual.' }) +
                '</div>' +
                '<div class="pagegrid g2" style="gap:10px">' +
                  M.field({ label: 'Ciudad', control: '<input class="input" value="Bogotá, Colombia" readonly>' }) +
                  M.field({ label: 'Teléfono / WhatsApp', control: '<input class="input" value="+57 300 555 0142" readonly>' }) +
                '</div>' +
                '<div class="pagegrid g2" style="gap:10px">' +
                  M.field({ label: 'Moneda', control: '<select class="select"><option>COP · IVA 19% incluido</option></select>' }) +
                  M.field({ label: 'Zona horaria', control: '<select class="select"><option>America/Bogota</option></select>' }) +
                '</div>' +
              '</div></div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Sucursales y cajas</h3><p>Cada sucursal abre su caja y su arqueo; cada caja tiene equipo e impresora.</p></div>' +
              '<span class="badge badge-outline">1 de 1</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Sucursal', 'Cajas', 'Equipo', 'Agente', 'Estado'],
                rows: [
                  ['<div class="cellmain">Principal</div><div class="cellsub">Cra 15 #93-47 · Chapinero</div>', '<span class="mono">01</span>', 'Caja 01 · Windows', '<span class="badge badge-success">en línea</span>', M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true })]
                ]
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Growth incluye 1 sucursal y 3 cajas. La segunda sucursal es add-on ($25.000/mes).</span>' + M.btn('Agregar sucursal', 'outline', { size: 'sm', icon: 'plus' }) + '</div>' +
            '</div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Pagos e impuestos</h3><p>El orden se define una vez y el POS lo respeta.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:8px">' +
                '<div class="chips"><span class="chip sel">1 · Efectivo</span><span class="chip">2 · Tarjeta</span><span class="chip">3 · Nequi</span><span class="chip">4 · Transferencia</span><span class="chip">+ Agregar</span></div>' +
                '<div class="sep"></div>' +
                '<div class="row between small"><span class="muted">Impuesto</span><span class="mono">IVA 19% incluido en el precio</span></div>' +
                '<div class="row between small"><span class="muted">Ticket</span><span class="mono">Desglosa subtotal, IVA y total</span></div>' +
              '</div></div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Preview del ticket</h3><p>58 mm · marca + IVA desglosado</p></div></div>' +
              '<div class="card-b" style="display:grid;place-items:center;padding:12px;background:color-mix(in oklab, var(--muted) 45%, var(--card))">' + M.ticket({ footer: 'Gracias por jugar aquí · Caja 01', qr: false, compact: true }) + '</div>' +
            '</div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Plan y uso</h3><p>Growth · $79.000/mes · IVA incluido</p></div><span class="badge badge-brand">activo</span></div>' +
              '<div class="card-b" style="display:grid;gap:8px">' +
                '<div><div class="row between tiny muted" style="margin-bottom:3px"><span>Productos</span><span class="mono">1.248 / 5.000</span></div>' + M.meter(25) + '</div>' +
                '<div><div class="row between tiny muted" style="margin-bottom:3px"><span>Usuarios</span><span class="mono">4 / 5</span></div>' + M.meter(80) + '</div>' +
                '<div><div class="row between tiny muted" style="margin-bottom:3px"><span>Packs</span><span class="mono">3 / 2</span></div>' + M.meter(100, 'warning') + '</div>' +
                '<div class="row between small"><span class="muted">Pack adicional</span><span class="mono">+$19.000</span></div>' +
                '<div class="trow total"><span>Total mensual</span><span>$98.000</span></div>' +
                '<div class="alert alert-info" style="padding:7px 9px">' + M.ic('info') + '<div class="body">Trial Scale 30 días: 29 restantes. Bajar de plan no borra historial.</div></div>' +
                M.btn('Ver planes', 'outline', { size: 'sm', cls: 'btn-block', icon: 'arrowRight' }) +
              '</div></div>' +
          '</div>' +
        '</div></div>' +
      '</div>';

      return '<div class="app">' + M.side('Ajustes') +
        '<div class="app-main"><div class="app-header"><div><h1>Ajustes del negocio</h1>' +
          '<div class="sub">Identidad, sucursales, pagos y plan · Principal, Bogotá</div></div>' +
          '<div class="hactions">' + M.btn('Descartar', 'ghost', { size: 'sm' }) + M.btn('Guardar cambios', '', { size: 'sm', icon: 'check' }) + '</div></div>' +
        body + '</div></div>';
    }
  },

  {
    id: '32',
    group: 'Sistema',
    title: 'Facturación electrónica',
    doc: 'doc 12 §9.72 · doc 13 §6',
    purpose: 'La venta nunca se bloquea por DIAN: se cobra con comprobante, se encola con CUFE provisional y se reintenta. A las 48 h en contingencia hay que avisar.',
    blocks: ['KPI cards', 'Alert', 'Data Table', 'Badge', 'Timeline', 'Button'],
    render: function () {
      var docs = [
        ['FE-413', 'Camila Rojas', 'Hoy 19:24', '$46.000', 'success', 'Aceptada'],
        ['FE-412', 'Jorge Méndez', 'Hoy 18:52', '$64.500', 'success', 'Aceptada'],
        ['FE-411', 'Mostrador', 'Hoy 18:31', '$25.000', 'success', 'Aceptada'],
        ['FE-410', 'Nico Salazar', 'Hoy 18:04', '$16.000', 'warning', 'Contingencia'],
        ['FE-409', 'Laura Díaz', 'Hoy 17:40', '$22.000', 'warning', 'Contingencia'],
        ['NC-221', 'Devolución #1466', 'Hoy 16:12', '−$12.500', 'info', 'Nota crédito']
      ];
      var body =
        '<div class="alert alert-warning">' + M.ic('alert') + '<div class="body"><b>Add-on pausado:</b> Storely no se presenta como Proveedor Tecnológico. Sin add-on se vende con ticket/PDF válido; la contingencia nunca impide cobrar.</div></div>' +
        '<div class="pagegrid g4">' +
          M.kpi({ label: 'Documentos emitidos', value: '412', delta: '+8% este mes', icon: 'receipt' }) +
          M.kpi({ label: 'Pendientes de envío', value: '3', delta: 'Reintento cada 30 min', tone: 'neutral', icon: 'refresh' }) +
          M.kpi({ label: 'Rechazados', value: '1', delta: 'NIT del adquiriente', tone: 'down', icon: 'alert' }) +
          M.kpi({ label: 'Notas crédito', value: '$186.000', delta: '4 este mes', icon: 'percent' }) +
        '</div>' +
        '<div class="pagegrid" style="grid-template-columns:minmax(0,1.5fr) 370px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Resolución vigente</h3><p class="mono">18764001234567 · FE-1 a FE-5000</p></div>' +
              '<span class="badge badge-success">31 oct 2028</span></div>' +
              '<div class="card-b row" style="gap:16px;align-items:flex-start">' +
                [['Habilitación', 'Hasta 31 oct 2028'], ['Software ID', 'e7f2a9c1'], ['PT de registro', 'Alegra e-Provider'], ['Ambiente', 'Producción · sandbox aparte']].map(function (x) {
                  return '<div style="flex:1;min-width:0"><div class="tiny muted">' + x[0] + '</div><div class="mono" style="font-size:11px;font-weight:600;margin-top:1px">' + x[1] + '</div></div>';
                }).join('') +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Documentos</h3><p>Del más reciente al más antiguo. El ticket abre XML y PDF.</p></div>' +
              '<div class="tabs"><button class="tab sel">Todos</button><button class="tab">Contingencia<span class="count">3</span></button></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Documento', 'Adquiriente', 'Hora', { label: 'Total', align: 'r' }, 'Estado', ''],
                rows: docs.map(function (d) {
                  return ['<span class="mono">' + d[0] + '</span>', d[1], '<span class="small muted">' + d[2] + '</span>',
                    { align: 'r', html: '<span class="mono">' + d[3] + '</span>' }, M.badge(d[5], d[4]),
                    M.btn('', 'ghost', { size: 'sm', icon: 'download', iconOnly: true })];
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">El CUFE provisional se reemplaza cuando DIAN acepta; el ticket queda igual.</span><span class="mono tiny">1–6 de 412</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Contingencia</h3><p>Qué pasa cuando DIAN o la red fallan.</p></div><span class="badge badge-warning">3 en cola</span></div>' +
              '<div class="card-b" style="display:grid;gap:0">' +
                [['1', 'Se vende igual', 'Comprobante con leyenda de contingencia.'],
                 ['2', 'Queda en cola', 'CUFE provisional y reintento con backoff.'],
                 ['3', 'Se envía y avisa', 'XML y PDF por correo cuando DIAN acepta.'],
                 ['4', 'Límite 48 h', 'Pasado ese plazo pierde validez: aviso en la mañana.']].map(function (s) {
                  return '<div class="list-item"><span class="badge badge-secondary" style="width:20px;justify-content:center">' + s[0] + '</span>' +
                    '<div class="li-main"><b>' + s[1] + '</b><p>' + s[2] + '</p></div></div>';
                }).join('') +
                '<div class="alert alert-warning" style="margin-top:8px">' + M.ic('clock') + '<div class="body">FE-410 y FE-409 llevan <b>11 h</b> en contingencia. Reintento automático a las 20:00.</div></div>' +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Rechazo frecuente</h3><p>Se corrige desde el ticket, sin recobrar.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:7px">' +
                '<div class="row between small"><span class="muted">NIT del adquiriente</span><span class="badge badge-destructive">1</span></div>' +
                '<div class="row between small"><span class="muted">Total no cuadra</span><span class="mono">0</span></div>' +
                '<div class="row between small"><span class="muted">Resolución vencida</span><span class="mono">0</span></div>' +
                '<div class="cnote">El add-on se cotiza aparte y hoy está pausado: primero se valida demanda real.</div>' +
              '</div></div>' +
          '</div>' +
        '</div>';

      return M.app({
        active: 'Ajustes',
        title: 'Facturación electrónica',
        sub: 'Resolución 18764001234567 · 412 documentos · 3 en contingencia',
        actions: M.btn('Configurar PT', 'outline', { size: 'sm', icon: 'settings' }) + M.btn('Exportar', '', { size: 'sm', icon: 'download' }),
        body: body
      });
    }
  },

  {
    id: '33',
    group: 'Sistema',
    title: 'Apariencia',
    doc: 'doc 12 §10 · doc 06',
    purpose: 'La empresa elige una de 6 paletas curadas; la persona elige claro, oscuro o auto. Ningún color hardcodeado: todo son tokens de shadcn.',
    blocks: ['Radio cards', 'Segmented', 'Mini app', 'Token list', 'Badge'],
    render: function () {
      var SW = {
        emerald: ['oklch(0.596 0.145 163.225)', 'oklch(0.508 0.118 165.612)', 'oklch(0.845 0.143 164.978)'],
        neutral: ['oklch(0.269 0 0)', 'oklch(0.439 0 0)', 'oklch(0.87 0 0)'],
        indigo: ['oklch(0.511 0.262 276.966)', 'oklch(0.457 0.24 277.023)', 'oklch(0.785 0.115 274.713)'],
        rose: ['oklch(0.586 0.253 17.585)', 'oklch(0.514 0.222 16.935)', 'oklch(0.81 0.117 11.638)'],
        amber: ['oklch(0.666 0.179 58.318)', 'oklch(0.555 0.163 48.998)', 'oklch(0.879 0.169 91.605)'],
        teal: ['oklch(0.6 0.118 184.704)', 'oklch(0.511 0.096 186.391)', 'oklch(0.855 0.138 181.071)']
      };
      var presets = APP.presets.map(function (p) {
        var s = SW[p.theme] || SW.neutral;
        return '<button class="preset-card' + (APP.state.theme === p.theme && APP.state.base === p.base ? ' sel' : '') + '" data-set-theme="' + p.theme + '" data-set-base="' + p.base + '">' +
          '<div class="psw">' + s.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>' +
          '<div class="pname">' + p.name + (APP.state.theme === p.theme ? M.ic('check') : '') + '</div>' +
          '<div class="pmeta">' + p.theme + ' · ' + p.base + '</div></button>';
      }).join('');

      var body = '<div class="settings">' +
        '<nav class="settings-nav">' +
          [['Negocio', 'settings'], ['Sucursales y cajas', 'grid'], ['Pagos e impuestos', 'wallet'], ['Apariencia', 'palette'], ['Seguridad', 'lock'], ['Plan y uso', 'star']].map(function (t) {
            return '<a class="sn' + (t[0] === 'Apariencia' ? ' on' : '') + '">' + M.ic(t[1]) + t[0] + '</a>';
          }).join('') +
        '</nav>' +
        '<div class="settings-body"><div class="pagegrid" style="grid-template-columns:minmax(0,1fr) 350px;align-items:start;gap:12px">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Marca del negocio</h3><p class="mono">companies.brand_preset · solo dueña</p></div>' +
              '<span class="badge badge-brand">6 curados</span></div>' +
              '<div class="card-b" style="display:grid;gap:9px"><div class="preset-grid">' + presets + '</div>' +
                '<div class="cnote">Storely expone 6 combinaciones de los temas de shadcn para no romper contraste ni soporte. El set completo (17 temas + neutral y 7 base colors) está disponible al crear el proyecto y en el visor de mockups.</div>' +
              '</div></div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Apariencia personal</h3><p class="mono">users.appearance · cada persona</p></div>' +
              '<span class="badge badge-outline">Ana Restrepo</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div class="row between"><div><b style="font-size:11.5px">Modo</b><div class="tiny muted">Claro, oscuro o el del sistema.</div></div>' +
                  '<div class="segmented" style="width:190px"><button data-set-mode="light">Claro</button><button data-set-mode="dark">Oscuro</button><button data-set-mode="auto">Auto</button></div></div>' +
                '<div class="sep"></div>' +
                '<div class="row between"><div><b style="font-size:11.5px">Radio</b><div class="tiny muted">Escala derivada de --radius.</div></div>' +
                  '<div class="segmented" style="width:250px"><button data-set-radius="none">None</button><button data-set-radius="small">Small</button><button data-set-radius="default">Default</button><button data-set-radius="large">Large</button></div></div>' +
                '<div class="sep"></div>' +
                '<div><div class="row between" style="margin-bottom:5px"><b style="font-size:11.5px">Estilo de componentes</b><span class="tiny muted">referencia, no configuración de usuario</span></div>' +
                  '<div class="chips">' + APP.styles.map(function (s) {
                    return '<button class="chip' + (s.id === APP.state.style ? ' sel' : '') + '" data-set-style="' + s.id + '">' + s.name + '</button>';
                  }).join('') + '</div>' +
                  '<div class="cnote">Vega, Nova, Maia, Lyra, Mira, Luma, Sera y Rhea. Cambian geometría y densidad, nunca colores. En la app real se elige una vez al crear el proyecto; aquí puedes comparar los 8.</div>' +
                '</div>' +
              '</div></div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Vista previa</h3><p>Se actualiza con cada cambio</p></div><span class="badge badge-outline">' + APP.styleName(APP.state.style) + '</span></div>' +
              '<div class="card-b"><div class="mini-app">' +
                '<div class="ma-top"><i></i><i></i><i></i><span class="tiny muted" style="margin-left:6px">aurora.storely.cc</span></div>' +
                '<div class="ma-body"><div class="ma-side"><i class="on"></i><i></i><i></i><i></i><i></i></div>' +
                  '<div class="ma-main"><div class="ma-kpis"><div class="ma-kpi"><b></b><span></span></div><div class="ma-kpi"><b></b><span></span></div><div class="ma-kpi"><b></b><span></span></div></div>' +
                    '<div class="ma-chart"><i style="height:38%"></i><i style="height:62%"></i><i style="height:48%"></i><i style="height:80%"></i><i style="height:55%"></i><i style="height:92%"></i><i style="height:70%"></i></div>' +
                    '<div class="row" style="gap:4px"><span class="btn btn-sm" style="height:16px;padding:0 6px;font-size:8px">Cobrar</span><span class="btn btn-outline btn-sm" style="height:16px;padding:0 6px;font-size:8px">Nota</span></div>' +
                  '</div></div></div>' +
                '<div class="row between" style="margin-top:8px"><span class="tiny muted">Tokens aplicados</span><span class="mono tiny">radix-' + APP.state.style + ' · ' + APP.baseName(APP.state.base).toLowerCase() + ' · ' + APP.themeName(APP.state.theme).toLowerCase() + '</span></div>' +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Accesibilidad</h3><p>12 combinaciones verificadas</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:7px">' +
                '<div class="row small"><span class="badge badge-success">AA</span><span class="muted">Texto sobre marca con contraste ≥ 4,5:1</span></div>' +
                '<div class="row small"><span class="badge badge-outline">fixed</span><span class="muted">El texto sobre primary no se invierte en oscuro</span></div>' +
                '<div class="row small"><span class="badge badge-outline">states</span><span class="muted">ok / warn / info conservan significado</span></div>' +
                '<div class="tiny muted">Estados no existen en shadcn por defecto: se agregan como tokens (success, warning, info) con el patrón “Adding New Tokens”.</div>' +
              '</div></div>' +
          '</div>' +
        '</div></div>' +
      '</div>';

      return '<div class="app">' + M.side('Apariencia') +
        '<div class="app-main"><div class="app-header"><div><h1>Apariencia</h1><div class="sub">Marca, modo y densidad · settings del tenant</div></div>' +
          '<div class="hactions"><span class="badge badge-success">' + M.ic('check') + ' Guardado</span>' +
            M.btn('Descartar', 'ghost', { size: 'sm' }) + M.btn('Guardar cambios', '', { size: 'sm' }) + '</div></div>' +
        body + '</div></div>';
    }
  },
  {
    id: '34',
    group: 'Sistema',
    title: 'Componentes',
    doc: 'blocks + directory de shadcn',
    purpose: 'El inventario práctico: qué componente resuelve cada necesidad de Storely, con sus tokens. Los bloques se copian, no se inventan.',
    blocks: ['Button', 'Field', 'Badge', 'Alert', 'Command', 'Popover', 'Table', 'Chart', 'Empty', 'Toast', 'Tokens'],
    render: function () {
      function comp(name) { return '<span class="comp-label">' + name + '</span>'; }
      var body =
        '<div class="pagegrid g3" style="gap:12px">' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Acciones</h3><p>Una jerarquía clara: una sola acción primaria por pantalla.</p></div>' + comp('Button') + '</div>' +
            '<div class="card-b" style="display:grid;gap:9px">' +
              '<div class="demo-row">' + M.btn('Cobrar', '', { icon: 'wallet' }) + M.btn('Secundario', 'secondary') + M.btn('Outline', 'outline') + M.btn('Ghost', 'ghost') + M.btn('Anular', 'destructive') + '</div>' +
              '<div class="demo-row"><span class="tiny muted" style="width:52px">Tamaños</span>' + M.btn('Small', 'outline', { size: 'sm' }) + M.btn('Default', 'outline') + M.btn('Large', 'outline', { size: 'lg' }) + M.btn('', 'outline', { icon: 'printer', iconOnly: true }) + '<span class="kbd">F4</span></div>' +
              '<div class="cnote">POS usa primary + kbd; anular pagada es destructive y pide PIN manager.</div>' +
            '</div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Campos</h3><p>Validación cerca del campo, nunca en un modal aparte.</p></div>' + comp('Field · Input · Select') + '</div>' +
            '<div class="card-b" style="display:grid;gap:8px">' +
              '<div class="pagegrid g2" style="gap:8px">' + M.field({ label: 'Precio de venta', control: '<input class="input mono" value="289.000" readonly>', hint: 'IVA incluido · COP' }) +
                M.field({ label: 'Condición', control: '<select class="select"><option>NM · Near Mint</option></select>' }) + '</div>' +
              '<div class="row between"><label class="row small" style="gap:6px"><span class="check on">' + M.ic('check') + '</span> Se vende en POS</label>' +
                '<label class="row small" style="gap:6px"><span class="radio on"></span> Inventario real</label>' +
                '<button class="switch" aria-checked="true"></button></div>' +
              '<div class="alert alert-destructive" style="padding:7px 9px">' + M.ic('alert') + '<div class="body">SKU duplicado: elige omitir, actualizar o crear.</div></div>' +
            '</div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Estados y feedback</h3><p>Mismo significado en cualquier paleta o estilo.</p></div>' + comp('Badge · Alert · Progress') + '</div>' +
            '<div class="card-b" style="display:grid;gap:9px">' +
              '<div class="demo-row">' + M.badge('Pagado', 'success') + M.badge('Bajo mínimo', 'warning') + M.badge('En cola', 'info') + M.badge('Anulada', 'destructive') + M.badge('Oro', 'brand') + M.badge('Borrador', 'outline') + '</div>' +
              '<div class="alert alert-warning" style="padding:7px 9px">' + M.ic('wifi') + '<div class="body">Sin red: 7 ventas en cola. Se suben en orden al volver.</div></div>' +
              '<div><div class="row between tiny muted" style="margin-bottom:3px"><span>Importación</span><span>1.272 de 1.284</span></div>' + M.meter(99, 'success') + '</div>' +
              '<div class="row tiny muted">' + M.ic('info') + ' “Diferencia” siempre exige nota + firma, no un toast.</div>' +
            '</div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Datos</h3><p>Tabla para comparar; KPI solo para decidir.</p></div>' + comp('Table · KPI') + '</div>' +
            '<div class="card-b" style="display:grid;gap:8px">' +
              '<div class="pagegrid g2" style="gap:8px">' + M.kpi({ label: 'Ventas de hoy', value: '$1.284.000', delta: '+12%', icon: 'chart' }) +
                M.kpi({ label: 'Margen', value: '34,2%', delta: '+1,8 pts', icon: 'percent' }) + '</div>' +
              M.table({ head: ['Producto', { label: 'Unid.', align: 'r' }, { label: 'Total', align: 'r' }], rows: [
                ['Booster Box', '3', '$867.000'], ['Sobre Surging Sparks', '38', '$475.000'], ['Charizard ex', '1', '$420.000']
              ] }) +
            '</div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Superficies</h3><p>Diálogo para decidir, sheet para contexto, command para buscar.</p></div>' + comp('Dialog · Sheet · Command') + '</div>' +
            '<div class="card-b" style="display:grid;gap:8px">' +
              '<div class="popover command" style="padding:0">' +
                '<div class="cmd-input">' + M.ic('search') + '<input placeholder="Buscar producto, venta o cliente…" readonly><span class="kbd">⌘K</span></div>' +
                '<div class="cmd-group"><div class="glabel">Acciones</div>' +
                  '<div class="menu-item">' + M.ic('cart') + ' Abrir POS <kbd class="kbd">P</kbd></div>' +
                  '<div class="menu-item">' + M.ic('box') + ' Buscar “charizard” <span class="grow"></span><span class="tiny muted">1 resultado</span></div>' +
                '</div></div>' +
              '<div class="row" style="gap:6px"><span class="tooltip">Cobrar con F4</span><span class="kbd">F4</span>' +
                '<span class="grow"></span><span class="badge badge-outline">' + M.ic('printer') + ' 58 mm</span><span class="badge badge-outline">' + M.ic('scanner') + ' lector</span></div>' +
            '</div></div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Vacíos y carga</h3><p>El estado vacío dice qué hacer, no “no hay datos”.</p></div>' + comp('Empty · Skeleton · Toast') + '</div>' +
            '<div class="card-b" style="display:grid;gap:8px">' +
              '<div class="row" style="gap:10px"><div class="empty" style="flex:1;padding:8px"><span class="eico">' + M.ic('box') + '</span><h4>Sin singles en esta mesa</h4><p>Escanea el código del set o crea el producto.</p>' + M.btn('Escanear', 'outline', { size: 'sm', icon: 'scanner' }) + '</div>' +
                '<div style="flex:1;display:grid;gap:5px"><div class="skeleton" style="width:80%"></div><div class="skeleton" style="width:60%"></div><div class="skeleton" style="width:70%"></div><div class="skeleton" style="width:45%"></div></div></div>' +
              '<div class="toast">' + M.ic('check') + '<div class="grow"><b style="font-size:11px">Turno cerrado</b><div class="tiny muted">Diferencia −$500 con nota firmada.</div></div><span class="tiny muted">Ver</span></div>' +
            '</div></div>' +
        '</div>';

      return M.app({
        active: 'Componentes',
        title: 'Componentes',
        sub: 'Bloques prácticos de Storely · shadcn/ui',
        actions: '<span class="badge badge-outline">' + APP.styles.length + ' estilos</span>' + M.btn('Personalizar', 'outline', { size: 'sm', icon: 'palette', attrs: 'data-open-customizer' }) + M.btn('Ver blocks', '', { size: 'sm', icon: 'grid' }),
        body: body
      });
    }
  },
  {
    id: '35',
    group: 'Sistema',
    title: 'Tokens y blocks',
    doc: 'theming · blocks · directory',
    purpose: 'De dónde sale cada píxel: los 24 tokens de shadcn con el preset actual, los blocks que resuelven cada pantalla y cómo se compone el preset.',
    blocks: ['Theme tokens', 'Chart colors', 'Sidebar tokens', 'Blocks table'],
    render: function () {
      function tok(name, role) {
        return '<div class="token" title="--' + name + '"><div class="tsw" style="background:var(--' + name + ')"></div>' +
          '<div class="tinfo"><div class="tname">--' + name + '</div><div class="tval">' + role + '</div></div></div>';
      }
      var blocks = [
        ['dashboard-01', 'Dashboard', 'Inicio · KPIs + chart'],
        ['sidebar-07', 'Sidebar', 'shell del manager'],
        ['login-04', 'Login', 'acceso con marca'],
        ['data-table', 'Data Table', 'productos · ventas · equipo'],
        ['chart-area-interactive', 'Charts', 'ventas por hora · reportes'],
        ['command', 'Command', '⌘K · buscar producto'],
        ['dialog + sheet', 'Overlays', 'cobro · carrito POS · devolución'],
        ['input-otp', 'Input OTP', 'PIN de operador · kiosco PC'],
        ['empty + toast', 'Feedback', 'galería y avisos'],
        ['calendar', 'Calendar', 'eventos · preventas'],
        ['qr-menu', 'QR Menu', 'mesa · tienda · tarjeta A6'],
        ['tv-mode', 'TV layout', 'torneo · ranking a 3 m']
      ];
      var body =
        '<div class="pagegrid" style="grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);align-items:start;gap:12px">' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Tokens del preset actual</h3><p>Cambia estilo, base, tema o radio y vuelve a esta pantalla.</p></div>' +
            '<span class="badge badge-outline mono">' + APP.styleName(APP.state.style) + ' · ' + APP.baseName(APP.state.base) + ' · ' + APP.themeName(APP.state.theme) + '</span></div>' +
            '<div class="card-b" style="display:grid;gap:9px">' +
              '<div class="token-grid" style="grid-template-columns:repeat(6,1fr)">' +
                tok('background', 'superficie') + tok('foreground', 'texto') + tok('card', 'panel') + tok('card-foreground', 'texto panel') + tok('popover', 'overlays') + tok('muted', 'subfondo') +
                tok('primary', 'acción') + tok('primary-foreground', 'texto marca') + tok('secondary', 'apoyo') + tok('accent', 'hover') + tok('border', 'líneas') + tok('input', 'borde campo') +
                tok('ring', 'foco') + tok('destructive', 'peligro') + tok('chart-1', 'gráfico 1') + tok('chart-2', 'gráfico 2') + tok('chart-3', 'gráfico 3') + tok('chart-4', 'gráfico 4') +
                tok('chart-5', 'gráfico 5') + tok('sidebar', 'sidebar') + tok('sidebar-foreground', 'texto nav') + tok('sidebar-primary', 'activo') + tok('sidebar-accent', 'hover nav') + tok('sidebar-border', 'borde nav')
              '</div>' +
              '<div class="row small muted" style="gap:8px">' + M.ic('info') + ' 20 tokens base + estados <span class="mono">success/warning/info</span> agregados con el patrón oficial. El <span class="mono">--ring</span> viene del color base.</div>' +
            '</div></div>' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Blocks usados</h3><p>Se copian del registry, no se inventan.</p></div>' +
            '<span class="badge badge-outline">' + blocks.length + '</span></div>' +
            '<div class="card-b tight">' + M.table({
              head: ['Block', 'Categoría', 'Dónde'],
              rows: blocks.map(function (b) {
                return ['<span class="mono" style="font-size:10px">' + b[0] + '</span>', b[1], '<span class="muted">' + b[2] + '</span>'];
              })
            }) + '</div>' +
            '<div class="card-f"><span class="tiny muted grow">Los registries de comunidad se revisan antes de instalar.</span><span class="mono tiny">npx shadcn add</span></div>' +
          '</div>' +
        '</div>' +
        '<div class="pagegrid g3" style="gap:12px">' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Orden de resolución</h3></div></div>' +
            '<div class="card-b" style="display:grid;gap:6px">' +
              [['1', 'base color', 'neutros, bordes, ring'], ['2', 'tema', 'primary, chart, sidebar-primary'], ['3', 'estilo', 'geometría y densidad'], ['4', 'radio', 'escala --radius-*']].map(function (s) {
                return '<div class="row small"><span class="badge badge-secondary">' + s[0] + '</span><span class="mono" style="font-size:10px">' + s[1] + '</span><span class="grow"></span><span class="tiny muted">' + s[2] + '</span></div>';
              }).join('') +
            '</div></div>' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Escala de radio</h3></div></div>' +
            '<div class="card-b" style="display:grid;gap:5px">' +
              ['sm · 0,6×', 'md · 0,8×', 'lg · 1×', 'xl · 1,4×'].map(function (r) {
                return '<div class="row between small"><span class="mono" style="font-size:10px">--radius-' + r.split(' ')[0] + '</span><span class="muted">' + r.split('· ')[1] + '</span></div>';
              }).join('') +
              '<div class="tiny muted">Un solo <span class="mono">--radius</span> mueve toda la escala.</div>' +
            '</div></div>' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Estados agregados</h3></div></div>' +
            '<div class="card-b" style="display:grid;gap:7px">' +
              '<div class="row wrap" style="gap:5px">' + M.badge('ok', 'success') + M.badge('warn', 'warning') + M.badge('info', 'info') + M.badge('peligro', 'destructive') + '</div>' +
              '<div class="tiny muted">shadcn solo trae <span class="mono">destructive</span>. Storely agrega los otros tres para stock, DIAN y offline sin cambiar de significado entre paletas.</div>' +
            '</div></div>' +
        '</div>';

      return M.app({
        active: 'Componentes',
        title: 'Tokens y blocks',
        sub: 'La capa que hace que 8 estilos y 18 temas funcionen',
        actions: '<span class="badge badge-brand">' + APP.themeName(APP.state.theme) + '</span>' + M.btn('Personalizar', 'outline', { size: 'sm', icon: 'palette', attrs: 'data-open-customizer' }),
        body: body
      });
    }
  }
];
