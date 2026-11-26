/* 01 Login global · 01a–01e accesos secundarios · 02 PIN de operador · 02a correo de verificación */
(function () {
  var BRAND = '<div class="brand"><mark>S</mark> Storely <span class="badge badge-outline" style="margin-left:6px">aurora.storely.cc</span></div>';

  function art(o) {
    return '<div class="login-art">' + BRAND +
      '<h2 style="font-size:31px;margin-top:44px">' + o.title + '</h2>' +
      '<p class="lead">' + o.lead + '</p>' +
      (o.body || '') +
      '<div class="artfoot">' + M.ic('lock') + ' Sesión con cookie + CSRF · PIN de operador para el mostrador · 2FA opcional</div>' +
      '</div>';
  }

  function panel(o) {
    return '<div class="login-panel"><div class="login-card">' +
      '<div class="row between"><span class="tenant">' + M.ic('grid') + ' aurora.storely.cc</span>' +
      '<div class="segmented" style="width:132px"><button data-set-mode="light">Claro</button><button data-set-mode="dark">Oscuro</button></div></div>' +
      '<div class="lhead"><h3>' + o.title + '</h3><p>' + o.desc + '</p></div>' +
      o.body +
      (o.foot ? '<div class="small muted" style="text-align:center">' + o.foot + '</div>' : '') +
      '</div></div>';
  }

  function screen(o) {
    return '<div class="login">' + art(o.art) + panel(o.panel) + '</div>';
  }

  function bullets(items) {
    return '<div class="bullets">' + items.map(function (it) {
      return '<div class="bullet"><span class="bico">' + M.ic(it[2] || 'check') + '</span><div><b>' + it[0] + '</b> <span>' + it[1] + '</span></div></div>';
    }).join('') + '</div>';
  }

  function miniMail(subject, text) {
    return '<div class="mini">' +
      '<div class="mh">' + M.ic('message') + ' Bandeja de entrada <span class="grow"></span><span class="badge badge-success">1 nuevo</span></div>' +
      '<div class="mb">' +
        '<div class="mrow"><span><b>Storely</b> · ' + subject + '</span><span>ahora</span></div>' +
        '<div class="tiny muted" style="margin-top:2px">' + text + '</div>' +
      '</div></div>';
  }

  window.S_ACCESO = [
  {
    id: '01',
    group: 'Acceso',
    title: 'Login global',
    doc: 'doc 12 §1 · doc 03',
    purpose: 'Una identidad para varios negocios. Después del login se elige empresa, sucursal y rol.',
    blocks: ['Card', 'Field', 'Input', 'Button', 'Checkbox', 'Separator', 'Alert', 'Kbd'],
    render: function () {
      return '<div class="login">' +
        '<div class="login-art">' +
          '<div class="brand"><mark>S</mark> Storely <span class="badge badge-outline" style="margin-left:6px">aurora.storely.cc</span></div>' +
          '<h2>Una caja que sigue vendiendo aunque se caiga el internet.</h2>' +
          '<p class="lead">Inventario real, kardex y alertas. Los números del día desde el móvil, sin planillas paralelas.</p>' +
          '<div class="bullets">' +
            '<div class="bullet"><span class="bico">' + M.ic('wifi') + '</span><div><b>Offline-first de verdad.</b> <span>Catálogo en caché, cola local y sincronización con idempotencia.</span></div></div>' +
            '<div class="bullet"><span class="bico">' + M.ic('layers') + '</span><div><b>Un core, varios packs.</b> <span>POS, TCG, cafetería, barbería, gym o vet sin siete apps distintas.</span></div></div>' +
            '<div class="bullet"><span class="bico">' + M.ic('receipt') + '</span><div><b>La venta nunca se bloquea.</b> <span>Contingencia DIAN, reintento automático y aviso claro.</span></div></div>' +
          '</div>' +
          '<div class="mini">' +
            '<div class="mh">' + M.ic('cart') + ' Cobro · turno #482 <span class="grow"></span><span class="badge badge-success">Pagado</span></div>' +
            '<div class="mb">' +
              '<div class="mrow"><span>Cover mesa 4 + 2 sobres</span><span>$37.000</span></div>' +
              '<div class="mrow"><span>Gaseosa + maní</span><span>$9.000</span></div>' +
              '<div class="mrow total"><span>Total · mixto</span><span>$46.000</span></div>' +
            '</div>' +
          '</div>' +
          '<div class="artfoot">' + M.ic('lock') + ' Sesión con cookie + CSRF · PIN de operador para el mostrador · 2FA opcional</div>' +
        '</div>' +
        '<div class="login-panel">' +
          '<div class="login-card">' +
            '<div class="row between"><span class="tenant">' + M.ic('grid') + ' aurora.storely.cc</span>' +
              '<div class="segmented" style="width:132px"><button data-set-mode="light">Claro</button><button data-set-mode="dark">Oscuro</button></div></div>' +
            '<div class="lhead"><h3>Entra a tu negocio</h3><p>Usa tu cuenta de Storely. Si eres cajera, entra con PIN desde el POS.</p></div>' +
            M.field({ label: 'Correo', control: '<input class="input" value="ana@auroragames.co" readonly>' }) +
            M.field({ label: 'Contraseña', control: '<input class="input" type="password" value="············" readonly>', hint: 'Mínimo 10 caracteres. Se rota sin cerrar sesión en otros equipos.' }) +
            '<div class="row between small"><label class="row" style="gap:6px"><span class="check on">' + M.ic('check') + '</span> Recordarme 30 días</label><a class="muted" style="font-size:11.5px">¿Olvidaste tu clave?</a></div>' +
            M.btn('Continuar', '', { cls: 'btn-block btn-lg' }) +
            '<div class="row" style="gap:8px"><span class="sep grow"></span><span class="tiny muted">o</span><span class="sep grow"></span></div>' +
            M.btn('Entrar con PIN de operador', 'outline', { icon: 'key', cls: 'btn-block' }) +
            '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Después eliges empresa y sucursal. Una identidad, varios negocios y roles.</div></div>' +
            '<div class="small muted" style="text-align:center">¿Nuevo negocio? <b style="color:var(--foreground)">Crear cuenta</b> · 30 días de prueba con nivel Scale</div>' +
          '</div>' +
        '</div>' +
      '</div>';
    }
  },
  {
    id: '01a',
    group: 'Acceso',
    title: 'Recuperar contraseña',
    doc: 'doc 12 §1',
    purpose: 'El enlace de recuperación se pide por correo y no revela si la cuenta existe. Un solo enlace válido a la vez.',
    blocks: ['Card', 'Field', 'Input', 'Button', 'Alert'],
    render: function () {
      return screen({
        art: {
          title: 'Recupera el acceso sin abrir un ticket.',
          lead: 'El enlace llega al correo de la cuenta, vence en 60 minutos y funciona una sola vez.',
          body: miniMail('Restablece tu contraseña', 'Pediste una clave nueva. El enlace vence en 60 minutos.')
        },
        panel: {
          title: '¿Olvidaste tu contraseña?',
          desc: 'Escribe el correo de tu cuenta y te enviamos un enlace para crear una nueva.',
          body: M.field({ label: 'Correo', control: '<input class="input" value="ana@auroragames.co" readonly>', hint: 'Si el correo está registrado, el enlace llega en segundos.' }) +
            M.btn('Enviar enlace de recuperación', '', { cls: 'btn-block' }) +
            '<div class="alert alert-info">' + M.ic('info') + '<div class="body">Por seguridad no confirmamos si el correo existe. Pedir otro enlace invalida el anterior.</div></div>',
          foot: 'o vuelve a <b style="color:var(--foreground)">iniciar sesión</b>'
        }
      });
    }
  },
  {
    id: '01b',
    group: 'Acceso',
    title: 'Nueva contraseña',
    doc: 'doc 12 §1',
    purpose: 'Enlace de un solo uso, contraseña fuerte y cierre de las otras sesiones al guardar.',
    blocks: ['Card', 'Field', 'Password', 'Button', 'Alert'],
    render: function () {
      return screen({
        art: {
          title: 'Una clave nueva cierra las sesiones viejas.',
          lead: 'Si alguien más tenía la contraseña, al guardar deja de tener acceso.',
          body: bullets([
            ['Un solo uso.', 'El enlace muere al guardar.', 'key'],
            ['Sesiones cerradas.', 'Se revocan las cookies activas.', 'shield'],
            ['Sin bloqueo.', 'Los turnos abiertos siguen intactos.', 'receipt']
          ])
        },
        panel: {
          title: 'Crea una contraseña nueva',
          desc: 'El enlace funciona una sola vez. Al guardar, las otras sesiones se cierran.',
          body: M.field({ label: 'Correo', control: '<input class="input" value="ana@auroragames.co" readonly>' }) +
            M.field({ label: 'Contraseña nueva', control: '<input class="input" type="password" value="············" readonly>', hint: 'Mínimo 10 caracteres. Se compara contra filtraciones conocidas.' }) +
            M.field({ label: 'Confirma la contraseña', control: '<input class="input" type="password" value="············" readonly>' }) +
            M.btn('Guardar contraseña', '', { cls: 'btn-block' }) +
            '<div class="alert alert-warning">' + M.ic('alert') + '<div class="body">Guardar cierra tus otras sesiones. El POS del mostrador vuelve a pedir PIN.</div></div>'
        }
      });
    }
  },
  {
    id: '01c',
    group: 'Acceso',
    title: 'Verificar correo',
    doc: 'doc 12 §1 · doc 03',
    purpose: 'La cuenta existe pero no entra al panel hasta confirmar el correo. El mensaje respeta el idioma del navegador.',
    blocks: ['Card', 'Alert', 'Button', 'Link', 'Email'],
    render: function () {
      return screen({
        art: {
          title: 'Un clic y la cuenta queda activa.',
          lead: 'El correo de verificación usa el mismo destello del login y el idioma que elegiste.',
          body: miniMail('Confirma tu correo', 'Un clic y sigues con tu negocio.')
        },
        panel: {
          title: 'Confirma tu correo',
          desc: 'Pulsa el enlace que enviamos a tu bandeja para activar la cuenta y seguir con el negocio.',
          body: '<div class="alert alert-success">' + M.ic('check') + '<div class="body">Enviamos el enlace a <b>ana@auroragames.co</b>. Vence en 60 minutos.</div></div>' +
            M.btn('Reenviar correo', 'outline', { cls: 'btn-block' }) +
            '<div class="small muted" style="text-align:center">Cerrar sesión</div>',
          foot: 'Si no creaste esta cuenta, escríbenos y la borramos.'
        }
      });
    }
  },
  {
    id: '01d',
    group: 'Acceso',
    title: 'Segundo factor',
    doc: 'doc 12 §1 · doc 04',
    purpose: 'Después de la contraseña, un código de 6 dígitos de la app autenticadora. Los códigos de recuperación son el plan B.',
    blocks: ['Card', 'Input OTP', 'Button', 'Alert'],
    render: function () {
      return screen({
        art: {
          title: 'Dos pasos, una sola identidad.',
          lead: 'La contraseña sola no entra al panel. El 2FA es opcional por cuenta y obligatorio para el equipo de plataforma.',
          body: bullets([
            ['Código de 6 dígitos.', 'Rotación cada 30 segundos.', 'clock'],
            ['Códigos de rescate.', 'Ocho de un solo uso, guardados fuera del equipo.', 'key'],
            ['Límite de intentos.', 'Cinco fallos y la sesión se cierra.', 'shield']
          ])
        },
        panel: {
          title: 'Código de verificación',
          desc: 'Escribe el código de 6 dígitos de tu app autenticadora.',
          body: '<div class="otp">' + ['4', '8', '1', '', '', ''].map(function (v) {
              return '<span' + (v ? ' class="on"' : '') + '>' + v + '</span>';
            }).join('') + '</div>' +
            M.btn('Verificar', '', { cls: 'btn-block' }) +
            '<div class="tiny muted" style="text-align:center">o puedes <b style="color:var(--foreground)">entrar con un código de recuperación</b></div>' +
            '<div class="alert alert-warning">' + M.ic('clock') + '<div class="body">Tras 5 intentos fallidos se cierra la sesión y hay que empezar de nuevo.</div></div>'
        }
      });
    }
  },
  {
    id: '01e',
    group: 'Acceso',
    title: 'Confirmar contraseña',
    doc: 'doc 12 §1',
    purpose: 'Re-autenticación corta antes de una acción sensible: cambiar correo, rotar 2FA o cerrar las sesiones del equipo.',
    blocks: ['Card', 'Passkey', 'Password', 'Button'],
    render: function () {
      return screen({
        art: {
          title: 'El área sensible pide la clave otra vez.',
          lead: 'Confirmar no crea otra sesión: solo desbloquea la acción durante unos minutos.',
          body: bullets([
            ['Passkey primero.', 'Face ID o huella cuando el equipo la soporta.', 'key'],
            ['Contraseña después.', 'El fallback siempre existe.', 'lock'],
            ['Sin sorpresas.', 'La acción vuelve justo donde ibas.', 'check']
          ])
        },
        panel: {
          title: 'Confirma tu contraseña',
          desc: 'Es un área segura: confirma tu contraseña para continuar.',
          body: M.btn('Confirmar con passkey', 'outline', { icon: 'key', cls: 'btn-block' }) +
            '<div class="row" style="gap:8px"><span class="sep grow"></span><span class="tiny muted">o</span><span class="sep grow"></span></div>' +
            M.field({ label: 'Contraseña', control: '<input class="input" type="password" value="············" readonly>' }) +
            M.btn('Confirmar contraseña', '', { cls: 'btn-block' })
        }
      });
    }
  },
  {
    id: '02',
    group: 'Acceso',
    title: 'PIN operador',
    doc: 'doc 12 §1 · doc 04',
    purpose: 'El mostrador no escribe contraseñas. PIN de 4 dígitos por persona, bloqueo por inactividad y PIN de manager para acciones sensibles.',
    blocks: ['Card', 'Input OTP', 'Button', 'Avatar', 'Alert', 'Badge', 'Kbd'],
    render: function () {
      return '<div class="pin-wrap">' +
        '<div style="position:absolute;top:22px;left:28px" class="row"><div class="brand row" style="gap:8px"><mark style="width:26px;height:26px;border-radius:8px;background:var(--primary);color:var(--primary-foreground);display:grid;place-items:center;font-weight:800;font-size:12px">S</mark><b style="font-size:14px">Storely</b></div>' +
          '<span class="badge badge-outline" style="margin-left:4px">Principal · Caja 01</span></div>' +
        '<div style="position:absolute;top:22px;right:28px" class="row small muted">' + M.ic('clock') + ' 19:24 <span class="sep-v" style="height:14px"></span> ' + M.ic('wifi') + ' Agente conectado</div>' +
        '<div class="pin-card">' +
          '<div class="row" style="justify-content:center;gap:10px">' + M.avatar('Ana Restrepo', 'lg brand') +
            '<div style="text-align:left"><b style="font-size:15px">Ana Restrepo</b><div class="small muted">Dueña · turno #482</div></div>' +
          '</div>' +
          '<div><div style="font-size:13px;font-weight:600">Ingresa tu PIN</div><div class="small muted">Caja abierta a las 09:12</div></div>' +
          '<div class="pin-dots"><i class="f"></i><i class="f"></i><i class="f"></i><i></i></div>' +
          '<div class="pinpad">' +
            [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button>' + n + '</button>'; }).join('') +
            '<button class="blank"></button><button>0</button><button><span style="display:flex;justify-content:center">' + M.ic('x') + '</span></button>' +
          '</div>' +
          M.btn('Entrar al turno', '', { cls: 'btn-block btn-lg' }) +
          '<div class="row between small muted"><a>Cambiar operador</a><a>Usar contraseña</a></div>' +
          '<div class="alert alert-warning" style="text-align:left">' + M.ic('lock') + '<div class="body">Tras 3 intentos fallidos se pide <b>PIN de manager</b>. El bloqueo por inactividad del POS es de 120 s.</div></div>' +
          '<div class="tiny muted">Anular una venta pagada o cerrar turno también pide PIN de manager, aunque la sesión siga abierta.</div>' +
        '</div>' +
        '<div style="position:absolute;bottom:22px;left:0;right:0;text-align:center" class="tiny muted">Doble puerta: identidad de plataforma + PIN operativo del tenant. El PIN no es TOTP.</div>' +
      '</div>';
    }
  },
  {
    id: '02a',
    group: 'Correo',
    title: 'Correo de verificación',
    doc: 'doc 12 §1 · doc 03',
    purpose: 'Transaccional con el destello del login. Respeta el idioma del navegador y solo muestra un enlace firmado de un solo uso.',
    blocks: ['Email', 'Transaction', 'Button', 'Link'],
    render: function () {
      return '<div class="mail-stage">' +
        '<div class="mail">' +
          '<div class="mail-head"><span class="mark">S</span><div class="mhname"><b>Storely</b><span>hola@storely.test</span></div><span class="grow"></span><span class="badge badge-outline">Cuenta nueva</span></div>' +
          '<div class="mail-body">' +
            '<div class="mail-eyebrow">Cuenta nueva</div>' +
            '<h2>Confirma tu correo</h2>' +
            '<p>Hola, Ana</p>' +
            '<p class="muted">Tu cuenta de Storely quedó creada con este correo. Confírmalo para entrar al panel y configurar tu negocio.</p>' +
            '<span class="mail-btn">Confirmar mi correo</span>' +
            '<p class="tiny muted">El enlace vence en 60 minutos y solo se puede usar una vez.</p>' +
            '<div class="mail-url"><span class="tiny muted">Si el botón no abre, copia este enlace en tu navegador:</span><span class="mono">https://aurora.storely.cc/email/verify/9f2c…</span></div>' +
            '<p class="tiny muted">Si no creaste esta cuenta, ignora este correo. Sin confirmar el enlace nadie puede entrar.</p>' +
          '</div>' +
          '<div class="mail-foot"><b>Storely · punto de venta, inventario y caja para negocios de barrio.</b><span>Recibiste este correo porque alguien creó una cuenta en Storely con esta dirección.</span></div>' +
        '</div>' +
        '<div class="mail-note">' + M.ic('info') + ' Textos desde <span class="mono">lang/es/emails.php</span> y <span class="mono">lang/en/emails.php</span>: el correo sale en el idioma del navegador. Un solo enlace firmado, sin imágenes remotas.</div>' +
      '</div>';
    }
  }
];
})();
