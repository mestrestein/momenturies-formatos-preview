/* navidad.js (6-dic-2026): fechas límite de Navidad y Reyes en la barra de arriba (decisión del 4-dic: Nochebuena pidiendo
   hasta el 18-19 de diciembre, Reyes hasta el 2-3 de enero; se imprime con prioridad). Va la primera, que es la única que se
   ve en el móvil. Desde el 3 de enero no hace nada: se puede borrar. */
(function () {
  var hoy = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
  var t = hoy <= '2026-12-18' ? '🎄 <b>Llega en Nochebuena</b> pidiendo hasta el 18-dic'
    : hoy <= '2027-01-02' ? '👑 <b>Llega para Reyes</b> pidiendo hasta el 2-ene' : '';
  if (!t) return;
  var pon = function () {
    var promo = document.querySelector('.promo');
    if (promo) { var s = document.createElement('span'); s.innerHTML = t; s.style.whiteSpace = 'normal'; promo.insertBefore(s, promo.firstChild); return; }
    var es = document.querySelector('.topbar .es');
    if (es) es.innerHTML = t;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pon); else pon();
})();
