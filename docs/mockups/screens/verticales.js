/* 24 Comandas · 25 Tienda pública · 26 Mesa QR · 27 PC kiosco · 28 TV torneo · 29 Buylist */
window.S_VERTICALES = [
  {
    id: '24',
    group: 'Verticales',
    title: 'Comandas · cocina',
    doc: 'doc 12 §6.39 · §6.57',
    purpose: 'Tablero por estado con el tiempo desde el envío, no desde la impresión. Los modificadores cambian precio y comanda; el KDS no toca caja.',
    blocks: ['Columns', 'Cards', 'Badge', 'Tabs', 'Button'],
    render: function () {
      function kcard(o) {
        return '<div class="kds-card"><div class="kh"><b>#' + o.id + '</b>' + M.badge(o.place, 'outline') +
          '<span class="timer' + (o.hot ? ' hot' : '') + '">' + o.timer + '</span></div>' +
          o.items.map(function (it) {
            return '<div class="kitem"><span class="q">' + it[0] + '×</span><span>' + it[1] + '</span></div>' +
              (it[2] ? '<div class="kmod">' + it[2] + '</div>' : '');
          }).join('') +
          '<div class="kfoot"><span class="tiny muted">' + o.by + '</span><span class="grow"></span>' +
          (o.action === 'start' ? M.btn('Empezar', 'outline', { size: 'sm' }) : M.btn('Listo', '', { size: 'sm', icon: 'check' })) + '</div></div>';
      }
      function col(title, tone, count, cards) {
        return '<div class="kds-col"><div class="kds-col-head"><span class="dot" style="background:var(--' + tone + ')"></span>' + title +
          '<span class="count">' + count + '</span></div><div class="kds-list">' + cards + '</div></div>';
      }
      var nuevo = kcard({ id: '483', place: 'Mesa 4', timer: '0:42', by: 'Enviada 19:23 · Ana', items: [['2', 'Gaseosa 400 ml'], ['1', 'Maní salado']], action: 'start' }) +
        kcard({ id: '484', place: 'Mostrador', timer: '1:10', by: 'Enviada 19:23 · Ana', items: [['2', 'Café americano'], ['1', 'Croissant', 'sin calentar · para llevar']], action: 'start' });
      var prep = kcard({ id: '480', place: 'Mesa 2', timer: '4:12', hot: true, by: 'Enviada 19:19 · Ana', items: [['2', 'Café americano', 'sin azúcar · doble shot'], ['1', 'Croissant']], action: 'done' }) +
        kcard({ id: '481', place: 'Barra', timer: '2:38', by: 'Enviada 19:21 · Ana', items: [['1', 'Gaseosa 400 ml', 'sin hielo'], ['1', 'Maní salado']], action: 'done' }) +
        kcard({ id: '479', place: 'Mesa 6', timer: '6:05', hot: true, by: 'Enviada 19:17 · Ana', items: [['3', 'Gaseosa 400 ml'], ['2', 'Café americano']], action: 'done' });
      var listo = kcard({ id: '477', place: 'Mesa 1', timer: '8:20', by: 'Lista 19:21 · barra', items: [['2', 'Café americano'], ['2', 'Gaseosa 400 ml']], action: 'done' }) +
        kcard({ id: '476', place: 'Mesa 3', timer: '9:04', by: 'Lista 19:18 · cocina', items: [['1', 'Tabla de quesos']], action: 'done' });

      return '<div class="kds">' +
        '<div class="kds-top"><div class="row" style="gap:8px"><mark style="width:25px;height:25px;border-radius:7px;background:var(--primary);color:var(--primary-foreground);display:grid;place-items:center;font-weight:800;font-size:11px">S</mark>' +
          '<div><b style="font-size:12px">Aurora Games</b><div class="tiny muted">Cocina y barra · Principal</div></div></div>' +
          '<div class="tabs" style="margin-left:10px"><button class="tab sel">Todos <span class="count">7</span></button><button class="tab">Cocina <span class="count">4</span></button><button class="tab">Barra <span class="count">3</span></button></div>' +
          '<div class="grow"></div><span class="badge badge-success"><span class="dot"></span>Agente conectado</span>' +
          '<span class="row small muted">' + M.ic('clock') + ' 19:24 · tiempo desde envío</span>' +
          M.btn('', 'outline', { size: 'sm', icon: 'refresh', iconOnly: true }) + '</div>' +
        '<div class="kds-board">' + col('Nuevo', 'info', '2', nuevo) + col('En preparación', 'warning', '3', prep) + col('Listo para entregar', 'success', '2', listo) + '</div>' +
        '<div style="padding:8px 16px;border-top:1px solid var(--border);display:flex;gap:14px;font-size:10.5px;color:var(--muted-foreground);background:var(--card)">' +
          '<span>' + M.ic('alert') + ' El rojo es &gt; 5 min desde el envío.</span>' +
          '<span>Sin talonarios ni gritos: el tablero es la fuente de verdad.</span>' +
          '<span class="grow"></span><span class="mono">TV torneo usa el mismo modo vista, sin sesión</span></div>' +
      '</div>';
    }
  },
  {
    id: '25',
    group: 'Verticales',
    title: 'Tienda pública',
    doc: 'doc 12 §8.62',
    purpose: 'Superficie de cliente, no shell admin. Vende el mismo inventario, avisa por WhatsApp y no es un e-commerce aparte.',
    blocks: ['Header', 'Hero', 'Card grid', 'Badge', 'Sheet', 'Button'],
    render: function () {
      var items = [
        { n: 'Charizard ex', m: 'Single · NM · EN · 151', p: '$420.000', b: 'Última', i: 'star' },
        { n: 'Sobre Surging Sparks', m: 'Sellado · 10 cartas', p: '$12.500', b: 'Stock 38', i: 'layers' },
        { n: 'Booster Box', m: 'Sellado · 36 sobres', p: '$289.000', b: 'Stock 3', i: 'box' },
        { n: 'Playmat Aurora', m: 'Accesorio · 60×35', p: '$89.000', b: 'Nuevo', i: 'grid' },
        { n: 'Café americano', m: 'Cafetería · 8 oz', p: '$6.500', b: '', i: 'coffee' },
        { n: 'FNM Draft', m: 'Evento · vie 19:00', p: '$25.000', b: '12/20', i: 'calendar' }
      ];
      var grid = '<div class="store-grid">' + items.map(function (x) {
        return '<div class="pcard"><div class="part">' + M.ic(x.i) + (x.b ? '<span class="badge badge-outline" style="background:var(--card)">' + x.b + '</span>' : '') + '</div>' +
          '<div class="pbody"><b>' + x.n + '</b><div class="pmeta">' + x.m + '</div>' +
          '<div class="prow"><span class="price">' + x.p + '</span><button class="add">' + M.ic('plus') + '</button></div></div></div>';
      }).join('') + '</div>';

      var body = '<div class="hero"><div><span class="badge badge-brand">' + M.ic('star') + ' Club Aurora · 2.480 pts</span>' +
        '<h2>Cartas, café y mesa para jugar.</h2><p>El catálogo real de la tienda: singles con condición, sellado, eventos con cupo y cafetería. Pides y recoges en mostrador.</p>' +
        '<div class="row" style="margin-top:12px">' + M.btn('Ver singles', '', { size: 'sm', icon: 'arrowRight' }) + M.btn('Eventos de la semana', 'outline', { size: 'sm', icon: 'calendar' }) + '</div></div>' +
        '<div class="hstats"><div class="hstat"><span class="grow muted">Singles</span><b>412</b></div>' +
          '<div class="hstat"><span class="grow muted">Eventos con cupo</span><b>3</b></div>' +
          '<div class="hstat"><span class="grow muted">Abierto hoy</span><b>10–20</b></div>' +
          '<div class="hstat"><span class="grow muted">Recogida</span><b>30 min</b></div></div></div>' +
        '<div class="chips" style="margin-top:12px"><span class="chip sel">Todos</span><span class="chip">Singles<span class="count">412</span></span><span class="chip">Sellado<span class="count">286</span></span><span class="chip">Accesorios<span class="count">194</span></span><span class="chip">Cafetería<span class="count">318</span></span><span class="chip">Eventos<span class="count">2</span></span></div>' +
        grid +
        '<div class="card" style="margin-top:12px"><div class="card-b tight row" style="gap:12px">' +
          '<span class="li-ico" style="background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic('calendar') + '</span>' +
          '<div class="grow"><b style="font-size:12px">FNM Draft · viernes 19:00</b><div class="small muted">12 de 20 cupos · inscripción $25.000 · premios en sobres</div></div>' +
          M.btn('Reservar cupo', 'outline', { size: 'sm' }) + '</div></div>';

      var cart = '<aside class="store-cart"><div class="sc-head">' + M.ic('cart') + ' Tu pedido <span class="badge badge-secondary" style="margin-left:auto">2</span></div>' +
        '<div class="sc-body">' +
          '<div class="sc-line"><div class="scm"><b>Sobre Surging Sparks</b><span>×2 · Sellado</span></div><span class="scp">$25.000</span></div>' +
          '<div class="sc-line"><div class="scm"><b>Gaseosa 400 ml</b><span>×1 · Cafetería</span></div><span class="scp">$5.500</span></div>' +
          '<div class="sep"></div>' +
          '<div class="trow"><span>Subtotal</span><span>$30.500</span></div>' +
          '<div class="trow total"><span>Total</span><span>$30.500</span></div>' +
          '<div class="tiny muted">No se cobra aquí: la caja confirma y descuenta stock.</div>' +
        '</div>' +
        '<div class="sc-foot">' + M.btn('Pedir por WhatsApp', '', { icon: 'message', cls: 'btn-block' }) +
          '<div class="row small muted" style="justify-content:center">' + M.ic('lock') + ' Retiro en tienda · 30 min</div></div>' +
        '</aside>';

      return '<div class="store">' + M.storeHead('catálogo') + '<div class="store-body"><div>' + body + '</div>' + cart + '</div>' +
        '<div style="padding:7px 26px;border-top:1px solid var(--border);display:flex;gap:14px;font-size:10px;color:var(--muted-foreground)">' +
          '<span>Cra 15 #93-47, Bogotá</span><span>Lun–Sáb 10:00–20:00</span><span>WhatsApp +57 300 555 0142</span>' +
          '<span class="grow"></span><span>Los datos de contacto no se muestran en el perfil público del jugador</span></div></div>';
    }
  },

  {
    id: '26',
    group: 'Verticales',
    title: 'Mesa · pedido QR',
    doc: 'doc 12 §6.40 · §6.58',
    purpose: 'El QR identifica el puesto, no autoriza. Pide sin instalar nada y la cocina recibe; solo funciona con la mesa abierta por el personal.',
    blocks: ['Phone frame', 'Sheet', 'Chips', 'Badge', 'Alert', 'QR'],
    render: function () {
      var menu = [
        ['Café americano', '8 oz · doble shot opcional', '$6.500', 'coffee'],
        ['Croissant', 'Horneado hoy · sin calentar', '$8.900', 'coffee'],
        ['Gaseosa 400 ml', 'Sin hielo disponible', '$5.500', 'coffee'],
        ['Tabla de quesos', 'Para 2 · frutos secos', '$18.000', 'coffee']
      ];
      var phone = '<div class="phone-frame"><div class="phone-screen">' +
        '<div class="phone-status"><span>19:24</span><span>Aurora · 5G</span></div>' +
        '<div style="padding:0 14px 8px;display:grid;gap:2px"><div class="row between"><b style="font-size:13px">Mesa 4</b><span class="badge badge-success"><span class="dot"></span>Abierta</span></div>' +
          '<div class="tiny muted">Pide y la barra lo recibe. Cobras al final en caja.</div></div>' +
        '<div class="phone-body">' +
          '<div class="chips" style="gap:4px"><span class="chip sel" style="height:24px;font-size:10px">Carta</span><span class="chip" style="height:24px;font-size:10px">Torneos</span><span class="chip" style="height:24px;font-size:10px">Premios</span></div>' +
          menu.map(function (m) {
            return '<div class="row" style="gap:8px;padding:7px 0;border-bottom:1px solid var(--border)">' +
              '<span class="li-ico" style="width:30px;height:30px;background:color-mix(in oklab, var(--primary) 10%, transparent);color:var(--primary)">' + M.ic(m[3]) + '</span>' +
              '<div class="grow"><b style="font-size:11px">' + m[0] + '</b><div class="tiny muted">' + m[1] + '</div></div>' +
              '<div style="text-align:right"><div class="mono" style="font-size:10.5px;font-weight:600">' + m[2] + '</div>' +
              '<button class="btn btn-outline btn-sm" style="height:20px;padding:0 6px;font-size:9.5px;margin-top:2px">' + M.ic('plus') + '</button></div></div>';
          }).join('') +
          '<div class="alert alert-info" style="padding:6px 8px;font-size:9.5px">' + M.ic('info') + '<div class="body">Modificadores: sin hielo, doble shot, sin azúcar. Cambian precio y comanda.</div></div>' +
        '</div>' +
        '<div class="phone-foot"><div class="row between small"><span class="muted">3 ítems · mesa 4</span><span class="mono">$21.900</span></div>' +
          M.btn('Enviar a la barra', '', { cls: 'btn-block', icon: 'arrowRight' }) +
          '<div class="tiny muted" style="text-align:center">Se carga a la cuenta de la mesa</div></div>' +
      '</div></div>';

      var card = '<div class="pagegrid" style="gap:12px">' +
        '<div class="card"><div class="card-b" style="display:grid;gap:6px">' +
          '<span class="badge badge-brand" style="justify-self:start">' + M.ic('qr') + ' Superficie de cliente</span>' +
          '<h2 style="font-size:26px;letter-spacing:-.035em;line-height:1.12;max-width:440px">Escanea, pide y sigue jugando.</h2>' +
          '<p class="small muted" style="max-width:440px">Sin instalar nada, sin crear cuenta. La mesa manda: el pedido entra a la misma comanda que cobra la caja.</p>' +
        '</div></div>' +
        '<div class="card"><div class="card-h"><div class="grow"><h3>Tarjeta A6 doblada</h3><p>Se imprime una vez por mesa. Papel blanco, tinta fija.</p></div><span class="badge badge-outline">A6</span></div>' +
          '<div class="card-b" style="display:flex;justify-content:center;padding:14px">' +
            '<div style="width:320px;background:#fff;color:#111;border-radius:8px;padding:16px 18px;display:grid;gap:8px;justify-items:center;text-align:center;box-shadow:0 3px 14px oklch(0 0 0 / .14)">' +
              '<div style="font-size:9px;letter-spacing:.18em;text-transform:uppercase;color:#666">Aurora Games · Principal</div>' +
              '<div style="font-size:22px;font-weight:800;letter-spacing:-.03em">Mesa 4</div>' +
              '<div style="background:#fff;padding:3px;border:1px solid #ddd;border-radius:4px">' + M.qr('mesa-4-aurora') + '</div>' +
              '<div style="font-size:10.5px;line-height:1.4;color:#333">Escanea para pedir café, snacks o ampliar tu tiempo de mesa.</div>' +
              '<div style="font-size:9px;color:#777;border-top:1px dashed #ccc;padding-top:6px;width:100%">Cra 15 #93-47 · Bogotá · WhatsApp 300 555 0142</div>' +
            '</div>' +
          '</div></div>' +
        '<div class="card"><div class="card-h"><div class="grow"><h3>Triple condición</h3><p>Un QR fotografiado desde la calle no pide.</p></div></div>' +
          '<div class="card-b" style="display:grid;gap:7px">' +
            [['users', 'Mesa abierta por el personal', 'El QR sin mesa abierta no muestra la carta.'],
             ['wifi', 'El teléfono está en el local', 'Se valida red o cercanía, nunca solo el escaneo.'],
             ['coffee', 'La barra confirma el primer pedido', 'Después la mesa puede repetir sin fricción.']].map(function (s) {
              return '<div class="row" style="gap:8px;align-items:flex-start"><span class="li-ico" style="background:color-mix(in oklab, var(--success) 13%, transparent);color:var(--success)">' + M.ic(s[0]) + '</span>' +
                '<div><b style="font-size:11.5px">' + s[1] + '</b><div class="tiny muted">' + s[2] + '</div></div></div>';
            }).join('') +
          '</div></div>' +
      '</div>';

      var right = '<div class="pagegrid" style="gap:12px">' +
        '<div class="card"><div class="card-h"><div class="grow"><h3>Pedido #483</h3><p>Mesa 4 · enviado 19:23 desde el QR</p></div><span class="badge badge-success">Barra</span></div>' +
          '<div class="card-b" style="display:grid;gap:6px">' +
            '<div class="row between small"><span>2× Café americano</span><span class="mono">$13.000</span></div>' +
            '<div class="row between small"><span>1× Croissant</span><span class="mono">$8.900</span></div>' +
            '<div class="tiny muted">Modificador: sin azúcar · doble shot</div>' +
            '<div class="sep"></div>' +
            '<div class="trow"><span>Cuenta de mesa</span><span>$21.900</span></div>' +
            '<div class="trow"><span>Cover del día</span><span>$12.000</span></div>' +
            '<div class="trow total"><span>Al cobrar</span><span>$33.900</span></div>' +
            '<div class="row" style="gap:6px;margin-top:3px">' + M.btn('Ver comanda', 'outline', { size: 'sm', cls: 'grow', icon: 'coffee' }) + M.btn('Cobrar mesa', '', { size: 'sm', icon: 'wallet' }) + '</div>' +
          '</div></div>' +
        '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
          '<div class="row small">' + M.ic('lock') + ' El QR identifica el puesto, no autoriza pagos</div>' +
          '<div class="row small">' + M.ic('clock') + ' Mesa sin actividad 90 min: la cierra la caja</div>' +
          '<div class="cnote">Si el cliente pide desde la calle, el pedido no entra: falta la mesa abierta y la confirmación de barra.</div>' +
        '</div></div>' +
      '</div>';

      return '<div class="store" style="background:var(--muted)">' +
        '<header class="store-head" style="background:var(--card)"><div class="logo"><mark>S</mark> Aurora Games</div>' +
          '<span class="badge badge-outline">Principal · Bogotá</span>' +
          '<div class="grow"></div><span class="row small muted">' + M.ic('clock') + ' Abierto · 10:00–20:00</span>' +
          '<span class="badge badge-success"><span class="dot"></span>Mesa 4 abierta por Ana</span></header>' +
        '<div style="flex:1;display:grid;grid-template-columns:300px minmax(0,1fr) 336px;gap:18px;padding:16px 24px;overflow:hidden;align-items:start">' +
          phone + card + right +
        '</div>' +
        '<div style="padding:7px 24px;border-top:1px solid var(--border);display:flex;gap:14px;font-size:10px;color:var(--muted-foreground);background:var(--card)">' +
          '<span>Sin app · sin cuenta · sin fila en la barra</span><span class="grow"></span><span class="mono">doc 12 §6.40 · triple condición</span></div>' +
      '</div>';
    }
  },

  {
    id: '27',
    group: 'Verticales',
    title: 'PC · kiosco y bloqueo',
    doc: 'doc 12 §6.41–43',
    purpose: 'Sin sesión no hay escritorio. El QR rota cada 90 s, el tiempo corre en el servidor y solo la caja cierra la sesión o la extiende.',
    blocks: ['Kiosco', 'QR', 'Input OTP', 'Badge', 'Cards'],
    render: function () {
      return '<div class="tv">' +
        '<div class="tv-top"><div class="row" style="gap:9px"><mark style="width:28px;height:28px;border-radius:8px;background:var(--chart-2);color:oklch(0.15 0 0);display:grid;place-items:center;font-weight:800;font-size:13px">S</mark>' +
          '<div><b style="font-size:13px">Aurora Games</b><div class="tiny muted">Sala PC · 4 puestos · Principal</div></div></div>' +
          '<span class="badge">' + M.ic('monitor') + ' PC 04</span>' +
          '<div class="grow"></div><span class="row small muted">' + M.ic('clock') + ' 19:24 · 38 min restantes</span>' +
          M.btn('Salir', 'ghost', { size: 'sm', icon: 'logout' }) + '</div>' +
        '<div class="tv-body" style="grid-template-columns:minmax(0,1.2fr) 380px;align-items:center">' +
          '<div style="display:grid;place-items:center;gap:0">' +
            '<div class="kiosk" style="width:660px">' +
              '<div class="kiosk-screen" style="height:420px;padding:26px;align-items:center;justify-content:center;text-align:center;gap:8px">' +
                '<div class="tiny" style="letter-spacing:.22em;text-transform:uppercase;opacity:.65">Aurora Games · sesión</div>' +
                '<h2 style="font-size:34px;letter-spacing:-.03em;margin-top:2px">Hola, Nico</h2>' +
                '<div style="font-size:13px;opacity:.75">PC 04 · empezó 18:44 · termina 20:02 · $5.333</div>' +
                '<div style="background:#fff;padding:5px;border-radius:8px;margin:6px 0">' + M.qr('pc-04-nico-1902') + '</div>' +
                '<div style="font-size:12.5px;max-width:380px;opacity:.85">Escanea para continuar la sesión o pide en caja para extender 1 h.</div>' +
                '<div class="pin-dots" style="margin-top:4px"><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div>' +
                '<div class="tiny" style="opacity:.6">PIN de 4 dígitos o QR · el invitado pide en caja</div>' +
              '</div>' +
            '</div>' +
            '<div class="kiosk-neck"></div><div class="kiosk-base"></div>' +
          '</div>' +
          '<div style="display:grid;gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Sesión en curso</h3><p>El reloj vive en el servidor, no en la máquina.</p></div><span class="badge">activa</span></div>' +
              '<div class="card-b" style="display:grid;gap:6px">' +
                '<div class="trow"><span>Jugador</span><span>Nico Salazar · Plata</span></div>' +
                '<div class="trow"><span>Tarifa</span><span>$8.000 / hora</span></div>' +
                '<div class="trow"><span>Consumido</span><span>$5.333</span></div>' +
                '<div class="trow"><span>Cierre</span><span>20:02</span></div>' +
                '<div class="row" style="gap:6px;margin-top:4px">' + M.btn('Extender 1 h', 'outline', { size: 'sm', cls: 'grow', icon: 'plus' }) + M.btn('Cerrar y cobrar', '', { size: 'sm', icon: 'wallet' }) + '</div>' +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Reglas de la sala</h3><p>Lo que el kiosco nunca permite.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:6px">' +
                '<div class="row small">' + M.ic('lock') + ' Sin sesión no hay escritorio</div>' +
                '<div class="row small">' + M.ic('refresh') + ' El QR del monitor rota cada 90 s</div>' +
                '<div class="row small">' + M.ic('wallet') + ' Solo la caja cierra o extiende</div>' +
                '<div class="row small">' + M.ic('users') + ' Invitado puede pedir y pagar en caja</div>' +
                '<div class="tiny muted">El invitado sin cuenta no suma puntos ni compite en el ranking.</div>' +
              '</div></div>' +
          '</div>' +
        '</div>' +
        '<div style="padding:10px 30px;border-top:1px solid oklch(1 0 0 / 12%);display:flex;gap:16px;font-size:10.5px;color:oklch(1 0 0 / 55%)">' +
          '<span>Foto del QR caducada: no sirve para abrir sesión</span><span class="grow"></span><span class="mono">doc 12 §6.41–43</span></div>' +
      '</div>';
    }
  },

  {
    id: '28',
    group: 'Verticales',
    title: 'TV torneo · en vivo',
    doc: 'doc 12 §6.35–36',
    purpose: 'Modo vista sin sesión para el televisor: rondas, mesa destacada y posiciones legibles a 3 metros. Se refresca solo; no es una pestaña más.',
    blocks: ['TV layout', 'Table', 'Badge', 'Timer', 'QR'],
    render: function () {
      var standings = [
        ['1', 'Camila Rojas', '3–0', '72%', '9'],
        ['2', 'Nico Salazar', '3–0', '66%', '9'],
        ['3', 'Jorge Méndez', '2–1', '71%', '6'],
        ['4', 'Laura Díaz', '2–1', '64%', '6'],
        ['5', 'Andrés Ruiz', '2–1', '58%', '6'],
        ['6', 'Sara Molina', '1–2', '61%', '3'],
        ['7', 'Diego Vargas', '1–2', '49%', '3'],
        ['8', 'Valentina Cruz', '1–2', '44%', '3']
      ];
      return '<div class="tv">' +
        '<div class="tv-top"><div class="row" style="gap:9px"><mark style="width:30px;height:30px;border-radius:8px;background:var(--chart-2);color:oklch(0.15 0 0);display:grid;place-items:center;font-weight:800;font-size:13px">S</mark>' +
          '<b style="font-size:15px">Aurora Games</b><span class="badge">FNM Draft · Standard</span></div>' +
          '<div class="grow"></div><div style="text-align:right"><div style="font-size:11px;opacity:.6;letter-spacing:.12em;text-transform:uppercase">Ronda</div><div class="mono" style="font-size:22px;font-weight:700;line-height:1">3 / 5</div></div>' +
          '<div class="badge" style="background:color-mix(in oklab, var(--chart-2) 22%, transparent);color:var(--chart-2)"><span class="dot"></span>EN VIVO · 19:42</div></div>' +
        '<div class="tv-body">' +
          '<div class="card"><div class="card-h" style="padding-bottom:4px"><div class="grow"><h2>Posiciones</h2><p class="muted">12 jugadores · 3 rondas jugadas · desempate por OMW%</p></div>' +
            '<span class="badge">' + M.ic('refresh') + ' auto 30 s</span></div>' +
            '<div class="card-b tight" style="padding-top:4px">' + M.table({
              head: ['#', 'Jugador', 'Récord', { label: 'OMW%', align: 'r' }, { label: 'Pts', align: 'r' }],
              rows: standings.map(function (s, i) {
                return {
                  cls: i === 0 ? 'selected' : '',
                  cells: [
                    '<span class="mono" style="font-size:16px;font-weight:700;color:' + (i < 2 ? 'var(--chart-2)' : 'inherit') + '">' + s[0] + '</span>',
                    '<b style="font-weight:600">' + s[1] + '</b>',
                    '<span class="mono">' + s[2] + '</span>',
                    { align: 'r', html: '<span class="mono">' + s[3] + '</span>' },
                    { align: 'r', html: '<span class="mono" style="font-weight:700">' + s[4] + '</span>' }
                  ]
                };
              })
            }) + '</div></div>' +

          '<div style="display:grid;gap:14px;align-content:start">' +
            '<div class="card"><div class="card-b" style="display:grid;gap:8px">' +
              '<div class="row between"><span class="badge">Mesa destacada</span><span class="mono" style="font-size:15px">Camera 2</span></div>' +
              '<div class="row between" style="align-items:flex-end"><div><div style="font-size:11px;opacity:.6">Mesa 3</div><b style="font-size:19px">Camila Rojas</b></div><span class="mono muted">vs</span><div style="text-align:right"><div style="font-size:11px;opacity:.6">Mesa 3</div><b style="font-size:19px">Nico Salazar</b></div></div>' +
              '<div class="sep"></div>' +
              '<div class="row between"><span style="font-size:12px;opacity:.7">Tiempo de ronda</span><span class="mono accent" style="font-size:28px;font-weight:700">12:40</span></div>' +
              '<div class="progress" style="background:oklch(1 0 0 / 12%)"><i style="width:63%;background:var(--chart-2)"></i></div>' +
              '<div class="tiny" style="opacity:.6">Mazo: Dimir Midrange vs Mono-Red</div>' +
            '</div></div>' +
            '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
              '<div class="row between"><b style="font-size:13px">Premios de hoy</b><span class="badge">20 cupos</span></div>' +
              '<div class="row between small"><span style="opacity:.75">1.º</span><span>Booster Box 151</span></div>' +
              '<div class="row between small"><span style="opacity:.75">2.º</span><span>12 sobres Surging Sparks</span></div>' +
              '<div class="row between small"><span style="opacity:.75">3.º–4.º</span><span>6 sobres + playmat</span></div>' +
              '<div class="sep"></div>' +
              '<div class="row between"><div><div style="font-size:12px;font-weight:600">Próximo: Commander Night</div><div class="tiny" style="opacity:.6">Sábado 19:00 · inscripción $15.000</div></div>' +
                '<div style="background:#fff;padding:3px;border-radius:4px">' + M.qr('commander-sabado') + '</div></div>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div style="padding:10px 30px;border-top:1px solid oklch(1 0 0 / 12%);display:flex;gap:16px;font-size:10.5px;color:oklch(1 0 0 / 55%)">' +
          '<span>El mismo modo vista sirve para el televisor del local y para la web, sin sesión.</span>' +
          '<span class="grow"></span><span class="mono">Chromecast / mini PC · legible a 3 m</span></div>' +
      '</div>';
    }
  },

  {
    id: '29',
    group: 'Verticales',
    title: 'Buylist · compra de singles',
    doc: 'doc 12 §6.37',
    purpose: 'Compra singles al cliente con tasación instantánea. Pagar en crédito de tienda cuesta menos margen y vuelve como venta.',
    blocks: ['Scanner', 'Data Table', 'Badge', 'Radio cards', 'Alert', 'Button'],
    render: function () {
      var cards = [
        ['Charizard ex · 151', 'SGL-151-006', 'NM · EN · Foil', '$420.000', '$300.000', 'success'],
        ['Ragavan, Nimble Pilferer', 'SGL-MH2-138', 'LP · EN', '$180.000', '$118.000', 'success'],
        ['Sheoldred, the Apocalypse', 'SGL-DMU-107', 'NM · EN', '$240.000', '$150.000', 'warning'],
        ['Mana Confluence', 'SGL-JOU-163', 'MP · EN', '$96.000', '$48.000', 'warning'],
        ['Sobre Paldean Fates', 'SEA-PAL-BST', 'Sellado', '$11.900', '—', 'secondary']
      ];
      var body =
        '<div class="pagegrid" style="grid-template-columns:minmax(0,1.42fr) 400px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-b tight"><div class="row wrap" style="gap:7px">' +
              '<div class="search" style="width:320px">' + M.ic('scanner') + '<input class="input" placeholder="Escanea el código del set o busca la carta…" readonly><kbd class="kbd">F2</kbd></div>' +
              '<select class="select" style="width:132px"><option>Condición: NM</option></select>' +
              '<select class="select" style="width:120px"><option>Idioma: EN</option></select>' +
              '<span class="grow"></span><span class="badge badge-brand">5 cartas</span>' +
            '</div></div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Compra #B-118</h3><p>Nico Salazar · #A-1120 · tasación contra precio de mercado</p></div>' +
              '<span class="badge badge-outline">borrador</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Carta', 'Condición', { label: 'Mercado', align: 'r' }, { label: 'Oferta', align: 'r' }, ''],
                rows: cards.map(function (c) {
                  return [
                    '<div class="cellmain">' + c[0] + '</div><div class="cellsub mono">' + c[1] + '</div>',
                    '<span class="small">' + c[2] + '</span>',
                    { align: 'r', html: '<span class="mono muted">' + c[3] + '</span>' },
                    { align: 'r', html: '<span class="mono" style="font-weight:600">' + c[4] + '</span>' },
                    M.btn('', 'ghost', { size: 'sm', icon: 'x', iconOnly: true })
                  ];
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">La oferta es 60–70% del mercado según condición y rotación.</span>' +
                M.btn('Agregar carta', 'outline', { size: 'sm', icon: 'plus' }) + '<span class="mono">4 cartas · $616.000</span></div>' +
            '</div>' +
            '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Cada carta entra como unidad con foto, costo y procedencia. No se carga 200 veces a mano: el escaneo propone condición y precio.</div></div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Cómo paga</h3><p>La misma tasación, dos salidas.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:9px">' +
                '<div class="preset-grid" style="grid-template-columns:1fr 1fr">' +
                  '<button class="preset-card"><div class="pname">Efectivo</div><div class="pmeta">$616.000</div><div class="tiny muted">Sale de caja hoy</div></button>' +
                  '<button class="preset-card sel"><div class="pname">Crédito tienda' + M.ic('check') + '</div><div class="pmeta">$739.200</div><div class="tiny muted">+20% · vuelve como venta</div></button>' +
                '</div>' +
                '<div class="sep"></div>' +
                '<div class="trow"><span>Oferta base</span><span>$616.000</span></div>' +
                '<div class="trow"><span>Bono crédito 20%</span><span>+$123.200</span></div>' +
                '<div class="trow total"><span>Acreditar</span><span>$739.200</span></div>' +
                '<div class="row between small"><span class="muted">Margen estimado al revender</span><span class="badge badge-success">38%</span></div>' +
                '<div class="tiny muted">El crédito no sale de la caja y regresa como compra. El efectivo sí afecta el arqueo.</div>' +
              '</div>' +
              '<div class="card-f">' + M.btn('Cancelar', 'ghost', { size: 'sm' }) + M.btn('Registrar compra', '', { size: 'sm', icon: 'check', cls: 'grow' }) + '</div>' +
            '</div>' +
            '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
              '<div class="row between small"><span class="muted">Cartas compradas hoy</span><span class="mono">14 · $1.840.000</span></div>' +
              '<div class="row between small"><span class="muted">En crédito</span><span class="mono">62%</span></div>' +
              M.meter(62, 'success') +
              '<div class="cnote">El crédito vuelve como venta y no descuadra la caja. Es la diferencia entre comprar y descapitalizarse.</div>' +
            '</div></div>' +
          '</div>' +
        '</div>';

      return M.app({
        active: 'Proveedores',
        title: 'Buylist',
        sub: 'Compra de singles al cliente · tasación y crédito de tienda',
        actions: M.btn('Historial', 'outline', { size: 'sm', icon: 'receipt' }) + M.btn('Nueva compra', '', { size: 'sm', icon: 'scanner' }),
        body: body
      });
    }
  }
];
