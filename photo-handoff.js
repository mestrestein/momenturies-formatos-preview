/* photo-handoff.js — pasar LAS FOTOS del cliente de una página a otra sin perder resolución.
   (11-oct: antes solo dejaba elegir una; ahora las que quiera, y se guarda la lista.)
   La landing la guarda al elegirla y la página de producto la recoge y abre el editor con ella.

   Se usa IndexedDB (no localStorage) a propósito: guarda el File original tal cual, sin
   convertirlo a texto ni reducirlo, así la foto que llega a imprenta es la del móvil.

   En la página que ENVÍA (la landing):
     <script src="photo-handoff.js"></script>
     y en el enlace:  <a href="cuadro.html" data-photo-pick>Crear mi cuadro</a>
     (sin JS el enlace sigue funcionando: lleva a la página de producto de siempre)

   En la página que RECOGE (las de producto): basta con cargarlo antes de editor.js.
   editor.js llama a MOMENTURIES_PHOTO.take() al arrancar. */
(function () {
  var DB = 'momenturies', STORE = 'handoff', KEY = 'photo';

  function open() {
    return new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, mode), s = t.objectStore(STORE), out;
        out = fn(s);
        t.oncomplete = function () { db.close(); res(out && out.result !== undefined ? out.result : undefined); };
        t.onerror = function () { db.close(); rej(t.error); };
      });
    });
  }

  /* almacén genérico sobre la misma base de datos (lo usa el autoguardado del editor) */
  window.MOMENTURIES_STORE = {
    put: function (k, v) { return tx('readwrite', function (s) { s.put(v, k); }); },
    get: function (k) { return tx('readonly', function (s) { return s.get(k); }).catch(function () { return undefined; }); },
    del: function (k) { return tx('readwrite', function (s) { s.delete(k); }).catch(function () {}); }
  };

  /* 3-nov · Safari en navegación privada (iPhone) no deja guardar File/Blob en IndexedDB y la foto
     no llegaba al editor. Se guardan los bytes (ArrayBuffer, igual de buenos) y se rehace el File al recogerlo. */
  function aBytes(f) {
    if (!f || typeof f.arrayBuffer !== 'function') return Promise.resolve(f);
    return f.arrayBuffer().then(function (buf) { return { mfoto: 1, name: f.name || 'foto.jpg', type: f.type || 'image/jpeg', lastModified: f.lastModified || Date.now(), buf: buf }; });
  }
  function aFile(o) {
    if (!o || !o.mfoto) return o;
    try { return new File([o.buf], o.name, { type: o.type, lastModified: o.lastModified }); }
    catch (e) { var b = new Blob([o.buf], { type: o.type }); b.name = o.name; return b; }
  }
  var API = {
    put: function (file) {
      var lista = Array.isArray(file);
      return Promise.all((lista ? file : [file]).map(aBytes)).then(function (v) {
        return tx('readwrite', function (s) { s.put(lista ? v : v[0], KEY); });
      });
    },
    // devuelve lo guardado (un File o una lista de File) y lo borra: solo se recoge una vez
    take: function () {
      return tx('readonly', function (s) { return s.get(KEY); }).then(function (file) {
        if (file) tx('readwrite', function (s) { s.delete(KEY); }).catch(function () {});
        if (!file) return null;
        return Array.isArray(file) ? file.map(aFile) : aFile(file);
      }).catch(function () { return null; });
    }
  };
  window.MOMENTURIES_PHOTO = API;

  // ── enlaces que piden la foto antes de navegar ──────────────────────────
  (function (fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); })(function () {
    var links = [].slice.call(document.querySelectorAll('[data-photo-pick]'));
    if (!links.length || !window.indexedDB) return;

    /* 28-dic (MOM-87): dentro de Instagram hubo quien pulsó «Sube tu foto» 3 veces y nunca llegó al editor. El campo ya no va
       con display:none (hay navegadores de apps que no lo abren así); al segundo toque sin foto sale un enlace directo al
       editor; mientras se prepara la foto se dice, y si guardarla no termina en 25 s se entra igual. */
    var input = document.createElement('input');
    input.type = 'file'; input.accept = 'image/*'; input.multiple = true; input.tabIndex = -1; input.setAttribute('aria-hidden', 'true');
    input.style.cssText = 'position:fixed;left:0;bottom:0;width:1px;height:1px;opacity:0;pointer-events:none';
    document.body.appendChild(input);
    var dest = 'cuadro.html', sinFoto = 0, ayuda = null, en = /^en/i.test(document.documentElement.lang || '');

    function cartel(html) {
      if (!ayuda) {
        ayuda = document.createElement('div'); ayuda.setAttribute('role', 'status'); ayuda.id = 'mmFotoAyuda';
        ayuda.style.cssText = 'position:fixed;left:16px;right:16px;top:84px;z-index:90;max-width:420px;margin:0 auto;padding:14px 18px;border-radius:14px;background:#1a1a1a;color:#fff;font:500 15px/1.4 Inter,system-ui,sans-serif;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.25)';
        document.body.appendChild(ayuda);
      }
      ayuda.innerHTML = html; ayuda.hidden = false;
    }
    function quitar() { if (ayuda) ayuda.hidden = true; links.forEach(function (a) { a.classList.remove('is-loading'); }); }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        dest = a.getAttribute('href') || dest;
        input.value = '';
        input.click();
        if (++sinFoto >= 2) {
          cartel((en ? "Can't open your photos? " : '¿No se abre tu galería? ') + '<a style="color:#fff;font-weight:700;text-decoration:underline">' + (en ? 'Go to the editor and add it there' : 'Entra en el editor y súbela desde allí') + '</a>');
          ayuda.querySelector('a').href = dest;
        }
      });
    });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { sinFoto = 0; quitar(); } });   // al volver atrás, los botones funcionan otra vez

    input.addEventListener('change', function () {
      var files = [].slice.call(input.files || []);
      if (!files.length) return;
      sinFoto = 0;
      links.forEach(function (a) { a.classList.add('is-loading'); });
      cartel(en ? 'Getting your photo ready…' : 'Preparando tu foto…');
      var ido = false, ir = function (u) { if (!ido) { ido = true; location.href = u; } };
      setTimeout(function () { ir(dest); }, 25000);
      API.put(files)
        .then(function () { ir(dest + (dest.indexOf('?') < 0 ? '?' : '&') + 'foto=1'); })
        .catch(function () { ir(dest); });   // si IndexedDB falla, se va igual
    });
  });
})();
