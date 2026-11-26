/* Helpers compartidos de los mockups. Se carga antes que las pantallas. */
(function () {
  var P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V21h14V9.8"/><path d="M9.5 21v-6h5v6"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 3h2l2.4 12.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L22 7H6"/>',
    box: '<path d="m21 8-9-5-9 5v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5"/><path d="M12 21v-8"/>',
    wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M16 15h2"/>',
    star: '<path d="m12 2.6 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.7 6.1 20.8l1.2-6.6L2.5 9.6l6.6-.9Z"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9 2 2 0 1 1-2.8 2.8 1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0 1.7 1.7 0 0 0-1.1-1.6 1.7 1.7 0 0 0-1.9.3 2 2 0 1 1-2.8-2.8 1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.6-1.1 1.7 1.7 0 0 0-.3-1.9 2 2 0 1 1 2.8-2.8 1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0 1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3 2 2 0 1 1 2.8 2.8 1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4 1.7 1.7 0 0 0-1.6 1Z"/>',
    search: '<circle cx="11" cy="11" r="7.5"/><path d="M21 21l-4.3-4.3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 17h10v4H7z"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 5.2a3.2 3.2 0 0 1 0 6.1"/><path d="M17.5 14.4A6 6 0 0 1 21 20"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 21h3"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    alert: '<path d="M12 3 2.5 20h19Z"/><path d="M12 9v5"/><path d="M12 17.2v.1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8v.1"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    filter: '<path d="M3 5h18l-7 8v6l-4 2v-8Z"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 21h16"/>',
    tag: '<path d="M20.6 13.4 12 22 2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8Z"/><circle cx="7" cy="7" r="1.2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0"/><path d="M5 12a10 10 0 0 1 14 0"/><path d="M8.5 15.5a4.5 4.5 0 0 1 7 0"/><path d="M12 19.5v.1"/>',
    monitor: '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    coffee: '<path d="M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z"/><path d="M17 10h2a3 3 0 0 1 0 6h-2"/><path d="M7 3v2M11 3v2M15 3v2"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14h1M14 20h3M20 18v3"/>',
    arrowRight: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16Z"/><path d="m14 6 4 4"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 14h10l1-14"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    scanner: '<path d="M4 8V5a1 1 0 0 1 1-1h3"/><path d="M20 8V5a1 1 0 0 0-1-1h-3"/><path d="M4 16v3a1 1 0 0 0 1 1h3"/><path d="M20 16v3a1 1 0 0 1-1 1h-3"/><path d="M4 12h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.6-1.7-1.7-1.7-3.2 0-1.1.9-1.8 2.1-1.8H16a5 5 0 0 0 5-5C21 5.6 17 3 12 3Z"/><circle cx="7.5" cy="10.5" r="1"/><circle cx="10" cy="6.8" r="1"/><circle cx="14.5" cy="7" r="1"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5Z"/><path d="m3 13 9 5 9-5"/><path d="m3 18 9 5 9-5"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    receipt: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2Z"/><path d="M9 8h6M9 12h6"/>',
    percent: '<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    message: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12Z"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    gift: '<rect x="3" y="8" width="18" height="13" rx="1"/><path d="M3 12h18M12 8v13"/><path d="M12 8C9 8 7.5 6.8 7.5 5A2.5 2.5 0 0 1 12 4a2.5 2.5 0 0 1 4.5 1C16.5 6.8 15 8 12 8Z"/>',
    truck: '<path d="M2 6h11v10H2z"/><path d="M13 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
    play: '<path d="M7 4l12 8-12 8Z"/>',
    flame: '<path d="M12 22c4 0 6-2.6 6-6 0-4-4-5-3-10-3 1-5 4-5 6.5C10 10 9 9 8 7c-1 2-2 4.2-2 7 0 4.5 2.4 8 6 8Z"/>',
    scissors: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><path d="M8 7.5 20 19M8 16.5 20 5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m17 6 2 2"/><path d="m14 9 2 2"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
    building: '<path d="M4 21V4h10v17"/><path d="M14 9h6v12"/><path d="M8 8h2M8 12h2M8 16h2M17 13h1M17 17h1"/><path d="M2 21h20"/>',
    shield: '<path d="M12 22s8-3.6 8-10V5.5L12 2 4 5.5V12c0 6.4 8 10 8 10Z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>'
  };

  function ic(name, cls) {
    var path = P[name] || P.info;
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
  }

  function btn(label, variant, o) {
    o = o || {};
    var cls = 'btn' + (variant ? ' btn-' + variant : '') + (o.size ? ' btn-' + o.size : '') + (o.iconOnly ? ' btn-icon' : '') + (o.cls ? ' ' + o.cls : '');
    return '<button class="' + cls + '"' + (o.attrs || '') + '>' +
      (o.icon ? ic(o.icon) : '') + (label || '') +
      (o.kbd ? '<kbd class="kbd">' + o.kbd + '</kbd>' : '') + '</button>';
  }

  function badge(label, tone, icon) {
    return '<span class="badge badge-' + (tone || 'secondary') + '">' + (icon ? ic(icon) : '') + label + '</span>';
  }

  function kpi(o) {
    var d = o.delta || '';
    var tone = o.tone || (d.indexOf('-') === 0 ? 'down' : 'up');
    return '<div class="card"><div class="card-b"><div class="metric">' +
      '<div class="mlabel">' + (o.icon ? ic(o.icon) : '') + o.label + '</div>' +
      '<div class="mvalue">' + o.value + '</div>' +
      '<div class="mdelta ' + tone + '">' + (tone === 'up' ? ic('arrowUpRight') : '') + d + (o.note ? ' <span class="neutral" style="font-weight:500">' + o.note + '</span>' : '') + '</div>' +
      '</div></div></div>';
  }

  function card(o) {
    return '<div class="card ' + (o.cls || '') + '">' +
      (o.title || o.actions ? '<div class="card-h"><div class="grow"><h3>' + o.title + '</h3>' +
        (o.desc ? '<p>' + o.desc + '</p>' : '') + '</div>' + (o.actions || '') + '</div>' : '') +
      '<div class="card-b ' + (o.bodyCls || '') + '">' + o.body + '</div>' +
      (o.foot ? '<div class="card-f">' + o.foot + '</div>' : '') + '</div>';
  }

  function field(o) {
    return '<div class="field">' + (o.label ? '<label class="label">' + o.label + '</label>' : '') +
      o.control + (o.hint ? '<div class="hint">' + o.hint + '</div>' : '') + '</div>';
  }

  function table(o) {
    var head = '<tr>' + o.head.map(function (h, i) {
      var c = typeof h === 'string' ? h : h.label;
      var cls = typeof h === 'object' && h.align ? ' class="' + h.align + '"' : '';
      return '<th' + cls + '>' + c + '</th>';
    }).join('') + '</tr>';
    var body = o.rows.map(function (r) {
      var cls = r.cls ? ' class="' + r.cls + '"' : '';
      var cells = (r.cells || r).map(function (c) {
        var align = (typeof c === 'object' && c.align) ? ' class="' + c.align + '"' : '';
        return '<td' + align + '>' + (typeof c === 'object' ? c.html : c) + '</td>';
      }).join('');
      return '<tr' + cls + '>' + cells + '</tr>';
    }).join('');
    return '<div class="tablewrap ' + (o.cls || '') + '"><table class="table"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
  }

  function meter(pct, tone) {
    var color = tone === 'warning' ? 'var(--warning)' : tone === 'destructive' ? 'var(--destructive)' : tone === 'success' ? 'var(--success)' : 'var(--primary)';
    return '<div class="progress sm"><i style="width:' + Math.max(2, Math.min(100, pct)) + '%;background:' + color + '"></i></div>';
  }

  function avatar(name, cls) {
    var ini = (name || '?').split(' ').map(function (x) { return x[0]; }).slice(0, 2).join('').toUpperCase();
    return '<span class="avatar ' + (cls || '') + '">' + ini + '</span>';
  }

  function area(id, values, o) {
    o = o || {};
    var W = 600, H = 150, max = Math.max.apply(null, values) * 1.16, min = Math.min.apply(null, values) * 0.55;
    var n = values.length;
    var pts = values.map(function (v, i) {
      return [i / (n - 1) * W, H - (v - min) / (max - min) * H];
    });
    var d = 'M' + pts[0][0].toFixed(1) + ',' + pts[0][1].toFixed(1);
    for (var i = 1; i < n; i++) {
      var xc = (pts[i - 1][0] + pts[i][0]) / 2;
      d += ' C' + xc.toFixed(1) + ',' + pts[i - 1][1].toFixed(1) + ' ' + xc.toFixed(1) + ',' + pts[i][1].toFixed(1) + ' ' + pts[i][0].toFixed(1) + ',' + pts[i][1].toFixed(1);
    }
    var areaD = d + ' L' + W + ',' + H + ' L0,' + H + ' Z';
    var grid = [0.25, 0.5, 0.75].map(function (g) {
      return '<line x1="0" y1="' + (H * g) + '" x2="' + W + '" y2="' + (H * g) + '" stroke="var(--border)" stroke-dasharray="3 5" stroke-width="1"/>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="var(--chart-1)" stop-opacity=".38"/>' +
      '<stop offset="1" stop-color="var(--chart-1)" stop-opacity="0"/></linearGradient></defs>' +
      grid +
      '<path d="' + areaD + '" fill="url(#' + id + ')"/>' +
      '<path d="' + d + '" fill="none" stroke="var(--chart-1)" stroke-width="2.2" stroke-linecap="round"/>' +
      (o.mark !== undefined ? '<circle cx="' + pts[o.mark][0] + '" cy="' + pts[o.mark][1] + '" r="4" fill="var(--chart-2)" stroke="var(--card)" stroke-width="2"/>' : '') +
      '</svg>';
  }

  function qr(seed) {
    var n = 21, s = 0, out = '';
    for (var i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0;
    function rnd(x, y) { var h = (x * 73856093) ^ (y * 19349663) ^ s; h = (h * 2654435761) >>> 0; return (h >>> 8) & 1; }
    function finder(x, y) {
      var boxes = [[0, 0], [n - 7, 0], [0, n - 7]];
      for (var i = 0; i < boxes.length; i++) {
        var bx = boxes[i][0], by = boxes[i][1];
        if (x >= bx && x < bx + 7 && y >= by && y < by + 7) {
          var dx = x - bx, dy = y - by;
          var ring = dx === 0 || dy === 0 || dx === 6 || dy === 6;
          var core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
          return ring || core ? 1 : 0;
        }
      }
      return -1;
    }
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        var f = finder(x, y);
        var on = f === -1 ? rnd(x, y) : f;
        if (on) out += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="#111"/>';
      }
    }
    return '<svg viewBox="0 0 21 21" width="72" height="72" style="background:#fff;padding:3px;border-radius:4px">' + out + '</svg>';
  }

  function ticket(o) {
    o = o || {};
    return '<div class="ticket' + (o.compact ? ' compact' : '') + '">' +
      '<h4>Aurora Games</h4>' +
      '<div class="c">NIT 901.555.014-2 · Principal</div>' +
      '<div class="c">Cra 15 #93-47, Bogotá · 300 555 0142</div>' +
      '<hr>' +
      '<table>' +
      '<tr><td>Cover mesa 4</td><td class="r">12.000</td></tr>' +
      '<tr><td>Sobre Surging Sparks ×2</td><td class="r">25.000</td></tr>' +
      '<tr><td>Gaseosa</td><td class="r">5.500</td></tr>' +
      '<tr><td>Maní</td><td class="r">3.500</td></tr>' +
      '</table><hr>' +
      '<table>' +
      '<tr><td>Subtotal</td><td class="r">38.655</td></tr>' +
      '<tr><td>IVA 19% incluido</td><td class="r">7.345</td></tr>' +
      '<tr><td>Descuento</td><td class="r">0</td></tr>' +
      '<tr class="tot"><td>TOTAL</td><td class="r">$46.000</td></tr>' +
      '</table><hr>' +
      (o.compact ? '' : '<table>' +
      '<tr><td>Efectivo</td><td class="r">30.000</td></tr>' +
      '<tr><td>Tarjeta</td><td class="r">16.000</td></tr>' +
      '<tr><td>Cambio</td><td class="r">0</td></tr>' +
      '</table><hr>') +
      '<div class="c">' + (o.footer || 'Gracias por jugar aquí · Caja 01') + '</div>' +
      '<div class="c">Turno #482 · Ana · 19:24</div>' +
      (o.qr === false ? '' : '<div class="c" style="margin-top:6px">' + qr('aurora-482-46000') + '</div>') +
      '</div>';
  }

  var NAV = [
    { group: 'Operación', items: [['Inicio', 'home'], ['POS venta', 'cart'], ['Mesas y PCs', 'monitor'], ['Reportes', 'chart'], ['Productos', 'box'], ['Inventario', 'layers'], ['Cierre de caja', 'wallet']] },
    { group: 'Gestión', items: [['Ventas', 'receipt'], ['Proveedores', 'truck'], ['Clientes', 'users'], ['Equipo', 'key']] },
    { group: 'Comunidad', items: [['Club', 'star']] },
    { group: 'Verticales', items: [['Comandas', 'coffee'], ['Tienda pública', 'tag']] },
    { group: 'Sistema', items: [['Agente', 'printer'], ['Ajustes', 'settings'], ['Apariencia', 'palette'], ['Componentes', 'grid']] }
  ];

  function side(active, links) {
    links = links || NAV;
    var html = '<aside class="app-side">' +
      '<div class="side-brand"><mark>S</mark><div><b>Storely</b><span>Aurora Games</span></div></div>' +
      '<div class="side-switch">' + avatar('Aurora Games', 'brand') +
      '<div class="grow"><b>Principal · Caja 01</b><span>Abierta · turno #482</span></div>' + ic('chevronDown') + '</div>' +
      '<div class="side-menu">';
    links.forEach(function (g) {
      html += '<div class="side-group">' + g.group + '</div>';
      g.items.forEach(function (it) {
        html += '<a class="side-link' + (it[0] === active ? ' on' : '') + '">' + ic(it[1]) + '<span>' + it[0] + '</span>' +
          (it[2] ? '<span class="tail">' + it[2] + '</span>' : '') + '</a>';
      });
    });
    html += '</div><div class="side-foot">' + avatar('Ana Restrepo', 'brand') +
      '<div class="grow"><b>Ana Restrepo</b><span>Dueña · todo</span></div>' + btn('', 'ghost', { icon: 'logout', size: 'sm', iconOnly: true }) + '</div></aside>';
    return html;
  }

  function app(o) {
    return '<div class="app">' + side(o.active) +
      '<div class="app-main"><div class="app-header"><div><h1>' + o.title + '</h1>' +
      (o.sub ? '<div class="sub">' + o.sub + '</div>' : '') + '</div>' +
      '<div class="hactions">' + (o.actions || '') + '</div></div>' +
      '<div class="app-body ' + (o.bodyCls || '') + '">' + o.body + '</div></div></div>';
  }

  function posTop() {
    return '<div class="pos-top">' +
      '<div class="brandline"><mark>S</mark><div><b style="font-size:12px">Aurora Games</b><div class="meta">Principal · Caja 01</div></div></div>' +
      '<span class="badge badge-success"><span class="dot"></span>Caja abierta · #482</span>' +
      '<div class="search grow" style="max-width:360px">' + ic('search') + '<input class="input" placeholder="Producto, SKU o escanear…" readonly><kbd class="kbd">F2</kbd></div>' +
      '<div class="quick">' +
      '<span class="row" style="gap:4px;color:var(--success)">' + ic('printer') + ' Lista</span>' +
      '<span class="row" style="gap:4px">' + ic('clock') + ' 19:24</span>' +
      '<span class="row" style="gap:5px"><span class="avatar" style="width:22px;height:22px;font-size:9px">AR</span> Ana</span>' +
      btn('Bloquear', 'outline', { size: 'sm', icon: 'lock' }) + '</div></div>';
  }

  function storeHead(active) {
    return '<header class="store-head"><div class="logo"><mark>S</mark> Aurora Games</div>' +
      '<nav><a class="' + (active === 'catálogo' ? 'on' : '') + '">Catálogo</a><a class="' + (active === 'eventos' ? 'on' : '') + '">Eventos</a><a>Premios</a><a>Reservas</a></nav>' +
      '<div class="grow"></div><span class="badge badge-outline">' + ic('clock') + ' Abierto · 10:00–20:00</span>' +
      btn('Carrito (2)', '', { size: 'sm', icon: 'cart' }) + '</header>';
  }

  function note(text) {
    return '<div class="cnote">' + text + '</div>';
  }

  window.M = {
    ic: ic, btn: btn, badge: badge, kpi: kpi, card: card, field: field, table: table,
    meter: meter, avatar: avatar, area: area, qr: qr, ticket: ticket, side: side,
    app: app, posTop: posTop, storeHead: storeHead, note: note
  };
})();
