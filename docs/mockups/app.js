/* Router, presets y panel de personalización del visor.
   Sin dependencias: se abre con doble clic. */
(function () {
  var SCREENS = []
    .concat(window.S_ACCESO || [])
    .concat(window.S_ONBOARDING || [])
    .concat(window.S_OPERACION || [])
    .concat(window.S_GESTION || [])
    .concat(window.S_COMUNIDAD || [])
    .concat(window.S_VERTICALES || [])
    .concat(window.S_SISTEMA || []);

  var STYLES = [
    { id: 'vega', name: 'Vega', desc: 'Clásico, neutro y familiar', tag: 'general' },
    { id: 'nova', name: 'Nova', desc: 'Menos padding y márgenes', tag: 'SaaS / admin' },
    { id: 'maia', name: 'Maia', desc: 'Redondeado y espacioso', tag: 'consumidor' },
    { id: 'lyra', name: 'Lyra', desc: 'Cuadrado y sharp, mono', tag: 'técnico' },
    { id: 'mira', name: 'Mira', desc: 'El más compacto', tag: 'datos densos' },
    { id: 'luma', name: 'Luma', desc: 'Suave, elevación leve', tag: 'producto' },
    { id: 'sera', name: 'Sera', desc: 'Editorial y tipográfico', tag: 'contenido' },
    { id: 'rhea', name: 'Rhea', desc: 'Luma compacto', tag: 'denso suave' }
  ];

  var BASES = [
    { id: 'neutral', name: 'Neutral', sw: 'oklch(0.556 0 0)' },
    { id: 'stone', name: 'Stone', sw: 'oklch(0.553 0.013 58.071)' },
    { id: 'zinc', name: 'Zinc', sw: 'oklch(0.552 0.016 285.938)' },
    { id: 'mauve', name: 'Mauve', sw: 'oklch(0.542 0.034 322.5)' },
    { id: 'olive', name: 'Olive', sw: 'oklch(0.58 0.031 107.3)' },
    { id: 'mist', name: 'Mist', sw: 'oklch(0.56 0.021 213.5)' },
    { id: 'taupe', name: 'Taupe', sw: 'oklch(0.547 0.021 43.1)' }
  ];

  var THEMES = [
    { id: 'neutral', name: 'Neutral', sw: 'oklch(0.42 0 0)' },
    { id: 'amber', name: 'Amber', sw: 'oklch(0.666 0.179 58.318)' },
    { id: 'blue', name: 'Blue', sw: 'oklch(0.546 0.245 262.881)' },
    { id: 'cyan', name: 'Cyan', sw: 'oklch(0.609 0.126 221.723)' },
    { id: 'emerald', name: 'Emerald', sw: 'oklch(0.596 0.145 163.225)' },
    { id: 'fuchsia', name: 'Fuchsia', sw: 'oklch(0.591 0.293 322.896)' },
    { id: 'green', name: 'Green', sw: 'oklch(0.627 0.194 149.214)' },
    { id: 'indigo', name: 'Indigo', sw: 'oklch(0.511 0.262 276.966)' },
    { id: 'lime', name: 'Lime', sw: 'oklch(0.648 0.2 131.684)' },
    { id: 'orange', name: 'Orange', sw: 'oklch(0.75 0.183 55.934)' },
    { id: 'pink', name: 'Pink', sw: 'oklch(0.592 0.249 0.584)' },
    { id: 'purple', name: 'Purple', sw: 'oklch(0.558 0.288 302.321)' },
    { id: 'red', name: 'Red', sw: 'oklch(0.637 0.237 25.331)' },
    { id: 'rose', name: 'Rose', sw: 'oklch(0.586 0.253 17.585)' },
    { id: 'sky', name: 'Sky', sw: 'oklch(0.588 0.158 241.966)' },
    { id: 'teal', name: 'Teal', sw: 'oklch(0.6 0.118 184.704)' },
    { id: 'violet', name: 'Violet', sw: 'oklch(0.541 0.281 293.009)' },
    { id: 'yellow', name: 'Yellow', sw: 'oklch(0.681 0.162 75.834)' }
  ];

  var RADII = [
    { id: 'none', name: 'None', val: '0' },
    { id: 'small', name: 'Small', val: '.45rem' },
    { id: 'default', name: 'Default', val: '.625rem' },
    { id: 'large', name: 'Large', val: '.875rem' }
  ];

  var BRAND_PRESETS = [
    { name: 'Esmeralda', theme: 'emerald', base: 'zinc', desc: 'lima + verde' },
    { name: 'Grafito', theme: 'neutral', base: 'neutral', desc: 'monocromo' },
    { name: 'Índigo', theme: 'indigo', base: 'zinc', desc: 'azul profundo' },
    { name: 'Borgoña', theme: 'rose', base: 'zinc', desc: 'vino + rosa' },
    { name: 'Cobre', theme: 'amber', base: 'stone', desc: 'ámbar cálido' },
    { name: 'Océano', theme: 'teal', base: 'mist', desc: 'verde azulado' }
  ];

  var KEY = 'storely-docs-mockups';
  var state = { style: 'vega', base: 'zinc', theme: 'emerald', radius: 'default', mode: 'light', screen: '01' };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    ['style', 'base', 'theme', 'radius', 'mode'].forEach(function (k) { if (saved[k]) state[k] = saved[k]; });
  } catch (e) {}

  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function isDark() { return state.mode === 'dark' || (state.mode === 'auto' && mq && mq.matches); }

  function applyTheme() {
    var root = document.documentElement;
    root.dataset.style = state.style;
    root.dataset.base = state.base;
    root.dataset.theme = state.theme;
    root.dataset.radius = state.radius;
    root.dataset.mode = state.mode;
    root.classList.toggle('dark', !!isDark());
    var pill = document.getElementById('presetpill');
    if (pill) {
      pill.innerHTML = '<span class="sw"></span><b>radix-' + state.style + '</b>' +
        '<span>· ' + byId(BASES, state.base).name.toLowerCase() + ' · ' + byId(THEMES, state.theme).name.toLowerCase() + '</span>';
    }
    var code = document.getElementById('presetcode');
    if (code) code.textContent = 'npx shadcn init --style=' + state.style + ' --base=' + state.base + ' --theme=' + state.theme + ' --radius=' + state.radius;
    document.querySelectorAll('[data-set-style],[data-set-base],[data-set-theme],[data-set-radius],[data-set-mode]').forEach(function (el) {
      var k = 'style' in el.dataset ? 'style' : 'base' in el.dataset ? 'base' : 'theme' in el.dataset ? 'theme' : 'radius' in el.dataset ? 'radius' : 'mode';
      var v = el.dataset['set' + k.charAt(0).toUpperCase() + k.slice(1)];
      el.classList.toggle('sel', v === state[k]);
      if (el.classList.contains('preset-card')) {
        var p = BRAND_PRESETS.filter(function (x) { return x.theme === el.dataset.setTheme; })[0];
        el.classList.toggle('sel', !!p && p.theme === state.theme && p.base === state.base);
      }
    });
    save();
  }

  function navHtml() {
    var last = null, html = '';
    SCREENS.forEach(function (s) {
      if (s.group !== last) { html += '<div class="navgroup">' + s.group + '</div>'; last = s.group; }
      html += '<button class="navlink" data-screen="' + s.id + '"><span class="n">' + s.id + '</span><span>' + s.title + '</span></button>';
    });
    return html;
  }

  function go(id) {
    var s = SCREENS.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    state.screen = id;
    var canvas = document.getElementById('canvas');
    try {
      canvas.innerHTML = s.render();
    } catch (err) {
      canvas.innerHTML = '<div style="padding:40px;font-family:monospace;color:var(--destructive)">Error en pantalla ' + id + ': ' + err.message + '</div>';
      console.error(err);
    }
    document.getElementById('crumb').innerHTML = 'Mockups <span class="slashholder">/</span> <b>' + s.group + '</b>';
    document.getElementById('screenpurpose').innerHTML = '<b>' + s.title + '</b> · ' + s.purpose;
    document.getElementById('screendoc').textContent = s.doc;
    document.getElementById('screenblocks').innerHTML = (s.blocks || []).map(function (b) {
      return '<span class="chip">' + b + '</span>';
    }).join('');
    document.querySelectorAll('.navlink').forEach(function (el) {
      el.classList.toggle('active', el.dataset.screen === id);
    });
    if (location.hash !== '#/' + id) location.hash = '#/' + id;
    applyTheme();
    fit();
    save();
  }

  function step(d) {
    var i = SCREENS.map(function (s) { return s.id; }).indexOf(state.screen);
    go(SCREENS[(i + d + SCREENS.length) % SCREENS.length].id);
  }

  function fit() {
    var stage = document.getElementById('stage');
    var canvas = document.getElementById('canvas');
    if (!stage || !canvas) return;
    var k = Math.min((stage.clientWidth - 36) / 1440, (stage.clientHeight - 36) / 900, 1);
    canvas.style.transform = 'translate(-50%, -50%) scale(' + k + ')';
    var zoom = document.getElementById('zoomlabel');
    if (zoom) zoom.textContent = '1440 × 900 · ' + Math.round(k * 100) + '%';
  }

  function customizerHtml() {
    var styles = STYLES.map(function (s) {
      return '<button class="stylecard' + (s.id === state.style ? ' sel' : '') + '" data-set-style="' + s.id + '">' +
        '<div class="smini"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>' +
        '<div class="sname">' + s.name + '</div><div class="sdesc">' + s.desc + '</div></button>';
    }).join('');
    var bases = BASES.map(function (b) {
      return '<button class="swatch' + (b.id === state.base ? ' sel' : '') + '" title="' + b.name + '" data-set-base="' + b.id + '" style="background:' + b.sw + '">' + (b.id === state.base ? M.ic('check') : '') + '</button>';
    }).join('');
    var themes = THEMES.map(function (t) {
      return '<button class="swatch' + (t.id === state.theme ? ' sel' : '') + '" title="' + t.name + '" data-set-theme="' + t.id + '" style="background:' + t.sw + '">' + (t.id === state.theme ? M.ic('check') : '') + '</button>';
    }).join('');
    var radii = RADII.map(function (r) {
      return '<button data-set-radius="' + r.id + '" class="' + (r.id === state.radius ? 'sel' : '') + '">' + r.name + '</button>';
    }).join('');
    var modes = [['light', 'Claro'], ['dark', 'Oscuro'], ['auto', 'Auto']].map(function (m) {
      return '<button data-set-mode="' + m[0] + '" class="' + (m[0] === state.mode ? 'sel' : '') + '">' + m[1] + '</button>';
    }).join('');
    return '<div class="chead"><div class="grow"><h2>Personalizar</h2><p>Preset de shadcn aplicado a las ' + SCREENS.length + ' pantallas</p></div>' +
      M.btn('', 'ghost', { icon: 'x', size: 'sm', iconOnly: true, attrs: 'data-close-customizer' }) + '</div>' +
      '<div class="cbody">' +
      '<div class="cgroup"><div class="clabel"><b>Estilo</b><span>' + STYLES.length + ' disponibles</span></div>' +
      '<div class="stylegrid">' + styles + '</div>' +
      '<div class="cnote">El estilo cambia geometría, densidad y tipografía; no cambia colores. En shadcn se guarda como <span class="mono">radix-' + state.style + '</span>.</div></div>' +
      '<div class="cgroup"><div class="clabel"><b>Color base</b><span>' + byId(BASES, state.base).name + '</span></div><div class="bases">' + bases + '</div>' +
      '<div class="cnote">Define neutros, bordes y el <span class="mono">--ring</span>. 7 opciones en shadcn.</div></div>' +
      '<div class="cgroup"><div class="clabel"><b>Color de tema</b><span>' + byId(THEMES, state.theme).name + '</span></div><div class="swatches">' + themes + '</div>' +
      '<div class="cnote">Solo mueve <span class="mono">--primary</span>, <span class="mono">--sidebar-primary</span> y <span class="mono">--chart-1…5</span>. El anillo de foco sigue al color base.</div></div>' +
      '<div class="cgroup"><div class="clabel"><b>Radio</b><span>' + (RADII.filter(function (r) { return r.id === state.radius; })[0] || {}).val + '</span></div>' +
      '<div class="segmented">' + radii + '</div><div class="cnote">Vega/Nova/Mira lo respetan; Lyra y Sera fuerzan esquinas rectas y Maia/Luma lo amplían.</div></div>' +
      '<div class="cgroup"><div class="clabel"><b>Apariencia</b><span>usuario</span></div><div class="segmented">' + modes + '</div></div>' +
      '</div>' +
      '<div class="cfoot"><code id="presetcode"></code>' + M.btn('Reset', 'outline', { size: 'sm', attrs: 'data-reset' }) + '</div>';
  }

  function openCustomizer(open) {
    var el = document.getElementById('customizer');
    el.classList.toggle('open', open);
    if (open) el.innerHTML = customizerHtml(), applyTheme();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-screen]');
    if (t) { go(t.dataset.screen); return; }
    t = e.target.closest('[data-set-style],[data-set-base],[data-set-theme],[data-set-radius],[data-set-mode]');
    if (t) {
      if (t.dataset.setStyle) state.style = t.dataset.setStyle;
      if (t.dataset.setBase) state.base = t.dataset.setBase;
      if (t.dataset.setTheme) state.theme = t.dataset.setTheme;
      if (t.dataset.setRadius) state.radius = t.dataset.setRadius;
      if (t.dataset.setMode) state.mode = t.dataset.setMode;
      applyTheme();
      go(state.screen);
      var cz = document.getElementById('customizer');
      if (cz.classList.contains('open')) cz.innerHTML = customizerHtml();
      applyTheme();
      return;
    }
    if (e.target.closest('[data-open-customizer]')) { openCustomizer(true); return; }
    if (e.target.closest('[data-close-customizer]')) { openCustomizer(false); return; }
    if (e.target.closest('[data-reset]')) {
      state = { style: 'vega', base: 'zinc', theme: 'emerald', radius: 'default', mode: 'light', screen: state.screen };
      applyTheme(); go(state.screen); return;
    }
    if (e.target.closest('[data-prev]')) step(-1);
    if (e.target.closest('[data-next]')) step(1);
  });

  document.addEventListener('keydown', function (e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Escape') openCustomizer(false);
  });

  if (mq) {
    var onChange = function () { if (state.mode === 'auto') { applyTheme(); go(state.screen); } };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  window.APP = {
    state: state,
    go: go,
    presets: BRAND_PRESETS,
    styles: STYLES,
    themes: THEMES,
    bases: BASES,
    radii: RADII,
    isDark: isDark,
    styleName: function (id) { return byId(STYLES, id).name; },
    themeName: function (id) { return byId(THEMES, id).name; },
    baseName: function (id) { return byId(BASES, id).name; },
    screens: SCREENS
  };

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('navlinks').innerHTML = navHtml();
    applyTheme();
    var initial = (location.hash || '').replace('#/', '') || '01';
    go(SCREENS.some(function (s) { return s.id === initial; }) ? initial : '01');
    setTimeout(fit, 60);
  });
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', function () {
    var id = (location.hash || '').replace('#/', '');
    if (id && id !== state.screen) go(id);
  });
})();
