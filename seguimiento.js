/* seguimiento.js: analítica propia de Momenturies (los datos van al Vestuario, pestaña «Usuarios») y notificaciones.
   · Sin aceptar la analítica: solo se suma 1 a la página vista, sin identificar a nadie ni guardar nada en el navegador.
   · Aceptada: visitante anónimo (mm_v), páginas, clics en botones y enlaces, scroll, tiempo y pasos del personalizador.
     Nunca se manda lo que el cliente escribe, ni fotos, ni la IP.
   · ?noseguir=1 en la URL excluye este navegador (para vosotros). */
(function () {
  var API = 'https://staff.momenturies.com/t', VAPID = 'BD6YK3TgvtrOi_v6KtCwOQxyIgwOU9n8wPDStgwOMZUfGOIWrLYjvee_xh9I-1gdSjjGFlxsJhMNzIUahF-d7V0';
  var activo = /(^|\.)momenturies\.com$/.test(location.hostname) && location.pathname.indexOf('/vista-cambios') !== 0;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  if (/[?&]noseguir=1/.test(location.search)) ls('mm_noseguir', '1');
  if (/[?&]noseguir=0/.test(location.search)) { try { localStorage.removeItem('mm_noseguir'); } catch (e) {} }
  if (ls('mm_noseguir') || /(^|;\s*)mm_equipo=1/.test(document.cookie)) activo = false;   // 22-dic: mm_equipo la pone el panel del Vestuario
  if (navigator.webdriver && !/[?&]fbtest=1/.test(location.search)) activo = false;   // 23-dic: navegador automático (nuestras pruebas): no es un cliente
  /* 6-dic: la revisión y vista previa de anuncios de Meta llega con utm sin rellenar ({{campaign.name}}) o codificadas dos veces
     (ABO+TEST+%C2%B7…). No es gente: no se cuenta nada (el 1-dic sumó ~7 «visitas» por anuncio, también de los pausados) */
  try { var qr = new URLSearchParams(location.search); if (['utm_source', 'utm_campaign', 'utm_term', 'utm_content'].some(function (k) { return /\{\{|%[0-9a-f]{2}/i.test(qr.get(k) || ''); })) activo = false; } catch (e) {}
  var uid = function () { return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); };
  var cola = [], ok = false, v = null, s = null, origen = null, anuncio = null, paginaYa = false, anonYa = null;
  var path = location.pathname.replace(/\.html$/, '') || '/';
  var envia = function (cuerpo, url) {
    var t = JSON.stringify(cuerpo);
    try { if (navigator.sendBeacon && navigator.sendBeacon(API + (url || '/e'), new Blob([t], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(API + (url || '/e'), { method: 'POST', body: t, keepalive: true, headers: { 'content-type': 'text/plain' }, mode: 'cors' }); } catch (e) {}
  };
  /* 29-nov: zona horaria del navegador; detrás de la puerta de Fly el servidor ve París y saca el país de aquí */
  var zona = null; try { zona = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) {}
  /* 29-nov: si esta página ya se contó como anónima (se acepta después de cargar), el primer lote lo dice para descontarla */
  function vuelca() { if (!ok || !cola.length) return; var c = { v: v, s: s, o: origen, c: anuncio, z: zona, ev: cola.splice(0, 60) }; if (anonYa) { c.ya = anonYa; if (pasosYa.length) c.ya.pasos = pasosYa.splice(0); anonYa = null; } envia(c); }
  function ev(t, d) { if (!ok) return; cola.push({ t: t, n: Date.now(), p: path, d: d }); if (cola.length >= 40) vuelca(); }

  function deDonde() {
    var q = new URLSearchParams(location.search), u = q.get('utm_source');
    if (u) return u + (q.get('utm_campaign') ? ' / ' + q.get('utm_campaign') : '');
    if (q.get('fbclid')) return 'meta (anuncio)';
    if (q.get('gclid')) return 'google (anuncio)';
    try { var r = document.referrer && new URL(document.referrer).hostname; if (r && !/momenturies\.com$/.test(r)) return r.replace(/^www\./, ''); } catch (e) {}
    return null;
  }
  /* 29-nov: qué anuncio la trajo (utm_content = nombre del anuncio en Meta), solo si viene con utm */
  function anuncioDe() {
    try { var q = new URLSearchParams(location.search); return q.get('utm_source') && q.get('utm_content') ? q.get('utm_content').slice(0, 120) : null; } catch (e) { return null; }
  }
  function etiqueta(el) {
    var t = (el.getAttribute('aria-label') || el.innerText || el.title || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    return (el.id ? '#' + el.id + ' ' : '') + (t || el.className || el.tagName);
  }
  function arranca() {
    if (ok || !activo) return;
    v = ls('mm_v'); if (!v) { v = uid(); ls('mm_v', v); }
    try {
      s = sessionStorage.getItem('mm_s'); origen = sessionStorage.getItem('mm_o'); anuncio = sessionStorage.getItem('mm_c');
      if (!s) { s = uid(); sessionStorage.setItem('mm_s', s); origen = deDonde(); if (origen) sessionStorage.setItem('mm_o', origen); anuncio = anuncioDe(); if (anuncio) sessionStorage.setItem('mm_c', anuncio); }
    } catch (e) { s = s || uid(); anuncio = anuncio || anuncioDe(); }
    ok = true;
    if (!paginaYa) { paginaYa = true; ev('pagina', document.title.slice(0, 60)); }
    if (/\/(cuadro|sobremesa|iman)$/.test(path)) ev('editor');
    var hito = 0, ini = Date.now();
    addEventListener('scroll', function () {
      var h = document.documentElement.scrollHeight - innerHeight; if (h < 200) return;
      var p = Math.floor((scrollY / h) * 4) * 25;
      if (p > hito) { hito = p; ev('scroll', p + ' %'); }
    }, { passive: true });
    document.addEventListener('click', function (e) {
      var el = e.target.closest && e.target.closest('a,button,[role=button],summary');
      if (el) ev('clic', etiqueta(el));
    }, true);
    addEventListener('error', function (e) { ev('error', String(e.message || 'error').slice(0, 120) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno); });
    setInterval(vuelca, 5000);
    var fin = function () { if (document.visibilityState === 'hidden') { ev('tiempo', Math.round((Date.now() - ini) / 1000) + ' s'); vuelca(); } };
    document.addEventListener('visibilitychange', fin);
    addEventListener('pagehide', vuelca);
  }

  /* 29-nov · Medición exenta de consentimiento (guía de la AEPD sobre medición de audiencia, enero de 2024): de quien no
     acepta, solo estadísticas anónimas por página que el Vestuario suma por día: tiempo en la página, hasta dónde baja,
     qué botones pulsa, cuánto tarda en cargar y tipo de pantalla. Sin identificador. Para el rebote se guarda en la pestaña
     (sessionStorage, se borra al cerrarla) solo la página de entrada, y se avisa una vez si ve una segunda página. */
  function estadisticas(interno) {
    var ini = Date.now(), max = 0, maxY = 0, clics = [], hecho = false;
    try {
      if (!interno) { sessionStorage.setItem('mm_ae', path); sessionStorage.removeItem('mm_a2'); }
      else { var e = sessionStorage.getItem('mm_ae'); if (e && !sessionStorage.getItem('mm_a2')) { sessionStorage.setItem('mm_a2', '1'); envia({ a: 3, p: e }); } }
    } catch (x) {}
    var mide = function () { var h = document.documentElement.scrollHeight - innerHeight; max = Math.max(max, h <= 0 ? 100 : Math.min(100, Math.round((scrollY / h) * 100))); maxY = Math.max(maxY, scrollY); };
    addEventListener('scroll', mide, { passive: true }); addEventListener('load', mide);
    document.addEventListener('click', function (e) { var el = e.target.closest && e.target.closest('a,button,[role=button],summary'); if (el && clics.length < 15) clics.push(etiqueta(el)); }, true);
    var fin = function () {
      if (hecho || ok) return; hecho = true;   // si ha aceptado la analítica entretanto, ya lo cuenta el seguimiento normal
      var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      envia({ a: 2, p: path, t: Math.round((Date.now() - ini) / 1000), s: max, c: clics, l: n ? Math.round(n.loadEventEnd || n.domContentLoadedEventEnd || 0) : 0,
        w: innerWidth < 600 ? 'móvil' : innerWidth < 1024 ? 'tablet' : 'ordenador',
        pa: Math.round((maxY / Math.max(1, innerHeight)) * 10) / 10 });   // 18-dic (MOM-69, punto 5): pantallas que baja (el % engaña en páginas largas)
    };
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') fin(); });
    addEventListener('pagehide', fin);
  }

  /* ── notificaciones ── */
  var estadoActual = null;
  var soporta = function () { return activo && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; };
  function claveBin() { var b = atob(VAPID.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, function (c) { return c.charCodeAt(0); }); }
  function alta() {
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') { ls('mm_push_no', String(Date.now())); return; }
      return navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; })
        .then(function (r) { return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: claveBin() }); })
        .then(function (sub) {
          var yo = ls('mm_v'); if (!yo) { yo = uid(); ls('mm_v', yo); }
          var e = estadoActual || {};
          envia({ endpoint: sub.endpoint, v: yo, estado: e.e, resumen: e.r, url: e.u }, '/push');
          ls('mm_push', '1'); ev('aviso_si');
        });
    }).catch(function () {});
  }
  /* 13-nov (Marc): sin cartel propio («¿Te avisamos…?»). Cuando se queda algo a medias, en su siguiente toque sale
     directamente el permiso del navegador (Permitir / No permitir); los navegadores solo lo dejan pedir tras un toque.
     Qué aviso le llega y cuándo se decide en staff, /panel/avisos. */
  var pidiendo = false;
  function invita() {
    if (pidiendo || !soporta() || Notification.permission !== 'default' || ls('mm_push')) return;
    var no = +ls('mm_push_no') || 0; if (Date.now() - no < 60 * 864e5) return;
    pidiendo = true;
    var pide = function () {
      document.removeEventListener('pointerup', pide, true); document.removeEventListener('keyup', pide, true);
      if (Notification.permission === 'default') alta().then(function () { if (!ls('mm_push')) ev('aviso_no'); });
    };
    document.addEventListener('pointerup', pide, true); document.addEventListener('keyup', pide, true);
  }

  /* API para las páginas */
  window.mmEvento = function (t, d) { if (ok) ev(t, d); else pasoAnonimo(t); };
  /* 6-dic: embudo de quien no acepta cookies (exento, guía AEPD): un contador por día, página y paso, una vez por sesión y
     paso, y si la sesión entró por un anuncio de Meta. Sin identificador: solo marcas en sessionStorage que se borran al cerrar */
  var pasosYa = [];
  function pasoAnonimo(k) {
    if (!activo || ok || ['editor', 'foto', 'carrito', 'checkout'].indexOf(k) < 0) return;
    try { if (sessionStorage.getItem('mm_p_' + k)) return; sessionStorage.setItem('mm_p_' + k, '1'); } catch (e) { return; }
    var m = 0; try { m = sessionStorage.getItem('mm_ad') ? 1 : 0; } catch (e) {}
    envia({ a: 5, p: path, k: k, m: m });
    pasosYa.push({ k: k, p: path, m: m, n: Date.now() });   // 22-dic: si luego acepta en esta página, el Vestuario los resta (si no, contaba dos veces)
  }
  /* estado = editor | carrito | checkout: dónde se ha quedado, para el recordatorio */
  window.mmEstado = function (e, r, u) {
    var nuevo = { e: e, r: r, u: u || (location.pathname + '?' + (e === 'editor' ? 'retomar=1' : 'carrito=1')) };
    var igual = estadoActual && estadoActual.e === nuevo.e && estadoActual.r === nuevo.r;
    estadoActual = nuevo;
    if (!igual) { if (ok) ev('estado', nuevo); else if (ls('mm_push') && ls('mm_v')) envia({ v: ls('mm_v'), s: 'push', ev: [{ t: 'estado', n: Date.now(), p: path, d: nuevo }] }); }
    if (e === 'carrito') invita(); else if (e === 'editor') setTimeout(invita, 25000);
  };
  /* 22-dic (Marc: «los errores tienen que quedar registrados»): fallos de la web y camino al pago, de todas las visitas.
     Registro técnico: qué ha pasado, en qué página y en qué navegador. Sin identificador ni nada de lo que escribe o sube el cliente.
     k: pago_inicia | pago_sale | pago_vuelve | pago_deja | pago_error | subida | diseno | foto | js */
  var regYa = {}, regN = 0;
  window.mmRegistra = function (k, m) {
    if (!activo) return;
    m = String(m == null ? '' : (m.message || m)).replace(/https?:\/\/[^\s'")]+/g, function (u) { return u.split('?')[0].split('/').pop() || 'url'; })
      .replace(/[^\s@]+@[^\s@]+\.[^\s@:]+/g, '[correo]').replace(/\d{9,}/g, '#').slice(0, 200);
    var id = k + m; if (k.indexOf('pago_') && regYa[id]) return;   // el mismo fallo, una vez por página; los pasos del pago, siempre
    if (k.indexOf('pago_') && ++regN > 30) return; regYa[id] = 1;   // 23-dic: los pasos del pago, siempre, aunque haya muchos fallos
    envia({ a: 6, p: path, k: k, m: m });
  };
  var RUIDO = /Java object is gone|^Script error|_AutofillCallbackHandler|ResizeObserver loop|Object Not Found Matching Id/;
  if (activo) {
    addEventListener('error', function (e) {
      if (!e.message || RUIDO.test(e.message) || /^(chrome|safari|moz)[\w-]*-extension:/.test(e.filename || '')) return;
      mmRegistra('js', e.message + ' @' + String(e.filename || '').split('?')[0].split('/').pop() + ':' + e.lineno);
    });
    addEventListener('unhandledrejection', function (e) {
      var r = e.reason, m = r && (r.message || r); if (!m || r.name === 'AbortError' || RUIDO.test(m)) return;
      mmRegistra('js', 'promesa: ' + m);
    });
    /* vuelve de la página de pago (atrás o abriendo otra vez la web en la misma pestaña): cuántos segundos ha estado fuera */
    var vuelta = function () {
      try { var t = Number(sessionStorage.getItem('mm_pago')); if (!t) return; sessionStorage.removeItem('mm_pago'); if (Date.now() - t < 36e5) mmRegistra('pago_vuelve', 'a los ' + Math.round((Date.now() - t) / 1000) + ' s'); } catch (e) {}
    };
    vuelta(); addEventListener('pageshow', function (e) { if (e.persisted) vuelta(); });
  }
  window.mmVisitante = function () { return ok || ls('mm_push') ? ls('mm_v') : null; };

  window.mmSeguimiento = {
    activar: arranca,
    /* 29-nov: sin cookies ni almacenamiento: de dónde viene (utm, fbclid, referente) y si llega de fuera, para contar visitas reales */
    anonimo: function () {
      if (!activo || ok) return;
      var interno = false;
      try { interno = !!document.referrer && /(^|\.)momenturies\.com$/.test(new URL(document.referrer).hostname); } catch (e) {}
      var cuenta = { a: 1, p: path, o: interno ? null : deDonde(), c: interno ? null : anuncioDe(), i: interno ? 1 : 0, z: zona };
      envia(cuenta);
      anonYa = { p: cuenta.p, o: cuenta.o, c: cuenta.c, i: cuenta.i, n: Date.now() };
      if (!interno && /facebook|instagram|^ig|^meta/i.test(cuenta.o || '')) try { sessionStorage.setItem('mm_ad', '1'); } catch (e) {}
      if (/\/(cuadro|sobremesa|iman)$/.test(path)) pasoAnonimo('editor');
      estadisticas(interno);
    },
    /* 1-dic (MOM-46): el aviso de cookies de la primera visita. aviso(ini) empieza a mirar; eleccion(k) cuenta qué eligió
       (aceptar | rechazar | parcial) y si se va con el aviso abierto cuenta «sin_elegir». Solo un contador anónimo por día
       y página (con el tipo de navegador y los segundos), una vez por página: así se sabe qué parte se va por el aviso. */
    /* 6-dic: el aviso ya no bloquea, así que se puede usar la web con él abierto. Se cuenta una vez por sesión: si toca la web
       (cualquier clic fuera del aviso) y se va o cambia de página sin elegir, cuenta «navega» (se quedó), no «sin_elegir» (se fue).
       Si después elige en otra página, esa elección también se cuenta. */
    aviso: function (ini) {
      if (!activo || vigila) return;
      var ya = null; try { ya = sessionStorage.getItem('mm_av'); } catch (e) {}
      if (ya && ya !== 'navega') return;
      vigila = ini || Date.now(); soloEleccion = ya === 'navega';
      document.addEventListener('click', function (e) { if (!(e.target.closest && e.target.closest('.mmck'))) usado = true; }, true);
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') cuentaAviso('sin_elegir'); });
      addEventListener('pagehide', function () { cuentaAviso('sin_elegir'); });
    },
    eleccion: function (k) { if (vigila) cuentaAviso(k); }
  };
  var vigila = 0, avisoHecho = false, usado = false, soloEleccion = false;
  /* 18-dic: si sale un momento de la app (pestaña oculta) ya se contaba «sin_elegir» y, si volvía y aceptaba, el «Aceptar» se
     perdía. Ahora esa elección se cuenta igual y le dice al Vestuario que reste el «sin_elegir»/«navega» que ya mandó (c) */
  function cuentaAviso(k) {
    if (!vigila) return;
    var eleccion = k !== 'sin_elegir';
    if (avisoHecho && !(eleccion && (avisoHecho === 'sin_elegir' || avisoHecho === 'navega'))) return;
    if (k === 'sin_elegir') { if (soloEleccion) return; if (usado) k = 'navega'; }
    var antes = avisoHecho; avisoHecho = k;
    try { sessionStorage.setItem('mm_av', k); } catch (e) {}
    var b = { a: 4, p: path, k: k, t: Math.round((Date.now() - vigila) / 1000) };
    if (antes) b.c = antes;
    envia(b);
  }
})();
