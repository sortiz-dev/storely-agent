/* 22 Club · ficha cliente · 23 Club · programa y salud */
window.S_COMUNIDAD = [
  {
    id: '22',
    group: 'Comunidad',
    title: 'Club · ficha cliente',
    doc: 'doc 12 §5.31–33',
    purpose: 'Memoria de mostrador con permiso: qué gasta, qué juega, qué debe y cuántos puntos tiene. El canje ocurre en el POS, no en otra app.',
    blocks: ['Avatar', 'Card', 'Progress', 'Timeline', 'Badge', 'QR', 'Button'],
    render: function () {
      var timeline = [
        ['Compra #1482', '+38', 'Hoy 18:40 · Booster Box + gaseosa', 'success'],
        ['FNM Draft', '+50', 'Vie 14 · ronda cerrada, 3–1', 'success'],
        ['Canje', '−500', 'Ticket #1466 · sobre + cover + gaseosa', 'destructive'],
        ['Buylist · crédito', '+120', '12 nov · 4 singles NM', 'success'],
        ['Compra #1401', '+289', '08 nov · Booster Box', 'success']
      ];
      var rewards = [
        ['Sobre estándar', 500, '12 disponibles'],
        ['Cover + gaseosa', 700, '6 disponibles'],
        ['Entrada evento', 1500, '20 cupos'],
        ['Bloqueo PC 2 h', 2400, '4 PCs']
      ];
      var body =
        '<div class="pagegrid" style="grid-template-columns:330px minmax(0,1fr) 300px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div style="border-radius:var(--radius-xl);padding:15px;background:linear-gradient(140deg, var(--primary), var(--chart-2));color:var(--primary-foreground);display:grid;gap:10px;box-shadow:var(--shadow-card)">' +
              '<div class="row between"><div class="row" style="gap:6px;font-weight:750;letter-spacing:-.02em">' + M.ic('star') + ' Aurora Club</div>' +
                '<span class="badge" style="background:color-mix(in oklab, var(--primary-foreground) 18%, transparent);color:var(--primary-foreground)">ORO</span></div>' +
              '<div class="row" style="gap:12px;align-items:flex-start">' +
                '<div class="grow"><div style="font-size:9.5px;opacity:.75;letter-spacing:.08em;text-transform:uppercase">Puntos disponibles</div>' +
                  '<div style="font-size:30px;font-weight:800;letter-spacing:-.04em;line-height:1.1" class="mono">2.480</div>' +
                  '<div style="font-size:10px;opacity:.8;margin-top:2px">Camila Rojas · #A-1042</div></div>' +
                '<div style="background:#fff;border-radius:6px;padding:2px">' + M.qr('A-1042-camila') + '</div>' +
              '</div>' +
              '<div><div class="row between" style="font-size:9.5px;opacity:.85;margin-bottom:4px"><span>Platino</span><span>2.480 / 4.000</span></div>' +
                '<div class="progress" style="background:color-mix(in oklab, var(--primary-foreground) 22%, transparent)"><i style="width:62%;background:var(--primary-foreground)"></i></div>' +
                '<div style="font-size:9.5px;opacity:.8;margin-top:4px">Faltan 1.520 · multiplicador Oro 1,3×</div></div>' +
            '</div>' +
            M.card({ title: 'Resumen 12 meses', desc: 'Base: venta neta sin IVA ni propina',
              body: '<div style="display:grid;gap:7px">' +
                '<div class="trow"><span>Gasto acumulado</span><span>$1.842.000</span></div>' +
                '<div class="trow"><span>Tickets</span><span>41</span></div>' +
                '<div class="trow"><span>Ticket promedio</span><span>$44.926</span></div>' +
                '<div class="trow"><span>Juega</span><span>Modern · Commander</span></div>' +
                '<div class="trow"><span>Última visita</span><span>Hoy 18:40</span></div>' +
              '</div>' +
              '<div class="sep" style="margin:10px 0"></div>' +
              '<div class="row between small"><span class="muted">WhatsApp aceptado</span><span class="badge badge-success">Sí</span></div>' +
              '<div class="row between small" style="margin-top:5px"><span class="muted">Fiado</span><span class="badge badge-outline">Sin deuda</span></div>'
            }) +
          '</div>' +

          '<div class="card"><div class="card-h"><div class="grow"><h3>Puntos y actividad</h3><p>Cada movimiento queda atado a un ticket o a un evento.</p></div>' +
            '<span class="badge badge-success">+497 este mes</span></div>' +
            '<div class="card-b" style="display:grid;gap:0">' +
              timeline.map(function (t) {
                return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + t[3] + ') 13%, transparent);color:var(--' + t[3] + ')">' + M.ic(t[3] === 'success' ? 'plus' : 'minus') + '</span>' +
                  '<div class="li-main"><b>' + t[0] + '</b><p>' + t[2] + '</p></div>' +
                  '<span class="mono" style="font-weight:700;color:var(--' + t[3] + ')">' + t[1] + ' pts</span></div>';
              }).join('') +
              '<div class="alert alert-info" style="margin-top:10px">' + M.ic('clock') + '<div class="body">Vencen 12 meses después de emitidos. Canje mayor a 2.000 puntos pide <b>PIN de manager</b>.</div></div>' +
            '</div>' +
            '<div class="card-f"><span class="small muted grow">Emitidos 184.200 · canjeados 62.400 (34%)</span>' +
              M.btn('Ajustar puntos', 'outline', { size: 'sm', icon: 'edit' }) + M.btn('Nueva venta', '', { size: 'sm', icon: 'cart' }) + '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            M.card({ title: 'Recompensas', desc: 'Solo existencias reales',
              body: '<div class="pagegrid g2" style="gap:8px">' + rewards.map(function (r) {
                var can = 2480 >= r[1];
                return '<div style="border:1px solid var(--border);border-radius:var(--radius-md);padding:9px;display:grid;gap:5px">' +
                  '<div class="row" style="gap:6px"><span class="li-ico" style="width:22px;height:22px;background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic('gift') + '</span>' +
                  '<b style="font-size:10.5px;line-height:1.2">' + r[0] + '</b></div>' +
                  '<div class="mono" style="font-size:11px;font-weight:600">' + r[1].toLocaleString('es-CO') + ' pts</div>' +
                  '<div class="tiny muted">' + r[2] + '</div>' +
                  '<button class="btn btn-outline btn-sm" style="width:100%;height:24px;font-size:10px" ' + (can ? '' : 'disabled') + '>' + (can ? 'Canjear' : 'Faltan ' + (r[1] - 2480)) + '</button></div>';
              }).join('') + '</div>' +
              '<div class="cnote">El catálogo se comparte por WhatsApp; es lo que le da valor a los puntos.</div>'
            }) +
            '<div class="card"><div class="card-b" style="display:grid;gap:8px">' +
              '<div class="row between"><span class="small muted">Pasivo del programa</span><span class="mono">$1.218.000</span></div>' +
              '<div class="row between"><span class="small muted">Nivel</span><span class="badge badge-brand">Oro · 1,3×</span></div>' +
              '<div class="row between"><span class="small muted">Vencen en 30 días</span><span class="mono">120 pts</span></div>' +
              '<div class="sep"></div><div class="tiny muted">Reglas en settings de empresa. El POS obedece; no hay cálculo en el cliente.</div>' +
            '</div></div>' +
          '</div>' +
        '</div>';

      return M.app({
        active: 'Club',
        title: 'Camila Rojas',
        sub: 'Oro · #A-1042 · cliente desde mar 2024 · +57 311 555 0198',
        actions: M.badge('Nivel Oro', 'warning') + M.btn('Historial', 'outline', { size: 'sm', icon: 'receipt' }) + M.btn('WhatsApp', '', { size: 'sm', icon: 'message' }),
        body: body
      });
    }
  },

  {
    id: '23',
    group: 'Comunidad',
    title: 'Club · programa y salud',
    doc: 'doc 12 §5.32–33',
    purpose: 'Las reglas viven en settings y el POS obedece. El pasivo, los vencimientos y el canje se miran como plata, no como puntos bonitos.',
    blocks: ['KPI cards', 'Switch', 'Input', 'Table', 'Progress', 'Alert'],
    render: function () {
      var rules = [
        ['Acumulación', '1 punto por cada $1.000', 'Sobre venta neta, sin IVA ni propina.', 1],
        ['Eventos', '+50 puntos al cerrar ronda', 'Solo si el jugador está inscrito y llegó.', 1],
        ['Buylist', '+20% si es crédito tienda', 'El crédito vuelve como venta, no como efectivo.', 1],
        ['Cover y alquiler', 'No acumulan', 'El cover es tarifa de espacio, no mercancía.', 0],
        ['Canje alto', 'PIN de manager desde 2.000 pts', 'Evita canjes de una cuenta prestada.', 1],
        ['Vencimiento', '12 meses desde el movimiento', 'Aviso 30 días antes por WhatsApp.', 1]
      ];
      var levels = [
        ['Bronce', '$0', '1,0×', '198', 'success'],
        ['Plata', '$600.000', '1,2×', '142', 'info'],
        ['Oro', '$1.800.000', '1,3×', '61', 'warning'],
        ['Platino', '$4.000.000', '1,5×', '11', 'brand']
      ];
      var body =
        '<div class="pagegrid g4">' +
          M.kpi({ label: 'Socios activos', value: '412', delta: '+18 este mes', icon: 'users' }) +
          M.kpi({ label: 'Puntos emitidos', value: '184.200', delta: '+8.400 este mes', icon: 'star' }) +
          M.kpi({ label: 'Pasivo del programa', value: '$1.218.000', delta: '121.800 pts × $10', tone: 'neutral', icon: 'wallet' }) +
          M.kpi({ label: 'Tasa de canje', value: '34%', delta: '62.400 canjeados', icon: 'gift' }) +
        '</div>' +
        '<div class="pagegrid" style="grid-template-columns:minmax(0,1.3fr) 390px;align-items:start">' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Reglas del programa</h3><p class="mono">companies.loyalty_rules · solo dueña</p></div>' +
            '<span class="badge badge-brand">Aurora Club</span></div>' +
            '<div class="card-b" style="display:grid;gap:0">' +
              rules.map(function (r) {
                return '<div class="list-item" style="padding:9px 0"><div class="li-main"><b>' + r[0] + ' <span class="muted" style="font-weight:500">· ' + r[1] + '</span></b><p>' + r[2] + '</p></div>' +
                  '<button class="switch" aria-checked="' + (r[3] ? 'true' : 'false') + '"></button></div>';
              }).join('') +
              '<div class="cnote">Cambiar una regla no recalcula puntos históricos. Aplica desde el siguiente ticket.</div>' +
            '</div>' +
            '<div class="card-f"><span class="small muted grow">El POS lee estas reglas; nunca calcula fidelidad en el navegador.</span>' + M.btn('Ver vitrina pública', 'outline', { size: 'sm', icon: 'tag' }) + '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Niveles por gasto 12 m</h3><p>Suben solos; no se piden a mano.</p></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Nivel', { label: 'Desde', align: 'r' }, { label: 'Mult.', align: 'r' }, { label: 'Socios', align: 'r' }],
                rows: levels.map(function (l) {
                  return [M.badge(l[0], l[4]), { align: 'r', html: '<span class="mono tiny">' + l[1] + '</span>' }, { align: 'r', html: '<span class="mono">' + l[2] + '</span>' }, { align: 'r', html: '<span class="mono">' + l[3] + '</span>' }];
                })
              }) + '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Salud del programa</h3><p>Lo que hay que mirar cada mes.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:9px">' +
                '<div><div class="row between small" style="margin-bottom:3px"><span class="muted">Canje sobre emitido</span><span class="mono">34%</span></div>' + M.meter(34) + '</div>' +
                '<div><div class="row between small" style="margin-bottom:3px"><span class="muted">Puntos vencidos</span><span class="mono">8.100</span></div>' + M.meter(22, 'warning') + '</div>' +
                '<div class="row between small"><span class="muted">Vencen en 30 días</span><span class="mono">12.400 pts</span></div>' +
                '<div class="row between small"><span class="muted">Canjes del mes</span><span class="mono">38 · $684.000</span></div>' +
                '<div class="cnote">Pasivo alto + canje bajo = premios que no emocionan. Se corrige el catálogo, no la regla de puntos.</div>' +
              '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="card"><div class="card-b row wrap" style="gap:18px">' +
          '<div style="flex:1;min-width:180px"><div class="tiny muted">Más canjeado</div><b style="font-size:12px">Sobre estándar</b><div class="tiny muted">18 canjes · 500 pts</div></div>' +
          '<div style="flex:1;min-width:180px"><div class="tiny muted">Premios sin stock</div><b style="font-size:12px">Booster Box 151</b><div class="tiny muted">Oculto hasta reponer</div></div>' +
          '<div style="flex:1;min-width:180px"><div class="tiny muted">Regla que no se toca</div><b style="font-size:12px">Base sin IVA ni propina</b><div class="tiny muted">Canje alto pide PIN de manager</div></div>' +
          '<div class="tiny muted" style="max-width:230px">El canje descuenta inventario y kardex, igual que una venta.</div>' +
        '</div></div>';

      return M.app({
        active: 'Club',
        title: 'Programa del club',
        sub: 'Aurora Club · 412 socios · reglas del tenant · pasivo $1.218.000',
        actions: M.btn('Exportar socios', 'outline', { size: 'sm', icon: 'download' }) + M.btn('Guardar reglas', '', { size: 'sm', icon: 'check' }),
        body: body
      });
    }
  }
];
