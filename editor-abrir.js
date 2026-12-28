/* editor-abrir.js — páginas que son SOLO el editor (cuadro.html…). Va con defer, justo después de editor.js.
   30-oct · el editor se abre siempre (con pack o sin él) y al cerrarlo (Salir, Esc…) se vuelve a la ficha buena.
   29-nov · carga en dos pasos: la página enseña primero el editor «en estático» (#edPoster) y su cuadro ya sirve para
   elegir la foto. Aquí, con el editor de verdad abierto: (1) si eligió la foto antes, se le pasa con ingestFiles,
   (2) la imagen fija se funde cuando el 3D ya ha pintado. Si el 3D falla, la imagen fija se queda y avisa. */
(function(){
  var FICHA = window.MM_FICHA || 'ficha-cuadro.html', ed = document.getElementById('editor');
  var poster = document.getElementById('edPoster');
  function quitarPoster(){
    if(!poster || poster.classList.contains('fuera')) return;
    // dos fotogramas: el primero pinta el editor, el segundo ya lleva el 3D dibujado
    requestAnimationFrame(function(){ requestAnimationFrame(function(){
      poster.classList.add('fuera');
      setTimeout(function(){ if(poster && poster.parentNode) poster.parentNode.removeChild(poster); poster = null; }, 400);
    }); });
  }
  if(!ed || typeof openEditorWithType !== 'function'){
    // el editor no ha podido arrancar (sin 3D, script bloqueado…): se queda la imagen fija y se dice
    var n = document.getElementById('edPosterNota');
    if(n) n.textContent = 'No se ha podido abrir el visor 3D. Recarga la página.';
    return;
  }
  if(!ed.classList.contains('open')) openEditorWithType(defaultType);
  /* 8-dic · lo propio de cada página (sobremesa: ?talla=) justo después de abrir el editor */
  if(typeof window.MM_TRAS_ABRIR === 'function'){ try{ window.MM_TRAS_ABRIR(); }catch(e){ console.error('MM_TRAS_ABRIR', e); } }
  document.documentElement.classList.remove('ed-entrando');

  /* la foto elegida en la imagen fija (antes de que llegara el editor) */
  window.MM_ABRIR_FOTO = function(){
    var files = window.MM_FOTO_TEMPRANA; if(!files) return;
    window.MM_FOTO_TEMPRANA = null;
    try{ pickMode = 'replace'; ingestFiles(files, 'replace'); }catch(e){ console.error('foto temprana', e); }
    quitarPoster();
  };
  if(window.MM_FOTO_TEMPRANA) window.MM_ABRIR_FOTO();
  else quitarPoster();

  var fuera = false;
  new MutationObserver(function(){
    if(fuera || ed.classList.contains('open')) return;
    fuera = true; document.documentElement.classList.add('ed-entrando');
    var r = null; try{ r = document.referrer && new URL(document.referrer); }catch(e){}
    /* si venimos de otra página de la web (portada, ficha…), se vuelve a ella; si no, a la ficha */
    if(r && r.origin === location.origin && !/\/(cuadro|iman|sobremesa|producto)\.html$/.test(r.pathname) && history.length > 1) history.go(-(window.MM_PASOS_SALIR ? window.MM_PASOS_SALIR() : 1));
    else location.href = FICHA;
  }).observe(ed, {attributes:true, attributeFilter:['class']});
  /* volviendo con «atrás» desde la página siguiente, el navegador puede devolver esta tal cual: se abre otra vez */
  window.addEventListener('pageshow', function(e){ if(e.persisted){ fuera = false; document.documentElement.classList.remove('ed-entrando'); if(!ed.classList.contains('open')) openEditorWithType(defaultType); } });
})();
