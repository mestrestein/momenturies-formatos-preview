/* Momenturies · aviso de cookies + píxel de Meta (28-oct-2026)
   - El píxel (Pixel | Momenturies | Shopify, 1917299959243159) solo se carga si el visitante acepta la publicidad.
     La elección se guarda en localStorage «mm_cookies» y se puede cambiar con cualquier enlace [data-mm-cookies].
   - Nunca se carga en la vista previa (/vista-cambios) ni fuera de momenturies.com. Para probar: ?fbtest=1 (dura la sesión).
   - Eventos de esta web: PageView, ViewContent, CustomizeProduct, AddToCart, Lead y Contact.
     InitiateCheckout y Purchase los manda Shopify (canal Facebook & Instagram): aquí NO, para no contarlos dos veces.
   - Las páginas llaman a window.mmTrack('Evento', {...}). Sin consentimiento no se manda nada.
   - GA4 (16-nov-2026, tarde): embudo de compra, formularios y pasos del personalizador también van a GA4 (ver cargarGA).
   - VERSION 2 (16-nov-2026): entra Google Analytics en «Analítica», así que se vuelve a preguntar a todos.
   - La elección dura 6 meses; luego se vuelve a preguntar. Textos en inglés si la página está en inglés.
   - GA4: hueco preparado (vacío = sin Google Analytics). Al rellenarlo sale la casilla «Analítica» y va con Consent Mode v2.
   - 29-nov-2026 (Aitor, MOM-41): GA4 en Consent Mode avanzado (pings sin cookies de quien no acepta), Aceptar como
     botón principal y texto corto, aviso que bloquea la página la primera vez hasta elegir, y eventID en el píxel + hueco CAPI (apagado) para la API de conversiones.
   Sustituye al consent.js del commit b4e96b7 (mismo nombre, estaba apagado sin ID).
   - Klaviyo (11-nov-2026): KLAVIYO = clave pública (Site ID, 6 caracteres) y KLAVIYO_LISTA = id de la lista de novedades.
     Vacío = apagado. Su script (cookie __kla_id) va con el permiso de publicidad, igual que el píxel, y recibe
     Viewed Product y Added to Cart. El alta en la lista (formulario «lanzamiento») NO depende de las cookies: la persona
     da su correo a propósito; Klaviyo le manda el correo de confirmación (doble opt-in). */
(function () {
  var PIXEL = '1917299959243159', GA4 = 'G-S59KRN2H2Q', CLARITY = '', KEY = 'mm_cookies', VERSION = 2, DURA = 182 * 864e5;
  var KLAVIYO = 'XD3GkM', KLAVIYO_LISTA = 'SUUQzW', KLAVIYO_API = '2024-10-15';
  var path = location.pathname;

  var prueba = /[?&]fbtest=1(&|$)/.test(location.search);
  try {
    if (prueba) sessionStorage.setItem('mm_fbtest', '1');
    prueba = prueba || sessionStorage.getItem('mm_fbtest') === '1';
  } catch (e) {}
  var activo = prueba || (/(^|\.)momenturies\.com$/.test(location.hostname) && path.indexOf('/vista-cambios') !== 0);
  /* 29-nov (Marc): el equipo no cuenta. Abrir una vez momenturies.com/?noseguir=1 en cada navegador (o ?noseguir=0 para volver):
     sin píxel de Meta, GA4, Klaviyo ni analítica propia, para que Meta no aprenda de nuestras visitas de prueba. */
  try {
    var ns = /[?&]noseguir=([01])/.exec(location.search);
    if (ns) ns[1] === '1' ? localStorage.setItem('mm_noseguir', '1') : localStorage.removeItem('mm_noseguir');
    if (localStorage.getItem('mm_noseguir') && !prueba) activo = false;
    /* 22-dic (MOM-73): la cookie mm_equipo la pone el Vestuario a quien abre el panel con su sesión: ese navegador no cuenta */
    if (/(^|;\s*)mm_equipo=1/.test(document.cookie) && !prueba) activo = false;
    /* 18-dic (MOM-69, punto 6): las visitas de prueba con un enlace de anuncio (utm con PRUEBA o claude-check) tampoco
       cuentan, en toda la pestaña: ni píxel, ni GA4, ni contadores propios */
    if (/[?&]utm_[a-z]+=[^&]*(prueba|claude-check)/i.test(location.search)) sessionStorage.setItem('mm_prueba_utm', '1');
    if (sessionStorage.getItem('mm_prueba_utm') && !prueba) activo = false;
  } catch (e) {}

  function leer() {
    try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); return c && c.v === VERSION && Date.now() - c.t < DURA ? c : null; } catch (e) { return null; }
  }
  function guardar(ads, ana) {
    var c = { v: VERSION, ads: !!ads, ana: !!ana, t: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    return c;
  }

  /* 18-dic (Marc): de dónde viene quien compra. Al llegar de fuera (anuncio, bio de Instagram, Google…) se guarda ese
     origen 7 días (la ventana de clic de Meta) y editor.js lo pone en el carrito: cada pedido de Shopify dice de dónde
     vino aunque no acepte las cookies, y el Vestuario manda la compra a Meta con el clic del anuncio (fbclid).
     Las visitas de revisión de Meta (utm sin rellenar o codificadas dos veces) y el equipo (?noseguir=1) no cuentan. */
  try {
    var oq = new URLSearchParams(location.search), orig = null;
    var revision = ['utm_source', 'utm_campaign', 'utm_term', 'utm_content'].some(function (k) { return /\{\{|%[0-9a-f]{2}/i.test(oq.get(k) || ''); });
    if (activo && !revision) {
      if (oq.get('utm_source')) orig = { s: oq.get('utm_source'), m: oq.get('utm_medium'), c: oq.get('utm_campaign'), a: oq.get('utm_content') };
      else if (oq.get('fbclid')) orig = { s: 'meta', m: 'anuncio' };
      else if (oq.get('gclid')) orig = { s: 'google', m: 'cpc' };
      else { var rf = document.referrer && new URL(document.referrer).hostname; if (rf && !/(^|\.)momenturies\.com$/.test(rf)) orig = { s: rf.replace(/^www\./, ''), m: 'referido' }; }
      if (orig) { orig.f = oq.get('fbclid') || null; orig.l = path; orig.t = Date.now(); localStorage.setItem('mm_origen', JSON.stringify(orig)); }
    }
  } catch (e) {}
  window.mmOrigen = function () {
    try { var o = JSON.parse(localStorage.getItem('mm_origen') || 'null'); return o && Date.now() - o.t < 7 * 864e5 ? o : null; } catch (e) { return null; }
  };
  /* para el carrito: si aceptó la publicidad, la compra ya la manda Shopify a Meta y el Vestuario no la repite */
  window.mmPermisos = function () { var c = leer(); return c ? (c.ads ? 'publicidad' : 'sin_publicidad') + (c.ana ? '+analitica' : '') : 'sin_elegir'; };

  /* ═════ GOOGLE ANALYTICS (apagado mientras GA4 esté vacío) ═════ */
  var gaCargado = false;
  if (GA4 && activo) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  }
  /* 16-nov: GA4 recibe también el embudo (view_item, add_to_cart, view_cart, remove_from_cart, begin_checkout), los
     formularios (generate_lead, contact) y cada paso del personalizador (editor_*: foto, formato, talla, color…).
     Solo con la analítica aceptada. add_shipping_info, add_payment_info y purchase los manda el píxel de GA4 del
     checkout de Shopify (Ajustes → Eventos de clientes), no esta web: así no se cuentan dos veces.
     La cookie _ga va en .momenturies.com para que checkout.momenturies.com siga la misma visita. */
  /* 29-nov (Aitor) · CONSENT MODE AVANZADO: el ~95 % no acepta ni rechaza, y sin elegir GA4 no veía a nadie.
     Ahora gtag.js se carga SIEMPRE con todo denegado: a quien no ha aceptado la analítica GA4 lo cuenta con pings
     sin cookies (sin _ga, sin identificador, sin datos de publicidad) y lo modela; al aceptar pasa a «granted» con cookies.
     Si rechaza la analítica, se queda en pings sin cookies, igual que quien no ha elegido. */
  var gaCola = [], ultimoCarrito = null, gaBaseOk = false;
  function gaBase() {
    if (gaBaseOk || !GA4 || !activo) return;
    gaBaseOk = true;
    gtag('set', 'ads_data_redaction', true);
    /* 8-dic (MOM-47): gtag.js (181 KB) ya no compite con la primera foto: se pide 1 s después de cargar la página, en un
       rato libre, o antes si la persona toca o hace scroll. Lo que se manda antes espera en dataLayer y sale igual. */
    var gaPedido = false, pedirGa = function () {
      if (gaPedido) return; gaPedido = true;
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4; document.head.appendChild(s);
    };
    var gaLuego = function () { setTimeout(function () { (window.requestIdleCallback || setTimeout)(pedirGa, { timeout: 1500 }); }, 1000); };
    if (document.readyState === 'complete') gaLuego(); else window.addEventListener('load', gaLuego, { once: true });
    ['pointerdown', 'scroll', 'keydown'].forEach(function (t) { window.addEventListener(t, pedirGa, { once: true, passive: true }); });
    gtag('js', new Date());
    gtag('config', GA4, { cookie_domain: 'momenturies.com', linker: { domains: ['momenturies.com', 'checkout.momenturies.com'] } });
    var vc = verContenido();
    if (vc) gtag('event', 'view_item', { currency: 'EUR', value: vc.value || 0, items: [{ item_id: vc.content_ids[0], item_name: vc.content_name, item_category: vc.content_category, price: vc.value || undefined }] });
    gaCola.splice(0).forEach(function (a) { gtag('event', a[0], a[1]); });
    /* 29-nov: cuánto tarda en cargar la página (para ver si se van antes de verla) y si el aviso sigue sin contestar */
    var cargaOk = function () { setTimeout(function () {
      var n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      gtag('event', 'carga_pagina', { ms: Math.round(n ? n.loadEventEnd || n.domContentLoadedEventEnd : performance.now()), con_aviso: leer() ? 'no' : 'si' });
    }, 0); };
    if (document.readyState === 'complete') cargaOk(); else window.addEventListener('load', cargaOk);
  }
  /* con la analítica aceptada: cookies de GA4 (misma visita al pasar al pago) */
  function cargarGA() {
    if (gaCargado || !GA4 || !activo) return;
    gaCargado = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gaBase();
  }
  /* manda un evento a GA4: con permiso, con cookies; sin él, como ping sin cookies (Consent Mode lo decide) */
  function ga(evento, params) {
    if (!GA4 || !activo) return false;
    if (gaBaseOk) gtag('event', evento, params || {}); else gaCola.push([evento, params || {}]);
    var c = leer();
    return !!(c && c.ana);
  }
  /* los eventos de Meta, con nombre y forma de GA4 */
  function aGA(evento, d) {
    if (evento === 'AddToCart') {
      var ids = d.content_ids || [], n = d.num_items || 1;
      var items = ids.map(function (id) { return { item_id: id, item_name: d.content_name || nombreDe(id), quantity: ids.length === 1 ? n : 1 }; });
      ultimoCarrito = { currency: 'EUR', value: d.value || 0, items: items };
      return ga('add_to_cart', ultimoCarrito);
    }
    if (evento === 'CustomizeProduct') return ga('customize_product', { item_id: (d.content_ids || [])[0], item_name: d.content_name });
    if (evento === 'Lead') return ga('generate_lead', { lead_source: d.content_name || 'web' });
    if (evento === 'Contact') return ga('contact', {});
    return ga(String(evento).toLowerCase(), {});
  }
  function nombreDe(id) {
    for (var k in PAGINAS) if (PAGINAS[k][1] === id) return PAGINAS[k][0];
    return { metal: 'Cuadro de aluminio', madera: 'Sobremesa de aluminio', nevera: 'Imán de nevera' }[id] || id;
  }
  /* pasos del personalizador (editor.js → mmEvento): además de la analítica propia, a GA4 */
  var PASOS = { carrito: 'view_cart', quitar_del_carrito: 'remove_from_cart', checkout: 'begin_checkout' };
  function envolverEvento() {
    var orig = window.mmEvento;
    if (!orig || orig.conGA) return;
    window.mmEvento = function (t, d) {
      try { orig(t, d); } catch (e) {}
      var nombre = PASOS[t];
      if (nombre === 'begin_checkout' || nombre === 'view_cart') ga(nombre, ultimoCarrito || { currency: 'EUR' });
      else if (nombre) ga(nombre, { currency: 'EUR' });
      else ga('editor_' + String(t).replace(/[^a-z0-9_]/gi, '_').slice(0, 30), d == null ? {} : { detalle: String(d).slice(0, 100) });
    };
    window.mmEvento.conGA = true;
  }

  /* Clarity (grabaciones y mapas de calor): solo con la analítica aceptada; se enciende poniendo el id arriba */
  var clarityCargado = false;
  function cargarClarity() {
    if (clarityCargado || !CLARITY || !activo) return;
    clarityCargado = true;
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', CLARITY);
  }
  /* analítica propia (seguimiento.js): se carga siempre; sin permiso solo cuenta la página, de forma anónima */
  function seguimiento(ana) {
    var run = function () {
      envolverEvento(); if (!window.mmSeguimiento) return;
      if (ana) mmSeguimiento.activar(); else mmSeguimiento.anonimo();
      /* 1-dic (MOM-46): qué se hace con el aviso de la primera vez (aunque elija antes de que cargue seguimiento.js) */
      if (avisoIni && mmSeguimiento.aviso) { mmSeguimiento.aviso(avisoIni); if (elegido) mmSeguimiento.eleccion(elegido); }
    };
    if (window.mmSeguimiento) return run();
    var s = document.createElement('script'); s.src = 'seguimiento.js?v=8'; s.async = true; s.onload = run; document.head.appendChild(s);
  }

  /* ═════ PÍXEL ═════ */
  var cargado = false, cola = [];
  function cargarPixel() {
    if (cargado || !activo) return;
    cargado = true;
    galletasMeta();
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
      t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL);
    meta('PageView', {});
    var vc = verContenido();
    if (vc) meta('ViewContent', vc);
    cola.splice(0).forEach(function (a) { meta(a[0], a[1]); });
  }

  /* 29-nov (Aitor) · API DE CONVERSIONES: Meta avisa de que solo ve en el servidor los PageView del pago de Shopify
     («Tu servidor está enviando 124 eventos menos que el píxel»). Cada evento del píxel lleva ahora un eventID y, si CAPI
     tiene dirección, se manda también al worker para que lo reenvíe a Meta con el mismo event_id (Meta los junta, no
     cuenta dos veces). Solo con el permiso de publicidad, igual que el píxel.
     CAPI vacío = apagado: el worker de staff.momenturies.com tiene que tener antes la ruta y el token de Meta (Marc).
     Lo que manda: { event_name, event_id, event_time, event_source_url, fbp, fbc, custom_data }. La IP y el
     navegador los pone el worker con la petición. */
  var CAPI = 'https://staff.momenturies.com/t/capi';   // 29-nov (Marc, MOM-42): ruta /t/capi del Vestuario, con la IP real que pasa la puerta de Fly
  function idEvento() { return (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2)); }
  function galleta(n) { var m = document.cookie.match('(?:^|;\\s*)' + n + '=([^;]*)'); return m ? decodeURIComponent(m[1]) : null; }
  /* 29-nov (Marc): con el permiso de publicidad, _fbc y _fbp se guardan aquí mismo (formato de Meta, en .momenturies.com)
     antes de cargar el píxel: el clic del anuncio (fbclid) no se pierde si cambia de página antes de que cargue fbevents.js,
     la API de conversiones lleva siempre fbp desde el primer evento y el pago (checkout.momenturies.com) las ve también.
     fbevents.js reutiliza las que encuentra. */
  function galletasMeta() {
    try {
      var dom = /(^|\.)momenturies\.com$/.test(location.hostname) ? '; domain=.momenturies.com' : '';
      var pon = function (n, v) { document.cookie = n + '=' + v + '; path=/; max-age=' + (90 * 86400) + dom + '; SameSite=Lax; Secure'; };
      var q = /[?&]fbclid=([^&#]+)/.exec(location.search), ya = galleta('_fbc');
      if (q && (!ya || ya.split('.').slice(3).join('.') !== q[1])) pon('_fbc', 'fb.1.' + Date.now() + '.' + q[1]);
      if (!galleta('_fbp')) pon('_fbp', 'fb.1.' + Date.now() + '.' + Math.floor(1e9 + Math.random() * 9e9));
    } catch (e) {}
  }
  function fbc() {
    var c = galleta('_fbc'); if (c) return c;
    var q = /[?&]fbclid=([^&#]+)/.exec(location.search);
    return q ? 'fb.1.' + Date.now() + '.' + q[1] : null;
  }
  /* 29-nov (Marc, MOM-42): emparejamiento avanzado en la API de conversiones, solo con permiso de publicidad: correo (si lo
     escribe en el pago del editor) e identificador de visitante, siempre cifrados con SHA-256 en el navegador. */
  var emCifrado = null, idCifrado = null;
  function cifrar(t) {
    try { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)).then(function (b) { return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }
    catch (e) { return Promise.resolve(null); }
  }
  try { var vis = localStorage.getItem('mm_v'); if (vis) cifrar(vis).then(function (h) { idCifrado = h; }); } catch (e) {}
  function meta(evento, datos) {
    var id = idEvento();
    fbq('track', evento, datos || {}, { eventID: id });
    if (!CAPI || prueba) return;
    var cuerpo = JSON.stringify({ event_name: evento, event_id: id, event_time: Math.floor(Date.now() / 1000),
      event_source_url: location.href, fbp: galleta('_fbp'), fbc: fbc(), em: emCifrado, external_id: idCifrado, custom_data: datos || {} });
    try { if (navigator.sendBeacon && navigator.sendBeacon(CAPI, new Blob([cuerpo], { type: 'text/plain' }))) return; } catch (e) {}
    try { fetch(CAPI, { method: 'POST', body: cuerpo, keepalive: true, mode: 'cors', headers: { 'content-type': 'text/plain' } }).catch(function () {}); } catch (e) {}
  }

  /* ═════ KLAVIYO (apagado mientras KLAVIYO esté vacío) ═════ */
  var klCargado = false;
  function kl(accion, a, b) { if (!KLAVIYO || !activo) return; window._learnq = window._learnq || []; window._learnq.push(b === undefined ? [accion, a] : [accion, a, b]); }
  function cargarKlaviyo() {
    if (klCargado || !KLAVIYO || !activo) return;
    klCargado = true;
    /* 1-dic (Marc): al cerrar el popup de la oferta, Klaviyo dejaba abajo una barra («teaser») que había que cerrar otra vez.
       Fuera: el −10 % sigue en el botón «Consíguelo» de la ficha. */
    /* 8-dic (Aitor): con display:none la barra no llega a pintarse, Klaviyo no termina de cerrar el pop-up y deja encima una capa
       invisible a pantalla completa que bloquea la página (visto en el ordenador). Oculta pero pintada, Klaviyo cierra bien. */
    var st = document.createElement('style'); st.textContent = '[class*="kl-teaser-"],[class*="kl-teaser-"] *{opacity:0!important;pointer-events:none!important}'; document.head.appendChild(st);
    var s = document.createElement('script'); s.async = true; s.src = 'https://static.klaviyo.com/onsite/js/klaviyo.js?company_id=' + KLAVIYO; document.head.appendChild(s);
    var vc = verContenido();
    if (vc) kl('track', 'Viewed Product', { ProductName: vc.content_name, ProductID: vc.content_ids[0], Categories: [vc.content_category], Price: vc.value || null, URL: location.href });
  }
  /* 8-dic (Aitor) · pop-up del −10 % (formulario de Klaviyo POP10). En la web sale con sus reglas de Klaviyo (tiempo y scroll),
     sin cambios. En el editor (cuadro.html) Klaviyo ya no lo saca solo (en Klaviyo: «URL no contiene momenturies.com/cuadro»):
     lo abre cuadro.html a los 30 s de editor a la vista o al intentar salir, llamando a mmPop10().
     Una vez abierto, cerrado o enviado en cualquier página (o si ya dejó el correo con «Consíguelo»), no se vuelve a abrir. */
  var POP10 = 'SeGZpk';
  function pop10Visto() { try { return localStorage.getItem('mm_pop10') === '1'; } catch (e) { return false; } }
  function pop10Marcar() { try { localStorage.setItem('mm_pop10', '1'); } catch (e) {} }
  window.addEventListener('klaviyoForms', function (e) {
    var d = e.detail || {};
    if (d.formId === POP10 && /^(open|close|submit|stepSubmit|redirectedToUrl)$/.test(d.type || '')) pop10Marcar();
  });
  /* 8-dic (Marc) · dos arreglos del pop-up de Klaviyo en el móvil:
     1) al abrirse, Klaviyo pone el cursor en el correo y salta el teclado, que tapa medio pop-up: se quita el foco hasta
        que la persona toca el campo ella misma.
     2) al cerrarlo con la cruz, en algunos móviles quedaba una capa invisible de Klaviyo a pantalla completa: la página no
        se movía y cualquier toque (p. ej. «Sube tu foto») abría Klaviyo. Al cerrarse, se retira toda capa de Klaviyo que
        tape la pantalla y se devuelve el scroll. */
  var klTocado = false, klAbierto = false;
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('input,textarea')) klTocado = true; }, true);
  document.addEventListener('focusin', function () { if (klAbierto) setTimeout(klSinTeclado, 0); }, true);
  function klSinTeclado() {
    var a = document.activeElement;
    if (!klTocado && a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.closest('[class*="kl-private"],[class*="klaviyo"],form[data-testid*="klaviyo"],[data-testid*="klaviyo"]')) a.blur();
  }
  function klLimpiar() {
    var vw = window.innerWidth, vh = window.innerHeight, els = document.querySelectorAll('[class*="kl-private"],[class*="klaviyo"]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      if (cs.position === 'fixed' && r.width >= vw * 0.8 && r.height >= vh * 0.8) el.style.setProperty('display', 'none', 'important');
    }
    [document.documentElement, document.body].forEach(function (n) {
      if (!n) return;
      n.classList.remove('klaviyo-prevent-body-scrolling');   // la clase con la que Klaviyo bloquea el scroll
      if (n.style.overflow === 'hidden') n.style.overflow = '';
      if (n.style.position === 'fixed') { var t = -parseInt(n.style.top || '0', 10) || 0; n.style.position = ''; n.style.top = ''; if (t) window.scrollTo(0, t); }
    });
  }
  window.addEventListener('klaviyoForms', function (e) {
    var t = (e.detail || {}).type || '';
    if (t === 'open') { klTocado = false; klAbierto = true; [0, 120, 400, 900].forEach(function (ms) { setTimeout(klSinTeclado, ms); }); }
    if (t === 'close') { klAbierto = false; [150, 600, 1500].forEach(function (ms) { setTimeout(klLimpiar, ms); }); }
  });
  /* true si lo ha abierto; false si no toca (sin permiso de publicidad no hay Klaviyo, o ya lo vio) */
  window.mmPop10 = function () {
    if (!klCargado || pop10Visto()) return false;
    pop10Marcar();
    window._klOnsite = window._klOnsite || [];
    window._klOnsite.push(['openForm', POP10]);
    return true;
  };
  /* los eventos de Meta que Klaviyo también quiere (nombres de Klaviyo/Shopify para que valgan sus plantillas de flujos) */
  function aKlaviyo(evento, d) {
    if (!klCargado) return;
    if (evento !== 'AddToCart') return;
    /* 28-dic (MOM-90): en el editor, el enlace que abre este mismo diseño en cualquier navegador (editor.js). Se espera 8 s
       como mucho; si no llega, o la persona se va antes, el evento sale con el enlace de siempre */
    var hecho = false, manda = function (enlace) {
      if (hecho) return; hecho = true;
      removeEventListener('pagehide', sinEnlace);
      kl('track', 'Added to Cart', { $value: d.value, AddedItemProductName: d.content_name || (d.content_ids || []).join(', '),
        AddedItemProductID: (d.content_ids || [])[0], AddedItemQuantity: d.num_items, ItemNames: d.content_ids || [],
        CheckoutURL: enlace || location.href, URL: location.href, EnlaceCarrito: enlace || location.origin + location.pathname + '?carrito=1' });
    }, sinEnlace = function () { manda(null); };
    if (!window.mmEnlaceCarrito) { manda(null); return; }
    addEventListener('pagehide', sinEnlace);
    setTimeout(sinEnlace, 8000);
    window.mmEnlaceCarrito().then(manda, sinEnlace);
  }
  /* alta en la lista: con la API pública de Klaviyo, sin cookies (la persona escribe su correo y pulsa el botón) */
  function suscribir(email, origen) {
    if (!KLAVIYO || !KLAVIYO_LISTA || !activo || !email) return;
    pop10Marcar();   // ya tiene su −10 %: el pop-up no vuelve a salir
    try {
      fetch('https://a.klaviyo.com/client/subscriptions?company_id=' + KLAVIYO, {
        method: 'POST', keepalive: true,
        headers: { 'content-type': 'application/vnd.api+json', revision: KLAVIYO_API },
        body: JSON.stringify({ data: { type: 'subscription', attributes: { custom_source: origen,
          profile: { data: { type: 'profile', attributes: { email: email, properties: { Idioma: en ? 'en' : 'es' } } } } },
          relationships: { list: { data: { type: 'list', id: KLAVIYO_LISTA } } } } })
      }).catch(function () {});
    } catch (e) {}
    kl('identify', { $email: email });
  }

  window.mmSuscribir = suscribir;   // 28-dic (MOM-98): casilla de ofertas de «¿Te guardamos el diseño?» (editor.js)

  /* correo del panel de pago (editor.js): con permiso de publicidad, Klaviyo sabe de quién es el carrito y puede
     mandar el recordatorio si no termina. No lo apunta a la lista (eso solo con el formulario o la casilla de Shopify). */
  window.mmIdentificar = function (email) {
    var c = leer();
    if (!activo || !c || !c.ads || !email) return;
    cargarKlaviyo();
    kl('identify', { $email: email });
    cifrar(String(email).trim().toLowerCase()).then(function (h) { emCifrado = h; });
  };

  /* Meta y Klaviyo con el permiso de publicidad; GA4 con el de analítica. true si alguno lo ha recibido */
  window.mmTrack = function (evento, datos) {
    if (!activo) return false;
    var enGA = aGA(evento, datos || {});   // 29-nov: GA4 recibe el evento aunque no haya elegido (sin cookies)
    var c = leer();
    if (!c || !c.ads) return enGA;
    if (cargado && window.fbq) meta(evento, datos || {}); else cola.push([evento, datos || {}]);
    aKlaviyo(evento, datos || {});
    return true;
  };

  /* ViewContent según la página: [nombre, id, categoría, precio «desde»] */
  var DISENO = 'Diseños personalizados';
  var PAGINAS = {
    'ficha-cuadro.html': ['Cuadro de aluminio', 'cuadro', 'Cuadros', 19.99],
    'cuadro.html': ['Cuadro de aluminio', 'cuadro', 'Cuadros', 19.99],
    'ficha-sobremesa.html': ['Sobremesa de aluminio', 'sobremesa', 'Sobremesa', 28.99],
    'sobremesa.html': ['Sobremesa de aluminio', 'sobremesa', 'Sobremesa', 28.99],
    'ficha-iman.html': ['Imán de nevera', 'iman', 'Imanes', 9.99],
    'iman.html': ['Imán de nevera', 'iman', 'Imanes', 9.99],
    'colgador-iman.html': ['Colgador de imán', 'colgador', 'Accesorios', 3.99],
    'producto.html': ['Todos los formatos', 'formatos', 'Cuadros', 9.99],
    'paredes.html': ['Paredes de ensueño', 'paredes', 'Cuadros', null],
    'galeria.html': ['Galería de arte', 'galeria', 'Cuadros', null],
    'personalizados.html': ['Diseños personalizados', 'disenos', DISENO, null],
    'cielo.html': ['El cielo de vuestra noche', 'cielo', DISENO, null],
    'cielo-mapa.html': ['Cielo y mapa', 'cielo-mapa', DISENO, null],
    'luna.html': ['La Luna de vuestra noche', 'luna', DISENO, null],
    'mapa.html': ['Vuestro lugar en el mapa', 'mapa', DISENO, null],
    'dos-cielos.html': ['Dos cielos', 'dos-cielos', DISENO, null],
    'viaje.html': ['Cartel de viaje', 'viaje', DISENO, null],
    'onda.html': ['La onda de vuestra voz', 'onda', DISENO, null],
    'mapa-viajes.html': ['Mapa de viajes', 'mapa-viajes', DISENO, null],
    'lunas.html': ['Las lunas de un mes o un año', 'lunas', DISENO, null],
    'coordenadas.html': ['Vuestras coordenadas', 'coordenadas', DISENO, null],
    'constelacion.html': ['Tu constelación', 'constelacion', DISENO, null]
  };
  function verContenido() {
    var p = PAGINAS[path.split('/').pop()];
    if (!p) return null;
    var d = { content_name: p[0], content_ids: [p[1]], content_type: 'product', content_category: p[2] };
    if (p[3]) { d.value = p[3]; d.currency = 'EUR'; }
    return d;
  }

  /* Formularios: el aviso de apertura es un Lead y el de contacto un Contact */
  document.addEventListener('submit', function (e) {
    var f = e.target, nombre = f && f.getAttribute && f.getAttribute('name');
    if (nombre === 'lanzamiento') {
      mmTrack('Lead', { content_name: 'Aviso de apertura' });
      var em = f.querySelector('input[type="email"]');
      suscribir(em && em.value.trim(), 'Web · aviso de lanzamiento');
    }
    else if (nombre === 'contacto') mmTrack('Contact', {});
  }, true);

  /* ═════ AVISO ═════ */
  /* 6-dic-2026 (Marc): aviso como en las tiendas grandes en móvil. Panel abajo que deja ver y mover la web (sin fondo oscuro
     ni bloqueo), una frase, Rechazar y Aceptar iguales (mismo color y tamaño, guía AEPD) y «Configurar» como enlace.
     Motivo: con el aviso que bloqueaba (29-nov) 66 de 90 visitas de Instagram/Facebook se iban sin elegir en 4-7 s.
     En PC, caja abajo a la izquierda (la posición con más respuesta en el estudio de Utz et al., 2019). */
  var CSS = '.mmck{position:fixed;z-index:2147483000;left:16px;bottom:16px;width:380px;max-width:calc(100% - 32px);box-sizing:border-box;background:#fff;color:#1a1a1a;border-radius:16px;' +
    'box-shadow:0 10px 40px rgba(0,0,0,.18),0 0 0 1px rgba(0,0,0,.05);padding:16px 16px 14px;font:14px/1.45 Inter,system-ui,-apple-system,sans-serif}' +
    '.mmck .h{display:block;font-size:16px;margin:0 0 4px;color:#1a1a1a}.mmck p{margin:0 0 12px;color:#333}.mmck p a,.mmck p button.cf{color:#1a1a1a;text-decoration:underline;text-underline-offset:2px}' +
    '.mmck .bs{display:flex;gap:8px}.mmck .bs button{font:600 15px/1 Inter,system-ui,sans-serif;border-radius:999px;cursor:pointer;padding:13px 16px;flex:1 1 0;border:0;background:#1a1a1a;color:#fff}' +
    '.mmck button.cf{background:none;border:0;padding:0;font:inherit;cursor:pointer}' +
    '.mmck .op{border-top:1px solid #eee;margin:0 0 12px;padding-top:10px;display:none}.mmck.cfg .op{display:block}' +
    '.mmck .row{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:6px 0}.mmck .row span{font-size:13px;color:#555}' +
    '.mmck .row b{display:block;font-size:14px;color:#1a1a1a}.mmck .sw{flex:0 0 auto;width:42px;height:24px;margin-top:2px;accent-color:#c2613a}' +
    '.mmck .fij{flex:0 0 auto;font-size:12px;color:#2e7d32;font-weight:600;margin-top:3px}' +
    '.mmck .gu{display:none;width:100%;margin-top:8px;font:600 15px/1 Inter,system-ui,sans-serif;border-radius:999px;cursor:pointer;padding:13px 16px;border:1.5px solid #1a1a1a;background:#fff;color:#1a1a1a}.mmck.cfg .gu{display:block}' +
    '@media(max-width:520px){.mmck{left:0;right:0;bottom:0;width:auto;max-width:none;border-radius:18px 18px 0 0;padding:16px 16px calc(14px + env(safe-area-inset-bottom))}' +
    '.mmck.cfg{max-height:80vh;overflow:auto}' +
    /* 18-dic (MOM-69, punto 2): fuera del editor, en el móvil, tarjeta en el centro (sin fondo oscuro ni bloquear): abajo
       tapaba el precio y «Sube tu foto», que ahora están en la primera pantalla de la ficha */
    '.mmck.mid{left:12px;right:12px;bottom:auto;top:50%;transform:translateY(-50%);border-radius:18px;padding:18px 16px 16px;box-shadow:0 18px 60px rgba(0,0,0,.28),0 0 0 1px rgba(0,0,0,.06)}}';
  var en = (document.documentElement.getAttribute('data-lang') || document.documentElement.lang || 'es').slice(0, 2) === 'en';
  var T = en ? {
    t: 'Privacy settings', mas: 'More info', cfg: 'Settings', guardar: 'Save', si: 'Accept', no: 'Reject', fij: 'Always on',
    h: 'Can we measure your visit?', p: 'With your OK we use our own cookies and those of Meta and Google to see which ads work and improve the site.',
    nec: ['Necessary', 'They make the site, the editor and the cart work.'],
    ana: ['Analytics (our own and Google Analytics)', 'They measure how many people visit the site and how they use it, so we can improve it. They don’t collect what you write or your photos.'],
    ads: ['Advertising (Meta and Klaviyo)', 'They measure how well our ads work and, if you gave us your email, let us remind you of what you left in the cart.'], link: 'Cookie settings'
  } : {
    t: 'Configuración de privacidad', mas: 'Más info', cfg: 'Configurar', guardar: 'Guardar', si: 'Aceptar', no: 'Rechazar', fij: 'Siempre activas',
    h: '¿Nos dejas medir tu visita?', p: 'Con tu permiso usamos cookies propias y de Meta y Google para saber qué anuncios funcionan y mejorar la web.',
    nec: ['Necesarias', 'Permiten el funcionamiento de la web, el editor y el carrito.'],
    ana: ['Analítica (propia y Google Analytics)', 'Miden cuántas personas visitan la web y cómo la usan, para mejorarla. No recogen lo que escribes ni tus fotos.'],
    ads: ['Publicidad (Meta y Klaviyo)', 'Miden la eficacia de nuestros anuncios y, si nos has dado tu correo, permiten recordarte lo que dejaste en el carrito.'], link: 'Configurar cookies'
  };
  function fila(d, id) {
    return '<div class="row"><div><b>' + d[0] + '</b><span>' + d[1] + '</span></div>' +
      (id ? '<input class="sw" type="checkbox" id="' + id + '" aria-label="' + d[0] + '">' : '<i class="fij">' + T.fij + '</i>') + '</div>';
  }
  var caja = null, avisoIni = 0, elegido = null;
  function abrir(conOpciones) {
    if (!document.body) return;
    if (!caja) {
      var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
      caja = document.createElement('div');
      caja.className = 'mmck';
      if (!document.querySelector('.editor,link[href*="editor.css"]')) caja.className += ' mid';   // en el editor, abajo (--mmck)
      caja.setAttribute('role', 'dialog');
      caja.setAttribute('aria-label', T.t);
      caja.innerHTML = '<b class="h">' + T.h + '</b><p>' + T.p + ' <a href="cookies.html">' + T.mas + '</a> · <button type="button" class="cf" data-a="cfg">' + T.cfg + '</button></p>' +
        '<div class="op">' + fila(T.nec) + fila(T.ana, 'mmckAna') + fila(T.ads, 'mmckAds') + '</div>' +
        '<div class="bs"><button type="button" data-a="no">' + T.no + '</button><button type="button" data-a="si">' + T.si + '</button></div>' +
        '<button type="button" class="gu" data-a="gu">' + T.guardar + '</button>';
      caja.addEventListener('click', function (e) {
        var a = e.target.getAttribute && e.target.getAttribute('data-a');
        if (!a) return;
        if (a === 'gu') {
          var ana = document.getElementById('mmckAna');
          return elegir(document.getElementById('mmckAds').checked, ana ? ana.checked : false);
        }
        if (a === 'cfg') { caja.classList.toggle('cfg'); return; }
        elegir(a === 'si', a === 'si');
      });
      document.body.appendChild(caja);
      if (window.ResizeObserver) new ResizeObserver(altoAviso).observe(caja);
    }
    var c = leer(), ana = document.getElementById('mmckAna');
    document.getElementById('mmckAds').checked = !!(c && c.ads);
    if (ana) ana.checked = !!(c && c.ana);
    caja.classList.toggle('cfg', !!conOpciones);
    caja.style.display = ''; altoAviso();
    /* 17-dic: el aviso sale a los 3 s, con seguimiento.js ya cargado: hay que decírselo aquí o no cuenta ni los rechazos ni quien se va sin elegir */
    if (!c && !avisoIni && window.mmSeguimiento && mmSeguimiento.aviso) mmSeguimiento.aviso(Date.now());
    if (!c && !avisoIni) avisoIni = Date.now();   // primera vez (sin elección guardada): se cuenta qué elige; 6-dic: ya no bloquea
  }
  /* 16-dic: el alto del aviso en móvil, para que el editor (editor.css) no quede debajo con «Listo» y sus botones tapados */
  function altoAviso() {
    var h = caja && caja.style.display !== 'none' && window.innerWidth <= 520 && !/\bmid\b/.test(caja.className) ? caja.offsetHeight : 0;
    if (h) document.documentElement.style.setProperty('--mmck', h + 'px'); else document.documentElement.style.removeProperty('--mmck');
  }
  function elegir(ads, ana) {
    var antes = leer();
    if (!antes && avisoIni && !elegido) {
      elegido = ads && ana ? 'aceptar' : !ads && !ana ? 'rechazar' : 'parcial';
      if (window.mmSeguimiento && mmSeguimiento.eleccion) mmSeguimiento.eleccion(elegido);
    }
    ga('cookies_eleccion', { eleccion: ads && ana ? 'aceptar' : !ads && !ana ? 'rechazar' : 'parcial', publicidad: ads ? 'si' : 'no', analitica: ana ? 'si' : 'no' });   // 29-nov: % que acepta
    aShopify(guardar(ads, ana));
    if (caja) caja.style.display = 'none'; altoAviso();
    if (ads) { cargarPixel(); cargarKlaviyo(); }
    if (ana) { cargarGA(); cargarClarity(); seguimiento(true); }
    // si retira un permiso con su script ya cargado, se recarga la página para quitarlo
    if ((!ads && (cargado || klCargado)) || (!ana && gaCargado)) location.reload();
  }
  window.mmCookies = { abrir: function () { abrir(true); } };

  /* ═════ SHOPIFY (11-nov-2026): la elección viaja al checkout ═════
     checkout.momenturies.com no ve el localStorage de la web. Con la API de privacidad de Shopify (modo headless) la
     elección se guarda en la cookie _tracking_consent de .momenturies.com: el checkout ya no vuelve a preguntar y el
     canal Facebook & Instagram manda InitiateCheckout y Purchase solo si aquí se aceptó la publicidad.
     El token (público, de Storefront) lo pone el worker de la web al servir este archivo, como en editor.js y cuenta.js. */
  var SHOPIFY = { storefrontToken: '', checkout: 'checkout.momenturies.com', raiz: 'momenturies.com' }, SHOP_KEY = 'mm_cookies_shop';
  function aShopify(c) {
    if (!activo || prueba || !SHOPIFY.storefrontToken || !c) return;
    /* 28-nov (Aitor): si la cookie _tracking_consent se ha perdido, se vuelve a mandar aunque ya se mandara antes;
       sin ella el pago no ve el permiso y Shopify no avisa a Meta de «Iniciar compra» ni de «Compra» */
    try { if (localStorage.getItem(SHOP_KEY) === String(c.t) && /(^|;\s*)_tracking_consent=/.test(document.cookie)) return; } catch (e) {}
    var enviar = function () {
      var cp = window.Shopify && window.Shopify.customerPrivacy;
      if (!cp || !cp.setTrackingConsent) return;
      cp.setTrackingConsent({
        marketing: c.ads, analytics: c.ana, preferences: c.ana, sale_of_data: c.ads,
        headlessStorefront: true, checkoutRootDomain: SHOPIFY.checkout, storefrontRootDomain: SHOPIFY.raiz,
        storefrontAccessToken: SHOPIFY.storefrontToken
      }, function (err) { if (!err) try { localStorage.setItem(SHOP_KEY, String(c.t)); } catch (e) {} });
    };
    if (window.Shopify && window.Shopify.customerPrivacy) return enviar();
    var s = document.createElement('script'); s.async = true; s.onload = enviar;
    s.src = 'https://cdn.shopify.com/shopifycloud/consent-tracking-api/v0.1/consent-tracking-api.js';
    document.head.appendChild(s);
  }

  function enlaces() {
    // «Configurar cookies» junto a cada enlace a la política de cookies del pie (no en menús), y [data-mm-cookies] / [data-cookies]
    var as = document.querySelectorAll('a[href$="cookies.html"]');
    for (var i = 0; i < as.length; i++) {
      var a = as[i];
      if (a.closest('.mmck,nav,.legal-nav,.menu-body,[class*="menu"]') || a.getAttribute('data-mm-hecho')) continue;
      a.setAttribute('data-mm-hecho', '1');
      var n = document.createElement('a');
      n.href = '#'; n.textContent = T.link; n.setAttribute('data-mm-cookies', '');
      a.parentNode.insertBefore(n, a.nextSibling);
      a.parentNode.insertBefore(document.createTextNode(' · '), n);
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-mm-cookies],[data-cookies]');
      if (t) { e.preventDefault(); abrir(true); }
    });
  }

  function inicio() {
    enlaces();
    var c = leer();
    if (c && c.ana) cargarGA(); else gaBase();   // 29-nov: GA4 siempre (sin cookies hasta que acepte la analítica)
    seguimiento(!!(c && c.ana));
    /* 8-dic (Marc): el aviso sale a los 3 s, para que en la ficha se vea antes «Sube tu foto». Es legal: hasta que elige
       no se carga nada que necesite permiso (GA va sin cookies), igual que con el aviso a la vista. Si mientras tanto ya
       ha elegido (otra pestaña) o lo ha abierto desde «Configurar cookies», no se vuelve a sacar. */
    if (!c) {
      if (window.top !== window) return;   // 13-nov: dentro de un iframe (3D de la cuenta) el aviso ya sale en la página de fuera
      /* 18-dic (MOM-69, punto 2): al entrar, no a los 3 s: el 62 % ya se había ido antes de verlo */
      return abrir(false);
    }
    aShopify(c); // quien eligió antes de esto (o en otra pestaña) también llega al checkout con su elección
    if (c.ads) { cargarPixel(); cargarKlaviyo(); }
    if (c.ana) { cargarGA(); cargarClarity(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio); else inicio();
})();
