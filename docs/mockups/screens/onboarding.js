/* 03 Negocio · 04 Sucursal · 05 Packs · 06 Equipo · 07 Importar · 08 Todo listo */
(function () {
  var SW = {
    emerald: ['oklch(0.596 0.145 163.225)', 'oklch(0.508 0.118 165.612)', 'oklch(0.845 0.143 164.978)'],
    neutral: ['oklch(0.269 0 0)', 'oklch(0.439 0 0)', 'oklch(0.87 0 0)'],
    indigo: ['oklch(0.511 0.262 276.966)', 'oklch(0.457 0.24 277.023)', 'oklch(0.785 0.115 274.713)'],
    rose: ['oklch(0.586 0.253 17.585)', 'oklch(0.514 0.222 16.935)', 'oklch(0.81 0.117 11.638)'],
    amber: ['oklch(0.666 0.179 58.318)', 'oklch(0.555 0.163 48.998)', 'oklch(0.879 0.169 91.605)'],
    teal: ['oklch(0.6 0.118 184.704)', 'oklch(0.511 0.096 186.391)', 'oklch(0.855 0.138 181.071)']
  };
  var STEPS = ['Negocio', 'Sucursal', 'Packs', 'Equipo', 'Catálogo'];

  function shell(step, body, footer) {
    return '<div class="app"><div class="app-main">' +
      '<div class="app-header" style="min-height:60px"><div class="side-brand" style="padding:0"><mark>S</mark><div><b>Storely</b><span>Nuevo negocio</span></div></div>' +
        '<div class="stepper" style="margin-left:22px">' + STEPS.map(function (name, i) {
          var n = i + 1;
          var cls = n < step ? 'done' : n === step ? 'on' : '';
          return '<div class="step ' + cls + '"><i>' + (n < step ? M.ic('check') : n) + '</i><span>' + name + '</span></div>' +
            (i < STEPS.length - 1 ? '<div class="step-line"></div>' : '');
        }).join('') + '</div>' +
        '<div class="hactions">' + M.btn('Guardar y salir', 'ghost', { size: 'sm' }) + '</div></div>' +
      '<div class="app-body" style="padding:16px 22px">' + body + '</div>' +
      '<div style="padding:9px 22px;border-top:1px solid var(--border);display:flex;align-items:center;gap:10px;font-size:11px;color:var(--muted-foreground)">' +
        footer + '<span class="grow"></span><span class="mono">Paso ' + Math.min(step, 5) + '/5</span></div>' +
      '</div></div>';
  }

  function numStep(n) {
    return '<div class="row" style="gap:4px"><button class="btn btn-outline btn-sm btn-icon">' + M.ic('minus') + '</button>' +
      '<span class="mono" style="min-width:22px;text-align:center;font-weight:600">' + n + '</span>' +
      '<button class="btn btn-outline btn-sm btn-icon">' + M.ic('plus') + '</button></div>';
  }

  window.S_ONBOARDING = [
    {
      id: '03',
      group: 'Onboarding',
      title: 'Tu negocio y paleta',
      doc: 'doc 12 §2.1 · doc 06',
      purpose: 'Sin NIT para operar. La paleta se elige una vez y tiñe POS, manager y ticket; la persona solo decide claro u oscuro.',
      blocks: ['Stepper', 'Field', 'Input', 'Select', 'Radio cards', 'Card', 'Ticket', 'Alert'],
      render: function () {
        var presets = APP.presets.map(function (p) {
          var s = SW[p.theme] || SW.neutral;
          return '<button class="preset-card' + (APP.state.theme === p.theme && APP.state.base === p.base ? ' sel' : '') + '" data-set-theme="' + p.theme + '" data-set-base="' + p.base + '">' +
            '<div class="psw">' + s.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join('') + '</div>' +
            '<div class="pname">' + p.name + (APP.state.theme === p.theme ? M.ic('check') : '') + '</div>' +
            '<div class="pmeta">' + p.desc + '</div></button>';
        }).join('');

        var body = '<div class="pagegrid" style="grid-template-columns:minmax(0,1.12fr) 400px;align-items:start">' +
          '<div class="card"><div class="card-h"><div class="grow"><h3>Datos del negocio</h3><p>Lo mínimo para emitir tickets coherentes. El perfil tributario es opcional y no bloquea.</p></div>' +
            '<span class="badge badge-outline">Paso 1 de 5</span></div>' +
            '<div class="card-b" style="display:grid;gap:11px">' +
              '<div class="pagegrid g2" style="gap:11px">' +
                M.field({ label: 'Nombre del negocio', control: '<input class="input" value="Aurora Games" readonly>' }) +
                M.field({ label: 'Tipo de negocio', control: '<select class="select"><option>TCG Store + cafetería + PCs</option><option>POS retail</option><option>Cafetería</option></select>' }) +
              '</div>' +
              '<div class="pagegrid g2" style="gap:11px">' +
                M.field({ label: 'Ciudad', control: '<select class="select"><option>Bogotá, Colombia</option><option>Medellín, Colombia</option></select>' }) +
                M.field({ label: 'Zona horaria', control: '<select class="select"><option>America/Bogota (GMT−5)</option></select>', hint: 'Se usa en turnos, cierres y reportes.' }) +
              '</div>' +
              '<div class="pagegrid g2" style="gap:11px">' +
                M.field({ label: 'Teléfono / WhatsApp', control: '<div class="row" style="gap:6px"><select class="select" style="width:82px"><option>+57</option></select><input class="input" value="300 555 0142" readonly></div>' }) +
                M.field({ label: 'Moneda', control: '<select class="select"><option>COP · peso colombiano</option></select>', hint: 'IVA 19% se desglosa en el ticket.' }) +
              '</div>' +
              '<div class="sep"></div>' +
              '<div class="row between"><div><b style="font-size:12.5px">Perfil tributario</b><div class="small muted">Opcional: NIT, régimen y resolución DIAN. Se puede completar después.</div></div><button class="switch" aria-checked="false"></button></div>' +
              '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Puedes operar sin RUT ni cámara de comercio. La facturación electrónica entra como módulo, no como requisito para vender.</div></div>' +
            '</div>' +
            '<div class="card-f"><div class="small muted grow">Los campos de país/moneda existen desde día 1 aunque solo CO tenga datos.</div>' + M.btn('Atrás', 'ghost', { size: 'sm' }) + M.btn('Guardar y continuar', '', { size: 'sm', icon: 'arrowRight' }) + '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Paleta de marca</h3><p>6 presets curados sobre temas de shadcn. Elige uno; se aplica a todo.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div class="preset-grid">' + presets + '</div>' +
                '<div class="cnote">Mueve <span class="mono">--primary</span>, <span class="mono">--sidebar-primary</span> y <span class="mono">--chart-1…5</span>. Neutros y <span class="mono">--ring</span> vienen del color base. Se cambia cuando quieras, sin perder datos.</div>' +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Preview del ticket</h3><p>58 mm · IVA incluido desglosado</p></div><span class="badge badge-outline">58 mm</span></div>' +
              '<div class="card-b" style="display:grid;place-items:center;padding:12px;background:color-mix(in oklab, var(--muted) 45%, var(--card))">' + M.ticket({ footer: 'Gracias por jugar aquí · Caja 01', qr: false, compact: true }) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

        return shell(1, body, M.ic('lock') + ' Todo se guarda como borrador hasta confirmar. Nada se escribe en el POS todavía.');
      }
    },

    {
      id: '04',
      group: 'Onboarding',
      title: 'Sucursal y recursos',
      doc: 'doc 12 §2.2',
      purpose: 'La sucursal es la unidad que abre caja. Mesas, PCs y barra se configuran una vez; el POS las hereda y una mesa libre no genera ticket.',
      blocks: ['Stepper', 'Field', 'Input', 'Numeric stepper', 'Card', 'Badge', 'Progress'],
      render: function () {
        var resources = [
          ['Mesas', 'Cover por día · se abren desde el POS o el QR de mesa', 'users', 6, '$12.000 / día'],
          ['PCs', 'Tarifa por hora · la sesión la abre el jugador y la cierra la caja', 'monitor', 4, '$8.000 / hora'],
          ['Barra', 'Cafetería con pedido QR · una sola barra para todo el local', 'coffee', 1, 'Comanda por pedido']
        ];
        var body = '<div class="pagegrid" style="grid-template-columns:minmax(0,1.05fr) 430px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Datos de la sucursal</h3><p>Dirección y horario salen impresos en el ticket. La caja 01 queda lista al guardar.</p></div>' +
              '<span class="badge badge-outline">Paso 2 de 5</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div class="pagegrid g2" style="gap:10px">' +
                  M.field({ label: 'Nombre', control: '<input class="input" value="Principal" readonly>', hint: 'Es la sede que abre caja y arqueo.' }) +
                  M.field({ label: 'Teléfono local', control: '<input class="input" value="+57 300 555 0142" readonly>' }) +
                '</div>' +
                M.field({ label: 'Dirección', control: '<input class="input" value="Cra 15 #93-47, Chapinero, Bogotá" readonly>' }) +
                '<div class="pagegrid g2" style="gap:10px">' +
                  M.field({ label: 'Ciudad', control: '<select class="select"><option>Bogotá, Colombia</option></select>' }) +
                  M.field({ label: 'Horario', control: '<input class="input" value="Lun–Sáb 10:00–20:00" readonly>' }) +
                '</div>' +
                '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Plan Growth incluye <b>1 sucursal</b>. La segunda se compra como add-on ($25.000/mes) e incluye caja y equipo.</div></div>' +
              '</div></div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Recursos cobrables</h3><p>Cada recurso es una tarifa, no un producto: se factura al usarlo.</p></div>' +
              '<span class="badge badge-brand">11 puestos</span></div>' +
              '<div class="card-b" style="display:grid;gap:0">' +
                resources.map(function (r) {
                  return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic(r[2]) + '</span>' +
                    '<div class="li-main"><b>' + r[0] + '</b><p>' + r[1] + '</p></div>' +
                    '<div style="text-align:right;display:grid;gap:3px;justify-items:end"><span class="mono tiny muted">' + r[4] + '</span>' + numStep(r[3]) + '</div></div>';
                }).join('') +
                '<div class="cnote">Regla: mesa libre no genera ticket; ocupada sí. Se abren y cierran desde el POS o el QR, nunca desde una planilla.</div>' +
              '</div></div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Vista previa</h3><p>Así lo ve el equipo al abrir el turno.</p></div>' +
              '<span class="badge badge-success"><span class="dot"></span>Abierta</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div style="position:relative;height:150px;border-radius:var(--radius-md);border:1px solid var(--border);overflow:hidden;background:linear-gradient(135deg, color-mix(in oklab, var(--primary) 16%, var(--muted)), var(--muted));">' +
                  '<div style="position:absolute;inset:0;background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:28px 28px;opacity:.55"></div>' +
                  '<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;gap:4px">' +
                    '<span style="width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:var(--primary);color:var(--primary-foreground);box-shadow:0 0 0 6px color-mix(in oklab, var(--primary) 18%, transparent)">' + M.ic('home') + '</span>' +
                    '<span class="tiny" style="background:var(--card);padding:2px 6px;border-radius:5px;border:1px solid var(--border)">Principal</span></div>' +
                  '<span class="badge badge-success" style="position:absolute;top:8px;left:8px"><span class="dot"></span>Abierta</span>' +
                  '<span class="tiny mono" style="position:absolute;bottom:8px;left:8px;background:var(--card);padding:2px 6px;border-radius:5px;border:1px solid var(--border)">Caja 01 lista</span>' +
                '</div>' +
                '<div class="pagegrid g3" style="gap:8px">' +
                  [['Mesas', '6', '3 ocupadas'], ['PCs', '4', '2 en sesión'], ['Barra', '1', '3 comandas']].map(function (s) {
                    return '<div class="res-tile"><div class="rtt">' + s[0] + '</div><div class="rtv">' + s[1] + '</div><div class="rtm">' + s[2] + '</div></div>';
                  }).join('') +
                '</div>' +
                '<div class="sep"></div>' +
                '<div class="row between small"><span class="muted">Caja</span><span class="mono">01 · turno automático</span></div>' +
                '<div class="row between small"><span class="muted">Ticket</span><span class="mono">58 mm · IVA incluido</span></div>' +
                '<div class="row between small"><span class="muted">Zona horaria</span><span class="mono">America/Bogota</span></div>' +
              '</div>' +
              '<div class="card-f"><span class="tiny muted grow">Se puede editar después sin cerrar el negocio.</span>' + M.btn('Mapa', 'outline', { size: 'sm', icon: 'arrowUpRight' }) + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

        return shell(2, body, M.ic('info') + ' Los recursos se pueden cambiar cuando quieras; los turnos ya cerrados conservan su tarifa.');
      }
    },

    {
      id: '05',
      group: 'Onboarding',
      title: 'Packs del negocio',
      doc: 'doc 12 §2.3 · doc 13',
      purpose: 'Se compra un negocio funcionando, no checkboxes. El pack principal define el home; apagar un pack oculta el módulo pero nunca borra datos.',
      blocks: ['Card grid', 'Badge', 'Checklist', 'Progress', 'Alert'],
      render: function () {
        var packs = [
          ['POS Retail', 'Cobra, inventario base, fiado y cierre de caja.', 'cart', 'Activo', 1, ['Kardex y listas de precio', 'Etiquetas 38×25']],
          ['TCG Store', 'Singles, sellado, preorders, mesas y torneos.', 'star', 'Principal', 1, ['Singles con condición', 'Cover y eventos']],
          ['Cafetería', 'Carta, modificadores, combos y propinas.', 'coffee', 'Activo', 1, ['Comandas en barra', 'Pedido QR de mesa']],
          ['Barbería', 'Agenda por profesional, no por local.', 'scissors', '', 0, ['Reserva sin cuenta', 'Comisión automática']],
          ['Gimnasio', 'Acceso con vigencia, clases y check-in.', 'users', '', 0, ['Membresías', 'Lista de espera']],
          ['Veterinaria', 'Paciente, vacunas y agenda por vet.', 'heart', '', 0, ['Historia clínica', 'Refuerzos']]
        ];
        var grid = packs.map(function (p) {
          var on = !!p[4];
          return '<div class="card"><div class="card-b" style="display:grid;gap:7px;align-content:start">' +
            '<div class="row between"><span class="li-ico" style="width:30px;height:30px;background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic(p[2]) + '</span>' +
              (p[3] ? M.badge(p[3], p[3] === 'Principal' ? 'brand' : 'success') : '<span class="badge badge-outline">Apagado</span>') + '</div>' +
            '<div><b style="font-size:12.5px">' + p[0] + '</b><div class="tiny muted" style="margin-top:1px">' + p[1] + '</div></div>' +
            '<div style="display:grid;gap:2px;margin-top:2px">' + p[5].map(function (f) {
              return '<div class="row tiny muted" style="gap:5px">' + M.ic('check') + f + '</div>';
            }).join('') + '</div>' +
            '<button class="btn ' + (on ? 'btn-outline' : '') + ' btn-sm btn-block" style="margin-top:4px">' + (on ? 'Desactivar' : 'Activar pack') + '</button>' +
          '</div></div>';
        }).join('');

        var body = '<div class="pagegrid" style="grid-template-columns:minmax(0,1fr) 330px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>¿Qué vende Aurora Games?</h3><p>Activa los verticales que existen hoy. Se pueden prender después y migrar datos.</p></div>' +
              '<span class="badge badge-outline">Paso 3 de 5</span></div>' +
              '<div class="card-b"><div class="pagegrid g3" style="gap:10px">' + grid + '</div>' +
                '<div class="cnote">Pack principal = TCG Store: define el home, el POS y el orden del menú. Cambiarlo no borra historial.</div>' +
              '</div></div>' +
            '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Catálogo compartido entre packs: un mismo producto puede venderse desde cafetería y desde el POS de TCG. Los packs agregan flujos, no tablas nuevas.</div></div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Plan Growth</h3><p>$79.000/mes · IVA incluido</p></div><span class="badge badge-success">Prueba</span></div>' +
              '<div class="card-b" style="display:grid;gap:9px">' +
                '<div><div class="row between small" style="margin-bottom:4px"><span class="muted">Packs activos</span><span class="mono">3 de 2</span></div>' + M.meter(100, 'warning') +
                  '<div class="tiny" style="color:var(--warning);margin-top:3px">1 pack adicional · +$19.000/mes</div></div>' +
                '<div class="sep"></div>' +
                [['Sucursales', '1 de 1'], ['Usuarios', '4 de 5'], ['Productos', '1.248 de 5.000'], ['Cajas', '1 de 3']].map(function (r) {
                  return '<div class="row between small"><span class="muted">' + r[0] + '</span><span class="mono">' + r[1] + '</span></div>';
                }).join('') +
                '<div class="sep"></div>' +
                '<div class="row between"><span class="small muted">Total mensual</span><span class="mono" style="font-size:16px;font-weight:700">$98.000</span></div>' +
                '<div class="tiny muted">30 días de prueba con nivel Scale. Sin tarjeta y sin cobro hoy.</div>' +
              '</div></div>' +
            '<div class="card"><div class="card-b" style="display:grid;gap:7px">' +
              '<div class="row small">' + M.ic('check') + ' Activar/desactivar no pierde datos</div>' +
              '<div class="row small">' + M.ic('check') + ' El historial sigue consultable</div>' +
              '<div class="row small">' + M.ic('check') + ' Se bloquea crear, no leer</div>' +
              '<div class="cnote">Bajar de plan avisa qué queda en solo-lectura y desde cuándo. Nunca borra.</div>' +
            '</div></div>' +
          '</div>' +
        '</div>';

        return shell(3, body, M.ic('star') + ' El trial de 30 días usa el nivel Scale: 4 packs y 10 usuarios.');
      }
    },

    {
      id: '06',
      group: 'Onboarding',
      title: 'Equipo e invitaciones',
      doc: 'doc 12 §2.4 · doc 04',
      purpose: 'Los permisos son del rol, no de la persona. La cajera entra por WhatsApp con un PIN; cocina ve comandas y no toca caja.',
      blocks: ['Field', 'Input', 'Select', 'Table', 'Badge', 'Avatar', 'Checkbox', 'Alert'],
      render: function () {
        var team = [
          ['Ana Restrepo', 'Dueña · todo', 'Activa', 'Sesión web + PIN', 'brand', 'success'],
          ['Laura Gómez', 'Cajera · turno tarde', 'PIN 4821', 'Entró 14:02', 'brand', 'success'],
          ['Cocina', 'Cocina · comandas', 'PIN 5510', 'Sin caja', 'brand', 'secondary'],
          ['Andrés Ruiz', 'Cajero · turno mañana', 'Invitación', 'Vence en 41 h', 'brand', 'warning']
        ];
        var perms = [
          ['Cobrar y reimprimir', 1, 1, 0],
          ['Descuento hasta $20.000', 1, 1, 0],
          ['Cerrar turno y arquear', 1, 1, 0],
          ['Anular venta pagada', 1, 0, 0]
        ];

        var body = '<div class="pagegrid" style="grid-template-columns:minmax(0,1.18fr) 370px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Quién trabaja aquí</h3><p>4 personas · 1 sucursal · roles del sistema, no permisos sueltos.</p></div>' +
              '<span class="badge badge-outline">Paso 4 de 5</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Persona', 'Rol', 'Acceso', 'Estado', ''],
                rows: team.map(function (t) {
                  return { cells: [
                    '<div class="row" style="gap:7px">' + M.avatar(t[0], 'brand') + '<div><div class="cellmain">' + t[0] + '</div><div class="cellsub">' + (t[0] === 'Cocina' ? 'Usuario compartido de barra' : 'ana@auroragames.co') + '</div></div></div>',
                    t[1], '<span class="mono tiny">' + t[2] + '</span>',
                    M.badge(t[3], t[5]),
                    M.btn('', 'ghost', { icon: 'more', size: 'sm', iconOnly: true })
                  ] };
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Laura y Andrés cuentan como usuarios operativos; los clientes del club no.</span>' + M.btn('Gestionar roles', 'outline', { size: 'sm', icon: 'key' }) + '</div>' +
            '</div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Matriz de permisos</h3><p>Visible al invitar: nadie descubre sus límites en plena venta.</p></div><span class="badge badge-outline">rol ≠ persona</span></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Acción', { label: 'Dueña', align: 'c' }, { label: 'Cajera', align: 'c' }, { label: 'Cocina', align: 'c' }],
                rows: perms.map(function (p) {
                  function cell(v) {
                    return v ? '<span class="check on" style="margin:0 auto">' + M.ic('check') + '</span>' : '<span class="muted tiny">—</span>';
                  }
                  return [{ html: p[0] }, { align: 'c', html: cell(p[1]) }, { align: 'c', html: cell(p[2]) }, { align: 'c', html: cell(p[3]) }];
                })
              }) + '</div>' +
              '<div class="card-f"><span class="tiny muted grow">Anular pagada y cerrar turno piden PIN de manager aunque la sesión siga abierta.</span><span class="mono tiny">doc 04</span></div>' +
            '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Invitar por WhatsApp</h3><p>Sin apps ni contraseñas para el mostrador.</p></div></div>' +
              '<div class="card-b" style="display:grid;gap:9px">' +
                M.field({ label: 'Celular', control: '<div class="row" style="gap:6px"><select class="select" style="width:76px"><option>+57</option></select><input class="input" value="311 555 0198" readonly></div>' })
                + M.field({ label: 'Rol', control: '<select class="select"><option>Cajera · cobra y cierra turno</option><option>Cocina · solo comandas</option><option>Manager · todo menos plan</option></select>' })
                + M.field({ label: 'Sucursal', control: '<select class="select"><option>Principal · Caja 01</option></select>' })
                + M.field({ label: 'PIN inicial', control: '<input class="input mono" value="4821" readonly>', hint: 'Se cambia al primer ingreso. 4 dígitos, no TOTP.' })
                + M.btn('Enviar invitación', '', { cls: 'btn-block', icon: 'message' }) +
                '<div class="tiny muted">El link vence en 48 h y se canjea una sola vez. Al abrirlo solo crea el PIN y entra al turno abierto.</div>' +
              '</div></div>' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Cómo entra la cajera</h3></div></div>' +
              '<div class="card-b" style="display:grid;gap:8px">' +
                [['1', 'Abre el link de WhatsApp', 'Misma web. Nada que instalar.'],
                 ['2', 'Crea su PIN de 4 dígitos', 'Queda atado a su usuario, no al equipo.'],
                 ['3', 'Entra al turno abierto', 'Ve caja, mesas y comandas de su sucursal.']].map(function (s) {
                  return '<div class="row" style="gap:8px;align-items:flex-start"><span class="badge badge-secondary" style="width:20px;justify-content:center">' + s[0] + '</span>' +
                    '<div><b style="font-size:11.5px">' + s[1] + '</b><div class="tiny muted">' + s[2] + '</div></div></div>';
                }).join('') +
                '<div class="alert alert-warning" style="margin-top:2px">' + M.ic('lock') + '<div class="body">Tras 3 PIN fallidos se pide PIN de manager. El POS se bloquea a los 120 s de inactividad.</div></div>' +
              '</div></div>' +
          '</div>' +
        '</div>';

        return shell(4, body, M.ic('users') + ' Podrás invitar más personas desde Equipo cuando el negocio abra.');
      }
    },

    {
      id: '07',
      group: 'Onboarding',
      title: 'Importar catálogo',
      doc: 'doc 12 §2.5',
      purpose: 'La importación ES el onboarding: se acepta el Excel real, se valida fila a fila y reimportar no duplica. Nada entra hasta confirmar.',
      blocks: ['Dropzone', 'KPI cards', 'Data Table', 'Badge', 'Alert', 'Progress', 'Switch'],
      render: function () {
        var rows = [
          ['Booster Box Surging Sparks', 'SEA-SSV-BB', 'Sellado', '$289.000', '<span class="badge badge-success">Nuevo</span>'],
          ['Sobre Surging Sparks', 'SEA-SSV-BST', 'Sellado', '$12.500', '<span class="badge badge-info">Actualizar</span>'],
          ['Charizard ex · 151', 'SGL-151-006', 'Singles', '$420.000', '<span class="badge badge-success">Nuevo</span>'],
          ['Carta sin nombre', '—', 'Singles', '—', '<span class="badge badge-destructive">Falta precio</span>']
        ];
        var body = '<div class="pagegrid" style="grid-template-columns:minmax(0,1fr) 340px;align-items:start">' +
          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Sube tu Excel tal como está</h3><p>No hay plantilla obligatoria: se mapean las columnas y se valida fila a fila.</p></div>' +
              '<span class="badge badge-outline">Paso 5 de 5</span></div>' +
              '<div class="card-b" style="display:grid;gap:10px">' +
                '<div class="dropzone"><span class="dzico">' + M.ic('upload') + '</span>' +
                  '<b style="font-size:12px">Arrastra el archivo o elige uno</b>' +
                  '<span class="tiny muted">.xlsx, .csv hasta 20 MB · se lee en el navegador antes de subir</span>' +
                  '<div class="row" style="margin-top:2px">' + M.btn('Elegir archivo', 'outline', { size: 'sm', icon: 'box' }) + '</div></div>' +
                '<div class="row" style="gap:9px;align-items:center;border:1px solid var(--border);border-radius:var(--radius-md);padding:9px 11px">' +
                  '<span class="li-ico" style="background:color-mix(in oklab, var(--success) 14%, transparent);color:var(--success)">' + M.ic('check') + '</span>' +
                  '<div class="grow"><b style="font-size:11.5px">catalogo-aurora-nov.xlsx</b><div class="tiny muted">1.284 filas · 42 columnas · 312 KB</div></div>' +
                  '<span class="badge badge-success">Leído</span>' + M.btn('', 'ghost', { size: 'sm', icon: 'x', iconOnly: true }) + '</div>' +
                '<div class="pagegrid g3" style="gap:9px">' +
                  [['1.189', 'Crear', 'success'], ['83', 'Actualizar', 'info'], ['12', 'Con errores', 'destructive']].map(function (s) {
                    return '<div class="res-tile"><div class="rtm">' + s[1] + '</div><div class="rtv" style="font-size:17px;color:var(--' + s[2] + ')">' + s[0] + '</div></div>';
                  }).join('') +
                '</div>' +
              '</div></div>' +

            '<div class="card"><div class="card-h"><div class="grow"><h3>Vista previa</h3><p>Lo que se va a escribir, con el estado por fila.</p></div>' +
              '<div class="tabs"><button class="tab sel">Todas</button><button class="tab">Errores<span class="count">12</span></button></div></div>' +
              '<div class="card-b tight">' + M.table({
                head: ['Producto', 'SKU', 'Categoría', { label: 'Precio', align: 'r' }, 'Acción'],
                rows: rows.map(function (r) {
                  return [r[0], '<span class="mono tiny">' + r[1] + '</span>', r[2], { align: 'r', html: '<span class="mono">' + r[3] + '</span>' }, r[4]];
                })
              }) + '</div>' +
              '<div class="card-f"><span class="small muted grow">Se importan <b>1.272</b> filas; las 9 sin precio se omiten y no bloquean.</span>' +
                M.btn('Descargar reporte', 'outline', { size: 'sm', icon: 'download' }) + M.btn('Importar 1.272', '', { size: 'sm', icon: 'check' }) + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="pagegrid" style="gap:12px">' +
            '<div class="card"><div class="card-h"><div class="grow"><h3>Qué hay que decidir</h3><p>12 filas, 3 tipos de problema.</p></div><span class="badge badge-warning">12</span></div>' +
              '<div class="card-b" style="display:grid;gap:0">' +
                [['9 sin precio', 'Se omiten. El producto existe, no se puede vender.', 'warning'],
                 ['2 SKU duplicados', 'Omitir, actualizar o crear con SKU nuevo.', 'destructive'],
                 ['1 condición inválida', '“Mint” no existe: se sugiere NM.', 'info']].map(function (i) {
                  return '<div class="list-item"><span class="li-ico" style="background:color-mix(in oklab, var(--' + i[2] + ') 13%, transparent);color:var(--' + i[2] + ')">' + M.ic('alert') + '</span>' +
                    '<div class="li-main"><b>' + i[0] + '</b><p>' + i[1] + '</p></div></div>';
                }).join('') +
                '<div class="sep" style="margin:8px 0"></div>' +
                '<div class="row between"><div><b style="font-size:11.5px">Reimportar actualiza</b><div class="tiny muted">No duplica por SKU.</div></div><button class="switch" aria-checked="true"></button></div>' +
                '<div class="row between" style="margin-top:8px"><div><b style="font-size:11.5px">Guardar filas con error</b><div class="tiny muted">Quedan en borrador para corregir.</div></div><button class="switch" aria-checked="false"></button></div>' +
              '</div></div>' +
            '<div class="card"><div class="card-b" style="display:grid;gap:8px">' +
              '<div class="row small">' + M.ic('clock') + ' Corre en segundo plano</div>' +
              '<div class="tiny muted">Puedes seguir configurando el negocio mientras importa. Al terminar avisa y muestra el resumen.</div>' +
              '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Nada se guarda hasta confirmar. Si cierras, el archivo queda como borrador.</div></div>' +
            '</div></div>' +
          '</div>' +
        '</div>';

        return shell(5, body, M.ic('info') + ' El importador corre en background: no bloquea la primera venta.');
      }
    },

    {
      id: '08',
      group: 'Onboarding',
      title: 'Todo listo para vender',
      doc: 'doc 12 §2.6',
      purpose: 'No es un mensaje de éxito: es el resumen del negocio y los cuatro pasos que arrancan la primera venta.',
      blocks: ['Card', 'Badge', 'Checklist', 'Button', 'Alert'],
      render: function () {
        var steps = [
          ['Abrir el POS', 'Turno #482 · Caja 01 · PIN de Ana', 'cart', 'Abrir POS'],
          ['Invitar a la cajera', 'Laura entra por WhatsApp con su PIN', 'message', 'Invitar'],
          ['Abrir la mesa 4', 'Cover $12.000 · entra al mismo ticket', 'users', 'Abrir mesa'],
          ['Activar el club', '1 punto por $1.000 · premios con stock real', 'star', 'Activar']
        ];
        var body = '<div class="pagegrid" style="gap:14px">' +
          '<div class="card" style="background:linear-gradient(120deg, color-mix(in oklab, var(--primary) 13%, var(--card)), var(--card) 64%)">' +
            '<div class="card-b" style="display:flex;align-items:center;gap:16px;padding:22px 24px">' +
              '<span style="width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--primary);color:var(--primary-foreground);flex-shrink:0">' + M.ic('check') + '</span>' +
              '<div class="grow"><div class="row" style="gap:7px"><h2 style="font-size:21px;letter-spacing:-.03em">Aurora Games ya existe en Storely</h2><span class="badge badge-success">Configurado</span></div>' +
                '<div class="small muted" style="margin-top:3px">Principal, Bogotá · TCG + cafetería + PCs · 1.248 productos · 6 mesas · 4 PCs · 2 packs activos</div></div>' +
              '<div style="text-align:right"><div class="tiny muted">Prueba Scale</div><div class="mono" style="font-size:13px;font-weight:700">29 días restantes</div></div>' +
            '</div></div>' +

          '<div class="pagegrid g4" style="gap:10px">' +
            [['Negocio', 'Aurora Games', 'NIT opcional'], ['Sucursal', 'Principal', 'Caja 01 lista'], ['Catálogo', '1.272 filas', '12 por corregir'], ['Equipo', '2 activos', '1 invitación']].map(function (s) {
              return '<div class="res-tile"><div class="rtm">' + s[0] + '</div><div class="rtv">' + s[1] + '</div><div class="rtm">' + s[2] + '</div></div>';
            }).join('') +
          '</div>' +

          '<div class="section-head" style="margin-top:2px"><h2>Los siguientes 4 pasos</h2><span class="muted">lo que convierte la configuración en una venta</span>' +
            '<span class="right tiny muted">nada de esto es obligatorio para cobrar</span></div>' +

          '<div class="pagegrid g4" style="gap:10px">' +
            steps.map(function (s, i) {
              return '<div class="card"><div class="card-b" style="display:grid;gap:8px;align-content:start">' +
                '<div class="row between"><span class="li-ico" style="width:30px;height:30px;background:color-mix(in oklab, var(--primary) 12%, transparent);color:var(--primary)">' + M.ic(s[2]) + '</span>' +
                  '<span class="mono tiny muted">0' + (i + 1) + '</span></div>' +
                '<div><b style="font-size:12px">' + s[0] + '</b><div class="tiny muted" style="margin-top:2px">' + s[1] + '</div></div>' +
                M.btn(s[3], i === 0 ? '' : 'outline', { size: 'sm', cls: 'btn-block', icon: i === 0 ? 'arrowRight' : '' }) +
              '</div></div>';
            }).join('') +
          '</div>' +

          '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Puedes vender desde ya con ticket/PDF. La factura electrónica DIAN está pausada y no bloquea la caja; el catálogo se puede completar en paralelo.</div></div>' +
        '</div>';

        return '<div class="app"><div class="app-main">' +
          '<div class="app-header" style="min-height:60px"><div class="side-brand" style="padding:0"><mark>S</mark><div><b>Storely</b><span>Aurora Games</span></div></div>' +
            '<div class="stepper" style="margin-left:22px">' + STEPS.map(function (name, i) {
              return '<div class="step done"><i>' + M.ic('check') + '</i><span>' + name + '</span></div>' + (i < STEPS.length - 1 ? '<div class="step-line"></div>' : '');
            }).join('') + '</div>' +
            '<div class="hactions">' + M.badge('30 días Scale', 'brand') + M.btn('Configuración', 'outline', { size: 'sm', icon: 'settings' }) + '</div></div>' +
          '<div class="app-body" style="padding:16px 22px">' + body + '</div>' +
          '<div style="padding:9px 22px;border-top:1px solid var(--border);display:flex;align-items:center;gap:10px;font-size:11px;color:var(--muted-foreground)">' +
            M.ic('check') + ' Configuración completa. Todo queda editable en Ajustes, sin reiniciar el negocio.' +
            '<span class="grow"></span>' + M.btn('Ir al inicio', 'ghost', { size: 'sm' }) + '</div>' +
        '</div></div>';
      }
    }
  ];
})();
