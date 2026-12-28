/* editor.js — motor del personalizador 3D de Momenturies.
   Extraído tal cual de producto.html. Se incluye en las páginas de producto
   dedicadas (cuadro.html / sobremesa.html / iman.html).

   REQUISITOS en la página que lo cargue, en este orden y ANTES de este archivo:
     <link rel="stylesheet" href="editor.css">
     <script src="https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js"></script>
     <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.2/dist/gsap.min.js"></script>
   Y un botón con id="btnOpenEditor" para abrir el editor.

   Configuración por página (opcional), antes de cargar este archivo:
     <script>window.MOMENTURIES_EDITOR = { product: 'nevera', lock: true };</script>
   product: 'metal' | 'madera' | 'nevera'   lock: oculta el selector de formato.
   wall: 'P12' abre el editor con esa pared prediseñada (también ?pared=P12 en la URL).
   Las paredes vienen de paredes.js (window.MOMENTURIES_WALLS), que debe cargarse ANTES.
   Sin configuración se comporta igual que producto.html (formato 'metal', editable). */

(function injectEditorMarkup(){
  if (document.getElementById('editor')) return;   // ya está en la página (p.ej. producto.html)
  var HTML = `<!-- ══════════ EDITOR A PANTALLA COMPLETA ══════════ -->
<div class="editor" id="editor">
  <div id="pvStage">
    <canvas id="pvCanvas"></canvas>
    <div class="pv-badge" id="pvBadge">3D · GÍRALO</div>
    <!-- 24-oct · nevera: mapa de la puerta (dónde estás, tócalo para ir) y «+ Añadir otro conjunto» bajo los imanes -->
    <div class="fridge-map" id="fridgeMap" hidden title="Toca para ir a esa parte de la nevera"><svg viewBox="-36 -4 72 168" preserveAspectRatio="xMidYMid meet"></svg></div>
    <button type="button" class="fridge-add" id="fridgeAddBtn" hidden><span class="fridge-add-plus">+</span><span class="es">Añadir otro conjunto</span><span class="en">Add another set</span></button>
    <div class="pv-hint" id="pvHint"><span class="es">Arrastra para girar · rueda o pellizco para zoom · toca un cuadro para editarlo</span><span class="en">Drag to rotate · scroll or pinch to zoom · tap a print to edit it</span></div>
    <!-- 13-nov · fotos sueltas en fila: flechas para recorrerla (también rueda/trackpad a los lados, deslizar y ← →) -->
    <div class="pv-row" id="pvRow" hidden>
      <button type="button" id="pvRowPrev" title="Anterior" aria-label="Foto anterior"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg></button>
      <span id="pvRowPos"></span>
      <button type="button" id="pvRowNext" title="Siguiente" aria-label="Foto siguiente"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg></button>
    </div>
    <div class="pv-zoom" id="pvZoom">
      <button type="button" id="pvUndo" title="Deshacer" aria-label="Deshacer" hidden>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>
      </button>
      <button type="button" id="pvZoomIn" title="Acercar" aria-label="Acercar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
      <button type="button" id="pvZoomOut" title="Alejar" aria-label="Alejar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
      <!-- 10-nov (Marc): fuera el botón de la bruma; el visor va siempre sin bruma -->
    </div>
  </div>

  <header class="ed-top">
    <button class="ed-close" id="edClose">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      <span class="es">Salir</span><span class="en">Exit</span>
    </button>
    <button class="ed-save" id="edSave" type="button" title="Guardar en mi cuenta para seguir otro día">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
      <span class="es">Guardar</span><span class="en">Save</span>
    </button>
    <div class="ed-logo">
      <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
        <rect x="2.6" y="3.5" width="11.4" height="14.9" rx="1.1" fill="#1a1a1a"/>
        <rect x="15.8" y="3.5" width="9.6" height="7.9" rx="1.1" fill="#c2613a"/>
        <rect x="15.8" y="13.1" width="9.6" height="11.4" rx="1.1" fill="#1a1a1a"/>
        <rect x="2.6" y="20.1" width="11.4" height="4.4" rx="1.1" fill="#c2613a"/>
      </svg>
      <span class="ed-logo-word">Momenturies</span>
    </div>
    <button class="ed-cart" id="addToCart">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
      <span id="cartLabel"><span class="es">Sube tu foto</span><span class="en">Upload your photo</span></span><span id="cartTotal"></span>
    </button>
  </header>

  <!-- Mandos del entorno: arriba, siempre a la vista. Abajo solo queda lo de las fotos. -->
  <div class="ed-tools" id="edTools">
    <div class="ed-tool" id="toolWall">
      <button type="button" class="ed-tool-btn" id="btnWallChange">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
        <span class="ed-tool-txt">
          <small><span class="es">Conjunto</span><span class="en">Set</span></small>
          <b id="edWallName"><span class="es">Uno suelto</span><span class="en">Single print</span></b>
        </span>
      </button>
      <button type="button" class="ed-tool-x" id="btnWallFree" hidden title="Quitar el conjunto">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <!-- tamaño del conjunto entero: solo en los conjuntos de una sola talla (ver wallSizes) -->
    <div class="ed-tool ed-tool-size" id="toolSize" hidden>
      <span class="ed-tool-txt">
        <small><span class="es">Tamaño</span><span class="en">Size</span></small>
        <b id="edSizeInfo"></b>
      </span>
      <div class="ed-size-seg" id="edSizeSeg"></div>
    </div>
    <div class="ed-tool" id="toolRoom">
      <button type="button" class="ed-tool-btn" id="btnRoom">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>
        <span class="ed-tool-txt">
          <small><span class="es">Entorno</span><span class="en">Room</span></small>
          <b id="edRoomName"><span class="es">Ninguno</span><span class="en">None</span></b>
        </span>
      </button>
      <button type="button" class="ed-tool-x" id="btnRoomFree" hidden title="Quitar el entorno">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  </div>

  <div class="ed-bottom">
    <button type="button" class="ed-suggest" id="edSuggest" hidden></button>
    <div class="pv-thumbs" id="pvThumbs"></div>
    <div class="ed-btnrow">
    <button class="ed-add" id="btnAdd">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
      <span class="es">Añadir fotos</span><span class="en">Add photos</span>
    </button>
    <!-- Solo en móvil (ver .ed-btnrow en editor.css): atajos con icono a lo mismo que ya se
         puede hacer tocando el centro de la foto — por si a alguien no se le ocurre tocar ahí. -->
    <button class="ed-size-ic" id="btnSizeIc" type="button" title="Tamaño" hidden>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 21v-4a3 3 0 0 1 3-3h4"/></svg>
      <span class="es">Tamaño</span><span class="en">Size</span>
    </button>
    <!-- 8-dic (Marc): «Editar» pasa a «Texto»: abre el mismo panel pero ya bajado hasta el texto -->
    <button class="ed-edit-ic" id="btnEditIc" type="button" title="Texto" hidden>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>
      <span class="es">Texto</span><span class="en">Text</span>
    </button>
    <button class="ed-walls ed-diseno" id="btnDiseno" type="button" title="Añadir un diseño personalizado: cielo, mapa, luna…">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6-4.5-4.2 6.1-.7z"/></svg>
      <span class="es">Diseño</span><span class="en">Design</span>
    </button>
    <button class="ed-walls" id="btnWalls" type="button">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
      <span class="es">Paredes de ensueño</span><span class="en">Dream walls</span>
    </button>
    </div>
    <button class="ed-sample" id="btnSample" type="button"><span class="es">o prueba con una foto de ejemplo</span><span class="en">or try a sample photo</span></button>
  </div>

  <!-- panel del póster seleccionado (tamaño + encuadre + variaciones) -->
  <aside class="ed-panel" id="edPanel">
    <div class="edp-head">
      <p class="edp-title"><b id="edpNum">1</b><span id="edpDims">Cuadro · 21×29,7 cm</span></p>
      <div class="edp-actions">
        <button class="edp-icon" id="edpUndo" title="Deshacer" aria-label="Deshacer" hidden>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>
        </button>
        <button class="edp-icon" id="edpDelete" title="Quitar este cuadro" aria-label="Quitar este cuadro">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
        </button>
        <button class="edp-icon" id="edpClose" title="Cerrar">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
    <p class="edp-price"><span id="currentPrice">29,99€</span><span class="es">IVA incluido</span><span class="en">VAT included</span></p>

    <div class="edp-row2">
      <button class="edp-photo" id="edpPhoto"><span class="es">Cambiar foto</span><span class="en">Change photo</span></button>
      <button class="edp-photo" id="edpCrop" style="display:none"><span class="es">Encuadre</span><span class="en">Crop</span></button>
      <button class="edp-photo" id="edpSwap" style="display:none"><span class="es">Posición</span><span class="en">Position</span></button>
    </div>

    <p class="config-label" id="ptypeLabel"><span class="es">Producto</span><span class="en">Product</span></p>
    <div class="ptype-chips" id="ptypeChips"></div>

    <p class="config-label" id="formatLabel"><span class="es">Formato</span><span class="en">Format</span></p>
    <div class="format-chips" id="formatChips"></div>
    <p class="config-label" id="sizeLabel"><span class="es">Tamaño</span><span class="en">Size</span></p>
    <div class="size-grid" id="sizeGrid"></div>
    <p class="wall-size-note" id="wallSizeNote" hidden></p>
    <div class="apply-all" id="applyAll" hidden>
      <button type="button" class="aa-go" id="applyAllGo"></button>
      <button type="button" class="aa-undo" id="applyAllUndo"><span class="es">Deshacer</span><span class="en">Undo</span></button>
    </div>

    <p class="config-label"><span class="es">Colgado</span><span class="en">Mounting</span>
      <button type="button" class="ver-montaje" id="verMontaje"><span class="es">ver cómo queda</span><span class="en">see how it looks</span></button></p>
    <div class="mount-chips" id="mountChips"></div>
    <p class="mount-note" id="mountNote"></p>

    <div class="txt-block" id="txtBlock">
      <p class="txt-block-title"><span class="es">Texto</span><span class="en">Text</span></p>
      <div class="face-tabs" id="faceTabs" role="group" aria-label="Cara del cuadro">
        <button type="button" class="face-tab active" data-face="front" aria-pressed="true"><span class="es">Delante</span><span class="en">Front</span></button>
        <button type="button" class="face-tab" data-face="back" aria-pressed="false">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/></svg>
          <span class="es">Ver detrás</span><span class="en">See the back</span></button>
      </div>
      <p class="config-label txt-sub txt-front"><span class="es">Frase delante</span><span class="en">Front caption</span></p>
      <input class="txt-input txt-front" id="frontText" maxlength="42" placeholder="Para siempre juntos">
      <div class="txt-two txt-front" id="frontTwo"></div>
      <div class="txt-row txt-front">
        <div class="font-dd" id="frontFontDD" data-for="frontText"></div>
        <input class="txt-date" id="frontDate" maxlength="12" placeholder="Fecha">
      </div>
      <div class="ink-row txt-front" id="frontInk"></div>
      <div class="txt-row txt-front txt-place">
        <div class="zone-tabs" id="frontZoneTabs" role="group" aria-label="Sitio de la frase">
          <button type="button" class="zone-tab" data-zone="top"><span class="es">Arriba</span><span class="en">Top</span></button>
          <button type="button" class="zone-tab" data-zone="bottom"><span class="es">Abajo</span><span class="en">Bottom</span></button>
        </div>
        <label class="txt-size"><span class="es">Tamaño</span><span class="en">Size</span>
          <input type="range" id="frontSizeRange" min="40" max="260" step="4" value="260"></label>
      </div>
      <div class="txt-row txt-front txt-incl">
        <label class="txt-size"><span class="es">Inclinación</span><span class="en">Tilt</span>
          <input type="range" id="frontRotRange" min="-45" max="45" step="1" value="0"></label>
        <button type="button" class="txt-rot0" id="frontRot0" aria-label="Sin inclinación">0°</button>
      </div>
      <div class="deco-box txt-front" id="frontDecoBox"></div>

      <p class="config-label txt-sub txt-back"><span class="es">Frase detrás</span><span class="en">Back message</span></p>
      <textarea class="txt-area txt-back" id="backText" rows="2" maxlength="140" placeholder="Para mamá, con todo nuestro amor"></textarea>
      <div class="txt-two txt-back" id="backTwo"></div>
      <div class="txt-row txt-back">
        <div class="font-dd" id="backFontDD" data-for="backText"></div>
        <input class="txt-date" id="backDate" maxlength="12" placeholder="Fecha">
      </div>
      <div class="ink-row txt-back" id="backInk"></div>
      <div class="deco-box txt-back" id="backDecoBox"></div>
      <div class="txt-row txt-back txt-place">
        <div class="zone-tabs" id="backZoneTabs" role="group" aria-label="Sitio de la dedicatoria">
          <button type="button" class="zone-tab" data-zone="top"><span class="es">Arriba</span><span class="en">Top</span></button>
          <button type="button" class="zone-tab" data-zone="bottom"><span class="es">Abajo</span><span class="en">Bottom</span></button>
        </div>
        <label class="txt-size"><span class="es">Tamaño</span><span class="en">Size</span>
          <input type="range" id="backSizeRange" min="24" max="200" step="4" value="200"></label>
      </div>
      <p class="txt-hint txt-back"><span class="es">Se imprime detrás, arriba o abajo del imán. La letra empieza grande y se adapta para que quepa.</span><span class="en">Printed on the back, above or below the magnet. Long text gets smaller so it fits.</span></p>
    </div>
  </aside>

  <input type="file" id="fileInput" accept="image/*" multiple style="display:none">
</div>

<!-- VENTANA: ENCUADRE  -->
<div class="mmodal" id="cropModal">
  <div class="mmodal-card">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es">Formato y encuadre</span><span class="en">Format and crop</span>
        <span class="qty"><span class="es">arrastra la foto para moverla</span><span class="en">drag the photo to move it</span></span></p>
      <button class="edp-icon" id="cropClose" title="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <!-- Formato y talla van AQUÍ, en la misma pantalla que el encuadre — antes se elegían
         por separado en el panel general y esto solo dejaba recortar, así que tocaba salir
         y volver a entrar para cambiar el formato. Al tocarlos se actualiza todo en el sitio:
         la geometría del póster, el precio y la caja de recorte, sin cerrar la ventana. -->

    <div class="format-chips crop-format-chips" id="cropFormatChips"></div>
    <div class="size-grid crop-size-grid" id="cropSizeGrid"></div>
    <!-- 8-dic (Marc): encima de la foto, en vez de «Centrar foto», el botón para girarla: dice «Horizontal» si está
         en vertical y «Vertical» si está en horizontal. Así fuera la fila Vertical/Horizontal de abajo y «Listo» queda
         justo debajo del zoom (en el móvil se salía de la pantalla). -->
    <div class="crop-stagebox" id="cropBox"><canvas id="cropCanvas"></canvas>
      <button type="button" class="crop-reset crop-orient" id="cropOrient"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><polyline points="21 3 21 9 15 9"/></svg><span id="cropOrientTxt"></span></button></div>
    <p class="crop-quality" id="cropQuality" hidden></p>
    <div class="crop-ctrl">
      <label class="crop-zoom-lbl">Zoom<input type="range" id="cropZoom" min="100" max="300" value="100"></label>
    </div>
    <button class="mm-done" id="cropDone"><span class="es">Listo</span><span class="en">Done</span></button>
  </div>
</div>

<!-- VENTANA: MONTAJE DEL COLGADOR (escena 3D con la foto del cliente) -->
<div class="mmodal" id="hangerModal">
  <div class="mmodal-card wide">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es" id="hangerTitleEs">Así se cuelga</span><span class="en" id="hangerTitleEn">How it mounts</span>
        <span class="qty"><span class="es">con tu propia foto</span><span class="en">with your own photo</span></span></p>
      <button class="edp-icon" id="hangerClose" title="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="mount-chips" id="hangerChips"></div>
    <iframe id="hangerFrame" title="Montaje"></iframe>
    <button class="mm-done" id="hangerDone"><span class="es">Entendido</span><span class="en">Got it</span></button>
  </div>
</div>

<!-- ══════════ CHECKOUT EN LA PROPIA PÁGINA (panel lateral, patrón Mixtiles) ══════════ -->
<div class="co" id="coRoot">
  <div class="co-veil" id="coVeil"></div>
  <aside class="co-panel" role="dialog" aria-modal="true" aria-labelledby="coTitle">
    <div class="co-head">
      <h2 class="co-title" id="coTitle"><span class="es">Tu carrito</span><span class="en">Your cart</span></h2>
      <button class="co-x" id="coClose" aria-label="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>

    <div class="co-scroll">
      <div class="co-sum" id="coSum"></div>

      <!-- 31-oct (Marc): el panel es el CARRITO; el correo, la dirección y el envío se ponen en el pago de Shopify.
           Los pasos se quedan escondidos (no se borran) por si se vuelve a cobrar dentro del editor. -->
      <div class="co-steps" hidden>

        <section class="co-step" id="coStep-mail">
          <button type="button" class="co-row" data-step="mail">
            <span class="co-ico">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="M3 6l9 6 9-6"/></svg>
            </span>
            <span class="co-row-txt">
              <span class="co-row-lbl"><span class="es">Añade tu correo electrónico</span><span class="en">Add your email</span></span>
              <span class="co-row-val" id="coVal-mail"></span>
            </span>
            <span class="co-row-edit"><span class="es">Cambiar</span><span class="en">Change</span></span>
          </button>
          <div class="co-body">
            <label class="co-lbl" for="coEmail"><span class="es">Correo electrónico</span><span class="en">Email</span></label>
            <input class="co-in" id="coEmail" type="email" inputmode="email" autocomplete="email" placeholder="tu@email.com"/>
            <p class="co-hint"><span class="es">Te mandamos aquí la confirmación y el seguimiento del envío.</span><span class="en">We send the confirmation and tracking here.</span></p>
            <button type="button" class="co-next" data-next="envio"><span class="es">Continuar</span><span class="en">Continue</span></button>
          </div>
        </section>

        <section class="co-step" id="coStep-envio">
          <button type="button" class="co-row" data-step="envio">
            <span class="co-ico">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v10H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17.5" cy="18" r="1.6"/></svg>
            </span>
            <span class="co-row-txt">
              <span class="co-row-lbl"><span class="es">Añade la dirección de envío</span><span class="en">Add the shipping address</span></span>
              <span class="co-row-val" id="coVal-envio"></span>
            </span>
            <span class="co-row-edit"><span class="es">Cambiar</span><span class="en">Change</span></span>
          </button>
          <div class="co-body">
            <div class="co-grid2">
              <div><label class="co-lbl" for="coName"><span class="es">Nombre y apellidos</span><span class="en">Full name</span></label>
                <input class="co-in" id="coName" autocomplete="name" placeholder="Marc Mestre"/></div>
              <div><label class="co-lbl" for="coPhone"><span class="es">Teléfono</span><span class="en">Phone</span></label>
                <input class="co-in" id="coPhone" inputmode="tel" autocomplete="tel" placeholder="600 00 00 00"/></div>
            </div>
            <label class="co-lbl" for="coAddr"><span class="es">Dirección</span><span class="en">Address</span></label>
            <input class="co-in" id="coAddr" autocomplete="street-address" placeholder="Calle, número, piso"/>
            <div class="co-grid3">
              <div><label class="co-lbl" for="coZip"><span class="es">C.P.</span><span class="en">Postcode</span></label>
                <input class="co-in" id="coZip" inputmode="numeric" autocomplete="postal-code" placeholder="03700"/></div>
              <div><label class="co-lbl" for="coCity"><span class="es">Ciudad</span><span class="en">City</span></label>
                <input class="co-in" id="coCity" autocomplete="address-level2" placeholder="Dénia"/></div>
              <div><label class="co-lbl" for="coCountry"><span class="es">País</span><span class="en">Country</span></label>
                <select class="co-in" id="coCountry">
                  <option value="ES">España</option>
                  <option value="PT">Portugal</option>
                  <optgroup label="Unión Europea">
                    <option value="DE">Alemania</option>
                    <option value="AT">Austria</option>
                    <option value="BE">Bélgica</option>
                    <option value="BG">Bulgaria</option>
                    <option value="CY">Chipre</option>
                    <option value="HR">Croacia</option>
                    <option value="DK">Dinamarca</option>
                    <option value="SK">Eslovaquia</option>
                    <option value="SI">Eslovenia</option>
                    <option value="EE">Estonia</option>
                    <option value="FI">Finlandia</option>
                    <option value="FR">Francia</option>
                    <option value="GR">Grecia</option>
                    <option value="HU">Hungría</option>
                    <option value="IE">Irlanda</option>
                    <option value="IT">Italia</option>
                    <option value="LV">Letonia</option>
                    <option value="LT">Lituania</option>
                    <option value="LU">Luxemburgo</option>
                    <option value="MT">Malta</option>
                    <option value="NL">Países Bajos</option>
                    <option value="PL">Polonia</option>
                    <option value="CZ">República Checa</option>
                    <option value="RO">Rumanía</option>
                    <option value="SE">Suecia</option>
                  </optgroup>
                  <optgroup label="Resto del mundo">
                    <option value="AR">Argentina</option>
                    <option value="AU">Australia</option>
                    <option value="CA">Canadá</option>
                    <option value="KR">Corea del Sur</option>
                    <option value="AE">Emiratos Árabes Unidos</option>
                    <option value="US">Estados Unidos</option>
                    <option value="HK">Hong Kong</option>
                    <option value="IL">Israel</option>
                    <option value="JP">Japón</option>
                    <option value="MY">Malasia</option>
                    <option value="NO">Noruega</option>
                    <option value="NZ">Nueva Zelanda</option>
                    <option value="GB">Reino Unido</option>
                    <option value="SG">Singapur</option>
                    <option value="CH">Suiza</option>
                  </optgroup>
                </select></div>
            </div>
            <div class="co-ship" id="coShipOpts"></div>
            <button type="button" class="co-next" data-next=""><span class="es">Continuar</span><span class="en">Continue</span></button>
          </div>
        </section>

      </div>
    </div>

    <div class="co-foot">
      <div class="co-foot-total" id="coFootTotal"></div>
      <button class="co-pay" id="coPay"><span class="es">Finalizar compra →</span><span class="en">Checkout →</span></button>
      <p class="co-legal"><span class="es">Pagas en la página segura de Shopify, donde pones la dirección y eliges el envío.</span><span class="en">You pay on Shopify's secure page, where you add your address and choose shipping.</span></p>
    </div>
  </aside>
</div>

<!-- VENTANA: PAREDES DE ENSUEÑO (composiciones prediseñadas) -->
<div class="mmodal" id="wallModal">
  <div class="mmodal-card wide wall-card">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es">Paredes de ensueño</span><span class="en">Dream walls</span>
        <span class="qty"><span class="es">elige la composición y pon una foto en cada cuadro</span><span class="en">pick a layout and put a photo in each print</span></span></p>
      <button class="edp-icon" id="wallClose" title="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="wall-filters" id="wallFilters"></div>
    <div class="wall-grid" id="wallGrid"></div>
  </div>
</div>

<!-- VENTANA: ENTORNO (habitación donde se ve la pared) -->
<div class="mmodal" id="roomModal">
  <div class="mmodal-card wide">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es">Entorno</span><span class="en">Room</span>
        <span class="qty"><span class="es">la habitación donde ves tu pared</span><span class="en">the room you see your wall in</span></span></p>
      <button class="edp-icon" id="roomClose" title="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="room-grid" id="roomGrid"></div>
  </div>
</div>

<!-- VENTANA: VER EN MI PARED (foto del cliente, calibrada con dos puntos) -->
<div class="mmodal" id="myWallModal">
  <div class="mmodal-card wide mywall-card">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es">Ver en mi pared</span><span class="en">See it on my wall</span>
        <span class="qty" id="mywallStep"></span></p>
      <button class="edp-icon" id="mywallClose" title="Cerrar">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="mywall-stage" id="mywallStage">
      <canvas id="mywallCanvas"></canvas>
      <div class="mywall-empty" id="mywallEmpty">
        <button type="button" class="ed-add" id="mywallPick"><span class="es">Subir una foto de mi pared</span><span class="en">Upload a photo of my wall</span></button>
        <p><span class="es">Hazla de frente y que salga la pared entera. Si en la foto se ve una puerta, un enchufe o el techo, con eso nos vale para saber el tamaño.</span><span class="en">Shoot it straight on with the whole wall in frame. If a door, a socket or the ceiling is visible, that's all we need to work out the scale.</span></p>
      </div>
    </div>
    <p class="mywall-hint" id="mywallHint"></p>
    <div class="mywall-ref" id="mywallRefRow" hidden>
      <span class="mywall-ref-lbl"><span class="es">La línea que has puesto va de punta a punta de…</span><span class="en">The line you placed goes across…</span></span>
      <div class="mywall-chips" id="mywallChips"></div>
      <label class="mywall-len" id="mywallLenRow" hidden><span class="es">Y mide</span><span class="en">And it measures</span> <input type="number" id="mywallCm" value="180" min="5" max="900" step="1"> cm</label>
    </div>
    <div class="mywall-btns">
      <button type="button" class="edp-photo" id="mywallBack"><span class="es">Atrás</span><span class="en">Back</span></button>
      <button type="button" class="mm-done" id="mywallNext"><span class="es">Siguiente</span><span class="en">Next</span></button>
    </div>
    <input type="file" id="mywallFile" accept="image/*" hidden>
  </div>
</div>

<div class="mmodal" id="disenoModal">
  <div class="mmodal-card dz-box">
    <div class="mmodal-head">
      <p class="mmodal-title"><span class="es">Añadir un diseño personalizado</span><span class="en">Add a custom design</span>
        <span class="qty"><span class="es">se suma a lo que ya tienes</span><span class="en">it is added to what you have</span></span></p>
      <button class="edp-icon" id="disenoClose" title="Cerrar"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
    </div>
    <div class="dz-grid" id="disenoGrid"></div>
  </div>
</div>
<div class="toast" id="toast"></div>`;
  document.body.insertAdjacentHTML('beforeend', HTML);
})();

/* ══════════ ESTADO DEL ENTORNO (arriba del todo a propósito) ══════════
   layout() se ejecuta ya en el arranque y consulta ROOM_CFG, así que estas variables tienen
   que existir antes que cualquier función. Declararlas a mitad de fichero petaba con
   "Cannot access 'ROOM_CFG' before initialization".
   mode:
     'none'  sin entorno: el cuadro sobre el fondo del editor. Es lo que se ve al entrar en
             un producto suelto: la parte simple del personalizador.
     'geo'   una de las habitaciones dibujadas (SCENES)
     'photo' una foto: las nuestras (fotos/entornos) o la que sube el cliente ({custom:true})
   VIEW:
     '3d'    se puede girar · '2d' de frente y quieto, como una foto de la pared */
const ROOM_CFG = { mode: 'none', scene: 'salon-sofa' };
let VIEW = '3d';
const isFlat = () => VIEW === '2d';
/* ── TIPOGRAFÍAS del texto delante/detrás. Antes solo existía una (Georgia, fija en el
   código, sin selector). google=null es la que ya venía con el navegador; el resto se
   cargan de Google Fonts en una sola petición nada más arrancar el editor. */
/* 12-oct · Favoritas arriba (fav): las que más se usan para una dedicatoria, con la de máquina de
   escribir la primera después de la de siempre. El resto va debajo, en «Más letras».
   Las fuentes NO se descargan todas al abrir: la hoja de Google solo las declara, y cada una baja
   cuando se enseña en la lista o cuando se usa (ensureFont). */
/* 12-oct · Marc: fuera la frase de delante (sobre la foto). El código se queda; con true vuelve. */
const FRONT_TEXT = true;   // 3-nov: Marc quiere frase delante y dedicatoria detrás
const FONTS = [
  { id:'georgia',    label:'Clásica',    family:'Georgia, "Times New Roman", serif',        weight:'700', style:'italic', google:null, fav:true },
  { id:'typewriter', label:'Máquina de escribir', family:'"Special Elite", "Courier New", monospace', weight:'400', style:'normal', google:'Special+Elite', fav:true },
  { id:'dancing',    label:'Manuscrita', family:'"Dancing Script", cursive',                 weight:'700', style:'normal', google:'Dancing+Script:wght@600;700', fav:true },
  { id:'caveat',     label:'A mano',     family:'"Caveat", cursive',                         weight:'700', style:'normal', google:'Caveat:wght@600;700', fav:true },
  { id:'playfair',   label:'Elegante',   family:'"Playfair Display", Georgia, serif',        weight:'700', style:'normal', google:'Playfair+Display:wght@600;700', fav:true },
  { id:'montserrat', label:'Moderna',    family:'"Montserrat", Arial, sans-serif',           weight:'700', style:'normal', google:'Montserrat:wght@600;700', fav:true },
  { id:'courier',    label:'Máquina fina', family:'"Courier Prime", "Courier New", monospace', weight:'400', style:'normal', google:'Courier+Prime:wght@400;700' },
  { id:'cormorant',  label:'Fina',       family:'"Cormorant Garamond", Georgia, serif',      weight:'600', style:'normal', google:'Cormorant+Garamond:wght@600;700' },
  { id:'marcellus',  label:'Editorial',  family:'"Marcellus", Georgia, serif',               weight:'400', style:'normal', google:'Marcellus' },
  { id:'baskerville',label:'De libro',   family:'"Libre Baskerville", Georgia, serif',       weight:'400', style:'italic', google:'Libre+Baskerville:ital@1' },
  { id:'cinzel',     label:'Romana',     family:'"Cinzel", Georgia, serif',                  weight:'600', style:'normal', google:'Cinzel:wght@600' },
  { id:'abril',      label:'Titular',    family:'"Abril Fatface", Georgia, serif',           weight:'400', style:'normal', google:'Abril+Fatface' },
  { id:'vibes',      label:'Caligrafía', family:'"Great Vibes", cursive',                    weight:'400', style:'normal', google:'Great+Vibes' },
  { id:'sacramento', label:'De un trazo', family:'"Sacramento", cursive',                    weight:'400', style:'normal', google:'Sacramento' },
  { id:'parisienne', label:'Parisina',   family:'"Parisienne", cursive',                     weight:'400', style:'normal', google:'Parisienne' },
  { id:'satisfy',    label:'Pincel',     family:'"Satisfy", cursive',                        weight:'400', style:'normal', google:'Satisfy' },
  { id:'pacifico',   label:'Verano',     family:'"Pacifico", cursive',                       weight:'400', style:'normal', google:'Pacifico' },
  { id:'shadows',    label:'Cuaderno',   family:'"Shadows Into Light", cursive',             weight:'400', style:'normal', google:'Shadows+Into+Light' },
  { id:'indie',      label:'Nota',       family:'"Indie Flower", cursive',                   weight:'400', style:'normal', google:'Indie+Flower' },
  { id:'marker',     label:'Rotulador',  family:'"Permanent Marker", cursive',               weight:'400', style:'normal', google:'Permanent+Marker' },
  { id:'amatic',     label:'Festiva',    family:'"Amatic SC", sans-serif',                   weight:'700', style:'normal', google:'Amatic+SC:wght@700' },
  { id:'poppins',    label:'Redonda',    family:'"Poppins", Arial, sans-serif',              weight:'600', style:'normal', google:'Poppins:wght@600;700' },
  { id:'quicksand',  label:'Suave',      family:'"Quicksand", Arial, sans-serif',            weight:'600', style:'normal', google:'Quicksand:wght@600' },
  { id:'josefin',    label:'Ligera',     family:'"Josefin Sans", Arial, sans-serif',         weight:'600', style:'normal', google:'Josefin+Sans:wght@600' },
  { id:'oswald',     label:'Estrecha',   family:'"Oswald", Arial, sans-serif',               weight:'500', style:'normal', google:'Oswald:wght@500' },
  { id:'bebas',      label:'Cartel',     family:'"Bebas Neue", Arial, sans-serif',           weight:'400', style:'normal', google:'Bebas+Neue' },
];
const FONT_DEFAULT = 'georgia';
const fontOf = id => FONTS.find(f => f.id === id) || FONTS[0];
function fontCss(id, sizePx){ const f=fontOf(id); return `${f.style==='italic'?'italic ':''}${f.weight} ${Math.round(sizePx)}px ${f.family}`; }
/* el canvas no espera a la fuente: se le pide al navegador y, cuando llega, se avisa (una vez) */
function ensureFont(id, done){
  const f = fontOf(id);
  if(!f.google || f._ok === true) return true;
  if(!f._ok){
    f._ok = 'loading';
    document.fonts.load(fontCss(f.id, 40)).catch(()=>{}).then(() => { f._ok = true; if(done) done(); });
  }
  return false;
}
(function loadFontFaces(){
  const fams = FONTS.filter(f => f.google).map(f => 'family=' + f.google).join('&');
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?' + fams + '&display=swap';
  document.head.appendChild(link);
  // solo las favoritas se piden ya (son las que casi seguro se usan); el resto, al elegirlas
  // 29-nov: «ya» = cuando la página ha terminado de cargar y el móvil está libre. Antes bajaban ~290 KB de letras a la
  // vez que editor.js, three.js y la foto. Si el cliente usa una antes, ensureFont la pide en ese momento.
  const despues = fn => { const go = () => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 600));
    document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); };
  link.onload = () => despues(() => {
    Promise.all(FONTS.filter(f => f.google && f.fav).map(f => document.fonts.load(fontCss(f.id, 40)).catch(()=>{}).then(() => { f._ok = true; })))
      .then(() => { dirty3D = true; if(typeof applyFrontTexture === 'function' && POSTERS[selected]){ applyFrontTexture(selected); applyBackText(selected); } });
  });
})();
const PHOTO_ROOMS = (window.MOMENTURIES_ROOMS || []).filter(r => !/^terraza/.test(r.id));   // 3-nov: sin terrazas (no se vende para exterior)
/* Cada entorno real puede tener dos fotos (`group` las junta): una horizontal, pensada para
   verla en PC, y una vertical para el móvil (`orient`). En el selector solo aparece UNA tarjeta
   por grupo — la que toque según el ancho de pantalla — en vez de listar las dos por separado. */
const isMobileView = () => window.innerWidth <= 720;
function roomsForCat(cat){
  const all = PHOTO_ROOMS.filter(r => (r.cat || 'salon') === cat);
  const want = isMobileView() ? 'v' : 'h';
  const vistos = {}, out = [];
  all.forEach(r => {
    const g = r.group || r.id;
    if(vistos[g]) return;
    vistos[g] = true;
    /* con un conjunto puesto, la foto del grupo donde se ve bien (o ninguna: ver roomOk) */
    if(WALL){ const ok = roomFor(r, WALL); if(ok) out.push(ok); return; }
    const cands = all.filter(x => (x.group || x.id) === g);
    out.push(cands.find(x => x.orient === want) || cands[0]);
  });
  return out;
}

/* Estas cuatro viven aquí arriba por lo mismo que ROOM_CFG: layout() corre en el arranque
   y ya llama a placeRoom(), que las toca. Declararlas a mitad de fichero daba
   "Cannot access 'sceneGroups' before initialization". */
let ROOM = null;
let lightRef = null;                      // malla que define el mapa de luz (pared dibujada o foto)
let roomGroup = null, photoMesh = null, fgMesh = null;
const sceneGroups = {};                   // id → grupo ya montado (se monta una sola vez)
const ROOM_BOX = { w:760, h:300, d:460 };
const ROOM_BOX_DEF = { w:760, h:300, d:460 };

/* Grupos del selector de entorno. Van aquí arriba porque setScene() → renderRoomModal() ya se llama
   al arrancar (entrada por ?entorno=) y declararlos más abajo petaba con TDZ. */
/* mesa: si el entorno tiene una superficie donde apoyar algo (mesita, consola, escritorio...).
   El Sobremesa es una peana con foto que se APOYA, no se cuelga: en cocinas, terrazas o la
   escalera no hay dónde ponerla, así que esos grupos no se enseñan para ese producto. */
const GRUPOS_ENTORNO = [
  { id:'nevera',     es:'Neveras',        en:'Fridges',      mesa:false, test: id => /^nevera-/.test(id) },
  { id:'salon',      es:'Salones',        en:'Living rooms', mesa:true,  test: id => /^salon/.test(id) || id === 'rincon' },
  { id:'cocina',     es:'Cocinas',        en:'Kitchens',      mesa:false, test: id => /^cocina/.test(id) },
  { id:'comedor',    es:'Comedores',      en:'Dining rooms', mesa:true,  test: id => /^comedor/.test(id) },
  { id:'aparador',   es:'Aparadores',     en:'Sideboards',   mesa:true,  test: id => /^(aparador-|recibidor-)/.test(id) },
  { id:'estanteria', es:'Estanterías',    en:'Shelving',     mesa:true,  test: id => /^estanteria-/.test(id) },
  { id:'dormitorio', es:'Habitaciones',   en:'Bedrooms',     mesa:true,  test: id => /^dormitorio/.test(id) || /^mesita-/.test(id) },
  { id:'despacho',   es:'Escritorios',    en:'Desks',        mesa:true,  test: id => /^(despacho|estudio|escritorio-)/.test(id) },
  { id:'pasillo',    es:'Pasillo',        en:'Hallway',      mesa:true,  test: id => id === 'pasillo' },
  { id:'escalera',   es:'Escalera',       en:'Staircase',    mesa:false, test: id => /^escalera-/.test(id) },
];
/* Escenas propias del Sobremesa (se apoya encima de verdad: estantería, aparador, mesita).
   Ver el bloque "SOBREMESA" al final de SCENES. Nunca se enseñan para cuadro/imán (colgar a
   la altura de una mesita quedaría raro), y son las ÚNICAS que se enseñan para el Sobremesa:
   los entornos de pared reutilizados quedaban con el sobremesa flotando en el aire. */
const SOBREMESA_SCENES = /^(estanteria-|aparador-|mesita-|escritorio-)/;
/* 16-oct-2026 · Escenas de nevera: SOLO para el imán (y el imán solo ve estas: un imán no se pega en la pared). */
const NEVERA_SCENES = /^nevera-/;
let grupoAbierto = null;                  // null = el grupo del entorno puesto · '' = todos cerrados (el cliente lo ha cerrado)
let _numEntorno = 0;                      // contador de la numeración del selector (arriba: renderRoomModal corre ya en el arranque)

/* Zona NÍTIDA de cada foto, en píxeles de la foto (los mismos recortes que usa pared2d.html).
   Hacen falta porque salon.jpg y salon-claro.jpg llevan el primer plano desenfocado en el
   render original: sin recortar, el 2D enseñaba esa franja y parecía que fallaba el visor. */
/* ROOM_LEJOS: 0 = encuadre automático del conjunto, 1 = la habitación entera (ver setZoom) */
var ROOM_LEJOS = 0;
const SIN_BRUMA = true;   // 10-nov (Marc): siempre sin bruma (antes era una prueba con botón)
const PHOTO_VIEW = {
  'salon':       { x:200, y:530, w:2000, h:1320 },
  'salon-claro': { x:200, y:530, w:2000, h:1320 },
  'aparador':    { x:200, y:530, w:1800, h:1341 },
  'salon-luz':   { x:0,   y:400, w:2304, h:1836 },
};

/* ═══════════ ESCENA ═══════════ */
const canvas   = document.getElementById('pvCanvas');
const stage    = document.getElementById('pvStage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:'high-performance' });
/* 29-nov · si el 3D va «por software» (sin tarjeta gráfica: móviles con la GPU bloqueada por Chrome, algunos portátiles
   viejos, máquinas virtuales) se dibuja a 1x: a 2x cada fotograma le costaba al procesador 3-4 veces más y bloqueaba la
   página. Con tarjeta gráfica (lo normal) no cambia nada. */
const GL_SOFT = (() => { try { const g = renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info');
  return /swiftshader|llvmpipe|software|basic render/i.test(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''); } catch(_) { return false; } })();
const DPR_MAX = GL_SOFT ? 1 : 2;
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, DPR_MAX));
renderer.setClearColor(0x000000, 0);            // transparente → se ve el fondo claro del editor
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;     

const scene  = new THREE.Scene();
const BASEZ  = 8, MINZ = BASEZ*0.45, MAXZ = BASEZ*1.55;
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.set(0, 0, BASEZ);
camera.lookAt(0, 0, 0);

const group = new THREE.Group();
/* el grupo cuelga de un pivote: sin pared gira sobre sí mismo (pivote en el origen); con una
   foto de entorno el pivote se pone PIVOT_R por detrás para que girar sea "mirar alrededor"
   (la pared se desplaza más que gira, y los muebles recortados hacen paralaje) */
const orbitPivot = new THREE.Group();
scene.add(orbitPivot);
orbitPivot.add(group);
const PIVOT_R = 3;
/* 8-dic (Marc): cuánto se gira una habitación 3D: lo justo para verla de lado sin salirse de ella (antes hasta ±0,85
   a los lados y 0,42 hacia abajo, y se veía dónde acababan el suelo y las paredes) */
const GEO_RY = 0.45, GEO_RX = [-0.05, 0.25];
/* cuánto se puede inclinar la habitación puesta: la suya (rx en BAKED_ROOMS) o la de todas */
const geoRx = () => (BAKED_ROOMS[findScene(ROOM_CFG.scene).id] || {}).rx || GEO_RX;
/* 16-dic · salas «-3d» (menos Cocina marfil, que trae lo suyo): en pantallas verticales o cuadradas se encuadra más cerca
   y se gira un poco menos, para que nunca asome el final del suelo, del techo o de las paredes. Medido sala por sala. */
const vistaSala = (pc, lejos = 480) => Math.round(Math.min(pc, lejos * window.innerWidth / window.innerHeight));
const pantallaAncha = () => window.innerWidth >= 1.5 * window.innerHeight;
/* desplazamiento del grupo (para no tapar el panel) a la distancia de cámara de referencia
   BASEZ. Como la cámara solo hace dolly (se acerca/aleja en línea recta, sin lookAt por
   fotograma), un grupo descentrado se ve arrastrarse hacia el borde al hacer zoom si su
   position.x/y se queda fija: en animate() se reescala con (cZ-gz)/(BASEZ-gz) cada fotograma
   para que su posición en pantalla no cambie al acercar o alejar. */
const camFrame = { x: 0, y: 0 };
/* 13-nov (Marc): fotos sueltas, todas en UNA fila. Sin entorno se ven ~3 y la fila se recorre a los lados
   (FREE_PAN = centro de lo que se ve, en unidades del grupo; FREE_RANGE = cuánto se puede mover a cada lado).
   Con entorno se encuadra la fila entera. */
let FREE_PAN = 0, FREE_RANGE = 0;

const P_SHORT = 2.0, P_LONG = 2.0*Math.SQRT2, PD = 0.04, GAP = 0.42, GAP_CUADROS = GAP;   // lado corto/largo (ratio A4)
/* unidades 3D por cm real (la Sobremesa S, 15,2cm de lado largo, mide P_LONG). Declarada aquí
   arriba de todo — createPoster() se llama ya al arrancar la página (antes de que el resto
   del fichero termine de ejecutarse), así que si CM viviera más abajo (como antes) petaba con
   "Cannot access 'CM' before initialization" nada más cargar. */
const CM = P_LONG / 15.2;
const TEX_SHORT = 900, TEX_LONG = Math.round(900*Math.SQRT2);          // lienzo de la textura
const MAXANI = renderer.capabilities.getMaxAnisotropy();

/* entorno de estudio */
function buildEnvMap(){
  const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');const W=c.width,H=c.height;
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#49505f');g.addColorStop(.23,'#2b313d');g.addColorStop(.60,'#171b22');g.addColorStop(1,'#090a0d');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(248,250,255,1)';ctx.fillRect(W*0.05,H*0.07,W*0.28,H*0.50);
  ctx.fillStyle='rgba(225,235,255,0.78)';ctx.fillRect(W*0.34,H*0.10,W*0.035,H*0.43);
  let glow=ctx.createRadialGradient(W*0.18,H*0.30,20,W*0.18,H*0.30,280);glow.addColorStop(0,'rgba(220,238,255,0.46)');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  let warm=ctx.createRadialGradient(W*0.58,H*0.14,10,W*0.58,H*0.14,170);warm.addColorStop(0,'rgba(255,228,180,0.70)');warm.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=warm;ctx.fillRect(0,0,W,H);
  const tex=new THREE.CanvasTexture(c);tex.mapping=THREE.EquirectangularReflectionMapping;tex.colorSpace=THREE.SRGBColorSpace;return tex;
}
const pmrem=new THREE.PMREMGenerator(renderer);pmrem.compileEquirectangularShader();
const rawEnv=buildEnvMap();scene.environment=pmrem.fromEquirectangular(rawEnv).texture;rawEnv.dispose();
pmrem.dispose();

/* luces */
scene.add(new THREE.AmbientLight(0xfff2e2,1.85));
const PL=(c,i,d,p)=>{const l=new THREE.PointLight(c,i,d);l.position.set(p[0],p[1],p[2]);scene.add(l);};
PL(0xffebc7,8.7,18,[0,3.6,.8]); PL(0xffdca8,4.35,13,[1.7,2.15,1.4]);
const DL=(c,i,p)=>{const l=new THREE.DirectionalLight(c,i);l.position.set(p[0],p[1],p[2]);scene.add(l);};
DL(0xe2f1ff,3.15,[-4.2,3.1,2.2]); DL(0xffe9d2,1.18,[2.2,1,-3]); DL(0xffffff,1.15,[.2,.4,3.4]);

/* mipmaps + trilinear + anisotropía (nitidez con pósters pequeños en la pared) */
function tune(t){
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  return t;
}

/* ═══════════ PÓSTERES ═══════════ */
const POSTERS = [];
let selected = 0, panelOpen = false, dirty3D = true;
/* cara que se está viendo del cuadro que se edita (botón Delante/Detrás y campos de texto).
   Con entorno no gira la escena: el cuadro se despega de la pared, se acerca y se da la vuelta
   él solo (showcasePose). FIT = el último encuadre de layout(), para saber dónde acercarlo. */
let FACE_BACK = false, FIT = null;
let TYPING = false, TYPING_BAR = false;   // 4-nov: escribiendo una frase; _BAR = en móvil, solo la barra sobre el teclado

/* Momenturies Diferentes Formatos: cada póster tiene su PROPIA proporción real (cuadrado,
   clásico 2:3 o retrato 3:4 — ver FORMATS más abajo, junto a PRODUCTS), no una única forma
   fija escalada como en la versión normal. baseW/baseH devuelven ya el tamaño físico de
   verdad en unidades 3D (CM = unidades por cm, definida más abajo junto a layoutWall — un
   forward reference seguro, baseW/baseH solo se EJECUTAN más tarde), así que la geometría de
   cada póster se reconstruye al cambiar de formato o de talla — ver rebuildPosterGeometry(). */
const isLand = p => p.orient === 'landscape';
const baseW  = p => { const d = sizeOf(p).d; return (isLand(p) ? d[1] : d[0]) * CM; };
const baseH  = p => { const d = sizeOf(p).d; return (isLand(p) ? d[0] : d[1]) * CM; };
const TEX_PER_UNIT = TEX_LONG / P_LONG;
const texW   = p => Math.max(200, Math.round(baseW(p) * TEX_PER_UNIT));
const texH   = p => Math.max(200, Math.round(baseH(p) * TEX_PER_UNIT));

/* materiales del sube-tu-foto: frontal iluminado (sin emisivo) + reverso metálico suave */
/* LUZ DEL ENTORNO sobre los cuadros: cada entorno con foto puede traer un mapa de luz (<id>_light.jpg,
   generado por fotos/_build_entorno.py: cuánto más clara o más oscura es la pared en cada punto respecto a la
   pared sin luz, valor = ratio×100). La cara delantera de cada cuadro multiplica su color por ese ratio en el
   punto de la pared que tiene detrás, así la luz de la ventana (o la sombra) le cae encima igual que a la pared,
   con foto o con el hueco vacío. Se muestrea por posición: el fragmento se pasa a coordenadas locales de la
   foto del entorno (uLightInv = inversa de la matriz mundo de photoMesh), sin depender de tallas ni animaciones.
   El ratio va elevado a 0.45: el visor ya ilumina el aluminio con sus luces y con el ratio entero la foto se quemaba. */
const LIGHT_U = { uLightTex:{ value:null }, uLightInv:{ value:new THREE.Matrix4() }, uLightOn:{ value:0 } };
/* 2D = colores reales, sin luces 3D (16-oct-2026). Medido: con las luces del visor (pensadas para lucir el
   aluminio al girarlo) un gris medio salía un 30 % más claro y los tonos claros, blancos quemados, en todos
   los entornos. Marc: «colores muy vivos siempre, con contraste, nada de luces 3D». En 2D (uFlat = 1, lo mueve
   applyFlatGloss por cuadro) el frontal pinta el color de la foto sin luces ni mapa de luz, algo realzado, y encima
   un reflejo diagonal muy suave (FLAT_GLOSS = 0 lo quita). */
const FLAT_GLOSS = 0.10;
/* «muy vivos, con contraste»: realce suave solo en pantalla (imprenta usa el archivo original). Calibrado para
   que un blanco de 235 no pase de ~248: los claros ganan chispa sin quemarse. 1 / 0 / 1 = color exacto. */
const FLAT_CONTRAST = 1.10, FLAT_LIFT = 0.015, FLAT_SAT = 1.18;
function lightPatch(mat){
  mat.userData.uFlat = { value:0 };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, LIGHT_U);
    sh.uniforms.uFlat = mat.userData.uFlat;
    sh.vertexShader = 'varying vec4 vLightW;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n\tvLightW = modelMatrix * vec4(transformed, 1.0);');
    sh.fragmentShader = 'uniform sampler2D uLightTex; uniform mat4 uLightInv; uniform float uLightOn; uniform float uFlat; varying vec4 vLightW;\n'
      + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n\tvec3 flatCol = diffuseColor.rgb;\n\tif(uLightOn > 0.5){\n'
      + '\t\tvec2 luv = (uLightInv * vLightW).xy + 0.5;\n'
      + '\t\tif(all(greaterThan(luv, vec2(0.0))) && all(lessThan(luv, vec2(1.0)))) diffuseColor.rgb *= pow(texture2D(uLightTex, luv).r * 2.55, 0.45);\n\t}')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n\tif(uFlat > 0.001){\n'
      + '\t\tvec3 fc = pow(max(flatCol, vec3(0.0)), vec3(1.0/2.2));\n'               // realce en espacio de pantalla
      + '\t\tfc = (fc - 0.5) * ' + FLAT_CONTRAST.toFixed(3) + ' + 0.5 + ' + FLAT_LIFT.toFixed(3) + ';\n'
      + '\t\tfc = mix(vec3(dot(fc, vec3(0.299, 0.587, 0.114))), fc, ' + FLAT_SAT.toFixed(3) + ');\n'
      + '\t\tfc = pow(clamp(fc, 0.0, 1.0), vec3(2.2));\n'
      + '\t\t#ifdef USE_MAP\n'
      + '\t\tfloat dg = vMapUv.x * 0.8 + (1.0 - vMapUv.y) * 0.6;\n'   // diagonal de arriba-izquierda a abajo-derecha
      + '\t\tfloat sh = ' + FLAT_GLOSS.toFixed(3) + ' * (exp(-pow((dg - 0.42) / 0.16, 2.0)) * 0.9 + (1.0 - smoothstep(0.0, 0.9, dg)) * 0.35);\n'
      + '\t\tfc = fc + (1.0 - fc) * sh;\n'                             // fusión «trama»: aclara sin quemar los blancos
      + '\t\t#endif\n'
      + '\t\tgl_FragColor.rgb = mix(gl_FragColor.rgb, fc, uFlat);\n\t}');
  };
  mat.customProgramCacheKey = () => 'momenturies-light';
  return mat;
}
const makeFrontMat = tex => lightPatch(new THREE.MeshPhysicalMaterial({map:tex,side:THREE.FrontSide,roughness:0.045,metalness:0.12,reflectivity:1.0,clearcoat:1.0,clearcoatRoughness:0.02,envMapIntensity:1.18,ior:1.8}));
const makeBackMat  = () => new THREE.MeshPhysicalMaterial({color:new THREE.Color('#c9c9c9'),side:THREE.FrontSide,roughness:.55,metalness:.78,reflectivity:.55,clearcoat:.22,clearcoatRoughness:.28,envMapIntensity:.7,ior:1.5});
const makeSideMat  = () => new THREE.MeshPhysicalMaterial({color:0xd8d8d8,roughness:.018,metalness:1,reflectivity:1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:3.15,ior:2.5});

/* ═══════════ COLGADORES DENTRO DEL VISOR ═══════════
   Cada póster lleva sus piezas puestas: placa de imán premium, tiras adhesivas, lámina de imán
   de nevera o peana de bambú (con el póster inclinado encima). Al cambiar de producto o de
   colgador la pieza entra/sale en el propio 3D, sin abrir ninguna escena aparte. */
const MAG_D = 0.025, CARD_D = 0.018, STRIP_D = 0.03;
const BASE_H = 0.17, BASE_D = 0.34, BASE_R = 0.04, BAMBU_SINK = 0.06, BAMBU_LEAN = 0.12;

function roundedRect(w,h,r){
  const s = new THREE.Shape(), x = -w/2, y = -h/2;
  s.moveTo(x+r,y);
  s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
/* UV plano para la peana (si no, la veta del bambú sale estirada por el extrude) */
function planarUV(w,h){
  return {
    generateTopUV(g,v,a,b,c){
      const f = i => new THREE.Vector2((v[i*3]+w/2)/w, (v[i*3+1]+h/2)/h);
      return [f(a),f(b),f(c)];
    },
    generateSideWallUV(g,v,a,b,c,d){
      const f = i => new THREE.Vector2((v[i*3]+w/2)/w, (v[i*3+2])/Math.max(w,h));
      return [f(a),f(b),f(c),f(d)];
    }
  };
}
/* veta de bambú pintada a canvas: 7 láminas + nudos */
function buildBambooTex(){
  const c=document.createElement('canvas'); c.width=1400; c.height=300;
  const ctx=c.getContext('2d'), W=c.width, H=c.height;
  const base=ctx.createLinearGradient(0,0,0,H);
  base.addColorStop(0,'#e7c98f'); base.addColorStop(.5,'#dcb877'); base.addColorStop(1,'#cfa863');
  ctx.fillStyle=base; ctx.fillRect(0,0,W,H);
  const strips=7, sh=H/strips;
  for(let i=0;i<strips;i++){
    const y0=i*sh, t=(i%3)/3;
    const g=ctx.createLinearGradient(0,y0,0,y0+sh);
    g.addColorStop(0,`rgba(${236-t*22},${201-t*22},${143-t*20},1)`);
    g.addColorStop(1,`rgba(${205-t*18},${168-t*18},${99-t*16},1)`);
    ctx.fillStyle=g; ctx.fillRect(0,y0,W,sh);
    ctx.globalAlpha=0.10;
    for(let k=0;k<26;k++){
      const yy=y0+Math.random()*sh;
      ctx.strokeStyle=Math.random()<0.5?'#b98f4e':'#f2dcab';
      ctx.lineWidth=Math.random()*1.4+0.3;
      ctx.beginPath(); ctx.moveTo(0,yy);
      const seg=W/6; let x=0;
      for(let s=0;s<6;s++){ x+=seg; ctx.lineTo(x, yy+(Math.random()-0.5)*sh*0.18); }
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.fillStyle='rgba(120,86,40,0.55)'; ctx.fillRect(0,y0+sh-2,W,2);
    ctx.fillStyle='rgba(255,240,205,0.30)'; ctx.fillRect(0,y0,W,1);
    for(let n=0;n<5;n++){
      const nx=(n+0.5)*(W/5)+(Math.random()-0.5)*60;
      ctx.globalAlpha=0.22; ctx.fillStyle='#8a6230';
      ctx.beginPath(); ctx.ellipse(nx,y0+sh*0.5,5,sh*0.34,0,0,Math.PI*2); ctx.fill();
      ctx.globalAlpha=0.14; ctx.fillStyle='#5e4220';
      ctx.fillRect(nx-1,y0+sh*0.16,2,sh*0.68);
      ctx.globalAlpha=1;
    }
  }
  return tune(new THREE.CanvasTexture(c));
}
const bambooTex = buildBambooTex();
const woodFace  = new THREE.MeshPhysicalMaterial({map:bambooTex,roughness:.40,metalness:0,clearcoat:.55,clearcoatRoughness:.20,envMapIntensity:.65,ior:1.45,sheen:.4,sheenColor:new THREE.Color('#fff0d0'),sheenRoughness:.5});
const woodPlain = new THREE.MeshPhysicalMaterial({color:0xdcb877,roughness:.42,metalness:0,clearcoat:.5,clearcoatRoughness:.22,envMapIntensity:.55,ior:1.45,sheen:.35,sheenColor:new THREE.Color('#fff0d0'),sheenRoughness:.5});
const tirasMat  = new THREE.MeshPhysicalMaterial({color:0xf3f0ea,roughness:.5,metalness:0,clearcoat:.25,clearcoatRoughness:.4,envMapIntensity:.55});
const cardMat   = new THREE.MeshPhysicalMaterial({color:0x39342f,roughness:.74,metalness:.12,clearcoat:.12,clearcoatRoughness:.55,envMapIntensity:.5});
/* el imán se desvanece al salir la peana → material por póster */
const makeMagnetMat = () => new THREE.MeshPhysicalMaterial({color:0x121212,roughness:.15,metalness:.95,reflectivity:1,clearcoat:.6,clearcoatRoughness:.02,envMapIntensity:2.5,transparent:true});

/* el imán mide ~40% del ancho y ~38% del alto del póster — antes era un tamaño fijo en
   unidades 3D (pensado para el único A4 de siempre); con formatos de 10×10 a 60×80cm tiene
   que escalar con el póster o se vería minúsculo en el XL y gigante en el S. */
const magDims  = p => [baseW(p)*0.40, baseH(p)*0.38];
const cardGeo  = p => { const g=new THREE.ExtrudeGeometry(roundedRect(baseW(p)*0.80, baseH(p)*0.86, 0.12), {depth:CARD_D,bevelEnabled:false,curveSegments:14}); g.translate(0,0,-CARD_D); return g; };
/* 5-nov · fondo de la peana: crece un poco hacia atrás con el tamaño (la S, 10,2 cm de lado corto, se queda igual) */
const bambooD = p => BASE_D * (1 + .5 * (Math.min(baseW(p), baseH(p)) / (10.2*CM) - 1));
const bambooGeo = p => {
  const bw = Math.min(baseW(p), baseH(p)), D = bambooD(p);   // la peana mide siempre el lado corto
  const g = new THREE.ExtrudeGeometry(roundedRect(bw, BASE_H, BASE_R),
    {depth:D,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:3,curveSegments:16,UVGenerator:planarUV(bw,BASE_H)});
  g.translate(0,0,-D/2);
  return g;
};
function placeBamboo(p){
  p.bamboo.position.set(0, (-baseH(p)/2 + BAMBU_SINK) - BASE_H/2, -bambooD(p)/2 + 0.08);
}

function buildMountParts(p){
  const md = magDims(p);
  p.magMat = makeMagnetMat();
  p.magnet = new THREE.Mesh(new THREE.BoxGeometry(md[0],md[1],MAG_D), p.magMat);
  p.magnet.position.set(0,0,-(PD/2 + MAG_D/2));
  p.magnet.visible = false;
  p.mesh.add(p.magnet);

  p.card = new THREE.Mesh(cardGeo(p), cardMat);
  p.card.position.set(0,0,-(PD/2 + 0.001));
  p.card.scale.set(1.12,1.12,1);
  p.card.visible = false;
  p.mesh.add(p.card);

  p.tiras = new THREE.Group(); p.tiras.visible = false; p.tirasLayout = null;
  p.mesh.add(p.tiras);

  // la peana va FUERA del póster (hermana): el póster se inclina y ella se queda recta
  p.bamboo = new THREE.Mesh(bambooGeo(p), [woodFace, woodPlain]);
  p.bambooGroup = new THREE.Group();
  p.bambooGroup.add(p.bamboo);
  p.bambooGroup.visible = false;
  p.rig.add(p.bambooGroup);
  p.bambu = 0; p.bambuT = 0;
  placeBamboo(p);
}

/* al girar el póster (vertical ↔ horizontal) hay que rehacer las piezas */
function rebuildMountParts(p){
  const md = magDims(p);
  p.magnet.geometry.dispose();
  p.magnet.geometry = new THREE.BoxGeometry(md[0],md[1],MAG_D);
  p.magnet.position.set(0,0,-(PD/2 + MAG_D/2));
  p.card.geometry.dispose();   p.card.geometry   = cardGeo(p);
  p.bamboo.geometry.dispose(); p.bamboo.geometry = bambooGeo(p);
  placeBamboo(p);
  setTiras(p, p.tirasLayout);
}

/* tiras adhesivas: 2 horizontales en las tallas pequeñas · 4 en las esquinas en las grandes */
function setTiras(p, layout){
  p.tirasLayout = layout;
  for(let i=p.tiras.children.length-1;i>=0;i--){
    const c = p.tiras.children[i];
    p.tiras.remove(c); c.geometry.dispose();
  }
  if(!layout){ p.tiras.visible = false; return; }
  p.tiras.visible = true;
  const w = baseW(p), h = baseH(p), SW = 0.19, CL = h*0.32;
  const strip = (sw,sh,x,y)=>{
    const g = new THREE.ExtrudeGeometry(roundedRect(sw,sh,Math.min(sw,sh)*0.45), {depth:STRIP_D,bevelEnabled:false,curveSegments:10});
    g.translate(0,0,-STRIP_D);
    const m = new THREE.Mesh(g, tirasMat);
    m.position.set(x, y, -(PD/2 + 0.001));
    return m;
  };
  if(layout==='horizontal'){
    p.tiras.add(strip(w*0.90, SW, 0,  h*0.28));
    p.tiras.add(strip(w*0.90, SW, 0, -h*0.28));
  } else {
    const ex = w*0.37, ey = h*0.33;
    p.tiras.add(strip(SW, CL,  ex,  ey)); p.tiras.add(strip(SW, CL, -ex,  ey));
    p.tiras.add(strip(SW, CL,  ex, -ey)); p.tiras.add(strip(SW, CL, -ex, -ey));
  }
}

/* imán de nevera: lámina redondeada + dorso blanco tipo tarjeta */
function setCardBack(p, on){
  p.card.visible = on;
  const m = p.backMat;
  if(on){ m.color.set(0xf2f3f5); m.metalness=0;   m.roughness=.55; m.clearcoat=.20; m.envMapIntensity=.6; }
  else  { m.color.set(0xc9c9c9); m.metalness=.78; m.roughness=.55; m.clearcoat=.22; m.envMapIntensity=.7; }
  m.needsUpdate = true;
}

/* la dedicatoria del dorso se pone POR DELANTE de la pieza, para que siga leyéndose */
function backPlaneZ(p){
  const id = mountOf(p);
  const d = id==='iman-pared' ? MAG_D : id==='tiras' ? STRIP_D : id==='iman-nevera' ? CARD_D : 0;
  return -(PD/2 + 0.006 + d);
}

/* qué pieza lleva puesta este póster, según producto + colgador + talla */
function applyMountVisual(p){
  if(!p || !p.magnet) return;
  const id = mountOf(p);
  const big = ['M','L','XL','XXL'].indexOf(p.sizeKey) >= 0;
  p.bambuT = (id==='madera') ? 1 : 0;
  p.magnet.visible = (id==='iman-pared');
  setCardBack(p, id==='iman-nevera');
  setTiras(p, id==='tiras' ? (big ? 'multi' : 'horizontal') : null);
  if(p.backPlane) p.backPlane.position.z = backPlaneZ(p);
  dirty3D = true;
}

/* gira el póster para que la pieza quede a la vista al elegirla */
function showMountPose(p){
  const id = mountOf(p);
  if(ROOM_CFG.mode !== 'none'){ setFace(id!=='madera' && id!=='none'); return; }
  if(id==='madera')     flipToFace(restRy());         // la peana se ve de frente
  else if(id!=='none')  flipToFace(Math.PI + 0.25);   // dorso, un poco girado
}

/* entrada/salida de la peana: el póster se apoya, se inclina y el imán se va */
const clamp01 = v => v<0 ? 0 : (v>1 ? 1 : v);
function mountAnimating(p){ return Math.abs((p.bambuT||0) - (p.bambu||0)) > 1e-4; }
function updateMountAnim(p){
  if(!p.bambooGroup) return;
  const t = p.bambuT || 0;
  p.bambu += (t - p.bambu) * 0.08;
  if(Math.abs(t - p.bambu) < 0.0005) p.bambu = t;
  const v = clamp01(p.bambu);
  p.bambooGroup.visible = v > 0.004;
  p.bambooGroup.position.y = -(1 - v) * 4.2;          // sube desde abajo
  // se inclina hacia atrás pivotando sobre el borde de abajo (metido en la ranura)
  const a = -BAMBU_LEAN * v, halfH = baseH(p)/2, lift = Math.sin(v*Math.PI) * 0.16;
  p.mesh.rotation.x = a;
  p.mesh.position.y = (-halfH + lift) + halfH*Math.cos(a);
  p.mesh.position.z = halfH*Math.sin(a);
  const op = 1 - Math.min(1, v*1.7);
  p.magMat.opacity = op;
  p.magnet.position.y =  v * 1.35;
  p.magnet.position.z = -(PD/2 + MAG_D/2) - v * 0.55;
  const ms = 1 - v*0.45;
  p.magnet.scale.set(ms,ms,ms);
}

function drawPlaceholder(x, W, H, simple){
  if(simple){ drawPlaceholderIman(x, W, H); return; }
  x.fillStyle = '#ffffff'; x.fillRect(0,0,W,H);
  x.strokeStyle = '#e6e1d9'; x.lineWidth = 6; x.strokeRect(40,40,W-80,H-80);
  x.strokeStyle = '#c9c3ba'; x.lineWidth = 9; x.lineCap='round'; x.lineJoin='round';
  const cx=W/2, cy=H*0.42;
  x.beginPath();
  x.moveTo(cx-110,cy-30); x.lineTo(cx-78,cy-30); x.lineTo(cx-58,cy-58);
  x.lineTo(cx+58,cy-58); x.lineTo(cx+78,cy-30); x.lineTo(cx+110,cy-30);
  x.quadraticCurveTo(cx+128,cy-30,cx+128,cy-12);
  x.lineTo(cx+128,cy+78); x.quadraticCurveTo(cx+128,cy+96,cx+110,cy+96);
  x.lineTo(cx-110,cy+96); x.quadraticCurveTo(cx-128,cy+96,cx-128,cy+78);
  x.lineTo(cx-128,cy-12); x.quadraticCurveTo(cx-128,cy-30,cx-110,cy-30);
  x.closePath(); x.stroke();
  x.beginPath(); x.arc(cx,cy+24,40,0,Math.PI*2); x.stroke();
  x.fillStyle = '#1a1a1a'; x.textAlign='center';
  const fs = Math.max(78, Math.round(W*0.075));
  x.font = '700 ' + fs + 'px Helvetica, Arial, sans-serif';
  x.fillText('SUBE TU FOTO', cx, H*0.62);
  x.fillStyle = '#6f6860';
  x.font = '400 ' + Math.round(fs*0.6) + 'px Helvetica, Arial, sans-serif';
  x.fillText('Toca para elegirla', cx, H*0.62 + fs*1.05);
}

/* 24-oct · el imán mide 7×10: el «SUBE TU FOTO» del cuadro salía ilegible. Aquí solo una cámara grande y un «+» */
function drawPlaceholderIman(x, W, H){
  const u = Math.min(W, H) / 100, cx = W/2, cy = H*0.46;
  x.fillStyle = '#fbfaf7'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#d9d3c9'; x.lineWidth = 2.2*u; x.setLineDash([5*u, 4*u]);
  x.strokeRect(6*u, 6*u, W - 12*u, H - 12*u); x.setLineDash([]);
  x.strokeStyle = '#a8a196'; x.lineWidth = 4*u; x.lineCap = 'round'; x.lineJoin = 'round';
  const w = 26*u, h = 19*u;
  x.beginPath();
  x.moveTo(cx - w, cy - h + 6*u); x.lineTo(cx - 9*u, cy - h + 6*u); x.lineTo(cx - 5*u, cy - h);
  x.lineTo(cx + 5*u, cy - h); x.lineTo(cx + 9*u, cy - h + 6*u); x.lineTo(cx + w, cy - h + 6*u);
  x.lineTo(cx + w, cy + h); x.lineTo(cx - w, cy + h); x.closePath(); x.stroke();
  x.beginPath(); x.arc(cx, cy + 3*u, 8*u, 0, Math.PI*2); x.stroke();
  // el «+» en un círculo negro, abajo a la derecha de la cámara
  const bx = cx + w - 2*u, by = cy + h + 2*u, r = 10*u;
  x.fillStyle = '#1a1a1a'; x.beginPath(); x.arc(bx, by, r, 0, Math.PI*2); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 3*u;
  x.beginPath(); x.moveTo(bx - 5*u, by); x.lineTo(bx + 5*u, by); x.moveTo(bx, by - 5*u); x.lineTo(bx, by + 5*u); x.stroke();
}

/* La placa: misma esquina en todas las tallas (1,5 mm, lo mínimo que se aprecia). Mismos grupos de material
   y mismas UV que la caja de antes: 0 canto, 4 cara, 5 dorso. */
const RADIO_ESQUINA = 0.15*CM;
function placaGeo(w, h, d){
  const pts = roundedRect(w, h, RADIO_ESQUINA).getPoints(3);
  if(pts[0].distanceTo(pts[pts.length-1]) < 1e-6) pts.pop();
  const tri = THREE.ShapeUtils.triangulateShape(pts, []), zf = d/2;
  const pos = [], nor = [], uv = [], idx = []; let n = 0;
  const cara = (z, nz, u) => {
    const v0 = n;
    pts.forEach(q => { pos.push(q.x, q.y, z); nor.push(0, 0, nz); uv.push(u(q.x), q.y/h + .5); n++; });
    tri.forEach(t => { const [a, b, c] = t, A = pts[a], B = pts[b], C = pts[c];
      const ccw = (B.x-A.x)*(C.y-A.y) - (B.y-A.y)*(C.x-A.x) > 0;
      if(ccw === (nz > 0)) idx.push(v0+a, v0+b, v0+c); else idx.push(v0+a, v0+c, v0+b); });
  };
  const g = new THREE.BufferGeometry();
  const i0 = idx.length;
  pts.forEach((q, i) => {
    const r = pts[(i+1) % pts.length], ex = r.x-q.x, ey = r.y-q.y, L = Math.hypot(ex, ey) || 1, nx = ey/L, ny = -ex/L, v0 = n;
    [[q.x,q.y,zf],[r.x,r.y,zf],[r.x,r.y,-zf],[q.x,q.y,-zf]].forEach(a => { pos.push(...a); nor.push(nx, ny, 0); uv.push(0, 0); n++; });
    idx.push(v0, v0+3, v0+1, v0+1, v0+3, v0+2);
  });
  const i1 = idx.length; cara(zf, 1, x => x/w + .5);
  const i2 = idx.length; cara(-zf, -1, x => .5 - x/w);
  const i3 = idx.length;
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.addGroup(i0, i1-i0, 0); g.addGroup(i1, i2-i1, 4); g.addGroup(i2, i3-i2, 5);
  return g;
}

function makePoster(){
  const pr = PRODUCTS[defaultType] || PRODUCTS.metal;
  const fmt0 = pr.formats ? ((window.MOMENTURIES_EDITOR||{}).format && pr.formats[(window.MOMENTURIES_EDITOR||{}).format] ? window.MOMENTURIES_EDITOR.format : FORMAT_DEFAULT) : null;
  const s0 = defSizeOf(pr, fmt0);
  const gw = s0.d[0]*CM, gh = s0.d[1]*CM;             // ancho/alto reales (formato retrato, cm→unidades 3D)
  const tw = Math.max(200, Math.round(gw*TEX_PER_UNIT)), th = Math.max(200, Math.round(gh*TEX_PER_UNIT));
  const c = document.createElement('canvas');
  c.width = tw; c.height = th;
  drawPlaceholder(c.getContext('2d'), c.width, c.height, defaultType === 'nevera');
  const frontMat = makeFrontMat(tune(new THREE.CanvasTexture(c)));
  const sideMat  = makeSideMat();
  const backMat  = makeBackMat();
  const mesh = new THREE.Mesh(
    placaGeo(gw, gh, PD),
    [ sideMat, sideMat, sideMat, sideMat, frontMat, backMat ]
  );
  // el póster va dentro de un rig: el rig lleva sitio/giro (la talla ya está en la propia
  // geometría — ver rebuildPosterGeometry), el póster puede inclinarse dentro (peana) y las
  // piezas del colgador cuelgan de uno o del otro
  const rig = new THREE.Group();
  rig.add(mesh);
  group.add(rig);
  return { mesh, rig, frontMat, backMat, baseX:0, thumb:null, srcImg:null, backPlane:null,
           orient:'portrait', crop:{scale:1,fx:0,fy:0},
           ptype:defaultType, mount:pr.hanger, format:fmt0, sizeKey:s0.k, sizeScale:1, price:s0.price,
           frontText:'', frontX:50, frontY:14, frontSize:62, frontFont:FONT_DEFAULT, frontDate:'',
           backText:'',  backX:50,  backY:50,  backSize:46,  backFont:FONT_DEFAULT,  backDate:'',
           backZone:'bottom', backMax:200, frontMax:260, frontRot:0, frontText2:'', backText2:'' };
}

function createPoster(){
  const p = makePoster();
  p.uid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  buildMountParts(p);
  POSTERS.push(p);
  applyMountVisual(p);
  return p;
}
function addPoster(){
  const p = createPoster();
  selected = POSTERS.length - 1;
  layout(); renderThumbs(); applySelection(); syncConfigUI(); updateTotal();
  dirty3D = true;
  return p;
}

/* cambia la orientación del póster (vertical ↔ horizontal) */
function setOrientation(p, o){
  if(p.orient === o) return;
  p.orient = o;
  rebuildPosterGeometry(p);
}

/* ═══════════ PARED (grid Mixtiles) ═══════════ */
function layout(){
  let wideFrame = null;   // plano abierto de la habitación (Sobremesa): punto de partida del viaje de entrada
  const n = POSTERS.length;
  let totalH = 0, maxW = 0, fcx = 0, fcy = 0;   // fcx/fcy: centro de la zona a encuadrar (coords del grupo)
  if(WALL){
    /* pared prediseñada: cada cuadro va exactamente donde dice la composición */
    const wl = layoutWall(); maxW = wl.maxW; totalH = wl.totalH; fcx = wl.cx; fcy = wl.cy;
  } else {
  /* 24-oct · imanes sueltos en la nevera: más juntos (1,5 cm) y, si son muchos, más por fila para que no se salgan
     de la puerta (52 × 132 cm aprovechables) */
  const iman = enNevera() && POSTERS.every(p => p.ptype === 'nevera');
  const GAP = iman ? 1.5*CM : GAP_CUADROS;
  let perRow = iman ? (n <= 3 ? n : Math.ceil(n / Math.ceil(n / 4))) : n;   // 13-nov: cuadros sueltos, una sola fila
  if(iman && n > 4){
    const pw = Math.max(...POSTERS.map(baseW))/CM, ph = Math.max(...POSTERS.map(baseH))/CM;
    let cols = 4;
    while(cols < n && Math.ceil(n/cols)*(ph + 1.5) - 1.5 > 132 && (cols + 1)*(pw + 1.5) - 1.5 <= 52) cols++;
    perRow = Math.ceil(n / Math.ceil(n / cols));
  }
  const rows = [];
  for(let i = 0; i < n; i += perRow) rows.push(POSTERS.slice(i, i + perRow));

  const rowH   = r => r.reduce((m,p)=>Math.max(m, baseH(p)*(p.sizeScale||1)), 0);
  totalH = rows.reduce((s,r)=>s + rowH(r), 0) + (rows.length-1)*GAP;

  let y = totalH/2;
  rows.forEach(r=>{
    const h = rowH(r), cy = y - h/2;
    y -= h + GAP;
    let w = (r.length-1)*GAP;
    r.forEach(p=>{ w += baseW(p)*(p.sizeScale||1); });
    maxW = Math.max(maxW, w);
    let x = -w/2;
    r.forEach(p=>{
      const pw = baseW(p)*(p.sizeScale||1);
      p.baseX = x + pw/2;
      p.baseY = cy;
      p.rig.position.x = p.baseX;
      p.rig.position.y = cy;
      x += pw + GAP;
    });
  });
  COMP_U = { w: maxW, h: totalH };
  /* 13-nov · sin entorno y con más de 3 en la fila: se encuadran ~3 y el resto se ve moviéndose a los lados */
  FREE_RANGE = 0;
  if(!iman && n > 3 && ROOM_CFG.mode === 'none' && !panelOpen){
    const win = Math.min(maxW, (maxW - (n-1)*GAP) / n * 3 + 2*GAP);
    FREE_RANGE = Math.max(0, (maxW - win) / 2);
    FREE_PAN = Math.max(-FREE_RANGE, Math.min(FREE_RANGE, FREE_PAN));
    fcx = FREE_PAN; maxW = win;
  }
  /* Un cuadro suelto también puede verse en una habitación. Además de colocarla hay que
     ensanchar el encuadre como se hace con un conjunto (layoutWall): si no, la cámara sigue
     pegada al cuadro y la habitación se queda fuera de plano. */
  /* placeRoom SIEMPRE: en modo 'none' es quien apaga la habitación anterior y la luz de pared.
     Antes solo se llamaba con entorno puesto, así que al darle a "Sin entorno" sin conjunto
     la cocina (o lo que hubiera) se quedaba pintada detrás. */
  placeRoom(totalH);
  if(ROOM_CFG.mode !== 'none'){
    if(ROOM_CFG.mode === 'geo'){
      const sc = findScene(ROOM_CFG.scene);
      /* con restCm (Sobremesa: se apoya) el encuadre baja hasta el suelo de verdad, para que
         se vea el mueble entero; con furnCm (se cuelga) solo se enseña un trozo del mueble
         de debajo, no hace falta ver hasta el suelo. */
      const reveal = sc.restCm != null ? sc.restCm : muebleBajo(sc, COMP_U.w/CM)*0.42;
      // apoyado (Sobremesa): más aire arriba, para que no roce la barra de arriba ni la decoración de la balda
      let top = totalH/2 + (sc.restCm != null ? 48*CM : 9*CM), bot = -totalH/2 - (sc.gapCm + reveal)*CM;
      if(sc.verCm){   // nevera: se ve de verCm[0] a verCm[1] cm del suelo (la puerta entera, sin suelo de más)
        const C = neveraCentro(sc, totalH/CM);
        top = Math.max(totalH/2 + 4*CM, (sc.verCm[1] - C)*CM); bot = Math.min(-totalH/2 - 4*CM, (sc.verCm[0] - C)*CM);
        const pan = neveraPan(sc, totalH/CM, top/CM, bot/CM); top += pan*CM; bot += pan*CM;
      }
      if(sc.restCm != null){
        /* Sobremesa: se queda CERCA (el Sobremesa y un trozo del mueble), y la habitación entera
           (wideFrame) solo se usa como punto de partida del viaje de entrada (_flyIn). */
        wideFrame = { maxW: Math.max(maxW + 60*CM, sc.viewCm*CM), fcy: (top + bot)/2, totalH: top - bot };
        const cTop = totalH/2 + 16*CM, cBot = -totalH/2 - 30*CM;
        maxW = maxW + 70*CM;
        fcy = (cTop + cBot)/2;
        totalH = cTop - cBot;
      } else {
      maxW = Math.max(maxW + 60*CM, sc.viewCm*CM);
      fcy = (top + bot)/2;
      totalH = top - bot;
      }
    }
  }
  }

  // encuadre según lo que ve la cámara, reservando el hueco de la UI y del panel
  const visH = 2 * BASEZ * Math.tan(camera.fov * Math.PI/360);
  const visW = visH * (camera.aspect || 1);
  const wpx = stage.clientWidth || 1, hpx = stage.clientHeight || 1;
  /* con el editor cerrado el escenario mide 0 y el encuadre saldría negativo (y al abrir se vería
     medio segundo de geometría del revés): se deja para el resize3D() de la apertura */
  if(!editorOpen || wpx < 2 || hpx < 2){ applySelection(); return; }
  /* 17-oct · al entrar en una habitación (foto nuestra, con conjunto) se ve primero entera y la vista
     viaja sola hasta el conjunto, como en las escenas 3D: aquí se coloca, sin animar, el encuadre de lejos */
  let roomFlyGo = false;
  if(_roomFly && !_roomFlyInner){
    _roomFly = false;
    if(WALL && ROOM_CFG.mode === 'photo' && ROOM && !ROOM.custom){
      const k = ROOM_LEJOS; ROOM_LEJOS = 1; _roomFlyInner = true; _flyUntil = 0; group.userData.framed = false;
      try{ layout(); } finally { _roomFlyInner = false; ROOM_LEJOS = k; }
      roomFlyGo = true;
    }
  }
  let topPx = 116;   // deja sitio a la barra de Conjunto/Entorno, que va arriba
  /* la barra se mide: en móvil, con conjunto, lleva una segunda fila (Tamaño) y ocupa más */
  { const t = document.getElementById('edTools');
    if(t){ let b = 0; for(const el of t.children){ if(el.hidden) continue; const r = el.getBoundingClientRect(); if(r.width > 1) b = Math.max(b, r.bottom); }
      const need = b - stage.getBoundingClientRect().top + 10; if(need > topPx) topPx = Math.min(need, hpx*0.3); } }
  let botPx = WALL ? (ROOM_CFG.mode === 'photo' ? 200 : 215) : 150, rightPx = 0;   // con pared hay una barra más abajo
  /* el Sobremesa lleva la peana por debajo del cuadro: sin entorno hay que dejarle sitio, o en
     la talla grande se mete debajo de las miniaturas */
  if(!WALL && ROOM_CFG.mode === 'none' && POSTERS.some(q => q.ptype === 'madera')) botPx += 56;
  if(panelOpen){
    if(wpx > 720) rightPx = 410;
    else          botPx  = Math.max(botPx, hpx*0.62, panelEl.offsetHeight + 12);   // en iPhone el panel mide más que el 62 % de lo visible
  }
  const usableW = visW * (1 - rightPx/wpx);
  const usableH = visH * (1 - (topPx+botPx)/hpx);
  /* sin entorno y un solo cuadro: el zoom se calcula contra la talla MÁS GRANDE del producto,
     no contra la elegida, para que cambiar de talla de verdad se note en el visor (ver
     maxSizeOf/refBaseW/refBaseH). Con pared o entorno puesto se deja como estaba: ahí ya hay
     una referencia real (la habitación, los otros cuadros del conjunto). */
  let refW = maxW, refH = totalH;
  if(ROOM_CFG.mode === 'none' && !WALL && n === 1){
    const p0 = POSTERS[0];
    refW = refBaseW(p0) * (p0.sizeScale||1);
    refH = refBaseH(p0) * (p0.sizeScale||1);
  }
  let s  = Math.min(1, (usableW*0.90)/Math.max(refW,P_SHORT), (usableH*0.96)/Math.max(refH,P_SHORT));
  let fitAuto = s, fitMin = s;
  let apurado = false;   // el conjunto no entra entero sin alejarse más de la cuenta (ver más abajo)
  let muebleY = null, uBotF = null;   // dónde queda en pantalla la fila `mueble` de la foto (para el tope del zoom)
  let px = -visW * (rightPx/(2*wpx)) - fcx*s;
  let py =  visH * ((botPx-topPx)/(2*hpx)) - fcy*s;
  if(ROOM_CFG.mode === 'photo' && photoMesh && photoMesh.visible){   // con o sin conjunto: manda la foto
    const pw = photoMesh.scale.x, ph = photoMesh.scale.y, cx = photoMesh.position.x, cy = photoMesh.position.y;
    const sFit = Math.min(usableW/maxW, usableH/totalH);    // la composición (con 12 cm de aire) cabe en el hueco libre
    if(ROOM && ROOM.custom){
      /* Foto del cliente: se encuadra SOLO la foto, entera y quieta. A propósito no entra la
         composición en el cálculo: si entrara, al arrastrar los cuadros se recolocaría el
         encuadre y parecería que lo que se mueve es la pared. Los cuadros se mueven por
         encima (moveComposition) y el arrastre ya no deja que se salgan de la foto. */
      s = Math.min(usableW/pw, usableH/ph);
      px = -visW * (rightPx/(2*wpx)) - cx*s;
      py =  visH * ((botPx-topPx)/(2*hpx)) - cy*s;
    } else {
      /* entorno nuestro: la foto tiene que tapar TODO el visor (escala mínima de cobertura) y el
         desplazamiento se limita para que no asomen sus bordes */
      /* Lo que puede taparse el visor es la ZONA NÍTIDA de la foto (PHOTO_VIEW), no la imagen
         entera: fuera de ahí hay relleno de pared y, en dos de ellas, primer plano desenfocado. */
      const Upx = CM / ROOM.pxPerCm, vw = PHOTO_VIEW[ROOM.id];
      let rw, rh, rcx, rcy;
      if(vw){
        rw = vw.w*Upx; rh = vw.h*Upx;
        rcx = cx + (vw.x + vw.w/2 - ROOM.w/2)*Upx;
        rcy = cy - (vw.y + vw.h/2 - ROOM.h/2)*Upx;
      } else {
        const pad = ROOM.pad;
        rw = pad ? pw - 2*pad[0]*Upx : pw; rh = pad ? ph - pad[2]*Upx : ph;
        rcx = cx; rcy = pad ? cy + pad[2]*Upx/2 : cy;
      }
      const sCover = Math.max(visW/rw, visH/rh) * (isFlat() ? 1.0 : 1.06);
      /* La foto tapa el visor y el cuadro sale al tamaño que le toca sobre ella. Antes había
         un `Math.max(sCover, sFit*0.85)` para que la composición no quedara pequeña, pero con
         un cuadro suelto sFit es enorme y ampliaba la habitación hasta lo absurdo. */
      /* sin bruma, la foto tapa siempre todo el visor (sin franjas blancas a los lados) */
      const s0 = SIN_BRUMA ? sCover : Math.min(sFit, sCover);
      /* con conjunto, la vista se acerca a la foto (hasta ROOM_ZOOM_MAX) para que el conjunto
         ocupe en torno al 40% del ancho (su ancho real, sin el aire de maxW); si no, uno pequeño salía perdido en la habitación */
      /* 12-oct · Cuánto ocupa el conjunto depende de su ancho: los pequeños se acercan hasta un 40% del
         ancho (con el tope de ROOM_ZOOM_MAX) y los grandes se quedan en un 28%, con más habitación alrededor */
      /* 30-oct · un conjunto con varias tallas se encuadra siempre como su talla más grande (como maxSizeOf con un
         cuadro suelto): si no, cada talla ocupaba el mismo ancho de pantalla y la S y la XL se veían iguales */
      const fw = WALL ? (wallBiggest(WALL) || WALL).width : 0;
      const llenar = WALL ? ROOM_FILL_SMALL - (ROOM_FILL_SMALL - ROOM_FILL_BIG) * Math.max(0, Math.min(1, (fw - 60) / 90)) : 0;
      const sAuto = WALL ? Math.max(SIN_BRUMA ? s0 : 0, Math.min(sFit, Math.max(s0, Math.min(usableW*llenar/(fw*CM), sCover*ROOM_ZOOM_MAX)))) : s0;
      /* el cliente puede alejarse desde ese encuadre hasta ver la habitación entera (ROOM_LEJOS) */
      s = s0 + (sAuto - s0) * (1 - ROOM_LEJOS);
      fitAuto = sAuto; fitMin = s0;
      /* foto más grande que el visor: no pueden asomar sus bordes. Foto más pequeña (conjunto tan
         grande que hay que alejarse más que la foto): con conjunto se coloca donde el conjunto
         quede centrado, sin sacar la foto del visor; antes se centraba la foto y un conjunto alto
         acababa debajo de la barra de arriba. */
      const clampIn = (v, lo, hi) => lo <= hi ? Math.max(lo, Math.min(hi, v)) : (WALL ? Math.max(hi, Math.min(lo, v)) : (lo + hi)/2);
      const uTop = visH/2 - visH*topPx/hpx, uBot = -visH/2 + visH*botPx/hpx;
      for(let i = 0; i < 30; i++){
        px = -visW * (rightPx/(2*wpx));
        py =  visH * ((botPx-topPx)/(2*hpx));
        /* Con un cuadro suelto sobra mucho alto por debajo y se veía solo pared: la vista baja
           hasta 45 cm para que entre el mueble. Con una composición grande apenas sobra nada y
           el sesgo se queda en casi cero. */
        let bias = Math.min(Math.max(0, visH/s - totalH) * 0.35, 45*CM) * s;
        /* con conjunto, el sesgo no puede subirlo hasta meterlo bajo la barra de arriba */
        if(WALL) bias = Math.min(bias, Math.max(0, uTop - visH*0.05 - (py + (fcy + totalH/2)*s)));
        py += bias;
        px = clampIn(px,  visW/2 - (rcx + rw/2)*s, -visW/2 - (rcx - rw/2)*s);
        py = clampIn(py,  visH/2 - (rcy + rh/2)*s, -visH/2 - (rcy - rh/2)*s);
        /* al acercarse, el borde de la foto puede dejar el conjunto debajo de las barras de
           arriba o de abajo, o el mueble fuera de la vista (solo pared): entonces se acerca menos */
        /* 17-oct · `mueble` (fotos/_calibracion_entornos.py) es la fila que tiene que verse siempre: 25 cm
           dentro del mueble de debajo. Al acercarse nunca se queda en pared lisa. */
        const filaM = ROOM.mueble || ROOM.anchorBottomY;
        muebleY = filaM ? py + (cy - (filaM - ROOM.h/2)*Upx)*s : null; uBotF = uBot;
        const mueble = filaM ? muebleY >= uBot + visH*(ROOM.mueble ? 0.02 : 0.14) : true;
        const dentro = py + (fcy + totalH/2)*s <= uTop && py + (fcy - totalH/2)*s >= uBot;
        /* 12-oct · un conjunto tiene que verse SIEMPRE entero: si ni con la foto tapando justo el
           visor entra (cuelga muy arriba en la foto, o es muy alto), se aleja un poco más aunque
           asome el borde de la foto. `apurado` avisa para que se pruebe otra habitación. */
        const sMin = WALL ? s0*0.55 : s0;
        apurado = !!WALL && (!dentro || s < s0*0.999);
        if(dentro && (mueble || s <= s0)) break;
        if(s <= (dentro ? s0 : sMin)) break;
        s = Math.max(dentro ? s0 : sMin, s*0.94);
      }
    }
  }
  FIT = { photoW: photoMesh && photoMesh.visible ? photoMesh.scale.x * s : 0, photoH: photoMesh && photoMesh.visible ? photoMesh.scale.y * s : 0, s, px, py, cx: -visW * (rightPx/(2*wpx)), cy: visH * ((botPx-topPx)/(2*hpx)), usableW, usableH, sAuto: fitAuto, s0: fitMin, apurado, muebleY, uBot: uBotF, visH, visW, compW: WALL ? WALL.width*CM*s : 0, compH: WALL ? WALL.height*CM*s : 0 };
  /* con foto de entorno el grupo se aleja del pivote (órbita amplia = mirar alrededor) */
  const gz = (WALL && ROOM_CFG.mode === 'photo') ? PIVOT_R : 0;
  orbitPivot.position.z = -gz; group.position.z = gz;
  if(_flyIn && wideFrame){
    /* viaje de entrada (Sobremesa): arranca viendo la habitación, un poco de lado, y se acerca
       con un solo movimiento suave y continuo hasta tener el Sobremesa delante */
    _flyIn = false;
    const sW = Math.min(1, (usableW*0.90)/wideFrame.maxW, (usableH*0.96)/wideFrame.totalH);
    gsap.killTweensOf(group.scale); gsap.killTweensOf(camFrame); gsap.killTweensOf(window, 'tRy');
    group.scale.set(sW, sW, sW); group.userData.framed = true;
    camFrame.x = -visW * (rightPx/(2*wpx)) - fcx*sW;
    camFrame.y =  visH * ((botPx-topPx)/(2*hpx)) - wideFrame.fcy*sW;
    const sc = findScene(ROOM_CFG.scene), ry1 = sc.flyRy != null ? sc.flyRy : REST_RY;
    cRy = tRy = ry1 + (sc.flyRy0 != null ? sc.flyRy0 : 0.42); cRx = tRx = REST_RX;
    const D = 3.2, E = 'power2.inOut', upd = () => { dirty3D = true; };
    _flyUntil = performance.now() + D*1000;
    gsap.to(group.scale, { x:s, y:s, z:s, duration:D, ease:E, onUpdate:upd });
    gsap.to(camFrame,    { x:px, y:py,    duration:D, ease:E, onUpdate:upd });
    const rot = { v: tRy }; gsap.to(rot, { v: ry1, duration:D, ease:E, onUpdate:() => { tRy = cRy = rot.v; upd(); } });
    dirty3D = true;
  } else if(roomFlyGo){
    /* viaje de la habitación entera al conjunto (el encuadre de lejos ya está puesto) */
    const D = 2.2, E = 'power2.inOut', upd = () => { dirty3D = true; };
    gsap.killTweensOf(group.scale); gsap.killTweensOf(camFrame);
    /* si la habitación entera y el encuadre del conjunto casi coinciden, se arranca algo más lejos
       (la bruma difumina los bordes) para que se note que la vista entra en la habitación */
    if(group.scale.x > s/1.25){ const k = 1/1.35; group.scale.set(s*k, s*k, s*k); camFrame.x = px; camFrame.y = py; }
    _flyUntil = performance.now() + (D + .45)*1000;
    gsap.to(group.scale, { x:s, y:s, z:s, duration:D, delay:.45, ease:E, onUpdate:upd });
    gsap.to(camFrame,    { x:px, y:py,    duration:D, delay:.45, ease:E, onUpdate:upd });
    dirty3D = true;
  } else if(performance.now() < _flyUntil){
    /* a mitad del viaje de entrada otro layout() (texturas, modelos que terminan de cargar…) lo
       cortaba con un ajuste de .45 s y la cámara llegaba de golpe: mientras dura, se deja seguir */
  } else if(!(group.scale.x > 0) || !group.userData.framed){
    // primer encuadre (o estado raro): directo, sin animar
    gsap.killTweensOf(group.scale); gsap.killTweensOf(camFrame);
    group.scale.set(s, s, s); group.userData.framed = true; dirty3D = true;
    camFrame.x = px; camFrame.y = py;
  } else if(_panNow){
    // arrastrando por la nevera: la vista sigue al dedo, sin retraso
    gsap.killTweensOf(camFrame); camFrame.x = px; camFrame.y = py; dirty3D = true;
  } else {
    gsap.to(group.scale, { x:s, y:s, z:s, duration:.45, ease:'power2.out', onUpdate:()=>{dirty3D=true;} });
    gsap.to(camFrame,    { x:px, y:py,    duration:.45, ease:'power2.out', onUpdate:()=>{dirty3D=true;} });
  }
  if(enNevera() && ROOM_CFG.mode === 'geo'){
    const sc = findScene(ROOM_CFG.scene), Hcm = (WALL ? WALL.height : totalH/CM);
    if(sc.verCm){ const C = neveraCentro(sc, WALL ? WALL.height : COMP_U.h/CM); FRIDGE_VIEW = { C, cy: C + fcy/CM, half: visH/2/s/CM }; }
  } else FRIDGE_VIEW = null;
  syncRowNav();
  if(_panNow) return;
  applySelection();
}
/* 13-nov · recorrer la fila de fotos sueltas */
function rowPanTo(x, directo){
  FREE_PAN = Math.max(-FREE_RANGE, Math.min(FREE_RANGE, x));
  if(directo){ _panNow = true; layout(); _panNow = false; } else layout();
}
function rowCur(){   // la foto más cerca del centro de lo que se ve
  let b = 0, d = Infinity;
  POSTERS.forEach((p, i) => { const k = Math.abs((p.baseX || 0) - FREE_PAN); if(k < d){ d = k; b = i; } });
  return b;
}
function rowStep(dir){
  if(!(FREE_RANGE > 0)) return false;
  const i = Math.max(0, Math.min(POSTERS.length - 1, rowCur() + dir));
  rowPanTo(POSTERS[i].baseX || 0);
  return true;
}
function syncRowNav(){
  const el = document.getElementById('pvRow'); if(!el) return;
  const on = FREE_RANGE > 0 && !WALL && !panelOpen;
  el.hidden = !on; if(!on) return;
  document.getElementById('pvRowPos').textContent = (rowCur() + 1) + ' / ' + POSTERS.length;
  document.getElementById('pvRowPrev').disabled = FREE_PAN <= -FREE_RANGE + 1e-3;
  document.getElementById('pvRowNext').disabled = FREE_PAN >= FREE_RANGE - 1e-3;
}
document.getElementById('pvRowPrev').onclick = () => rowStep(-1);
document.getElementById('pvRowNext').onclick = () => rowStep(1);
window.addEventListener('keydown', e => {
  if(!editorOpen || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  const t = e.target; if(t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
  if(document.querySelector('.mmodal.open')) return;
  if(rowStep(e.key === 'ArrowLeft' ? -1 : 1)) e.preventDefault();
});

/* el póster que se está editando se centra (x:0,y:0); los demás se apartan a los
   lados en una sola fila (los que iban antes que él a la izquierda, los que iban
   después a la derecha) para que no queden unos encima de otros */
function applySelection(){
  const editing = panelOpen && POSTERS[selected];
  const pos = {};
  if(editing && !WALL){
    const p0 = POSTERS[selected];
    FREE_PAN = p0.baseX || 0;   // 13-nov: al cerrar el panel, la fila se queda en la foto que se editaba
    pos[selected] = {x:0, y:0};
    let leftX = -((baseW(p0)*(p0.sizeScale||1)*1.05)/2 + GAP);
    for(let i=selected-1; i>=0; i--){
      const p=POSTERS[i], w=baseW(p)*(p.sizeScale||1);
      pos[i] = {x: leftX - w/2, y:0};
      leftX -= (w + GAP);
    }
    let rightX = (baseW(p0)*(p0.sizeScale||1)*1.05)/2 + GAP;
    for(let i=selected+1; i<POSTERS.length; i++){
      const p=POSTERS[i], w=baseW(p)*(p.sizeScale||1);
      pos[i] = {x: rightX + w/2, y:0};
      rightX += (w + GAP);
    }
  }
  POSTERS.forEach((p,i)=>{
    const on = editing && i === selected, swapOn = !!(SWAP && POSTERS[SWAP.from] === p);
    const base = p.sizeScale || 1, sc = on ? base*1.05 : swapOn ? base*1.12 : base;
    let t = pos[i] || {x:p.baseX||0, y:p.baseY||0}, z = on ? 0.35 : swapOn ? 0.3 : 0;
    /* dorso con entorno: primero se despega y se acerca, luego gira; al volver, al revés
       (gira de cara y después vuelve a su sitio en la pared). Así nunca atraviesa la pared. */
    const flip = !!(on && FACE_BACK && ROOM_CFG.mode !== 'none' && FIT);
    /* 8-dic (Marc): en el móvil, con entorno, el cuadro que se edita sale siempre por encima del panel (antes solo al
       escribir): al cambiar la inclinación, el tamaño del texto, la talla o el formato tiene que verse */
    const show = !!(on && FIT && (flip || TYPING || (ROOM_CFG.mode !== 'none' && (stage.clientWidth || 999) <= 720)));
    p.showing = show;
    if(show){ t = showcasePose(p, sc); z = t.z; }
    if(p.flipA == null){ p.flipA = 0; p.shadowK = 1; }   // gsap solo anima propiedades que ya existen
    const turned = p.flipA > 0.01;
    gsap.to(p.rig.position, { x:t.x, y:t.y, z, duration:.45, delay: !flip && turned ? .55 : 0, ease:'power2.inOut', overwrite:'auto', onUpdate:()=>{dirty3D=true;} });
    gsap.to(p.rig.scale,    { x:sc, y:sc, z:1, duration:.4, ease:'power2.out', onUpdate:()=>{dirty3D=true;} });
    gsap.killTweensOf(p, 'flipA,shadowK');
    gsap.to(p, { flipA: flip ? Math.PI : 0, duration:.75, delay: flip ? .3 : 0, ease:'power2.inOut', onUpdate:()=>{dirty3D=true;} });
    gsap.to(p, { shadowK: show ? 0 : 1, duration:.25, delay: show ? 0 : (turned ? .9 : 0), onUpdate:()=>{dirty3D=true;} });
    if(p.faceK == null) p.faceK = 0;
    gsap.killTweensOf(p, 'faceK');
    gsap.to(p, { faceK: show ? 1 : 0, duration:.45, delay: !show && turned ? .55 : 0, ease:'power2.inOut', onUpdate:()=>{dirty3D=true;} });
  });
}

/* dónde se pone el cuadro para enseñar el dorso con entorno: en el centro del hueco libre del
   visor, a ~3/4 de su alto, y siempre lo bastante separado de la pared para girar sin tocarla */
const _showE = new THREE.Euler(), _showV = new THREE.Vector3(), _showQ = new THREE.Quaternion(), _showF = new THREE.Quaternion(), _showY = new THREE.Vector3(0, 1, 0);
/* 4-nov: el hueco que deja libre el teclado en el móvil, en unidades del visor */
function showFrame(){
  if(!TYPING_BAR) return { cx:FIT.cx, cy:FIT.cy, W:FIT.usableW, H:FIT.usableH };
  const hpx = stage.clientHeight || 1, top = stage.getBoundingClientRect().top, vv = window.visualViewport;
  const y0 = (vv ? vv.offsetTop : 0) - top + 8, y1 = (vv ? vv.offsetTop + vv.height : innerHeight) - top - panelEl.offsetHeight - 8;
  return { cx:0, cy:FIT.visH*(.5 - (y0 + y1)/2/hpx), W:FIT.visW*.96, H:FIT.visH*Math.max(.15, (y1 - y0)/hpx) };
}
/* ahora = la cámara de este momento (cada fotograma); si no, a la que va */
function showcasePose(p, sc, ahora){
  const Z = ahora ? cZ : tZ, zr = Z / BASEZ, s = FIT.s, F = showFrame();
  const W0 = baseW(p)*sc*s, H0 = baseH(p)*sc*s;
  const want = Math.min(F.H*(TYPING ? .92 : .74), F.W*(TYPING ? .92 : .80) * H0/W0);     // alto en pantalla (unidades a BASEZ)
  let zW = Z - H0*BASEZ/want;
  zW = Math.min(Math.max(zW, s*(baseW(p)*sc/2 + 0.12)), Z*0.8);
  const xW = F.cx/BASEZ*(Z - zW), yW = F.cy/BASEZ*(Z - zW);
  const gx = FIT.px*zr, gy = FIT.py*zr;
  if(ROOM_CFG.mode === 'none') return { x:(xW - gx)/s, y:(yW - gy)/s, z:zW/s };
  /* con entorno gira la habitación, así que el punto delante de la cámara se pasa a lo que ve la habitación: el
     cuadro va a donde esté la cámara, no al frente con el que se empezó */
  const gz = group.position.z;
  _showE.set(ahora ? cRx : tRx, ahora ? cRy : tRy, 0, 'XYZ');
  _showQ.setFromEuler(_showE).invert();
  _showV.set(xW, yW, zW + gz).applyQuaternion(_showQ);
  return { x:(_showV.x - gx)/s, y:(_showV.y - gy)/s, z:(_showV.z - gz)/s };
}
/* el cuadro que se enseña mira a la cámara aunque la habitación esté girada */
function faceCamera(p){
  const k = p.faceK || 0;
  _showE.set(-cRx*k, -cRy*k, 0, 'YXZ');
  _showQ.setFromEuler(_showE);
  _showF.setFromAxisAngle(_showY, p.flipA || 0);
  p.rig.quaternion.copy(_showQ).multiply(_showF);
}

/* Delante / Detrás del cuadro que se edita. Sin entorno gira todo, como siempre (y se acerca
   la cámara para leer la dedicatoria); con entorno el cuadro se despega de la pared y gira solo. */
function setFace(back){
  FACE_BACK = !!back;
  if(ROOM_CFG.mode === 'none'){ flipToFace(FACE_BACK ? Math.PI : 0); zoomForBack(FACE_BACK); }
  applySelection(); syncFaceTabs();
}
function syncFaceTabs(){
  const tb = document.getElementById('txtBlock'); if(tb) tb.dataset.face = FACE_BACK ? 'back' : 'front';   // 4-nov: cada pestaña enseña solo su cara
  document.querySelectorAll('#faceTabs [data-face]').forEach(b => {
    const on = (b.dataset.face === 'back') === FACE_BACK;
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

/* ═══════════ ROTACIÓN / ZOOM (modelo sube-tu-foto: objetivo + easing, 0 render en reposo) ═══════════ */
const REST_RY = 0.15, REST_RX = -0.04;   // pose de reposo (coge bien los reflejos)
let tRy=REST_RY, cRy=REST_RY, tRx=REST_RX, cRx=REST_RX, tZ=BASEZ, cZ=BASEZ;
let textDrag=null;
const hintEl = document.getElementById('pvHint');

/* gira todos los pósters hacia una cara por el camino más corto */
/* En 2D el cuadro está quieto y de frente: con el brillo del aluminio (pensado para cuando se
   gira) salía una mancha de luz blanca encima de la foto y un velo en los de la pared. Mientras
   está fijo de frente se apaga casi todo el reflejo; al girarlo (dorso, 3D) vuelve poco a poco. */
function flatTarget(p){ return (isFlat() || p.showing) && !((p.flipA || 0) > 0.01) ? 1 : 0; }   // 8-dic: delante del panel, sin la mancha de brillo
function applyFlatGloss(p){
  const t = flatTarget(p);
  p.flatK = p.flatK == null ? t : p.flatK + (t - p.flatK)*.12;
  if(Math.abs(t - p.flatK) < 1e-3) p.flatK = t;
  const k = p.flatK, m = p.frontMat;
  m.clearcoat = 1 - .85*k; m.clearcoatRoughness = .02 + .33*k;
  m.roughness = .045 + .40*k; m.envMapIntensity = 1.18 - .68*k; m.specularIntensity = 1 - .75*k;
  if(m.userData.uFlat) m.userData.uFlat.value = k;           // 2D: colores reales, sin luces (ver lightPatch)
}
function flipToFace(a){ tRy = a + 2*Math.PI*Math.round((cRy-a)/(2*Math.PI)); }
/* con una pared activa la pose de reposo es de frente (como una foto de la pared) */
function restRy(){ return WALL || ROOM_CFG.mode === 'photo' ? 0 : REST_RY; }
function restRx(){ return WALL || ROOM_CFG.mode === 'photo' ? 0 : REST_RX; }

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pickHit(mx,my,objs){
  const r = canvas.getBoundingClientRect();
  ndc.x = ((mx-r.left)/r.width)*2 - 1;
  ndc.y = -((my-r.top)/r.height)*2 + 1;
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(objs, false);
  return hits[0] || null;
}
const clampPct = v => Math.max(5, Math.min(95, v));

/* ── VER EN MI PARED: la foto no se toca, se arrastran los cuadros ────────────────
   En una foto del cliente no tiene sentido orbitar: no hay 3D detrás, y al girar la
   escena parecía que se movía la pared. Aquí el arrastre recoloca la composición
   sobre la foto, que es lo que de verdad quiere hacer quien sube una foto de su casa. */
function isMyWall(){ return !!(ROOM && ROOM.custom && ROOM_CFG.mode === 'photo' && isFlat() && photoMesh && photoMesh.visible); }

/* píxel de la foto que hay bajo el puntero (exacto, por raycast: no depende del zoom) */
function photoPxAt(mx, my){
  if(!photoMesh) return null;
  const h = pickHit(mx, my, [photoMesh]);
  if(!h || !h.uv) return null;
  return { x: h.uv.x * ROOM.w, y: (1 - h.uv.y) * ROOM.h };
}

/* recoloca la composición sobre la foto, sin dejar que se salga por ningún lado */
function moveComposition(ax, ay){
  if(!ROOM) return;
  const ppc = ROOM.pxPerCm, halfW = COMP_U.w/CM/2*ppc, hh = COMP_U.h/CM*ppc;
  const clamp = (v, lo, hi) => lo <= hi ? Math.max(lo, Math.min(hi, v)) : (lo + hi)/2;
  ROOM.anchorX       = clamp(ax, halfW, ROOM.w - halfW);
  ROOM.anchorBottomY = clamp(ay, hh, ROOM.h);
  layout();
  dirty3D = true;
}

/* el cartel y la ayuda del visor cambian según se pueda girar o solo arrastrar */
function syncViewerHint(){
  const b = document.getElementById('pvBadge'), h = document.getElementById('pvHint');
  const mine = isMyWall();
  if(b) b.textContent = mine ? 'TU PARED · COLÓCALOS' : isFlat() ? '2D · DE FRENTE' : '3D · GÍRALO';
  if(h && enNevera() && !isFlat()){ h.innerHTML = '<span class="es">Toca un imán para poner tu foto · arrastra a los lados para girar la nevera</span><span class="en">Tap a magnet to add your photo · drag sideways to turn the fridge</span>'; return; }
  if(h) h.innerHTML = mine
    ? '<span class="es">Arrastra los cuadros para colocarlos · rueda o pellizco para acercarte · toca uno para editarlo</span><span class="en">Drag the prints to place them · scroll or pinch to zoom · tap one to edit it</span>'
    : isFlat()
    ? '<span class="es">Tu foto con los cuadros puestos · toca un cuadro para editarlo · pasa a 3D para girarlo</span><span class="en">Your photo with the prints on it · tap a print to edit it · switch to 3D to rotate it</span>'
    : '<span class="es">Arrastra para girar · rueda o pellizco para zoom · toca un cuadro para editarlo</span><span class="en">Drag to rotate · scroll or pinch to zoom · tap a print to edit it</span>';
}

function moveTextTo(mx,my){
  const p = POSTERS[selected]; if(!p) return;
  if(textDrag==='decoFront' || textDrag==='decoBack'){
    const f = textDrag==='decoFront', h = pickHit(mx,my,[f ? p.mesh : p.backPlane]); if(!h||!h.uv) return;
    const X = clampPct(h.uv.x*100), Y = clampPct((1-h.uv.y)*100);
    if(f){ p.frontDecoX = X; p.frontDecoY = Y; applyFrontRapido(selected); document.querySelectorAll('#frontDecoBox [data-pos].active').forEach(b => b.classList.remove('active')); }
    else { p.backDecoX = X; p.backDecoY = Y; applyBackText(selected); }
    return;
  }
  if(textDrag==='back'){
    const h = pickHit(mx,my,[p.backPlane]); if(!h||!h.uv) return;
    // solo arriba o abajo del imán: el arrastre elige la franja, no un punto libre
    const z = (1-h.uv.y) < 0.5 ? 'top' : 'bottom';
    if(z !== p.backZone){ p.backZone = z; syncBackZoneUI(); applyBackText(selected); }
  } else {
    const h = pickHit(mx,my,[p.mesh]); if(!h||!h.uv) return;
    p.frontX = clampPct(h.uv.x*100); p.frontY = clampPct((1-h.uv.y)*100);
    applyFrontRapido(selected);
  }
}

/* pointer events con captura + pinch-zoom */
let drag=false, apId=null, sx=0, sy=0, sRy=0, sRx=0, moved=0, sPan=0, sRow=0, rowTouch=false;
let compDrag=null;                       // arrastre de la composición sobre la foto del cliente
let pc=0, p1=null, p2=null, lpd=0;

canvas.addEventListener('pointerdown', e=>{
  if(e.cancelable) e.preventDefault();
  pc++;
  if(pc===1){
    // ¿agarras un texto del póster seleccionado?
    const p = POSTERS[selected];
    if(p && panelOpen){
      const objs=[p.mesh]; if(p.backPlane) objs.push(p.backPlane);
      const h = pickHit(e.clientX,e.clientY,objs);
      if(h){
        const cx=h.uv?h.uv.x*100:0, cy=h.uv?(1-h.uv.y)*100:0;
        const bz = backZoneBox(p, 100, 100);
        const enDeco = (q, r) => Math.abs(cx-q.x) < r + 4 && Math.abs(cy-q.y) < r + 4;
        if(p.frontDeco && h.object===p.mesh && h.face && h.face.normal.z>0.5 && enDeco(decoXY(p, 'front'), (p.frontDecoSize || 16)/2)) textDrag='decoFront';
        else if(p.backDeco && p.backPlane && h.object===p.backPlane && p._backDecoBox && enDeco(p._backDecoBox, p._backDecoBox.r)) textDrag='decoBack';
        else if(p.backPlane && h.object===p.backPlane && p.backText && p.backText.trim()
           && cy>=bz.y0-4 && cy<=bz.y1+4){ textDrag='back'; }
        else if(h.object===p.mesh && h.face && h.face.normal.z>0.5 && p.frontText && p.frontText.trim()
           && Math.abs(cx-p.frontX)<32 && Math.abs(cy-p.frontY)<18){ textDrag='front'; }
      }
    }
    hintEl.style.opacity='0';
    apId=e.pointerId; sx=e.clientX; sy=e.clientY; sRy=tRy; sRx=tRx; moved=0; sPan=NEVERA_PAN||0; sRow=FREE_PAN; rowTouch=e.pointerType!=='mouse';
    p1={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(textDrag){ moveTextTo(e.clientX,e.clientY); }
    else {
      drag=true;
      // sobre la foto del cliente, el arrastre mueve los cuadros y no la escena
      if(isMyWall()){
        const q = photoPxAt(e.clientX, e.clientY);
        if(q) compDrag = { px:q.x, py:q.y, ax:ROOM.anchorX, ay:ROOM.anchorBottomY };
      }
    }
    try{ canvas.setPointerCapture(e.pointerId); }catch(_){}
  } else if(pc===2){
    drag=false; textDrag=null;
    p2={id:e.pointerId,x:e.clientX,y:e.clientY};
    if(p1) lpd=Math.hypot(p2.x-p1.x,p2.y-p1.y);
  }
},{passive:false});

canvas.addEventListener('pointermove', e=>{
  if(p1&&e.pointerId===p1.id) p1={id:e.pointerId,x:e.clientX,y:e.clientY};
  if(p2&&e.pointerId===p2.id) p2={id:e.pointerId,x:e.clientX,y:e.clientY};
  if(pc>=2&&p1&&p2){
    if(e.cancelable)e.preventDefault();
    const nd=Math.hypot(p2.x-p1.x,p2.y-p1.y);
    if(lpd>0) setZoom(tZ*(lpd/nd));
    lpd=nd; return;
  }
  if(textDrag){ if(e.cancelable)e.preventDefault(); moveTextTo(e.clientX,e.clientY); return; }
  if(!drag||(apId!==null&&e.pointerId!==apId)) return;
  if(e.cancelable)e.preventDefault();
  moved = Math.abs(e.clientX-sx)+Math.abs(e.clientY-sy);
  if(compDrag){
    const q = photoPxAt(e.clientX, e.clientY);      // si el dedo se sale de la foto, se queda donde estaba
    if(q) moveComposition(compDrag.ax + (q.x - compDrag.px), compDrag.ay + (q.y - compDrag.py));
    return;
  }
  /* 24-oct · en la nevera, a los lados gira un poco. 13-nov (Marc): arriba/abajo ya NO recorre la puerta (al hacer
     scroll la nevera subía y bajaba y quedaba raro); se queda quieta en vertical */
  if(enNevera() && FIT && !isFlat()){
    tRy = Math.max(-.5, Math.min(.5, sRy + (e.clientX - sx)*.006));
    _panNow = true; layout(); _panNow = false;
    return;
  }
  /* 13-nov · con el dedo, a los lados se recorre la fila de fotos sueltas (la vista sigue al dedo) */
  if(rowTouch && FREE_RANGE > 0 && FIT){
    rowPanTo(sRow - (e.clientX - sx) * (FIT.visW / (stage.clientWidth || 1)) / FIT.s * (cZ / BASEZ), true);
    tRx = Math.max(-.55, Math.min(.55, sRx + (e.clientY - sy)*.0065));
    if(isFlat() || ROOM_CFG.mode === 'photo') tRx = 0;                 // 8-dic: en 2D no se inclina
    else if(ROOM_CFG.mode === 'geo') tRx = Math.max(geoRx()[0], Math.min(geoRx()[1], tRx));   // ni se sale de la habitación 3D
    return;
  }
  tRy = sRy+(e.clientX-sx)*.0105;
  tRx = Math.max(-.55,Math.min(.55,sRx+(e.clientY-sy)*.0065));
  if(isFlat()){ tRy = 0; tRx = 0; }                                                                                          // vista 2D: de frente y quieta
  else if(ROOM_CFG.mode !== 'none'){   // sin entorno no hay tope: el cuadro gira entero, como siempre
    if(ROOM_CFG.mode === 'photo'){ tRy = 0; tRx = 0; }   // 8-dic: la foto no se gira (antes paralaje de ±0,16 que la torcía)
    else { const _sc = findScene(ROOM_CFG.scene), _r = (BAKED_ROOMS[_sc.id] && BAKED_ROOMS[_sc.id].ry) || [-.85, .85]; tRy = Math.max(Math.max(_r[0], -GEO_RY), Math.min(Math.min(_r[1], GEO_RY), tRy)); tRx = Math.max(geoRx()[0], Math.min(geoRx()[1], tRx)); }                           // habitación dibujada: orbitar
  }
},{passive:false});

const up3d = e=>{
  pc=Math.max(0,pc-1);
  if(p1&&e.pointerId===p1.id)p1=null;
  if(p2&&e.pointerId===p2.id)p2=null;
  if(pc<2)lpd=0;
  if(apId!==null&&e.pointerId===apId){
    const wasText=!!textDrag, eraDelante = textDrag === 'front' || textDrag === 'decoFront';
    drag=false; textDrag=null;
    if(eraDelante) applyFrontTexture(selected);   // al soltar: miniatura y guardado
    if(compDrag){ compDrag=null; scheduleSave(); }
    try{ canvas.releasePointerCapture(e.pointerId); }catch(_){}
    apId=null;
    if(!wasText && moved<6) pickPoster(e.clientX,e.clientY);   // clic = seleccionar / editar
  }
};
['pointerup','pointercancel'].forEach(ev=>canvas.addEventListener(ev,up3d,{passive:false}));

canvas.addEventListener('wheel', e=>{
  if(e.cancelable)e.preventDefault();
  /* 13-nov · trackpad o rueda a los lados (o Mayús + rueda): recorre la fila de fotos sueltas */
  const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
  if(dx && FREE_RANGE > 0 && FIT){
    rowPanTo(FREE_PAN + dx * (FIT.visW / (stage.clientWidth || 1)) / FIT.s * (cZ / BASEZ), true);
    return;
  }
  if(!e.deltaY) return;
  setZoom(tZ+(e.deltaY>0?.35:-.35));
},{passive:false});

/* zoom (rueda, pellizco y +/−). Sobre una foto de entorno nuestra antes no había zoom; ahora se
   puede acercar todo lo que se quiera, pero no alejar más que el encuadre de partida: más allá
   asomarían los bordes de la foto. */
function setZoom(z){
  const foto = ROOM_CFG.mode === 'photo' && !(ROOM && ROOM.custom);
  /* con un conjunto que se ha acercado solo, alejar más allá del encuadre de partida enseña más
     habitación (se recalcula el encuadre, así nunca asoman los bordes de la foto) hasta verla entera */
  const paso = (z - tZ) / (BASEZ * 0.35);
  if(foto && FIT && FIT.sAuto > FIT.s0 * 1.01){
    if(paso > 0 && tZ >= BASEZ - 1e-3 && ROOM_LEJOS < 1 && FIT.s > FIT.s0 * 1.01){ ROOM_LEJOS = Math.min(1, ROOM_LEJOS + paso); layout(); return; }
    if(paso < 0 && ROOM_LEJOS > 0 && tZ <= BASEZ + 1e-3){ ROOM_LEJOS = Math.max(0, ROOM_LEJOS + paso); layout(); return; }
  }
  /* ya se ve toda la foto: si la habitación tiene otra foto tomada desde más lejos (la horizontal de
     los conjuntos pequeños), alejar pasa a esa, enseñándola entera */
  if(foto && paso > 0 && tZ >= BASEZ - 1e-3 && (!FIT || FIT.s <= FIT.s0 * 1.01)){
    const g = ROOM.group || ROOM.id, ancho = r => r.w / r.pxPerCm;
    const lejos = PHOTO_ROOMS.filter(x => (x.group || x.id) === g && x !== ROOM && ancho(x) > ancho(ROOM) * 1.15 && (!WALL || roomFits(x, WALL)))
      .sort((a, b) => ancho(a) - ancho(b))[0];
    if(lejos){
      /* sin saltos: en la foto de lejos se deja la vista algo más abierta que la de antes, no la habitación entera de golpe */
      const antes = FIT ? 1 / FIT.s : 0;
      setRoom(lejos, true);
      for(const v of [0, .2, .4, .6, .8, 1]){ ROOM_LEJOS = v; layout(); if(FIT && 1 / FIT.s >= antes * 1.3) break; }
      return;
    }
  }
  /* 10-nov (Marc): acercar y alejar sin bloqueos. Antes, sobre una foto no se podía acercar más allá de ver
     el mueble (zoomMinMueble) ni alejar más que la foto a lo ancho, y en 3D solo hasta el doble. Ahora se
     acerca hasta tener un cuadro casi a pantalla completa y se aleja hasta ver la foto de la habitación entera. */
  const [lo, hi] = zoomLimites(foto || ROOM_CFG.mode === 'photo');   // también la foto del cliente («Mi pared»)
  tZ = Math.max(lo, Math.min(hi, z));
}
function zoomLimites(foto){
  /* habitaciones 3D: más lejos de MAXZ se ve dónde acaba el suelo; sin entorno no hay nada que se acabe */
  /* 8-dic (Marc): en una habitación 3D tampoco se aleja más que el encuadre de partida (antes hasta MAXZ: se veía la
     habitación entera desde fuera, como una maqueta) */
  if(!foto) return [BASEZ * 0.2, ROOM_CFG.mode === 'none' ? BASEZ * 2.2 : BASEZ];
  const gz = group.position.z;
  /* 8-dic (Marc): en un entorno 2D no se puede alejar más que el encuadre de partida (la foto tapa el visor justo):
     antes se alejaba hasta ver la foto entera y quedaban franjas vacías alrededor. Para ver más habitación sigue
     funcionando el salto a la foto de lejos (arriba, en setZoom). */
  return [gz + (BASEZ - gz) * 0.15, BASEZ];
}
/* 17-oct · tope del zoom sobre una foto nuestra: se puede acercar hasta que la fila `mueble` (el mueble de
   debajo del conjunto) llegaría al borde de abajo del visor; más cerca solo se vería pared lisa. La cámara
   hace dolly hacia la pared (z=0): en pantalla y = (py·zr + (muebleY−py))·BASEZ/cZ, zr como en animate(). */
function zoomMinMueble(){
  if(!FIT || FIT.muebleY == null || FIT.uBot == null || !ROOM || !ROOM.mueble) return MINZ;
  const gz = group.position.z, lim = Math.max(-FIT.visH/2 + FIT.visH*0.10, FIT.uBot - FIT.visH*0.12);   // que asome por abajo: en PC tras la tira de miniaturas, en móvil sobre los botones
  const fila = FIT.muebleY + 15*CM*FIT.s;   // a mano basta con ver ~10 cm del mueble (la fila `mueble` son 25)
  const y = cz => (FIT.py*(cz - gz)/(BASEZ - gz) + (fila - FIT.py)) * BASEZ / cz;
  /* y el conjunto siempre entero en pantalla (al acercar, crece con BASEZ/cz) */
  const zEntero = Math.max(BASEZ*FIT.compW/(FIT.visW*0.94), BASEZ*FIT.compH/(FIT.visH*0.62));
  if(y(BASEZ) < lim) return BASEZ;
  if(y(MINZ) >= lim) return Math.min(BASEZ, Math.max(MINZ, zEntero));
  let lo = MINZ, hi = BASEZ;
  for(let i = 0; i < 30; i++){ const m = (lo + hi)/2; if(y(m) >= lim) hi = m; else lo = m; }
  return Math.min(BASEZ, Math.max(hi, zEntero));
}

/* PRUEBA (12-oct) · Bruma de los bordes: con ella, las barras de arriba y abajo se funden en blanco
   y, si el conjunto no cabe con la foto tapando todo, quedan franjas claras a los lados. Sin ella, la
   foto tapa siempre el visor. El botón de debajo del zoom la quita y la pone; se recuerda en el navegador. */
document.getElementById('editor').classList.add('sin-bruma');
/* botones +/− del visor: mismo paso que un golpe de rueda */
function stepZoom(dz){ setZoom(tZ+dz); }
document.getElementById('pvZoomIn').addEventListener('click', ()=>stepZoom(-.9));
document.getElementById('pvZoomOut').addEventListener('click', ()=>stepZoom(.9));
/* 24-oct · nevera: subir y bajar por la puerta (18 cm por toque; neveraPan() pone el tope) */
/* ── mapa de la nevera ── la puerta en pequeño con los imanes y un marco con lo que se ve */
const FRIDGE_COLORS = { 'nevera-negra':'#232325', 'nevera-menta':'#a9d8c4', 'nevera-roja':'#c8382f', 'nevera-crema':'#f0e6cc' };
const fridgeMapEl = document.getElementById('fridgeMap');
let _fmKey = '';
function syncFridgeMap(){
  const on = !!FRIDGE_VIEW && editorOpen && !panelOpen;
  if(fridgeMapEl.hidden === on) fridgeMapEl.hidden = !on;
  if(!on) return;
  const V = FRIDGE_VIEW, half = V.half * (cZ / BASEZ), Y = y => 160 - y;
  const key = [ROOM_CFG.scene, V.C, V.cy.toFixed(1), half.toFixed(1), POSTERS.length, POSTERS.map(p => (p.baseX||0).toFixed(2) + (p.baseY||0).toFixed(2) + p.sizeKey + p.orient + (p.srcImg ? 1 : 0)).join()].join('|');
  if(key === _fmKey) return; _fmKey = key;
  const col = FRIDGE_COLORS[ROOM_CFG.scene] || '#cfd8d3';
  let out = '<rect x="-30" y="' + Y(154) + '" width="60" height="148" rx="7" fill="' + col + '" stroke="rgba(0,0,0,.25)" stroke-width="1"/>'
    + '<rect x="-7" y="' + Y(149) + '" width="14" height="2" rx="1" fill="#e2e4e6"/>';
  POSTERS.forEach(p => {
    const w = baseW(p)/CM, h = baseH(p)/CM, x = (p.baseX||0)/CM, y = V.C + (p.baseY||0)/CM;
    out += '<rect x="' + (x - w/2).toFixed(1) + '" y="' + Y(y + h/2).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx=".8" fill="' + (p.srcImg ? '#1a1a1a' : '#fff') + '" stroke="rgba(0,0,0,.35)" stroke-width=".5"/>';
  });
  const top = Math.min(162, V.cy + half), bot = Math.max(-2, V.cy - half);
  out += '<rect class="fm-win" x="-34" y="' + Y(top).toFixed(1) + '" width="68" height="' + (top - bot).toFixed(1) + '" rx="4"/>';
  fridgeMapEl.firstElementChild.innerHTML = out;
}
function fridgeMapGo(ev){
  if(!FRIDGE_VIEW) return;
  const svg = fridgeMapEl.firstElementChild, r = svg.getBoundingClientRect();
  // viewBox 72 × 168 con meet: escala por la dimensión que manda
  const k = Math.min(r.width / 72, r.height / 168), oy = (r.height - 168*k) / 2;
  const yRoom = 160 - ((ev.clientY - r.top - oy) / k - 4);
  NEVERA_PAN = (NEVERA_PAN || 0) + (yRoom - FRIDGE_VIEW.cy);
  layout();
}
let _fmDrag = false;
fridgeMapEl.addEventListener('pointerdown', e => { _fmDrag = true; try{ fridgeMapEl.setPointerCapture(e.pointerId); }catch(_){} fridgeMapGo(e); });
fridgeMapEl.addEventListener('pointermove', e => { if(_fmDrag){ _panNow = true; fridgeMapGo(e); _panNow = false; } });
['pointerup', 'pointercancel'].forEach(t => fridgeMapEl.addEventListener(t, () => { _fmDrag = false; }));

/* ── «+ Añadir otro conjunto», en la nevera, justo debajo de los imanes ── */
const fridgeAddEl = document.getElementById('fridgeAddBtn');
const _faV = new THREE.Vector3();
function syncFridgeAdd(){
  const cabe = WALL && WALL.fridge && FRIDGE_WALLS.some(w => fridgeStack(WALL, w));
  const on = !!(cabe && editorOpen && !panelOpen && FRIDGE_VIEW);
  let ok = false;
  if(on){
    _faV.set(0, -(WALL.height/2 + 3)*CM, 0); group.localToWorld(_faV); _faV.project(camera);
    const W = stage.clientWidth, H = stage.clientHeight, x = (_faV.x + 1)/2*W, y = (1 - _faV.y)/2*H;
    ok = y > 120 && y < H - (W < 600 ? 250 : 190) && x > 40 && x < W - 40;   // nunca encima de las barras ni del zoom
    if(ok) fridgeAddEl.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,0)';
  }
  if(fridgeAddEl.hidden === ok) fridgeAddEl.hidden = !ok;
}
fridgeAddEl.addEventListener('click', () => { fridgeAdd = true; openWallModal(); });

/* acercar la cámara sola al escribir la dedicatoria (Aitor: "por detrás se tiene que ver
   cerca para apreciar lo que has escrito") y devolverla a como estaba al salir del campo. */
let _preBackZoom = null;
function zoomForBack(active){
  if(active){
    if(_preBackZoom == null) _preBackZoom = tZ;
    tZ = MINZ + (BASEZ-MINZ)*0.12;
  } else if(_preBackZoom != null){
    tZ = _preBackZoom; _preBackZoom = null;
  }
}

/* tocar un póster: vacío → subir foto · con foto → panel de opciones */
function pickPoster(clientX,clientY){
  // tocar la peana de bambú cuenta como tocar su póster
  const objs=[], owner=new Map();
  POSTERS.forEach(p=>{
    objs.push(p.mesh); owner.set(p.mesh, p);
    if(p.bambooGroup && p.bambooGroup.visible){ objs.push(p.bamboo); owner.set(p.bamboo, p); }
  });
  const h = pickHit(clientX,clientY, objs);
  if(SWAP){ const k = h ? POSTERS.indexOf(owner.get(h.object)) : -1; if(k >= 0) swapTo(k); return; }   // 11-nov · cambiar de sitio
  if(!h){ closePanel(); return; }
  const idx = POSTERS.indexOf(owner.get(h.object));
  if(idx<0) return;
  if(!POSTERS[idx].srcImg){ selectPoster(idx); pickMode='replace'; fileInput.click(); return; }
  selectPoster(idx); openPanel();
}

/* ═══════════ BUCLE 3D: solo con el editor abierto; en reposo, 0 renders ═══════════ */
let editorOpen=false, raf3d=0, needResize=true, shadersListos=false;
if(window.ResizeObserver){ try{ new ResizeObserver(()=>{ if(editorOpen) needResize=true; }).observe(stage); }catch(_){} }
window.addEventListener('resize', ()=>{ if(editorOpen) needResize=true; });

function resize3D(){
  const w = Math.max(stage.clientWidth||1,1), h = Math.max(stage.clientHeight||1,1);
  camera.aspect = w/h; camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,DPR_MAX));
  renderer.setSize(w,h,false);
  layout();
}
function animate(){
  if(!editorOpen){ raf3d=0; return; }
  raf3d=requestAnimationFrame(animate);
  if(needResize){ needResize=false; resize3D(); dirty3D=true; }
  const moving = Math.abs(tRy-cRy)>1e-4 || Math.abs(tRx-cRx)>1e-4 || Math.abs(tZ-cZ)>1e-4;
  const mounting = POSTERS.some(mountAnimating);   // peana entrando/saliendo
  const matting = POSTERS.some(p => Math.abs(flatTarget(p) - (p.flatK ?? -1)) > 1e-3);
  if(SWAP) dirty3D = true;                                     // cambiando de sitio: los demás tiemblan
  if(!moving && !mounting && !matting && !dirty3D) return;     // reposo: ni render ni DOM
  /* 8-dic (Marc): un entorno 2D (foto) nunca se gira ni se inclina: antes, al cerrar el panel tras acercarse, volvía a
     la pose de reposo del 3D (girada 0,15) y la foto se quedaba torcida, con un lado más hundido que el otro */
  if(ROOM_CFG.mode === 'photo'){ tRy = 0; tRx = 0; }
  cRy+=(tRy-cRy)*.09; cRx+=(tRx-cRx)*.09; cZ+=(tZ-cZ)*.1;
  /* pared con salón geométrico: gira la habitación entera; con foto o sin pared: gira cada cuadro sobre sí mismo */
  const orbit = ROOM_CFG.mode !== 'none';   // sin entorno giran los cuadros uno a uno, haya conjunto o no: es la parte simple
  if(orbit){ orbitPivot.rotation.y=cRy; orbitPivot.rotation.x=cRx; }
  else     { orbitPivot.rotation.y=0;   orbitPivot.rotation.x=0;   }
  POSTERS.forEach(p=>{
    if(orbit && p.faceK > 0){
      faceCamera(p);
      if(p.showing && p.faceK >= 1 && FIT){ const b = p.sizeScale || 1, t = showcasePose(p, b*1.05, true); p.rig.position.set(t.x, t.y, t.z); }
    } else { p.rig.rotation.y=(orbit?0:cRy)+(p.flipA||0); p.rig.rotation.x=orbit?0:cRx; }
    p.rig.rotation.z = SWAP && POSTERS[SWAP.from] !== p ? Math.sin(performance.now() / 55 + POSTERS.indexOf(p) * 1.7) * 0.022 : 0;
    updateMountAnim(p);
    if(p.shadow) p.shadow.material.opacity = .5*(p.shadowK ?? 1);   // despegado de la pared, sin sombra
    applyFlatGloss(p);
  });
  if(WALL && ROOM_CFG.mode === 'photo') alignForeground();
  if(lightRef && LIGHT_U.uLightOn.value > 0){
    lightRef.updateWorldMatrix(true, false);
    LIGHT_U.uLightInv.value.copy(lightRef.matrixWorld).invert();
  }
  if(photoMesh && photoMesh.visible){
    photoMesh.updateWorldMatrix(true, false);
    FG_U.uWallInv.value.copy(photoMesh.matrixWorld).invert(); FG_U.uCamPos.value.copy(camera.position);
  }
  camera.position.z=cZ;
  // el grupo se descentra para dejar sitio al panel; se reescala con el zoom para que no se le vaya del sitio
  const zr = (cZ - group.position.z) / (BASEZ - group.position.z);
  group.position.x = camFrame.x * zr;
  group.position.y = camFrame.y * zr;
  renderer.render(scene,camera);
  dirty3D=false;
  syncFridgeMap(); syncFridgeAdd();
}

/* ═══════════ SUBIR FOTOS (flujo Mixtiles: varias de golpe, una por póster) ═══════════ */
const fileInput = document.getElementById('fileInput');
let pickMode = 'replace';

const mmEv = (t, d) => { if(window.mmEvento) window.mmEvento(t, d); };   // 4-nov · pasos del editor para el Vestuario (nunca textos ni fotos)
/* 18-nov (Marc): las fotos HEIC del iPhone no se abrían en Chrome de Windows/Android: salía «Foto aplicada ✓» y el
   hueco seguía vacío. Si el navegador no sabe abrirla (Safari sí), se pasa a JPG aquí mismo con heic-to (libheif
   actual: heic2any no abre las HEIC de los iPhone nuevos), que solo se descarga entonces (~3 MB). Lo que llega a la
   tienda es ese JPG. */
const esHeic = f => /^image\/hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || '');
let _heicTo = null;
function cargarHeicTo(){
  return _heicTo || (_heicTo = new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/heic-to@1.6.6/dist/iife/heic-to.js';
    s.onload = () => window.HeicTo ? ok(window.HeicTo) : ko(new Error('heic-to'));
    s.onerror = () => { _heicTo = null; ko(new Error('heic-to')); };
    document.head.appendChild(s);
  }));
}
async function heicAJpg(f){
  const b = await (await cargarHeicTo())({ blob: f, type: 'image/jpeg', quality: 0.95 });
  return new File([b], (f.name || 'foto').replace(/\.hei[cf]$/i, '') + '.jpg', { type: 'image/jpeg' });
}
function ingestFiles(files, mode){
  const imgs = Array.from(files||[]).filter(f=>(f.type && f.type.indexOf('image/')===0) || esHeic(f));
  if(!imgs.length) return;
  mmEv('foto', imgs.length + (mode === 'replace' ? ' (cambia)' : ''));
  _userEdited = true;
  // píxel de Meta (consent.js): la primera foto que sube es la señal de que va en serio
  if(window.mmTrack && !ingestFiles.medida){ ingestFiles.medida = true; mmTrack('CustomizeProduct', {content_name:(PRODUCTS[defaultType]||PRODUCTS.metal).name, content_ids:[defaultType], content_type:'product'}); }
  let skipped = 0;
  imgs.forEach((file, k)=>{
    let idx;
    if(mode==='replace' && k===0){ idx = selected; }
    else {
      idx = POSTERS.findIndex(q=>!q.srcImg && !q.pendingImg);
      if(idx<0){
        if(WALL){ skipped++; return; }           // la pared tiene los huecos que tiene
        addPoster(); idx = POSTERS.length-1;
      }
    }
    const p = POSTERS[idx];
    const auto = !(mode==='replace' && k===0);   // el cliente no eligió el hueco: se puede mover al de su forma
    p.file = file;         // el archivo original: es lo que se guarda y lo que irá a imprenta
    p.pendingImg = true;   // reserva síncrona (la carga es async)
    let url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = ()=>{
      p.pendingImg=false;
      const i=POSTERS.indexOf(p); if(i<0){ URL.revokeObjectURL(url); return; }
      // orientación automática según la foto + recorte centrado
      p.crop = {scale:1, fx:0, fy:0, cx:0.5, cy:0.5};
      const o = img.naturalWidth/img.naturalHeight >= 1.05 ? 'landscape' : 'portrait';
      p.srcImg = img;
      const fit = HANDOFF_FIT && !WALL ? HANDOFF_FIT : null; HANDOFF_FIT = null;
      if(fit && p.format !== fit.format) applyProductSize(p, defSizeOf(PRODUCTS[p.ptype] || PRODUCTS.metal, fit.format), fit.format);
      if(!WALL && p.orient !== o) setOrientation(p, o); else { applyFrontTexture(i); }
      if(WALL && auto && moveToFittingSlot(p)) applyFrontTexture(POSTERS.indexOf(p));
      if(i===selected) syncConfigUI();
      if(WALL) syncWallBar();
      updateTotal();   // con una foto más cambia el total (y el tramo de descuento)
      adelantarOriginal(p);
      URL.revokeObjectURL(url);
      // Como en Mixtiles: nada más elegir la foto se pregunta el formato y el encuadre en la
      // misma pantalla — antes la foto se aplicaba en silencio con el formato que hubiera
      // puesto antes, y había que ir a buscar "Formato" dentro del panel para cambiarlo. En
      // una pared (WALL) el formato de cada hueco ya viene fijado por la composición, así que
      // aquí no hace falta preguntar: se queda rápido, como pidió Marc.
      if(!WALL && i===selected && !fit) openCropModal();
    };
    const noSeAbre = ()=>{
      p.pendingImg=false; if(p.file === file) p.file = null;
      registra('foto', 'no se abre: ' + (file.type || 'sin tipo') + ', ' + Math.round(file.size / 1024) + ' KB');
      toast('No hemos podido abrir esa foto. Prueba con otra en JPG o PNG');
      if(WALL) syncWallBar();
    };
    img.onerror = ()=>{
      URL.revokeObjectURL(url);
      if(!esHeic(file) || file.type === 'image/jpeg'){ noSeAbre(); return; }
      toast('Preparando la foto del iPhone…');
      heicAJpg(file).then(jpg => {
        if(POSTERS.indexOf(p) < 0 || p.file !== file){ p.pendingImg = false; return; }   // ya la ha cambiado o quitado
        file = jpg; p.file = jpg;
        url = URL.createObjectURL(jpg); img.src = url;   // vuelve a img.onload; si tampoco se abre, noSeAbre
      }).catch(noSeAbre);
    };
    img.src = url;
  });
  setTimeout(syncSuggest, 300);
  const added = imgs.length - skipped;
  if(skipped && !added) toast('La pared ya está completa: toca un cuadro para cambiar su foto');
  else if(skipped)      toast(added + (added>1?' fotos añadidas':' foto añadida') + ' · la pared no tiene más huecos');
  /* 28-dic: con una sola foto se abre el encuadre y este aviso caía justo encima de «Listo» y lo tapaba; la foto ya se ve */
  else if(WALL || imgs.length>1 || mode!=='replace') toast(imgs.length>1 ? imgs.length+' fotos añadidas ✓' : 'Foto aplicada ✓');
  if(WALL) syncWallBar();
}

document.getElementById('btnAdd').addEventListener('click', ()=>{ pickMode='add'; fileInput.click(); });
/* Atajos de la fila móvil: mismo destino que tocar el centro de la foto (openPanel), o el
   selector de fotos si el cuadro seleccionado todavía no tiene ninguna. */
/* 11-nov (Marc) · CAMBIAR DE SITIO en un conjunto: «Cambiar de sitio» deja el cuadro elegido adelantado, los demás
   tiemblan y el siguiente que se toca se intercambia con él (cada uno toma la talla y la orientación de su hueco).
   Se deshace con Deshacer. Tocar el mismo, fuera o «Cancelar» sale sin cambiar nada. */
var SWAP = null;   // var: applySelection y el bucle la leen antes de llegar aquí
const swapBar = document.createElement('div');
swapBar.className = 'swap-bar';
swapBar.innerHTML = '<span><span class="es">Toca el cuadro con el que quieres cambiarlo</span><span class="en">Tap the print to swap it with</span></span>'
  + '<button type="button"><span class="es">Cancelar</span><span class="en">Cancel</span></button>';
swapBar.querySelector('button').addEventListener('click', () => swapEnd());
function swapStart(){
  if(!WALL || POSTERS.length < 2) return;
  mmEv('cambiar_sitio');
  SWAP = { from: selected };
  closePanel();
  /* justo debajo de las barras de arriba (conjunto, entorno, tamaño), que cambian de alto según el conjunto */
  const tools = document.querySelector('.ed-tools'), r0 = stage.getBoundingClientRect();
  const tb = tools && tools.offsetParent ? tools.getBoundingClientRect().bottom : r0.top + 120;
  swapBar.style.top = Math.round(tb - r0.top + 10) + 'px';
  stage.appendChild(swapBar); requestAnimationFrame(() => swapBar.classList.add('show'));
  applySelection(); dirty3D = true;
}
function swapEnd(){
  if(!SWAP) return;
  SWAP = null;
  swapBar.classList.remove('show'); setTimeout(() => { if(!SWAP) swapBar.remove(); }, 250);
  POSTERS.forEach(p => { p.rig.rotation.z = 0; });
  applySelection(); dirty3D = true;
}
function swapTo(k){
  const i = SWAP.from, pcs = WALL && WALL.pieces;
  if(k === i || !pcs || !pcs[i] || !pcs[k]){ swapEnd(); return; }
  pushUndo();
  const a = POSTERS[i], b = POSTERS[k];
  POSTERS[i] = b; POSTERS[k] = a;
  applyPieceTo(a, pcs[k]); applyPieceTo(b, pcs[i]);
  [a, b].forEach(p => { if(p.srcImg) applyFrontTexture(POSTERS.indexOf(p)); });
  selected = k; _userEdited = true;
  swapEnd();
  layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar(); scheduleSave();
  toast('Cuadros cambiados de sitio · puedes deshacerlo');
}
document.getElementById('edpSwap').addEventListener('click', swapStart);
document.addEventListener('keydown', e => { if(e.key === 'Escape' && SWAP) swapEnd(); });

function openPanelOrPick(){
  const p = POSTERS[selected];
  if(!p || !p.srcImg){ pickMode = p ? 'replace' : 'add'; fileInput.click(); return false; }
  openPanel();
  return true;
}
/* Tamaño: el panel desde arriba (formato y talla) · Texto: el mismo panel, ya bajado hasta el bloque de texto */
document.getElementById('btnSizeIc').addEventListener('click', () => { if(openPanelOrPick()) panelEl.scrollTop = 0; });
document.getElementById('btnEditIc').addEventListener('click', () => {
  if(!openPanelOrPick()) return;
  requestAnimationFrame(() => {
    const tb = document.getElementById('txtBlock'); if(!tb) return;
    panelEl.scrollTop += tb.getBoundingClientRect().top - panelEl.getBoundingClientRect().top - 8;
  });
});
// "probar con una foto de ejemplo": carga una foto local como si el cliente la hubiera subido
const SAMPLE_PHOTO = 'fotos/stock/1474552226712-620x877.webp';
document.getElementById('btnSample').addEventListener('click', async ()=>{
  const btn = document.getElementById('btnSample');
  btn.disabled = true;
  try{
    const blob = await (await fetch(SAMPLE_PHOTO)).blob();
    const file = new File([blob], 'ejemplo.webp', {type: blob.type || 'image/webp'});
    const p = POSTERS[selected];
    ingestFiles([file], (p && !p.srcImg && !p.pendingImg) ? 'replace' : 'add');
    btn.hidden = true;
  }catch(e){ btn.disabled = false; toast('No se pudo cargar la foto de ejemplo'); }
});
document.getElementById('edpPhoto').addEventListener('click', ()=>{ pickMode='replace'; fileInput.click(); });
fileInput.addEventListener('change', e=>{ ingestFiles(e.target.files, pickMode); fileInput.value=''; });

['dragenter','dragover'].forEach(ev=>stage.addEventListener(ev, e=>{ e.preventDefault(); stage.classList.add('dropping'); }));
stage.addEventListener('dragleave', e=>{ if(e.target===stage) stage.classList.remove('dropping'); });
stage.addEventListener('drop', e=>{
  e.preventDefault(); stage.classList.remove('dropping');
  ingestFiles(e.dataTransfer && e.dataTransfer.files, 'add');
});

/* ═══════════ TEXTURAS (frontal con recorte + textos, dorso con dedicatoria) ═══════════ */
/* ctx.font ya tiene que estar puesto antes de llamar: measureText() lo necesita */
function computeLines(ctx, text, maxW){
  const words = String(text).trim().split(/\s+/);
  let line='', lines=[];
  words.forEach(w=>{ const t=line?line+' '+w:w; if(ctx.measureText(t).width>maxW && line){ lines.push(line); line=w; } else line=t; });
  if(line) lines.push(line);
  return lines;
}
function drawLines(ctx, lines, cx, cy, lh, stroke){
  const startY = cy - (lines.length-1)*lh/2;
  lines.forEach((l,i)=>{ const yy=startY+i*lh; if(stroke) ctx.strokeText(l,cx,yy); ctx.fillText(l,cx,yy); });
}
/* Tamaño de letra automático: el más grande que quepa entero en el hueco disponible, sin que
   el usuario tenga que tocar un control de tamaño (lo pidió Aitor: "que no tenga que ajustar
   el tamaño"). Prueba tamaños de mayor a menor hasta que el bloque (ancho Y alto, ya con el
   salto de línea) entra en la caja; con una frase corta sale grande, con una larga se achica
   sola en vez de desbordar el dorso. */
function fitTextSize(ctx, text, fontOfSize, maxWpx, maxHpx, minPx, maxPx, lhFactor){
  const paso = Math.max(2, Math.round(maxPx / 90));
  for(let px = maxPx; px >= minPx; px -= paso){
    ctx.font = fontOfSize(px);
    const lines = computeLines(ctx, text, maxWpx);
    const blockH = lines.length * px * lhFactor;
    const blockW = Math.max(1, ...lines.map(l => ctx.measureText(l).width));
    if(blockH <= maxHpx && blockW <= maxWpx) return { size: px, lines };
  }
  ctx.font = fontOfSize(minPx);
  return { size: minPx, lines: computeLines(ctx, text, maxWpx) };
}
/* 30-oct · Marc: la dedicatoria ya no va donde caiga. Solo se escribe en una franja ARRIBA o
   ABAJO del imán de pared (va en el centro del dorso: magDims = 40% × 38%, y 31-69%), nunca en
   medio, y con margen a los lados para que no vaya de canto a canto. La franja es la misma con
   cualquier colgador. El cliente elige el tamaño; si la frase no cabe a ese tamaño, se achica
   sola dentro de su franja. Devuelve la caja en las unidades de W × H que se le pasen. */
const BACK_SIDE = 0.12, BACK_EDGE = 0.07, BACK_MAG_GAP = 0.27;   // fracciones del ancho / del alto
function backZoneBox(p, W, H, dateH){
  const x0 = W*BACK_SIDE, x1 = W*(1-BACK_SIDE);
  return p.backZone === 'top'
    ? { x0, x1, y0: H*BACK_EDGE + (dateH||0), y1: H*BACK_MAG_GAP }
    : { x0, x1, y0: H*(1-BACK_MAG_GAP), y1: H*(1-BACK_EDGE) };
}
/* La fecha va a la esquina superior derecha, como un sello — pero nunca se sale del póster:
   si la fecha es tan ancha que su margen a la derecha o arriba se comería, el propio ancho
   del texto la empuja hacia el centro (su mitad no puede pasar del margen). */
function drawDateCorner(ctx, dateStr, fontStr, W, marginPx, color, strokeColor){
  ctx.save();
  ctx.font = fontStr; ctx.textAlign='right'; ctx.textBaseline='top';
  ctx.lineJoin='round'; ctx.lineWidth = Math.max(2, parseInt(fontStr,10)*0.12 || 3);
  ctx.strokeStyle = strokeColor; ctx.fillStyle = color;
  const tw = ctx.measureText(dateStr).width;
  let x = W - marginPx;                          // normal: pegada a la esquina, con su margen
  if(x - tw < marginPx) x = marginPx + tw;        // si es tan ancha que se saldría por la izquierda, retrocede hacia el centro
  const y = marginPx;
  if(strokeColor) ctx.strokeText(dateStr, x, y);   // sin contorno si no se pasa color (dorso)
  ctx.fillText(dateStr, x, y);
  ctx.restore();
}

/* ventana de recorte cover + zoom + desplazamiento (fx/fy en [-1,1]) */
function cropWindow(p, W, H){
  const img=p.srcImg, target=W/H, ar=img.naturalWidth/img.naturalHeight;
  let sw,sh;
  if(ar>target){ sh=img.naturalHeight; sw=sh*target; } else { sw=img.naturalWidth; sh=sw/target; }
  const sc=Math.max(1,Math.min(3,(p.crop&&p.crop.scale)||1));
  sw/=sc; sh/=sc;
  const maxX=img.naturalWidth-sw, maxY=img.naturalHeight-sh;
  /* 15-oct · El encuadre es el punto de la foto que queda en el centro (cx, cy, de 0 a 1). Antes era
     fx/fy = cuánto se había corrido dentro del margen que sobra, y ese margen cambia con cada proporción:
     al pasar a otro tamaño del Sobremesa o a otro formato del Cuadro, el mismo valor caía en otra
     zona de la foto. Los diseños guardados con fx/fy se pasan a cx/cy la primera vez que se pintan. */
  if(p.crop && p.crop.cx == null){
    const fx=Math.max(-1,Math.min(1,p.crop.fx||0)), fy=Math.max(-1,Math.min(1,p.crop.fy||0));
    p.crop.cx = (maxX*(0.5+0.5*fx) + sw/2) / img.naturalWidth;
    p.crop.cy = (maxY*(0.5+0.5*fy) + sh/2) / img.naturalHeight;
  }
  const cx = p.crop ? p.crop.cx : 0.5, cy = p.crop ? p.crop.cy : 0.5;
  const sx = Math.max(0, Math.min(maxX, cx*img.naturalWidth - sw/2));
  const sy = Math.max(0, Math.min(maxY, cy*img.naturalHeight - sh/2));
  return { sx, sy, sw, sh, maxX, maxY };
}

function buildFrontCanvas(p, W, H){
  W = W || texW(p); H = H || texH(p);
  const c = document.createElement('canvas'); c.width=W; c.height=H;
  const x = c.getContext('2d');
  if(p.srcImg){
    const cw = cropWindow(p, W, H);
    x.fillStyle='#fff'; x.fillRect(0,0,W,H);
    x.drawImage(p.srcImg, cw.sx,cw.sy,cw.sw,cw.sh, 0,0,W,H);
  } else {
    drawPlaceholder(x, W, H, p.ptype === 'nevera');
  }
  const scl=W/texW(p);
  /* 4-nov: una o dos frases; si una va arriba la otra va abajo. La letra arranca muy grande y baja hasta caber */
  const frontLine = (txt, px, py) => {
    const maxW = Math.max(160*scl, 2*Math.min(px, W-px) - 40*scl);
    const maxH = Math.max(90*scl, 2*Math.min(py, H-py) - 40*scl);
    x.textAlign='center'; x.textBaseline='middle';
    const fit = fitTextSize(x, txt, s=>fontCss(p.frontFont, s), maxW, maxH, 22*scl, (p.frontMax||260)*scl, 1.18);
    const sz = fit.size;
    p.frontSize = sz/scl;   // a talla "sin escalar", igual que antes lo dejaba el slider
    x.font = fontCss(p.frontFont, sz);
    x.fillStyle = frontInk(p);
    /* 10-nov (Marc): la frase de delante se puede inclinar (de -45° a 45°), girando sobre su centro */
    const rot = (p.frontRot || 0) * Math.PI / 180;
    if(rot){ x.save(); x.translate(px, py); x.rotate(rot); drawLines(x, fit.lines, 0, 0, sz*1.18, false); x.restore(); }
    else drawLines(x, fit.lines, px, py, sz*1.18, false);
  };
  if(FRONT_TEXT && p.frontText && p.frontText.trim()) frontLine(p.frontText, W*(p.frontX/100), H*(p.frontY/100));
  if(FRONT_TEXT && p.frontText2 && p.frontText2.trim()) frontLine(p.frontText2, W/2, H*(p.frontY < 50 ? .86 : .14));
  if(FRONT_TEXT && p.frontDate && p.frontDate.trim()){
    drawDateCorner(x, p.frontDate.trim(), fontCss(p.frontFont, 30*scl), W, 26*scl, frontInk(p), null);
  }
  if(p.frontDeco){
    const im = decoImg(p.frontDeco, decoInk(p, 'front'), () => { const i = POSTERS.indexOf(p); if(i >= 0) applyFrontTexture(i); });
    if(im){
      const t = Math.min(W, H) * (p.frontDecoSize || 16) / 100, q = decoXY(p, 'front');
      x.drawImage(im, W*q.x/100 - t/2, H*q.y/100 - t/2, t, t);
    }
  }
  return c;
}

function applyFrontTexture(idx){
  scheduleSave();
  const p = POSTERS[idx];
  const c = buildFrontCanvas(p);
  const tex = tune(new THREE.CanvasTexture(c));
  const old = p.frontMat.map;
  p.frontMat.map = tex; p.frontMat.needsUpdate = true;
  if(old && old!==tex) old.dispose();
  // miniatura solo con foto (o texto): un hueco vacío enseña el icono de cámara
  if(p.srcImg || p.frontDeco || (p.frontText2 && p.frontText2.trim()) || (p.frontText && p.frontText.trim()) || (p.frontDate && p.frontDate.trim())){ try{ p.thumb = c.toDataURL('image/jpeg', 0.82); }catch(e){ p.thumb = null; } } else p.thumb = null;
  renderThumbs(); dirty3D = true;
}

let _rapidoRaf = 0, _rapidoIdx = -1;
function applyFrontRapido(idx){
  _rapidoIdx = idx; if(_rapidoRaf) return;
  _rapidoRaf = requestAnimationFrame(() => {
    _rapidoRaf = 0; const p = POSTERS[_rapidoIdx]; if(!p) return;
    const c = buildFrontCanvas(p), t = p.frontMat.map;
    if(t && t.isCanvasTexture && t.image && t.image.width === c.width && t.image.height === c.height){ t.image = c; t.needsUpdate = true; }
    else { const tex = tune(new THREE.CanvasTexture(c)); p.frontMat.map = tex; p.frontMat.needsUpdate = true; if(t && t !== tex) t.dispose(); }
    dirty3D = true;
  });
}
function applyPhoto(idx, img, silent){
  POSTERS[idx].srcImg = img;
  applyFrontTexture(idx);
  if(!silent) toast('Foto aplicada ✓');
}

function buildBackCanvas(p, W, H){
  const noNev = p.ptype !== 'nevera';
  const hasText = noNev && p.backText && p.backText.trim(), hasText2 = noNev && p.backText2 && p.backText2.trim();
  const hasDate = p.backDate && p.backDate.trim();
  const hasDeco = noNev && p.backDeco;
  if(!hasText && !hasText2 && !hasDate && !hasDeco) return null;
  W = W || texW(p); H = H || texH(p);
  const scl=W/texW(p);
  const c = document.createElement('canvas'); c.width=W; c.height=H;
  const x = c.getContext('2d');
  const z1 = p.backZone === 'top' ? 'top' : 'bottom', z2 = z1 === 'top' ? 'bottom' : 'top';
  const banda = zona => backZoneBox(Object.assign({}, p, { backZone: zona }), W, H, hasDate ? 40*scl : 0);
  const backLine = (txt, z) => {
    const maxW = z.x1 - z.x0, maxH = z.y1 - z.y0;
    x.textAlign='center'; x.textBaseline='middle';
    // el tamaño que elige el cliente es el máximo; si no cabe, baja hasta que entre en la franja
    const fit = fitTextSize(x, txt, s=>fontCss(p.backFont, s), maxW, maxH, 8*scl, (p.backMax||200)*scl, 1.3);
    p.backSize = fit.size/scl;
    x.font = fontCss(p.backFont, fit.size);
    /* 12-oct: sin contorno. Tinta sólida del color elegido. */
    x.fillStyle = backInk(p);
    drawLines(x, fit.lines, W/2, (z.y0+z.y1)/2, fit.size*1.3, false);
  };
  /* con dos frases y un dibujo, las franjas están cogidas: el dibujo comparte la de la segunda frase */
  const zt2 = banda(z2), comparte = hasDeco && hasText && hasText2;
  const alto2 = zt2.y1 - zt2.y0;
  if(hasText) backLine(p.backText, banda(z1));
  if(hasText2) backLine(p.backText2, comparte ? Object.assign({}, zt2, { y0: zt2.y0 + alto2*.45 }) : (hasText ? zt2 : banda(z1)));
  if(hasDate){
    drawDateCorner(x, p.backDate.trim(), fontCss(p.backFont, 26*scl), W, 26*scl, backInk(p), null);
  }
  if(hasDeco){
    /* el imán va en el centro: el dibujo va en la franja libre (con frase, la contraria a la frase) */
    const im = decoImg(p.backDeco, decoInk(p, 'back'), () => { const i = POSTERS.indexOf(p); if(i >= 0) applyBackText(i); });
    if(im){
      const unaFrase = (hasText || hasText2) && !(hasText && hasText2);
      const zb = unaFrase ? zt2 : banda(z1);
      const z = comparte ? Object.assign({}, zt2, { y1: zt2.y0 + alto2*.42 }) : zb;
      const t = Math.min(z.x1 - z.x0, z.y1 - z.y0) * (p.backDecoSize || 90) / 100;
      const dx = p.backDecoX == null ? W/2 : W*p.backDecoX/100, dy = p.backDecoY == null ? (z.y0 + z.y1)/2 : H*p.backDecoY/100;
      p._backDecoBox = { x:dx/W*100, y:dy/H*100, r:t/Math.min(W, H)*50 };
      x.drawImage(im, dx - t/2, dy - t/2, t, t);
    }
  }
  return c;
}

function applyBackText(idx){
  scheduleSave();
  const p = POSTERS[idx];
  if(p && (p.backText || p.backText2)) ensureFont(p.backFont, () => { const i = POSTERS.indexOf(p); if(i >= 0) applyBackText(i); });
  if(p.backPlane){
    p.mesh.remove(p.backPlane);
    if(p.backPlane.material.map) p.backPlane.material.map.dispose();
    p.backPlane.material.dispose(); p.backPlane.geometry.dispose(); p.backPlane=null;
  }
  dirty3D = true;
  const c = buildBackCanvas(p);
  if(!c) return;
  const tex = tune(new THREE.CanvasTexture(c));
  const mat = new THREE.MeshBasicMaterial({ map:tex, transparent:true, toneMapped:false, side:THREE.DoubleSide,
    depthWrite:false, polygonOffset:true, polygonOffsetFactor:-4, polygonOffsetUnits:-4 });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(baseW(p)*0.98, baseH(p)*0.98), mat);
  plane.position.z = backPlaneZ(p); plane.rotation.y = Math.PI; plane.renderOrder = 20;
  p.mesh.add(plane); p.backPlane = plane;
}

/* ═══════════ COLOR Y DIBUJOS DEL TEXTO (4-nov) ═══════════
   Delante vale cualquier color, también blanco. Detrás el dorso es plateado: el blanco y los colores muy
   claros no se leerían, así que no se dejan elegir. Los dibujos (dibujos.js) van del color del texto. */
const INK_FRONT = '#1a1a1a', INK_BACK = '#262628';
const frontInk = p => p.frontColor || INK_FRONT;
const backInk  = p => p.backColor  || INK_BACK;
const INKS = { front: ['#1a1a1a', '#ffffff', '#c2582c', '#b8893b', '#8e2f3c', '#1f3a5f', '#3f6b4f'],
               back:  ['#262628', '#c2582c', '#8a6a2a', '#8e2f3c', '#1f3a5f', '#3f6b4f'] };
function inkLuma(h){ const n = parseInt(h.slice(1), 16); return (0.299*(n>>16 & 255) + 0.587*(n>>8 & 255) + 0.114*(n & 255)) / 255; }
const DIBUJOS = window.MOMENTURIES_DIBUJOS || [];
const DECO_CACHE = {};
/* 10-nov: dos estilos. t:'l' = dibujo de línea (va del color elegido), t:'e' = emoji (a todo color). Cada uno es un
   archivo en dibujos/ y se descarga solo cuando hace falta; dibujos.js es solo el catálogo. */
const decoDe = id => DIBUJOS.find(x => x.id === id);
const decoUrl = d => d.t === 'e' ? 'dibujos/e/' + d.id.slice(2) + '.svg' : 'dibujos/l/' + d.id + '.svg';
const DECO_SVG = {};
const decoSvg = d => DECO_SVG[d.id] || (DECO_SVG[d.id] = fetch(decoUrl(d)).then(r => r.ok ? r.text() : '').catch(() => ''));
function decoEntry(id, color){
  const d = decoDe(id); if(!d) return null;
  const k = d.t === 'e' ? id : id + '|' + color; let e = DECO_CACHE[k];
  if(!e){
    e = DECO_CACHE[k] = { img:new Image(), ok:false, cbs:[] };
    e.ready = new Promise(res => {
      e.img.onload = () => { e.ok = true; res(); e.cbs.splice(0).forEach(f => f()); };
      e.img.onerror = () => res();
      decoSvg(d).then(txt => {
        if(!txt){ res(); return; }
        let svg = txt.replace(/<svg\b([^>]*?)\s(width|height)="[^"]*"/g, '<svg$1').replace(/<svg\b([^>]*?)\s(width|height)="[^"]*"/g, '<svg$1');
        svg = svg.replace('<svg ', '<svg width="1024" height="1024" ');
        if(d.t !== 'e') svg = svg.replace(/currentColor/g, color);
        e.img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      });
    });
  }
  return e;
}
function decoImg(id, color, cb){
  const e = decoEntry(id, color); if(!e) return null;
  if(e.ok) return e.img;
  if(cb) e.cbs.push(cb);
  return null;
}
/* antes de generar el archivo de imprenta: que los dibujos ya estén cargados */
/* 4-nov: el dibujo tiene color propio (si no se elige, el de la frase) y se puede dejar en cualquier punto */
const decoInk = (p, side) => p[side + 'DecoColor'] || (side === 'front' ? frontInk(p) : backInk(p));
/* la vista previa en el panel: los de línea con el color elegido (máscara), los emojis tal cual */
const decoIcon = (d, ink) => d.t === 'e'
  ? '<img src="' + decoUrl(d) + '" alt="" loading="lazy" decoding="async">'
  : '<i class="deco-m" style="--u:url(' + decoUrl(d) + ');background:' + (ink || 'currentColor') + '"></i>';
const DECO_TAB = { front:{ t:'l', c:'' }, back:{ t:'l', c:'' } };
function decoXY(p, side){
  if(side === 'front' && p.frontDecoX != null) return { x:p.frontDecoX, y:p.frontDecoY };
  return { x:50, y:100 * ({ top:.16, mid:.5, bottom:.84 }[frontDecoPosOf(p)]) };
}
async function decoReady(p){
  const a = p.frontDeco && decoEntry(p.frontDeco, decoInk(p, 'front')), b = p.backDeco && decoEntry(p.backDeco, decoInk(p, 'back'));
  await Promise.all([a && a.ready, b && b.ready]);
}
/* sitios de delante cogidos por las frases: el dibujo va a uno libre */
function frontUsados(p){
  const u = [], a = p.frontY < 50 ? 'top' : 'bottom', b = a === 'top' ? 'bottom' : 'top';
  if(p.frontText && p.frontText.trim()) u.push(a);
  if(p.frontText2 && p.frontText2.trim()) u.push(b);
  return u;
}
function frontDecoPosOf(p){
  const u = frontUsados(p), pos = p.frontDecoPos || 'bottom';
  return !u.includes(pos) ? pos : (u.includes('bottom') ? (u.includes('top') ? 'mid' : 'top') : 'bottom');
}
const twoOpen = { front:false, back:false };
function renderTwo(side){
  const box = document.getElementById(side + 'Two'), p = POSTERS[selected]; if(!box || !p) return;
  const k = side + 'Text2', val = p[k] || '';
  const abierto = twoOpen[side] || !!val;
  const donde = side === 'front' ? (p.frontY < 50 ? 'abajo' : 'arriba') : ((p.backZone === 'top') ? 'abajo' : 'arriba');
  box.innerHTML = abierto
    ? '<div class="two-row"><input class="txt-input" maxlength="' + (side === 'front' ? 42 : 90) + '" placeholder="Segunda frase, va ' + donde + '"><button type="button" class="two-x" aria-label="Quitar la segunda frase">✕</button></div>'
    : '<button type="button" class="two-add"><span class="es">+ Añadir otra frase</span><span class="en">+ Add another line</span></button>';
  const repinta = () => { txtRepaint(side); if(side === 'front') renderDeco('front'); };
  const add = box.querySelector('.two-add');
  if(add) add.onclick = () => { twoOpen[side] = true; renderTwo(side); box.querySelector('input').focus(); };
  const i = box.querySelector('input');
  if(i){
    i.value = val;
    i.addEventListener('input', () => { p[k] = i.value; repinta(); });
    box.querySelector('.two-x').onclick = () => { p[k] = ''; twoOpen[side] = false; renderTwo(side); repinta(); };
  }
}
const decoOpen = { front:false, back:false };
function txtRepaint(side){ const i = selected; if(side === 'front') applyFrontTexture(i); else applyBackText(i); }
function renderInk(side){
  const box = document.getElementById(side + 'Ink'), p = POSTERS[selected]; if(!box || !p) return;
  const cur = side === 'front' ? frontInk(p) : backInk(p), lista = INKS[side];
  box.innerHTML = '<span class="ink-lbl"><span class="es">Color</span><span class="en">Colour</span></span>'
    + lista.map(c => '<button type="button" class="ink' + (c === cur ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="Color ' + c + '"></button>').join('')
    + '<label class="ink ink-any' + (lista.includes(cur) ? '' : ' on') + '" title="Otro color"><input type="color" value="' + cur + '" aria-label="Otro color"></label>';
  const poner = c => {
    if(side === 'back' && inkLuma(c) > .72){ toast('Por detrás el fondo es plateado: elige un color más oscuro'); renderInk(side); return; }
    p[side + 'Color'] = c; mmEv('color', side + ' ' + c); renderInk(side); renderDeco(side); txtRepaint(side);
  };
  box.querySelectorAll('button.ink').forEach(b => b.onclick = () => poner(b.dataset.c));
  box.querySelector('input').addEventListener('change', e => poner(e.target.value));
}
/* ── 8-dic (Marc): SELECTOR DE COLOR PROPIO ──
   El «otro color» abría el selector del sistema: en Android es una ventana fea y distinta en cada móvil, en iPhone
   otra. Ahora sale el mismo en todos: hoja abajo en el móvil (ventanita en PC) con el cuadrado de tono/luz, la barra
   de colores, el código y los últimos usados. Por dentro sigue siendo el <input type="color"> de siempre: al aceptar
   se le pone el valor y se lanza su «change», así que lo de dentro (texto, dibujo, aviso del dorso) no cambia. */
const MMCP = (function(){
  const KEY = 'mmColoresRecientes';
  const hsv2hex = (h, s, v) => {
    const f = n => { const k = (n + h/60) % 6; return Math.round((v - v*s*Math.max(0, Math.min(k, 4 - k, 1))) * 255); };
    return '#' + [f(5), f(3), f(1)].map(x => x.toString(16).padStart(2, '0')).join('');
  };
  const hex2hsv = hex => {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if(!m) return { h:0, s:0, v:0 };
    const n = parseInt(m[1], 16), r = (n >> 16 & 255)/255, g = (n >> 8 & 255)/255, b = (n & 255)/255;
    const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b);
    let h = 0;
    if(d){ h = mx === r ? ((g - b)/d) % 6 : mx === g ? (b - r)/d + 2 : (r - g)/d + 4; h *= 60; if(h < 0) h += 360; }
    return { h, s: mx ? d/mx : 0, v: mx };
  };
  const recientes = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(x => /^#[0-9a-f]{6}$/i.test(x)).slice(0, 8) : []; } catch(_){ return []; } };
  const guardar = c => { try { localStorage.setItem(KEY, JSON.stringify([c].concat(recientes().filter(x => x.toLowerCase() !== c.toLowerCase())).slice(0, 8))); } catch(_){} };
  const BASE = ['#1a1a1a','#ffffff','#8a8a8a','#c2582c','#b8860b','#9b2335','#1f3a5f','#2e6b4f','#d4a5a5','#6b4f8a','#e8c547','#3fa7c9'];
  let el = null, input = null, cur = { h:0, s:0, v:0 };
  function build(){
    el = document.createElement('div'); el.className = 'mmcp'; el.hidden = true;
    el.innerHTML = '<div class="mmcp-card" role="dialog" aria-label="Elegir color">'
      + '<div class="mmcp-head"><b><span class="es">Elige un color</span><span class="en">Pick a colour</span></b><span class="mmcp-prev"></span></div>'
      + '<div class="mmcp-sv"><i class="mmcp-sv-dot"></i></div>'
      + '<div class="mmcp-hue"><i class="mmcp-hue-dot"></i></div>'
      + '<div class="mmcp-sw"></div>'
      + '<div class="mmcp-foot"><input class="mmcp-hex" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Código del color">'
      + '<button type="button" class="mmcp-no"><span class="es">Cancelar</span><span class="en">Cancel</span></button>'
      + '<button type="button" class="mmcp-ok"><span class="es">Usar color</span><span class="en">Use colour</span></button></div></div>';
    document.body.appendChild(el);
    const sv = el.querySelector('.mmcp-sv'), hue = el.querySelector('.mmcp-hue');
    const arrastre = (zona, fn) => {
      let id = null;
      const mover = e => { const r = zona.getBoundingClientRect(); fn(Math.max(0, Math.min(1, (e.clientX - r.left)/r.width)), Math.max(0, Math.min(1, (e.clientY - r.top)/r.height))); pintar(); };
      zona.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try{ zona.setPointerCapture(id); }catch(_){} mover(e); });
      zona.addEventListener('pointermove', e => { if(e.pointerId === id) mover(e); });
      ['pointerup','pointercancel'].forEach(t => zona.addEventListener(t, () => { id = null; }));
    };
    arrastre(sv, (x, y) => { cur.s = x; cur.v = 1 - y; });
    arrastre(hue, x => { cur.h = x * 359.9; });
    el.querySelector('.mmcp-hex').addEventListener('input', e => {
      let v = e.target.value.trim(); if(v[0] !== '#') v = '#' + v;
      if(/^#[0-9a-f]{6}$/i.test(v)){ cur = hex2hsv(v); pintar(true); }
    });
    el.querySelector('.mmcp-no').onclick = cerrar;
    el.querySelector('.mmcp-ok').onclick = () => {
      const c = hsv2hex(cur.h, cur.s, cur.v); guardar(c);
      const i = input; cerrar();
      if(i){ i.value = c; i.dispatchEvent(new Event('input', { bubbles:true })); i.dispatchEvent(new Event('change', { bubbles:true })); }
    };
    el.addEventListener('pointerdown', e => { if(e.target === el) cerrar(); });
    document.addEventListener('keydown', e => { if(e.key === 'Escape' && el && !el.hidden) cerrar(); });
  }
  function muestras(){
    const box = el.querySelector('.mmcp-sw'), rec = recientes();
    const fila = (lbl, lista) => lista.length ? '<p><span class="es">' + lbl[0] + '</span><span class="en">' + lbl[1] + '</span></p><div>'
      + lista.map(c => '<button type="button" style="background:' + c + '" data-c="' + c + '" aria-label="' + c + '"></button>').join('') + '</div>' : '';
    box.innerHTML = fila(['Últimos que has usado', 'Recently used'], rec) + fila(['Sugeridos', 'Suggested'], BASE);
    box.querySelectorAll('button').forEach(b => b.onclick = () => { cur = hex2hsv(b.dataset.c); pintar(); });
  }
  function pintar(desdeHex){
    const c = hsv2hex(cur.h, cur.s, cur.v);
    el.querySelector('.mmcp-sv').style.background = 'linear-gradient(to top,#000,transparent),linear-gradient(to right,#fff,' + hsv2hex(cur.h, 1, 1) + ')';
    const d = el.querySelector('.mmcp-sv-dot'); d.style.left = (cur.s*100) + '%'; d.style.top = ((1 - cur.v)*100) + '%'; d.style.background = c;
    const hd = el.querySelector('.mmcp-hue-dot'); hd.style.left = (cur.h/360*100) + '%'; hd.style.background = hsv2hex(cur.h, 1, 1);
    el.querySelector('.mmcp-prev').style.background = c;
    if(!desdeHex) el.querySelector('.mmcp-hex').value = c.toUpperCase();
  }
  function abrir(inp){
    if(!el) build();
    input = inp; cur = hex2hsv(inp.value || '#1a1a1a');
    muestras(); pintar(); el.hidden = false;
    requestAnimationFrame(() => el.classList.add('open'));
  }
  function cerrar(){ if(!el) return; el.classList.remove('open'); el.hidden = true; input = null; }
  /* cualquier «otro color» del editor abre este en vez del del sistema */
  document.addEventListener('click', e => {
    const lab = e.target.closest && e.target.closest('.ink-any'); if(!lab) return;
    const inp = lab.querySelector('input[type=color]'); if(!inp) return;
    e.preventDefault(); e.stopPropagation(); abrir(inp);
  }, true);
  return { abrir };
})();
function renderDeco(side){
  const box = document.getElementById(side + 'DecoBox'), p = POSTERS[selected]; if(!box || !p) return;
  if(!DIBUJOS.length){ box.hidden = true; return; }
  const k = side + 'Deco', cur = p[k] || '', d = decoDe(cur);
  const ink = decoInk(p, side);
  const tab = DECO_TAB[side];
  if(d && !tab.c){ tab.t = d.t; tab.c = d.c; }
  const temas = [...new Set(DIBUJOS.filter(x => x.t === tab.t).map(x => x.c))];
  if(!temas.includes(tab.c)) tab.c = temas[0];
  let h = '<button type="button" class="deco-toggle">' + (d ? '<span class="deco-ic">' + decoIcon(d, inkLuma(ink) > .9 ? '#999' : ink) + '</span>' + d.es : '<span class="es">Añadir un dibujo</span><span class="en">Add a drawing</span>') + '<i>' + (decoOpen[side] ? '−' : '+') + '</i></button>';
  if(decoOpen[side]){
    const est = [['l', 'Dibujos', 'Drawings'], ['e', 'Emojis', 'Emojis']];
    h += '<div class="deco-est" role="tablist">' + est.map(e => '<button type="button" role="tab" class="deco-est-b' + (tab.t === e[0] ? ' on' : '') + '" data-t="' + e[0] + '"><span class="es">' + e[1] + '</span><span class="en">' + e[2] + '</span></button>').join('') + '</div>';
    h += '<div class="deco-cats">' + temas.map(c => '<button type="button" class="deco-cat' + (c === tab.c ? ' on' : '') + '" data-c="' + c + '">' + c + '</button>').join('') + '</div>';
    h += '<div class="deco-grid' + (tab.t === 'e' ? ' emo' : '') + '"><button type="button" class="deco-b deco-none' + (cur ? '' : ' on') + '" data-d=""><span class="es">Sin dibujo</span><span class="en">None</span></button>'
      + DIBUJOS.filter(x => x.t === tab.t && x.c === tab.c).map(x => '<button type="button" class="deco-b' + (x.id === cur ? ' on' : '') + '" data-d="' + x.id + '" title="' + x.es + '" aria-label="' + x.es + '">' + decoIcon(x, x.t === 'e' ? null : '#1a1a1a') + '</button>').join('') + '</div>';
  }
  if(cur && d && d.t !== 'e'){
    h += '<div class="ink-row deco-ink"><span class="ink-lbl"><span class="es">Color del dibujo</span><span class="en">Drawing colour</span></span>'
      + INKS[side].map(c => '<button type="button" class="ink' + (c === ink ? ' on' : '') + '" data-c="' + c + '" style="background:' + c + '" aria-label="Color ' + c + '"></button>').join('')
      + '<label class="ink ink-any' + (INKS[side].includes(ink) ? '' : ' on') + '" title="Otro color"><input type="color" value="' + ink + '" aria-label="Otro color"></label></div>';
  }
  if(cur){
    h += '<div class="deco-ctrl">';
    if(side === 'front') h += '<div class="zone-tabs">' + [['top','Arriba','Top'],['mid','Centro','Middle'],['bottom','Abajo','Bottom']].map(z => '<button type="button" class="zone-tab' + (p.frontDecoX == null && frontDecoPosOf(p) === z[0] ? ' active' : '') + '" data-pos="' + z[0] + '"' + (frontUsados(p).includes(z[0]) ? ' disabled' : '') + '><span class="es">' + z[1] + '</span><span class="en">' + z[2] + '</span></button>').join('') + '</div>';
    const lim = side === 'front' ? [8, 45, p.frontDecoSize || 16] : [50, 100, p.backDecoSize || 90];
    h += '<label class="txt-size"><span class="es">Tamaño</span><span class="en">Size</span><input type="range" min="' + lim[0] + '" max="' + lim[1] + '" step="1" value="' + lim[2] + '"></label></div>';
    h += '<p class="txt-hint"><span class="es">Arrástralo sobre el cuadro para ponerlo donde quieras.' + (side === 'back' ? ' Evita el centro: ahí va el imán.' : '') + '</span><span class="en">Drag it on the print to place it anywhere.' + (side === 'back' ? ' Avoid the middle: the magnet goes there.' : '') + '</span></p>';
  }
  box.innerHTML = h;
  box.querySelector('.deco-toggle').onclick = () => { decoOpen[side] = !decoOpen[side]; renderDeco(side); };
  box.querySelectorAll('.deco-est-b').forEach(b => b.onclick = () => { tab.t = b.dataset.t; tab.c = ''; const t0 = DIBUJOS.find(x => x.t === tab.t); tab.c = t0 ? t0.c : ''; renderDeco(side); });
  box.querySelectorAll('.deco-cat').forEach(b => b.onclick = () => { tab.c = b.dataset.c; const sl = box.querySelector('.deco-cats').scrollLeft; renderDeco(side); const c2 = box.querySelector('.deco-cats'); if(c2) c2.scrollLeft = sl; });
  box.querySelectorAll('.deco-b').forEach(b => b.onclick = () => { p[k] = b.dataset.d; mmEv('dibujo', side + ' ' + b.dataset.d); decoOpen[side] = false; renderDeco(side); txtRepaint(side); });
  box.querySelectorAll('[data-pos]').forEach(b => b.onclick = () => { p.frontDecoPos = b.dataset.pos; p.frontDecoX = p.frontDecoY = null; renderDeco(side); txtRepaint(side); });
  const color = c => {
    if(side === 'back' && inkLuma(c) > .72){ toast('Por detrás el fondo es plateado: elige un color más oscuro'); renderDeco(side); return; }
    p[side + 'DecoColor'] = c; renderDeco(side); txtRepaint(side);
  };
  box.querySelectorAll('.deco-ink button.ink').forEach(b => b.onclick = () => color(b.dataset.c));
  const ci = box.querySelector('.deco-ink input'); if(ci) ci.addEventListener('change', e => color(e.target.value));
  const r = box.querySelector('.deco-ctrl input[type=range]');
  if(r){ r.addEventListener('input', () => { p[k + 'Size'] = +r.value; if(side === 'front') applyFrontRapido(selected); else txtRepaint(side); });
    r.addEventListener('change', () => txtRepaint(side)); }
}
function renderTxtExtras(){ ['front','back'].forEach(s => { renderInk(s); renderDeco(s); renderTwo(s); }); syncFrontZoneUI(); }

/* ═══════════ THUMBS ═══════════ */
const thumbsEl = document.getElementById('pvThumbs');
function renderThumbs(){
  try{ syncSuggest(); }catch(e){}     // al arrancar aún no existen WALLS: no pasa nada
  thumbsEl.innerHTML='';
  POSTERS.forEach((p,i)=>{
    const t = document.createElement('div');
    t.className = 'pv-thumb' + (isLand(p)?' landscape':'') + (i===selected && panelOpen ? ' active' : '') + (p.fuera ? ' fuera' : '');   // fuera = quitado del carrito, en gris unos minutos
    if(p.thumb){ t.style.backgroundImage = `url(${p.thumb})`; }
    else { t.innerHTML = '<span class="pv-thumb-cam">'+'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+'<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h2L8 5h8l1.5 2h2A1.5 1.5 0 0 1 21 8.5v9A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/>'+'<circle cx="12" cy="12.5" r="3.2"/></svg>'+'</span>'; }
    /* 3-nov (Aitor no encontraba cómo quitar un cuadro): en un conjunto la X de un hueco vacío quita el cuadro
       (se puede deshacer); con foto, quita solo la foto */
    if(POSTERS.length>1 && (!WALL || p.srcImg || !WALL.fridge)){
      const del = document.createElement('span');
      del.className='pv-thumb-del'; del.textContent='✕';
      del.title = WALL && p.srcImg ? 'Quitar la foto' : 'Quitar este cuadro';
      del.onclick = ev=>{ ev.stopPropagation(); if(WALL && p.srcImg) clearPosterPhoto(i); else removePoster(i); };
      t.appendChild(del);
    }
    t.onclick = ()=>{
      if(SWAP){ swapTo(i); return; }   // cambiando de sitio: la miniatura también vale
      if(!p.srcImg){ selectPoster(i); pickMode='replace'; fileInput.click(); return; }
      selectPoster(i); openPanel();
    };
    thumbsEl.appendChild(t);
  });
  if(WALL) return;
  const add = document.createElement('div');
  add.className='pv-add-thumb';
  add.innerHTML = '+<small>Añadir</small>';
  add.onclick = ()=>{ pickMode='add'; fileInput.click(); };
  thumbsEl.appendChild(add);
}

function removePoster(i){
  _userEdited = true;
  if(WALL && WALL.fridge){ clearPosterPhoto(i); return; }   // conjuntos de nevera: el hueco se queda, se va la foto
  if(POSTERS.length<=1){ if(POSTERS[i] && POSTERS[i].srcImg) clearPosterPhoto(i); return; }
  pushUndo();
  if(WALL){ removeWallPiece(i); toast('Cuadro quitado del conjunto · puedes deshacerlo'); return; }
  group.remove(POSTERS[i].rig);
  POSTERS.splice(i,1);
  if(selected>=POSTERS.length) selected=POSTERS.length-1;
  closePanel();
  layout(); renderThumbs(); syncConfigUI(); updateTotal();
  dirty3D = true;
}

/* ═══════════ DESHACER + APLICAR A TODAS (3-nov, Aitor) ═══════════
   Cada cambio de formato/talla de una pieza y cada pieza quitada guarda el estado (conjunto, piezas y su
   formato/talla/orientación). Deshacer lo recupera: las piezas quitadas no se destruyen, solo salen de la
   escena, así vuelven con su foto. */
const UNDO = [];
function snapState(){
  return { wall: WALL, posters: POSTERS.slice(), selected,
           st: POSTERS.map(p => ({ ptype:p.ptype, format:p.format, sizeKey:p.sizeKey, orient:p.orient })) };
}
function pushUndo(){ UNDO.push(snapState()); if(UNDO.length > 30) UNDO.shift(); syncUndo(); }
function syncUndo(){
  ['edpUndo','pvUndo'].forEach(id => { const b = document.getElementById(id); if(b) b.hidden = !UNDO.length; });
}
function undo(){
  mmEv('deshacer');
  const s = UNDO.pop(); if(!s){ syncUndo(); return; }
  POSTERS.forEach(p => { if(!s.posters.includes(p)) group.remove(p.rig); });
  s.posters.forEach(p => { if(!POSTERS.includes(p)) group.add(p.rig); });
  POSTERS.splice(0, POSTERS.length, ...s.posters);
  WALL = s.wall;
  editorRootEl.classList.toggle('ed-wall', !!WALL);
  s.posters.forEach((p, i) => {
    const t = s.st[i], f = FORMATS[t.format];
    if(t.ptype === 'metal' && f && (p.format !== t.format || p.sizeKey !== t.sizeKey)){
      const sz = f.sizes.find(x => x.k === t.sizeKey); if(sz) applyProductSize(p, sz, t.format);
    }
    if(p.orient !== t.orient) setOrientation(p, t.orient);
  });
  selected = Math.max(0, Math.min(s.selected, POSTERS.length - 1));
  hideApplyAll();
  layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar(); applySelection();
  dirty3D = true; _userEdited = true; scheduleSave();
  syncUndo();
  toast('Deshecho');
}
/* conjunto «a medida»: copia del que había con estas piezas, recolocadas desde 0,0 */
function customWall(pieces){
  const x0 = Math.min(...pieces.map(p => p.x)), y0 = Math.min(...pieces.map(p => p.y));
  pieces.forEach(p => { p.x = Math.round((p.x - x0)*100)/100; p.y = Math.round((p.y - y0)*100)/100; });
  const w = Object.assign({}, WALL, { pieces, n: pieces.length, custom: true,
    width: Math.round(Math.max(...pieces.map(p => p.x + p.w))*10)/10, height: Math.round(Math.max(...pieces.map(p => p.y + p.h))*10)/10 });
  delete w.base; delete w.vk; delete w.origen;
  if(w.mixta && wallSizeKeys(w).length) delete w.mixta;
  return w;
}
/* 24-dic (Aitor): al girar un cuadro del conjunto, o cambiarle a él solo el formato o la talla, el conjunto seguía creyendo
   que era como al principio: las fotos se tapaban unas a otras, la imagen de la pared del pedido salía recortada y al
   volver del pago se perdía el giro (pedido #1010). Ahora el conjunto se rehace con lo que hay de verdad en cada hueco y
   los demás se apartan lo justo. Se calcula siempre desde la composición de partida (.origen): si se deshace el giro a
   mano, vuelve a quedar exactamente igual. Devuelve true si ha cambiado algo. */
function ajustarConjunto(){
  if(!WALL || !WALL.pieces || POSTERS.length !== WALL.pieces.length) return false;
  const pone = p => { const d = sizeOf(p).d, h = isLand(p);
    return { format: p.ptype === 'nevera' ? 'iman' : p.format, size: p.sizeKey, orient: h ? 'h' : 'v', w: h ? d[1] : d[0], h: h ? d[0] : d[1] }; };
  const igual = w => w.pieces.every((pc, i) => pc.format === hay[i].format && pc.size === hay[i].size && (pc.orient === 'h') === (hay[i].orient === 'h'));
  const hay = POSTERS.map(pone);
  if(igual(WALL)) return false;
  const de = WALL.custom && !WALL.vk && WALL.origen ? WALL.origen : WALL;
  if(igual(de)){ WALL = de; return true; }
  const g = de.gap || (de.fridge ? 1.5 : 3);
  let pos;
  if(window.MOMENTURIES_recolocar) pos = window.MOMENTURIES_recolocar(de, de.pieces.map((pc, i) => ({ pc, w:hay[i].w, h:hay[i].h })), g);
  else {   // paredes.js antiguo en la caché: como «Aplicar a todas», los centros se separan lo que crece el que más
    let rx = 1, ry = 1;
    de.pieces.forEach((pc, i) => { rx = Math.max(rx, (hay[i].w + g)/(pc.w + g)); ry = Math.max(ry, (hay[i].h + g)/(pc.h + g)); });
    pos = de.pieces.map((pc, i) => ({ x:(pc.x + pc.w/2)*rx - hay[i].w/2, y:(pc.y + pc.h/2)*ry - hay[i].h/2 }));
  }
  const mixto = wallMixed(de);
  WALL = customWall(hay.map((q, i) => Object.assign(q, pos[i])));
  WALL.origen = de;
  /* de una sola talla y ahora con uno distinto: no es de los que ya nacen mezclando tallas (esos no cambian de formato) */
  if(!WALL.fridge && !mixto && !wallSizeKeys(WALL).length) WALL.mixta = true;
  return true;
}
/* tras girar o cambiar un cuadro: si hay conjunto, se recoloca, y siempre se guarda */
function trasCambiarCuadro(){
  if(ajustarConjunto()){ layout(); syncWallBar(); }
  _userEdited = true; scheduleSave();
}
function removeWallPiece(i){
  mmEv('quitar_cuadro');
  const pcs = WALL.pieces.filter((_, k) => k !== i).map(pc => Object.assign({}, pc));
  group.remove(POSTERS[i].rig);
  POSTERS.splice(i, 1);
  WALL = customWall(pcs);
  if(selected >= POSTERS.length) selected = POSTERS.length - 1;
  closePanel(); layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar();
  dirty3D = true; scheduleSave();
}
/* tras cambiar formato o talla de UNA pieza (habiendo más): «Aplicar a los N» + «Deshacer» */
function offerApplyAll(p){
  const box = document.getElementById('applyAll'), go = document.getElementById('applyAllGo');
  if(!box || !go) return;
  const otras = POSTERS.filter(q => q !== p && q.ptype === 'metal');
  if(!otras.length || p.ptype !== 'metal' || (WALL && WALL.fridge)){ hideApplyAll(); return; }
  const f = FORMATS[p.format], d = sizeOf(p).d;
  go.innerHTML = '<span class="es">Aplicar ' + f.es.toLowerCase() + ' ' + cm(d[0]) + '×' + cm(d[1]) + ' a los ' + POSTERS.length + '</span>'
               + '<span class="en">Apply to all ' + POSTERS.length + '</span>';
  go.onclick = () => applyToAll(p);
  box.hidden = false;
}
function hideApplyAll(){ const b = document.getElementById('applyAll'); if(b) b.hidden = true; }
function applyToAll(p){
  mmEv('aplicar_todas', p.format + ' ' + p.sizeKey);
  pushUndo();
  const f = FORMATS[p.format], k = p.sizeKey, sz = f.sizes.find(x => x.k === k);
  if(WALL && !WALL.fridge){
    /* todas las piezas a la misma forma y medida, cada una con su orientación (24-dic: antes volvían a la del conjunto
       y, si venía de tener tallas distintas, quedaban demasiado separadas) */
    POSTERS.forEach(q => applyProductSize(q, sz, p.format));
    ajustarConjunto();
  } else {
    POSTERS.forEach(q => { if(q !== p && q.ptype === 'metal') applyProductSize(q, pickSize(f.sizes, k), p.format); });
  }
  hideApplyAll();
  layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar(); applySelection();
  dirty3D = true; scheduleSave();
  toast('Aplicado a los ' + POSTERS.length + ' cuadros · puedes deshacerlo');
}

/* ═══════════ DISEÑO PERSONALIZADO DESDE EL EDITOR (3-nov) ═══════════
   Se guarda lo que hay, se abre la página del diseño con el producto de esta página marcado y, al terminarlo,
   vuelve aquí con ?foto=1&anadir=1: se recupera lo guardado y el diseño entra como una pieza más. */
const DISENOS = [
  ['cielo','Cielo con paisaje','cielo-paisaje','tema=cumbres&'], ['cielo','El cielo de vuestra noche'], ['luna','La Luna de vuestra noche'], ['cielo-mapa','Cielo y mapa'],
  ['dos-cielos','Dos cielos, una historia'], ['mapa','Vuestro lugar en el mapa'], ['viaje','Cartel de viaje'],
  ['mapa-viajes','Mapa de viajes'], ['lunas','Las lunas de un mes'], ['constelacion','Vuestra constelación'],
  ['coordenadas','Coordenadas'], ['onda','La onda de vuestra voz'] ];
function openDisenoModal(){
  const g = document.getElementById('disenoGrid');
  if(!g.children.length) g.innerHTML = DISENOS.map(d => '<button type="button" class="dz-card" data-d="' + d[0] + '" data-q="' + (d[3] || '') + '"><img src="galeria/img/muestra-' + (d[2] || d[0]) + '.jpg" alt="" loading="lazy" width="300" height="400"><b>' + d[1] + '</b></button>').join('');
  document.getElementById('disenoModal').classList.add('open');
}
document.getElementById('btnDiseno').addEventListener('click', openDisenoModal);
document.getElementById('disenoClose').addEventListener('click', () => document.getElementById('disenoModal').classList.remove('open'));
document.getElementById('disenoGrid').addEventListener('click', async e => {
  const b = e.target.closest('.dz-card'); if(!b) return;
  mmEv('diseno', b.dataset.d);
  b.classList.add('loading');
  try{ await saveDesign(); }catch(_){}
  const aqui = (location.pathname.split('/').pop() || 'cuadro.html');
  location.href = b.dataset.d + '.html?' + b.dataset.q + 'para=' + encodeURIComponent(/^(cuadro|sobremesa|iman)\.html$/.test(aqui) ? aqui : 'cuadro.html') + '&anadir=1';
});

/* ═══════════ PANEL DEL PÓSTER ═══════════ */
const panelEl = document.getElementById('edPanel');
/* 8-dic (Marc): al tocar la foto, el panel se abre bajo el dedo y el «clic» del mismo toque caía en el botón que
   aparecía justo ahí. Lo que llegue al panel en el primer medio segundo tras abrirlo no cuenta. */
let _panelAbierto = 0;
['click','pointerup'].forEach(ev => document.getElementById('edPanel').addEventListener(ev, e => {
  if(performance.now() - _panelAbierto < 450){ e.preventDefault(); e.stopPropagation(); }
}, true));
function openPanel(){ hideApplyAll();
  panelOpen = true; panelEl.classList.add('open'); stage.classList.add('panel-open');
  _panelAbierto = performance.now();
  syncConfigUI(); renderThumbs(); applySelection(); layout();
}
function closePanel(){ hideApplyAll();
  if(!panelOpen) return;
  panelOpen = false; panelEl.classList.remove('open'); stage.classList.remove('panel-open');
  FACE_BACK = false; syncFaceTabs(); zoomForBack(false);
  flipToFace(restRy()); tRx = restRx();
  renderThumbs(); applySelection(); layout();
}
document.getElementById('edpClose').addEventListener('click', closePanel);
document.getElementById('edpDelete').addEventListener('click', ()=>removePoster(selected));
document.getElementById('edpUndo').addEventListener('click', undo);
document.getElementById('pvUndo').addEventListener('click', undo);
document.getElementById('applyAllUndo').addEventListener('click', undo);

/* ═══════════ CHECKOUT REAL: Shopify (Storefront API) + Cloudinary (subida de la foto final) ═══════════
   "Añadir al carrito" abre siempre el panel lateral (resumen, correo y dirección). Mientras
   SHOPIFY_DOMAIN/STOREFRONT_TOKEN estén vacíos, el botón del panel solo enseña cómo quedaría el
   pedido. En cuanto se rellenen aquí (y los variantId de cada talla, más abajo en PRODUCTS)
   crea un carrito real y manda al pago de Shopify con el correo y la dirección ya puestos. */
const SHOPIFY = {
  domain: '',              // 'tu-tienda.myshopify.com'
  storefrontToken: '',     // Admin → Apps → Desarrollar apps → tu app → Storefront API → Instalar → token
};
const CLOUDINARY = {
  cloudName: '',           // cloudinary.com, plan gratis
  uploadPreset: '',        // Settings → Upload → Add upload preset → Signing Mode: Unsigned
};
const PRINT_DPI = 300;     // resolución de la foto que se manda a producción (no la del visor 3D)
const BLEED_MM = 2;        // sangrado por lado para sublimar: el archivo sigue 2 mm más allá del corte (6-nov, antes 3)
const MAX_CANVAS_PX = 16.7e6;  // Safari en iPhone no pinta lienzos de más de 16,77 Mpx
const MAX_ORIGINAL_PX = 16e6, MAX_ORIGINAL_BYTES = 19*1024*1024;  // la tienda admite 20 Mpx y 20 MB por imagen

function printDimsPx(p){
  const d = sizeOf(p).d, shortCm = Math.min(d[0], d[1]), longCm = Math.max(d[0], d[1]);
  const shortPx = Math.round(shortCm / 2.54 * PRINT_DPI), longPx = Math.round(longCm / 2.54 * PRINT_DPI);
  return isLand(p) ? {W:longPx, H:shortPx} : {W:shortPx, H:longPx};
}

/* aviso (no bloqueante) si la foto del cliente no llega a los píxeles del tamaño elegido:
   compara el recorte real (cropWindow, ya tiene en cuenta el zoom) contra el objetivo a PRINT_DPI */
function photoIsLowRes(p){
  return !!p.srcImg && photoQuality(p) < 0.92;
}
/* 9-nov: cuánto llega la foto a los píxeles que pide el tamaño (1 = 300 ppp o más; 0,5 = 150 ppp).
   Las que no llegan a 300 ppp se amplían con IA al imprimir (/imprimir del Vestuario), así que una foto
   normal de WhatsApp (~170 ppp en un 18×24) sale bien y no se asusta a nadie. Solo por debajo de
   LOWRES_MALA (~100 ppp: capturas, fotos minúsculas) no hay ampliación que la salve: se avisa en rojo
   y el primer «Añadir al carrito» lleva al aviso en vez de pasar al pago. Entre medias, una línea suave. */
function photoQuality(p){
  if(!p || !p.srcImg) return 1;
  const {W,H} = printDimsPx(p);
  const cw = cropWindow(p, W, H);
  return Math.min(cw.sw / W, cw.sh / H);
}
const LOWRES_MALA = 0.25;   // 9-nov (Marc): aviso solo con fotos muy muy pequeñas (< 75 ppp a su tamaño)
/* 10-nov (Marc): alerta amarilla en las que se retocan antes de imprimir (desde el 11-nov, las que no llegan a 250 ppp a su tamaño): encuadre y carrito.
   Texto en positivo («Retoque profesional incluido») para no perder la compra; el «?» explica que puede cambiar algún detalle. */
const MEJORA_IA = 250 / PRINT_DPI;   // 11-nov (Marc): 250 ppp mínimo, el mismo límite que el Vestuario (antes 0,98 ≈ 294 ppp)
function mejoraDe(p){ if(!p || !p.srcImg) return null; const q = photoQuality(p); return q < LOWRES_MALA ? 'mala' : q < MEJORA_IA ? 'ia' : null; }
function avisoIA(p){
  const m = mejoraDe(p); if(!m) return '';
  const mas = m === 'mala'
    ? ['La retocamos para que salga lo mejor posible, pero en un tamaño menor quedaría más nítida.', "We retouch it to look its best, but a smaller size would be sharper."]
    : ['Tiene poca resolución para este tamaño. La retocamos antes de imprimir para que salga nítida; algún detalle puede cambiar un poco.', "It's low resolution for this size. We retouch it before printing so it comes out sharp; a detail may change slightly."];
  const q = `<button type="button" class="ia-q" aria-label="Qué significa">?</button><span class="ia-mas" hidden><span class="es">${mas[0]}</span><span class="en">${mas[1]}</span></span>`;
  if(m === 'mala') return `<span class="ia-aviso mala"><span class="es">Foto pequeña para este tamaño</span><span class="en">Small photo for this size</span>${q}</span>`;
  return `<span class="ia-aviso"><span class="es">✨ Retoque incluido</span><span class="en">✨ Retouch included</span>${q}</span>`;
}
function updateCropQuality(){
  const el = document.getElementById('cropQuality'); if(!el) return;
  el.hidden = true; return;   // 10-nov (Marc): el aviso de retoque sale solo en el carrito, para no cortar el flujo al subir la foto
  const p = POSTERS[selected];
  const m = mejoraDe(p);
  if(!m){ el.hidden = true; return; }
  const d = sizeOf(p).d, med = (isLand(p) ? [d[1],d[0]] : d).map(cm).join('×');
  el.hidden = false; el.classList.toggle('mala', m === 'mala');
  if(m === 'ia'){
    el.innerHTML = `<span class="es"><b>✨ Retoque profesional incluido.</b> Antes de imprimirla, nuestro equipo de fotografía prepara esta foto para que salga nítida a ${med} cm. No tienes que hacer nada.</span><span class="en"><b>✨ Professional retouch included.</b> Before printing, our photo team prepares this photo so it prints sharp at ${med} cm. Nothing to do on your side.</span> <button type="button" class="ia-q" aria-label="Qué significa">?</button><span class="ia-mas" hidden><span class="es">Esta foto no tiene toda la resolución que pide este tamaño. Antes de imprimirla, nuestro equipo de fotografía la mejora con herramientas profesionales para que salga nítida; puede cambiar algún detalle mínimo.</span><span class="en">This photo doesn't have all the resolution this size needs. Before printing, our photo team enhances it with professional tools so it prints sharp; some tiny detail may change.</span></span>`;
    return;
  }
  el.innerHTML = `<span class="es"><b>Esta foto es pequeña para ${med} cm.</b> La retocamos igualmente para que salga lo mejor posible. Si tienes la original o eliges un tamaño menor, quedará aún más nítida.</span><span class="en"><b>This photo is small for ${med} cm.</b> We'll still retouch it to look its best. The original photo or a smaller size will be even sharper.</span>`;
}

function canvasToBlob(c, quality){
  return new Promise(res => c.toBlob(res, 'image/jpeg', quality||0.92));
}

async function uploadToCloudinary(blob, filename){
  if(!CLOUDINARY.cloudName || !CLOUDINARY.uploadPreset) throw new Error('Cloudinary no configurado');
  const fd = new FormData();
  fd.append('file', blob, filename);
  fd.append('upload_preset', CLOUDINARY.uploadPreset);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY.cloudName}/image/upload`, {method:'POST', body:fd});
  if(!r.ok) throw new Error('Fallo al subir la imagen a Cloudinary');
  const j = await r.json();
  return j.secure_url;
}

/* 24-nov: un corte de la conexión del móvil no puede tumbar el pago: cada archivo se reintenta hasta 2 veces. El aviso
   de «demasiadas subidas» del servidor no se reintenta (no serviría) */
/* 22-dic: deja constancia de un fallo o de un paso del pago (seguimiento.js). Nunca para lo que se está haciendo */
function registra(k, m){ try{ if(window.mmRegistra) mmRegistra(k, m); }catch(e){} }
/* 23-dic: como mucho 4 subidas a la vez. Con una pared de 12 salían todas de golpe y el servidor devolvía error */
const SUBE = { n:0, cola:[] };
async function conTurno(fn){
  if(SUBE.n >= 4) await new Promise(res => SUBE.cola.push(res)); else SUBE.n++;
  try{ return await fn(); }
  finally{ const sig = SUBE.cola.shift(); if(sig) sig(); else SUBE.n--; }
}
async function subirArchivo(blob, filename){
  for(let n = 0; ; n++){
    try{ return await conTurno(() => uploadToCloudinary(blob, filename)); }
    catch(e){
      if(n >= 2 || /Demasiadas|pesa demasiado|Solo im/.test(e.message || '')){
        registra('subida', filename.split('-')[0] + ' (' + Math.round(blob.size / 1024) + ' KB): ' + e.message); throw e;
      }
      await new Promise(res => setTimeout(res, 600 * (n + 1)));
    }
  }
}

/* Archivo para sublimar: la medida final más BLEED_MM por lado. El corte (justo lo que vio el
   cliente, con su frase y su fecha) va en el centro. El sangrado se rellena con la parte de la
   foto que quedó fuera del recorte y, donde ya no hay más foto, con el borde reflejado: nunca blanco.
   En las medidas grandes baja un poco de PRINT_DPI si hace falta para no pasar de MAX_CANVAS_PX. */
function buildPrintCanvas(p){
  const {W:w0, H:h0} = printDimsPx(p);
  const b0 = Math.round(BLEED_MM / 25.4 * PRINT_DPI);
  const k = Math.min(1, Math.sqrt(MAX_CANVAS_PX / ((w0 + 2*b0) * (h0 + 2*b0))));
  const W = Math.round(w0*k), H = Math.round(h0*k), b = Math.round(b0*k);
  const corte = buildFrontCanvas(p, W, H);
  const c = document.createElement('canvas'); c.width = W + 2*b; c.height = H + 2*b;
  const x = c.getContext('2d');
  // 1) base: los últimos BLEED_MM del corte reflejados hacia fuera, como un espejo (y las esquinas)
  const espejo = (tx, ty, sx, sy, srcX, srcY, w, h, dx, dy) => {
    x.save(); x.translate(tx, ty); x.scale(sx, sy); x.drawImage(corte, srcX, srcY, w, h, dx, dy, w, h); x.restore();
  };
  espejo(b, b,      1, -1, 0, 0,   W, b, 0, 0);     // arriba
  espejo(b, H+b,    1, -1, 0, H-b, W, b, 0, -b);    // abajo
  espejo(b, b,     -1,  1, 0, 0,   b, H, 0, 0);     // izquierda
  espejo(W+b, b,   -1,  1, W-b, 0, b, H, -b, 0);    // derecha
  espejo(b, b,     -1, -1, 0, 0,     b, b, 0, 0);   // esquinas
  espejo(W+b, b,   -1, -1, W-b, 0,   b, b, -b, 0);
  espejo(b, H+b,   -1, -1, 0, H-b,   b, b, 0, -b);
  espejo(W+b, H+b, -1, -1, W-b, H-b, b, b, -b, -b);
  // 2) encima, la foto de verdad que hay alrededor del recorte, hasta donde llegue
  if(p.srcImg){
    const img = p.srcImg, cw = cropWindow(p, W, H), s = cw.sw / W;
    const sx0 = Math.max(0, cw.sx - b*s), sy0 = Math.max(0, cw.sy - b*s);
    const sx1 = Math.min(img.naturalWidth, cw.sx + cw.sw + b*s), sy1 = Math.min(img.naturalHeight, cw.sy + cw.sh + b*s);
    x.drawImage(img, sx0, sy0, sx1-sx0, sy1-sy0, b + (sx0-cw.sx)/s, b + (sy0-cw.sy)/s, (sx1-sx0)/s, (sy1-sy0)/s);
  }
  // 3) el corte tal cual, en el centro
  x.drawImage(corte, b, b);
  corte.width = corte.height = 0;   // libera memoria en el móvil
  return {canvas:c, dpi:Math.round(PRINT_DPI*k), cm:[(W+2*b)/(PRINT_DPI*k)*2.54, (H+2*b)/(PRINT_DPI*k)*2.54]};
}

/* escribe los ppp en la cabecera JFIF del JPG: sin ellos, el programa de impresión lo abre
   a 72 ppp y con un tamaño que no es. El lienzo del navegador no los pone. */
async function jpgConDpi(blob, dpi){
  const u = new Uint8Array(await blob.arrayBuffer());
  if(u[0] !== 0xFF || u[1] !== 0xD8) return blob;
  const jfif = u[2] === 0xFF && u[3] === 0xE0 && String.fromCharCode(u[6], u[7], u[8], u[9]) === 'JFIF';
  const app0 = [0xFF,0xE0, 0,16, 0x4A,0x46,0x49,0x46,0, 1,1, 1, dpi>>8,dpi&255, dpi>>8,dpi&255, 0,0];
  if(jfif){ u[13] = 1; u[14] = dpi>>8; u[15] = dpi&255; u[16] = dpi>>8; u[17] = dpi&255; return new Blob([u], {type:'image/jpeg'}); }
  return new Blob([u.subarray(0,2), new Uint8Array(app0), u.subarray(2)], {type:'image/jpeg'});
}

/* lo mismo para el PNG del dorso: chunk pHYs (píxeles por metro) justo después del IHDR */
const CRC_T = (() => { const t = new Uint32Array(256); for(let n = 0; n < 256; n++){ let c = n; for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
async function pngConDpi(blob, dpi){
  const u = new Uint8Array(await blob.arrayBuffer());
  if(u[1] !== 0x50 || u[2] !== 0x4E || u[3] !== 0x47) return blob;
  const ppm = Math.round(dpi / 0.0254), ch = new Uint8Array(21), dv = new DataView(ch.buffer);
  dv.setUint32(0, 9); ch.set([0x70,0x48,0x59,0x73], 4); dv.setUint32(8, ppm); dv.setUint32(12, ppm); ch[16] = 1;
  let c = 0xFFFFFFFF; for(let i = 4; i < 17; i++) c = CRC_T[(c ^ ch[i]) & 255] ^ (c >>> 8);
  dv.setUint32(17, (c ^ 0xFFFFFFFF) >>> 0);
  return new Blob([u.subarray(0, 33), ch, u.subarray(33)], {type:'image/png'});
}

/* la foto original del cliente, para poder rehacer el recorte sin pedírsela otra vez.
   Si es HEIC, pesa más de lo que admite la tienda o pasa de MAX_ORIGINAL_PX, va en JPG
   a la mayor resolución que cabe */
async function originalBlob(p){
  const f = p.file, img = p.srcImg;
  const px = img.naturalWidth * img.naturalHeight;
  if(f && /^image\/(jpeg|png|webp)$/.test(f.type) && f.size <= MAX_ORIGINAL_BYTES && px <= MAX_ORIGINAL_PX) return f;
  const k = Math.min(1, Math.sqrt(MAX_ORIGINAL_PX / px));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth*k); c.height = Math.round(img.naturalHeight*k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return canvasToBlob(c, 0.95);
}

/* 21-nov (Marc: «que empiecen a cargarse una vez se suben»): la foto original del cliente no depende del recorte ni
   de las frases, así que se sube nada más ponerla (en un rato libre) y al pagar ya está. Una vez por foto: si la cambia,
   la nueva es otra imagen y se sube la nueva. Si falla, se reintenta al pagar. */
const ORIG_CACHE = new WeakMap();
function subirOriginal(p){
  const img = p.srcImg;
  if(!img) return Promise.resolve(null);
  let pr = ORIG_CACHE.get(img);
  if(!pr){
    pr = originalBlob(p).then(orig => subirArchivo(orig, `original-${Date.now()}.${orig.type === 'image/png' ? 'png' : orig.type === 'image/webp' ? 'webp' : 'jpg'}`));
    pr.catch(() => { if(ORIG_CACHE.get(img) === pr) ORIG_CACHE.delete(img); });
    ORIG_CACHE.set(img, pr);
  }
  return pr;
}
function adelantarOriginal(p){
  if(!(SHOPIFY.domain && SHOPIFY.storefrontToken) || _restoring || (window.MOMENTURIES_EDITOR||{}).vista) return;
  const ir = () => { if(POSTERS.indexOf(p) >= 0 && p.srcImg) subirOriginal(p).catch(e => console.warn('[Momenturies] Original en segundo plano:', e.message)); };
  if(window.requestIdleCallback) requestIdleCallback(ir, {timeout:4000}); else setTimeout(ir, 1500);
}

/* imágenes finales de impresión (a PRINT_DPI, no al tamaño reducido del visor 3D), la original
   y la dedicatoria, subidas a la vez */
/* 21-nov: separado en dos (pintar / subir) para que, con varios cuadros, el siguiente se pinte mientras el anterior
   sube. Pintar va de uno en uno (memoria del móvil); las subidas se solapan. */
async function uploadPosterArt(p){ return subirPosterArt(await renderPosterArt(p), p); }
async function renderPosterArt(p){
  await decoReady(p);
  const t = Date.now();
  const print = buildPrintCanvas(p);
  const frontBlob = await jpgConDpi(await canvasToBlob(print.canvas, 0.98), print.dpi);
  print.canvas.width = print.canvas.height = 0;   // libera memoria en el móvil antes del siguiente
  const {W,H} = printDimsPx(p);
  /* 6-nov: el recorte = el mismo archivo de impresión (medida + sangrado) pero solo la foto, sin frases,
     fecha ni dibujos, por si hay que rehacer el texto.
     21-nov: si el cuadro no lleva frase, fecha ni dibujo, el recorte saldría idéntico al de impresión: no se pinta
     ni se sube otra vez, y _foto_recorte lleva el mismo archivo */
  const sinExtras = !p.frontText && !p.frontText2 && !p.frontDate && !p.frontDeco;
  let cropBlob = null;
  if(!sinExtras){
    const rec = buildPrintCanvas(Object.assign({}, p, {frontText:'', frontText2:'', frontDate:'', frontDeco:null}));
    cropBlob = await jpgConDpi(await canvasToBlob(rec.canvas, 0.98), rec.dpi);
    rec.canvas.width = rec.canvas.height = 0;
  }
  /* 6-nov: el dorso va en PNG transparente a la medida final exacta (sin sangrado). Antes era JPG
     y lo transparente salía NEGRO */
  const backCanvas = buildBackCanvas(p, W, H);
  const backBlob = backCanvas ? await pngConDpi(await new Promise(res => backCanvas.toBlob(res, 'image/png')), PRINT_DPI) : null;
  return {t, print:{dpi:print.dpi, cm:print.cm}, W, H, frontBlob, cropBlob, backBlob, sinExtras};
}
async function subirPosterArt({t, print, W, H, frontBlob, cropBlob, backBlob, sinExtras}, p){
  const subeFrente = subirArchivo(frontBlob, `impresion-${t}.jpg`);
  const [frontUrl, backUrl, originalUrl, cropUrl] = await Promise.all([
    subeFrente,
    backBlob ? subirArchivo(backBlob, `dedicatoria-${t}.png`) : null,
    // la original es un extra: si no sube, el pedido sigue con el archivo de impresión. Suele estar ya subida (subirOriginal)
    subirOriginal(p).catch(e => { console.warn('[Momenturies] Original sin subir:', e.message); return null; }),
    sinExtras ? subeFrente : subirArchivo(cropBlob, `recorte-${t}.jpg`).catch(e => { console.warn('[Momenturies] Recorte sin subir:', e.message); return null; }),
  ]);
  const cmTxt = a => a.map(n => n.toFixed(1).replace('.', ',')).join('×');
  const medida = `${cmTxt(print.cm)} cm (con ${BLEED_MM} mm de sangrado) a ${print.dpi} ppp`
    + (backBlob ? ` · dorso ${cmTxt([W/PRINT_DPI*2.54, H/PRINT_DPI*2.54])} cm exactos, PNG sin fondo, a ${PRINT_DPI} ppp` : '');
  return {frontUrl, backUrl, originalUrl, cropUrl, medida};
}

/* 16-nov (Marc): con un conjunto puesto, una imagen de SU pared (sus fotos colocadas a escala, con frases y
   todo) para el correo de después de la compra (Klaviyo P1 lee la propiedad _pared_imagen del pedido).
   Plana y a escala, no una captura del 3D: sale igual en cualquier móvil y no depende de dónde esté la cámara. */
async function wallImageBlob(){
  if(!(WALL && WALL.pieces && WALL.pieces.length > 1)) return null;
  const pcs = WALL.pieces.map((pc, i) => ({pc, p: POSTERS[i]})).filter(o => o.p && o.p.srcImg && cuenta(o.p));
  if(pcs.length < 2) return null;
  await Promise.all(pcs.map(o => decoReady(o.p).catch(() => {})));
  const W = 1200, M = 90;   // ancho del correo a 2x y aire alrededor
  const k = (W - 2*M) / WALL.width;
  const H = Math.round(Math.min(WALL.height*k + 2*M, 1600));
  const kk = Math.min(k, (H - 2*M) / WALL.height);   // si es muy alta, encoge para caber
  const ox = (W - WALL.width*kk) / 2, oy = (H - WALL.height*kk) / 2;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = WALL.fridge ? '#e9ecee' : '#efe9e1'; x.fillRect(0, 0, W, H);
  for(const {pc, p} of pcs){
    const px = Math.round(ox + pc.x*kk), py = Math.round(oy + pc.y*kk);
    const pw = Math.round(pc.w*kk), ph = Math.round(pc.h*kk);
    x.save();
    x.shadowColor = 'rgba(40,30,20,.28)'; x.shadowBlur = 18; x.shadowOffsetY = 8;
    x.fillStyle = '#fff'; x.fillRect(px, py, pw, ph);
    x.restore();
    const f = buildFrontCanvas(p, pw*2, ph*2);   // a 2x y reducido: las frases salen finas
    x.drawImage(f, px, py, pw, ph);
    f.width = f.height = 0;
    x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1; x.strokeRect(px + .5, py + .5, pw - 1, ph - 1);   // canto del aluminio
  }
  const blob = await canvasToBlob(c, 0.86);
  c.width = c.height = 0;
  return blob;
}

/* 6-nov: los archivos de impresión se preparan y suben EN SEGUNDO PLANO al abrir el carrito, uno detrás
   de otro, y «Finalizar compra» reutiliza lo ya subido. Antes todo empezaba al pulsar (~6 s por cuadro
   con fotos pequeñas, bastante más con fotos de móvil). Si el cuadro cambia después, la huella cambia y
   se vuelve a hacer. frontSize/backSize los recalcula el propio pintado: no cuentan. */
const ART_CACHE = new Map();
let artCola = Promise.resolve();
/* 21-nov: en segundo plano, cada cuadro se pinta cuando el cliente lleva un momento sin tocar la pantalla (pintar a
   300 ppp ocupa el móvil unos instantes y no debe notarse mientras diseña). Al pagar o guardar (PRISA) no se espera */
let ULTIMO_TOQUE = 0, PRISA = false;
const carritoAbierto = () => { const c = document.getElementById('coRoot'); return !!c && c.classList.contains('open'); };   // 24-nov: en el carrito ya no se diseña, no hay a qué esperar
['pointerdown','keydown','wheel','touchstart'].forEach(ev => addEventListener(ev, () => { ULTIMO_TOQUE = Date.now(); }, {passive:true, capture:true}));
function esperarCalma(){
  return new Promise(res => {
    const mira = () => {
      if(PRISA || carritoAbierto()) return res();
      const falta = ULTIMO_TOQUE + 1500 - Date.now();
      if(falta > 0) return setTimeout(mira, falta + 50);
      if(window.requestIdleCallback) requestIdleCallback(() => (PRISA || Date.now() - ULTIMO_TOQUE >= 1500) ? res() : mira(), {timeout:2000});
      else res();
    };
    mira();
  });
}
/* 24-nov: la huella lleva SOLO lo que sale impreso. Antes llevaba todos los datos sueltos del cuadro y se saltaba los
   objetos: el ENCUADRE (p.crop) no contaba, así que reencuadrar una foto ya preparada no la rehacía y se habría impreso
   el encuadre viejo; y cosas que no se imprimen (darle la vuelta en 3D) obligaban a subirla otra vez. */
function huellaArte(p, idFoto){
  const o = {};
  for(const k of Object.keys(p).sort()){
    if(!/^(front|back)[A-Z]/.test(k) && !/^(ptype|format|sizeKey|orient|mount)$/.test(k)) continue;
    if(k === 'frontSize' || k === 'backSize') continue;   // los recalcula el propio pintado
    const v = p[k];
    if(v == null || v === '' || typeof v === 'object' || typeof v === 'function') continue;
    o[k] = v;
  }
  const c = p.crop || {};
  o.crop = [c.scale || 1].concat(c.cx == null ? ['f', c.fx || 0, c.fy || 0] : [c.cx, c.cy]);
  o.img = idFoto || (p.srcImg ? p.srcImg.src.slice(0, 120) + p.srcImg.naturalWidth + 'x' + p.srcImg.naturalHeight : '');
  return JSON.stringify(o);
}
/* el cuadro tal como está en este momento: pintar tarda, y lo que el cliente toque mientras tanto no puede colarse a medias */
function instantanea(p){ return Object.assign({}, p, { crop: Object.assign({}, p.crop) }); }
function prepararArte(p){
  const clave = p.uid || POSTERS.indexOf(p), huella = huellaArte(p);
  const hay = ART_CACHE.get(clave);
  if(hay && hay.huella === huella) return hay.promesa;
  const entrada = { huella };
  // de uno en uno: en el móvil dos lienzos de impresión a la vez pueden quedarse sin memoria
  const pintado = artCola.then(esperarCalma).then(() => {
    /* si mientras esperaba turno ha cambiado y ya hay otra preparación más nueva, esta no se pinta ni se sube */
    if(ART_CACHE.get(clave) !== entrada) throw new Error('sustituido');
    const foto = instantanea(p);
    entrada.huella = huellaArte(foto);   // lo que de verdad se pinta
    return renderPosterArt(foto).then(r => ({ r, foto }));
  });
  artCola = pintado.catch(() => {});
  const promesa = entrada.promesa = pintado.then(({ r, foto }) => subirPosterArt(r, foto)).then(res => {
    recordarArte(p, entrada, res);
    return res;
  });
  promesa.catch(() => { if(ART_CACHE.get(clave) === entrada) ART_CACHE.delete(clave); });
  ART_CACHE.set(clave, entrada);
  return promesa;
}
/* los archivos del cuadro tal como está AHORA: si cambió mientras se preparaba, se prepara otra vez */
async function arteAlDia(p){
  for(let n = 0; ; n++){
    const clave = p.uid || POSTERS.indexOf(p);
    let res, err = null;
    try{ res = await prepararArte(p); }catch(e){ err = e; }
    const e = ART_CACHE.get(clave);
    if(!err && e && e.huella === huellaArte(p)) return res;
    if(n >= 4) throw err || new Error('el diseño ha cambiado mientras se preparaba, vuelve a intentarlo');
    if(err && err.message !== 'sustituido') throw err;
  }
}

/* 24-nov · lo ya subido se recuerda en el navegador (48 h): si el cliente recarga, vuelve más tarde o paga desde el
   carrito de la cabecera en otra página, no se pinta ni se sube todo otra vez. Solo vale si la foto es exactamente la
   misma (huella SHA-256 del archivo) y el diseño no ha cambiado. */
const ARTE_KEY = 'arte', ARTE_TTL = 48 * 3600e3, FOTO_ID = new WeakMap();
let arteGuarda = Promise.resolve();
function idFoto(p){
  if(!p.file || !p.srcImg || !(window.crypto && crypto.subtle)) return Promise.resolve(null);
  let pr = FOTO_ID.get(p.file);
  if(!pr){
    pr = p.file.arrayBuffer().then(b => crypto.subtle.digest('SHA-256', b))
      .then(h => Array.from(new Uint8Array(h), x => x.toString(16).padStart(2, '0')).join('')).catch(() => null);
    FOTO_ID.set(p.file, pr);
  }
  return pr;
}
function recordarArte(p, entrada, res){
  const st = store();
  if(!st || CAMBIO || !p.uid || !p.file) return;
  const foto = instantanea(p);
  if(huellaArte(foto) !== entrada.huella) return;   // ya ha cambiado: esto no vale
  arteGuarda = arteGuarda.then(async () => {
    const id = await idFoto(foto);
    if(!id) return;
    const todo = (await st.get(ARTE_KEY)) || {};
    for(const k of Object.keys(todo)) if(Date.now() - (todo[k].at || 0) > ARTE_TTL) delete todo[k];
    todo[p.uid] = { at: Date.now(), h: huellaArte(foto, id), res };
    await st.put(ARTE_KEY, todo);
  }).catch(() => {});
}
async function recuperarArte(){
  const st = store();
  if(!st || CAMBIO) return;
  try{
    const todo = (await st.get(ARTE_KEY)) || {};
    for(const p of POSTERS){
      const g = p.srcImg && p.uid && todo[p.uid];
      if(!g || Date.now() - (g.at || 0) > ARTE_TTL || !g.res || !g.res.frontUrl || !g.res.originalUrl) continue;
      const id = await idFoto(p);
      if(!id || huellaArte(p, id) !== g.h) continue;
      ART_CACHE.set(p.uid, { huella: huellaArte(p), promesa: Promise.resolve(g.res) });
      ORIG_CACHE.set(p.srcImg, Promise.resolve(g.res.originalUrl));
    }
  }catch(e){ /* sin recuerdo: se prepara como siempre */ }
}

/* 24-nov · la imagen de la pared (para el correo) también se prepara al abrir el carrito, no al pagar */
let PARED_CACHE = null;
function prepararPared(){
  if(!(WALL && WALL.pieces && WALL.pieces.length > 1)) return Promise.resolve(null);
  const huella = WALL.id + '|' + WALL.width + 'x' + WALL.height + '|' + POSTERS.map(p => cuenta(p) ? huellaArte(p) : '-').join('|');
  if(PARED_CACHE && PARED_CACHE.huella === huella) return PARED_CACHE.promesa;
  const e = { huella };
  e.promesa = wallImageBlob().then(b => b ? subirArchivo(b, `pared-${Date.now()}.jpg`) : null);
  e.promesa.catch(() => { if(PARED_CACHE === e) PARED_CACHE = null; });
  PARED_CACHE = e;
  return e.promesa;
}
/* lo que es un extra (imagen del correo, copia del diseño) no puede hacer esperar al cliente más de esto */
const comoMucho = (pr, ms) => Promise.race([pr, new Promise(res => setTimeout(() => res(null), ms))]);
function prepararCarrito(){
  if(!(SHOPIFY.domain && SHOPIFY.storefrontToken)) return;
  const avisa = e => { if(e.message !== 'sustituido') console.warn('[Momenturies] Preparando en segundo plano:', e.message); };
  POSTERS.filter(cuenta).filter(q => !archivosReutilizables(q)).forEach(q => prepararArte(q).catch(avisa));
  if(carritoAbierto() && !CAMBIO) prepararPared().catch(avisa);
}
/* 21-nov (Marc: «que empiecen a cargarse una vez se suben»): cuando el cliente lleva unos segundos sin tocar nada y el
   diseño está completo, los archivos de impresión se preparan y suben solos. Al pagar (o guardar el cambio) ya están,
   salvo lo que haya cambiado después (la huella lo detecta y solo se rehace eso). */
var _prepT = null;
function programarPreparacion(){
  clearTimeout(_prepT);
  if(_restoring || (window.MOMENTURIES_EDITOR||{}).vista) return;
  _prepT = setTimeout(() => {
    if(typeof POSTERS === 'undefined') return;
    if(!POSTERS.some(cuenta)) return;
    const ir = () => prepararCarrito();   // cada cuadro con foto, aunque el conjunto esté a medias
    if(window.requestIdleCallback) requestIdleCallback(ir, {timeout:3000}); else ir();
  }, typeof POSTERS !== 'undefined' && POSTERS.filter(cuenta).length > 3 ? 15000 : 4000);   // 23-dic: en paredes, más calma: cada cambio de tamaño volvía a subirlas todas
}
/* 21-nov · en un cambio de pedido, el cuadro que el cliente no ha tocado conserva los archivos que ya tiene el pedido
   (el Vestuario los manda al abrir): no se pinta ni se sube nada otra vez */
function archivosReutilizables(p){
  return CAMBIO && p._archivos && p._archivos._foto_frontal && p._huellaAbierta === huellaArte(p) ? p._archivos : null;
}

function variantIdOf(p){
  const s = sizeOf(p);
  return s.variantIds ? s.variantIds[mountOf(p)] : s.variantId;
}

/* 28-dic (MOM-87): los variantId llegan de Shopify al cargar (sincronizarConShopify, que se añade al publicar). Si el
   cliente paga antes de que lleguen, o esa lectura falló, se piden otra vez en lugar de dar error. */
async function esperaVariantes(piezas){
  const faltan = () => piezas.some(p => !variantIdOf(p));
  if(!faltan() || typeof sincronizarConShopify !== 'function') return;
  for(let i = 0; i < 4 && faltan(); i++){
    if(i) await new Promise(r => setTimeout(r, 700 * i));
    await Promise.race([sincronizarConShopify(), new Promise(r => setTimeout(r, 7000))]);
  }
}
/* y sin esperar al pago: si a los pocos segundos no han llegado, o al volver la conexión, se reintenta por detrás */
setTimeout(() => { if(typeof POSTERS !== 'undefined') esperaVariantes(POSTERS); }, 6000);
window.addEventListener('online', () => { if(typeof POSTERS !== 'undefined') esperaVariantes(POSTERS); });

async function shopifyGraphQL(query, variables){
  const r = await fetch(`https://${SHOPIFY.domain}/api/2025-01/graphql.json`, {
    method:'POST',
    headers:{'Content-Type':'application/json', 'X-Shopify-Storefront-Access-Token':SHOPIFY.storefrontToken},
    body: JSON.stringify({query, variables}),
  });
  const j = await r.json();
  if(j.errors) throw new Error(j.errors.map(e=>e.message).join('; '));
  return j.data;
}

async function shopifyCreateCart(lines, buyerIdentity){
  const query = `mutation cartCreate($input:CartInput!){
    cartCreate(input:$input){ cart{ id checkoutUrl
      deliveryGroups(first:5){ nodes{ id deliveryOptions{ handle title } } } }
      userErrors{ message } }
  }`;
  const crear = async input => {
    const data = await shopifyGraphQL(query, {input});
    const errs = data.cartCreate.userErrors;
    if(errs && errs.length) throw new Error(errs.map(e=>e.message).join('; '));
    return data.cartCreate.cart;
  };
  const attributes = atributosOrigen();
  if(!buyerIdentity) return crear({lines, attributes});
  // si Shopify rechaza algún dato del cliente, el pedido sigue: lo rellenará en la página de pago
  try{ return await crear({lines, attributes, buyerIdentity}); }
  catch(e){ console.warn('[Momenturies] Carrito sin datos del cliente:', e.message); return crear({lines, attributes}); }
}
/* 18-dic (Marc): de dónde vino el cliente (consent.js → mmOrigen) y qué eligió en el aviso de cookies, en el pedido.
   Con «_» delante Shopify no lo enseña en el pago; el Vestuario lo lee para la analítica y para mandar la compra a Meta. */
function atributosOrigen(){
  const a = [];
  try{
    const o = window.mmOrigen && mmOrigen();
    if(o){
      a.push({key:'_origen', value:[o.s, o.m, o.c].filter(Boolean).join(' / ').slice(0, 250)});
      if(o.a) a.push({key:'_anuncio', value:String(o.a).slice(0, 250)});
      if(o.f) a.push({key:'_fbc', value:`fb.1.${o.t}.${o.f}`.slice(0, 500)});
      a.push({key:'_entrada', value:`${o.l} · ${new Date(o.t).toISOString().slice(0, 16)}`});
    } else a.push({key:'_origen', value:'directo'});
    if(window.mmPermisos) a.push({key:'_cookies', value:mmPermisos()});
    const fbp = /(?:^|;\s*)_fbp=([^;]*)/.exec(document.cookie);
    if(fbp) a.push({key:'_fbp', value:decodeURIComponent(fbp[1])});
  }catch(e){}
  return a;
}

/* deja marcado en Shopify el envío exprés si se eligió en el panel (el estándar ya sale por defecto) */
async function shopifySelectShipping(cart, shipId){
  if(shipId !== 'exp') return;
  try{
    const sel = [];
    for(const g of cart.deliveryGroups.nodes){
      const o = g.deliveryOptions.find(o => /expr[eé]s|express/i.test(o.title));
      if(o) sel.push({deliveryGroupId:g.id, deliveryOptionHandle:o.handle});
    }
    if(!sel.length) return;
    await shopifyGraphQL(`mutation($cartId:ID!, $sel:[CartSelectedDeliveryOptionInput!]!){
      cartSelectedDeliveryOptionsUpdate(cartId:$cartId, selectedDeliveryOptions:$sel){ userErrors{ message } }
    }`, {cartId:cart.id, sel});
  }catch(e){ console.warn('[Momenturies] No se pudo marcar el envío:', e.message); }
}

/* 19-nov · las líneas del pedido (variante + atributos de cada cuadro) con sus archivos ya subidos. La usan el pago
   (checkoutWithShopify) y el cambio de un pedido ya hecho (?cambio=, ver CAMBIAR UN PEDIDO YA HECHO).
   originales: la foto original subida de cada cuadro (uid → URL), para guardar el diseño del pedido. */
async function lineasPedido(){
  PRISA = true;   // lo que estaba esperando un rato libre, ya
  try{ return await lineasPedidoYa(); } finally { PRISA = false; }
}
async function lineasPedidoYa(){
  const lines = [], originales = {};
  /* 21-nov: todo empieza a la vez (antes la imagen de la pared iba primero y luego cada cuadro, uno detrás de otro).
     En un cambio de pedido, los cuadros sin tocar reutilizan sus archivos y no se sube nada de ellos. */
  const piezasP = POSTERS.filter(cuenta);   // las quitadas del carrito (en gris) no van al pedido
  const reus = piezasP.map(archivosReutilizables);
  const variantesPr = esperaVariantes(piezasP);   // 28-dic: a la vez que se preparan los archivos
  esperaPaso(0, piezasP.length);
  let hechas = 0;
  const artes = piezasP.map((p, i) => {
    const a = reus[i];
    const pr = a ? Promise.resolve({frontUrl:a._foto_frontal, backUrl:a._dedicatoria_imagen || null, originalUrl:a._foto_original || null, cropUrl:a._foto_recorte || null, medida:a._impresion || '', reutilizado:true}) : arteAlDia(p);
    pr.then(() => esperaPaso(++hechas, piezasP.length), () => {});
    return pr;
  });
  /* la imagen de la pared para el correo es un extra: si falla, el pedido sigue igual. Sin nada cambiado, la de antes */
  const paredAntes = reus.length && reus.every(Boolean) ? (reus.find(a => a._pared_imagen) || {})._pared_imagen : null;
  const paredPr = paredAntes ? Promise.resolve(paredAntes) : prepararPared().catch(e => { console.warn('[Momenturies] Imagen de la pared sin subir:', e.message); return null; });
  await Promise.all(artes);
  const paredUrl = await comoMucho(paredPr, 5000);
  await variantesPr;
  for(const [i, p] of piezasP.entries()){
    const variantId = variantIdOf(p);
    if(!variantId) throw new Error(`Falta el variantId de Shopify para ${prodOf(p).name} ${p.sizeKey}${p.ptype==='metal' ? ' / '+mountOf(p) : ''}`);
    const {frontUrl, backUrl, originalUrl, cropUrl, medida, reutilizado} = await artes[i];
    // reutilizado: el diseño guarda la foto que se ve (la mejorada, si la hay) y la original aparte (disenoParaPedido)
    if(originalUrl && p.uid && !reutilizado) originales[p.uid] = originalUrl;
    const attributes = [
      {key:'_foto_frontal', value: frontUrl},
      {key:'_impresion', value: medida},
      // 11-nov: ppp reales con el encuadre del cliente (zoom incluido): el Vestuario decide con esto si se retoca
      {key:'_ppp', value: String(Math.round(photoQuality(p) * PRINT_DPI))},
      {key:'Colgador', value: MOUNTS[mountOf(p)] ? MOUNTS[mountOf(p)].label : mountOf(p)},
    ];
    if(window.mmVisitante && mmVisitante()) attributes.push({key:'_mm_v', value:mmVisitante()});   // para saber quién compró: nadie recibe un recordatorio tras pagar
    /* 13-nov: el entorno donde lo diseñó, para que «Ver en 3D» de cuenta.html lo abra ahí (la pared propia no se guarda) */
    const _ent = ROOM && !ROOM.custom ? ROOM.id : ROOM_CFG.mode === 'geo' ? ROOM_CFG.scene : '';
    if(_ent) attributes.push({key:'_entorno', value:_ent});
    if(p.frontText && p.frontText.trim()) attributes.push({key:'Frase (frontal)', value:p.frontText.trim()});
    if(p.frontText2 && p.frontText2.trim()) attributes.push({key:'Frase 2 (frontal)', value:p.frontText2.trim()});
    if(p.backText2 && p.backText2.trim() && p.ptype !== 'nevera') attributes.push({key:'Frase 2 (dorso)', value:p.backText2.trim()});
    if(p.frontDeco) attributes.push({key:'Dibujo (frontal)', value:p.frontDeco});
    if(p.backDeco && p.ptype !== 'nevera') attributes.push({key:'Dibujo (dorso)', value:p.backDeco});
    if(p.frontDate && p.frontDate.trim()) attributes.push({key:'Fecha (frontal)', value:p.frontDate.trim()});
    if(p.ptype !== 'nevera' && p.backText && p.backText.trim()) attributes.push({key:'Dedicatoria (dorso)', value:p.backText.trim()});
    if(p.backDate && p.backDate.trim()) attributes.push({key:'Fecha (dorso)', value:p.backDate.trim()});
    // el dorso puede llevar solo fecha: la imagen va siempre que haya algo detrás
    if(backUrl) attributes.push({key:'_dedicatoria_imagen', value:backUrl});
    if(originalUrl) attributes.push({key:'_foto_original', value:originalUrl});
    if(cropUrl) attributes.push({key:'_foto_recorte', value:cropUrl});
    /* área de cliente (cuenta.html): con un conjunto puesto, cada cuadro guarda su sitio en la pared para rehacerla en 3D */
    const pc = WALL && WALL.pieces && WALL.pieces[POSTERS.indexOf(p)];
    if(pc){
      attributes.push({key:'_conjunto', value:`${WALL.id}|${WALL.name}|${WALL.width}x${WALL.height}`});
      attributes.push({key:'_pieza', value:[pc.x, pc.y, pc.w, pc.h].join(',')});
      /* 11-nov (Marc): en el pedido tiene que verse a simple vista qué conjunto es y dónde va cada cuadro
         (el Vestuario saca de aquí la hoja de montaje que va en la caja) */
      const nPz = WALL.pieces.length, kPz = POSTERS.indexOf(p) + 1;
      attributes.push({key:'Conjunto', value:`${WALL.name} (${WALL.id}) · ${cm(WALL.width)} × ${cm(WALL.height)} cm`});
      attributes.push({key:'Sitio en el conjunto', value:`${kPz} de ${nPz}`});
      // solo en la primera línea del conjunto: el correo la enseña una vez
      if(paredUrl && !lines.some(l => l.attributes.some(a => a.key === '_pared_imagen')))
        attributes.push({key:'_pared_imagen', value:paredUrl});
    }
    if(CO.verMejora && mejoraDe(p)) attributes.push({key:'Ver la foto retocada antes de imprimir', value:'Sí'});
    lines.push({merchandiseId: variantId, quantity: 1, attributes});
  }
  if(!lines.length) throw new Error('Sube al menos una foto primero');
  return {lines, originales};
}

/* 19-nov · el diseño entero (lo mismo que se guarda en el navegador) con la foto original de cada cuadro ya en la
   tienda (fotoRef), para que el enlace de cambios pueda reabrir el pedido tal cual */
async function disenoParaPedido(originales){
  await saveDesign();
  const st = store(), saved = st && await st.get(SAVE_KEY);
  if(!saved || !saved.items || !saved.items.length) return null;
  const datos = JSON.parse(JSON.stringify(Object.assign({}, saved, { resumen:undefined, cuenta:undefined })));
  /* 21-nov: el entorno va dentro del diseño (antes solo en las líneas del pedido): un cambio de pedido se vuelve a abrir
     en el entorno donde se guardó */
  if(!datos.entorno){ const ent = ROOM && !ROOM.custom ? ROOM.id : ROOM_CFG.mode === 'geo' ? ROOM_CFG.scene : ''; if(ent) datos.entorno = ent; }
  for(const it of datos.items){
    it.thumb = null;
    it.fotoRef = it.photo ? (originales[it.uid] || (_cambioRefs && _cambioRefs[it.uid]) || null) : null;
    const pp = POSTERS.find(q => q.uid === it.uid), a = pp && !originales[it.uid] && archivosReutilizables(pp);
    if(a && a._foto_original) it.fotoOriginal = a._foto_original;   // para emparejarlo con su línea al volver a abrirlo
  }
  return datos;
}

async function checkoutWithShopify(buyerIdentity, shipId){
  /* 19-nov (Marc): el diseño se guarda en el Vestuario y cada línea lleva su código (_diseno): así, si una foto sale
     baja, el correo puede llevar un enlace para cambiarla. Es un extra: si falla, el pedido sigue igual.
     24-nov: solo necesita las fotos originales, así que se guarda mientras terminan los archivos de impresión */
  const piezasD = POSTERS.filter(cuenta);
  const disenoPr = Promise.all(piezasD.map(p => subirOriginal(p).catch(() => null))).then(urls => {
      const originales = {};
      piezasD.forEach((p, i) => { if(urls[i] && p.uid) originales[p.uid] = urls[i]; });
      return disenoParaPedido(originales);
    })
    .then(d => d && fetch(DISENOS_BASE + '/subidas/cambio/diseno', { method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({ datos:d, pagina:location.pathname.split('/').pop() || 'cuadro.html' }) }).then(r => { if(r.ok) return r.json(); registra('diseno', 'respuesta ' + r.status); return null; }))
    .then(j => j && j.codigo)
    .catch(e => { console.warn('[Momenturies] Diseño del pedido sin guardar:', e.message); registra('diseno', e.message); return null; });
  const {lines} = await lineasPedido();
  esperaPaso(-1);
  const codigo = await comoMucho(disenoPr, 6000);
  if(codigo) for(const l of lines) l.attributes.push({key:'_diseno', value:codigo});
  const cart = await shopifyCreateCart(lines, buyerIdentity);
  await shopifySelectShipping(cart, shipId);
  return cart.checkoutUrl;
}

/* ═══════════ 3 PRODUCTOS: metálico (M+) / sobremesa de madera (S) / imán nevera (XS) ═══════════ */
/* Tallas y colgadores (opciones Medidas × Colgador). La peana de madera SOLO existe en S, el imán de nevera en
   XS/S y el imán premium de pared solo en M/L/XL → cada talla cae en un producto:
     XS  7 × 10      → Imán de nevera
     S   10,2 × 15,2 → Sobremesa (peana de bambú; desde el 12-oct también 12,7×17,8 y 20,3×25,4)
     M   21 × 29,7 · L 25,5 × 36 · XL 30,5 × 43 → Cuadro de pared
   La escala 3D es proporcional al lado largo real (S = 1). */
/* MOMENTURIES DIFERENTES FORMATOS: las medidas son las de verdad de los paneles de aluminio
   sublimables que se compran (brildor.com/es/paneles-aluminio-blanco-brillo-sublimable), no
   un único A4 escalado en tres tallas. Del catálogo (10×10 a 60×80cm) solo entran aquí las
   medidas que tienen 2 o 3 tallas dentro de la MISMA proporción real — así hay "más grande o
   más pequeño" de verdad dentro del mismo formato. Las medidas sueltas del catálogo (13×18,
   20×25, 18×32cm) no tienen ni una talla más chica ni más grande en su misma proporción, así
   que se han dejado fuera.
   1-oct-2026: fuera también el clásico 40×60 y el retrato 60×80, porque no caben en nuestra
   plancha (40×60).
   stock:false = sin existencias en Brildor (revisado el 1-oct-2026 en su ficha). La talla se
   sigue enseñando, tachada y con "Sin existencias", pero no se puede elegir. Cuando vuelva,
   quitar el stock:false aquí Y en OUT_OF_STOCK de paredes/_build_paredes.py (y regenerar).
   26-oct-2026: precios de Marc y clásico con las placas (10×15, A4, 25,5×36, 30,5×43,1).
   Con la tienda conectada mandan los de Shopify; estos son el respaldo. */
const FORMATS = {
  cuadrado: { id:'cuadrado', es:'Cuadrado', en:'Square', ratio:1,
    sizes:[ {k:'S', d:[10,10], price:14.99},
            {k:'M', d:[15,15], price:24.99},
            /* 3-nov: 20×20 nuevo. Va con clave propia para no tocar los SKU de M y L. 29,99 €; en Shopify CDR-CUA-ML-IMAN-PARED. */
            {k:'ML',d:[20,20], price:29.99},
            {k:'L', d:[30,30], price:54.99} ] },
  clasico: { id:'clasico', es:'Clásico', en:'Classic', ratio:2/3,
    sizes:[ {k:'S', d:[10,15], price:19.99},
            {k:'M', d:[21,29.7], price:29.99},
            {k:'L', d:[25.5,36], price:44.99},
            {k:'XL',d:[30.5,43.1], price:59.99} ] },
  retrato: { id:'retrato', es:'Retrato', en:'Portrait', ratio:3/4,
    sizes:[ {k:'S', d:[12,16], price:19.99},
            {k:'M', d:[18,24], price:29.99},
            {k:'L', d:[24,32], price:44.99},
            {k:'XL',d:[30,40], price:54.99} ] },
};
const inStock = s => !!s && s.stock !== false;
/* la talla que se pone al cambiar de formato o al restaurar un diseño: la pedida si hay
   existencias; si no, la más cercana a ella que sí tenga (o la pedida, si todo está agotado) */
function pickSize(list, wantK){
  const want = list.find(s=>s.k===wantK) || list[Math.floor(list.length/2)];
  if(inStock(want)) return want;
  const i = list.indexOf(want);
  return list.filter(inStock).sort((a,b)=>Math.abs(list.indexOf(a)-i)-Math.abs(list.indexOf(b)-i))[0] || want;
}
const sizeStockTag = s => inStock(s) ? '' : '<em class="size-soldout"><span class="es">Sin existencias</span><span class="en">Out of stock</span></em>';
const FORMAT_ORDER = ['cuadrado','clasico','retrato'];
const FORMAT_DEFAULT = 'clasico', SIZE_DEFAULT = 'M';   // 28-dic (Marc): el editor abre en Clásico M (21×29,7), antes en Retrato M
/* 8-dic (Marc): el Clásico M (21×29,7) es el que más queremos vender: borde de color y «Más vendido» en la talla, y borde
   en el formato Clásico, para que el cliente no tenga que pensar qué tamaño coger. Solo en el cuadro metálico. */
const BEST = { format:'clasico', size:'M' };
const isBestFmt  = (p, fid) => p.ptype === 'metal' && fid === BEST.format;
const isBestSize = (p, s) => p.ptype === 'metal' && p.format === BEST.format && s.k === BEST.size;
const bestTag = '<em class="size-best"><span class="es">Más vendido</span><span class="en">Best seller</span></em>';

const PRODUCTS = {
  metal:  { name:'Cuadro',               short:'Cuadro',   hanger:'iman-pared',
            mounts:['iman-pared'], formats:FORMATS },
  madera: { name:'Sobremesa',            short:'Sobremesa',  hanger:'madera',      def:'S',
            note:'Peana de bambú incluida.',
            /* 12-oct: la lámina con peana de bambú de ahorraentinta (ref. MAD1130) viene en tres
               medidas: 152×102, 178×127 y 254×203 mm. La peana mide siempre el lado corto.
               5-nov: M y L ya están en Shopify (SOB-M, SOB-L); se compran a ahorraentinta al recibir el pedido. Cuando la tienda
               tenga los SKU SOB-M y SOB-L, la lectura de Shopify les pone precio, variante y
               existencias, y se pueden elegir sin tocar nada aquí. Precios provisionales. */
            /* 13-oct: cada medida tiene su proporción (10×15, 13×18 y 20×25, las de foto de siempre),
               así que formato y tamaño son la misma elección: se enseñan en una sola fila de
               tarjetas con su forma, los cm debajo y el precio (sizeAsFormatChips). */
            oneRow:true,
            sizes:[ {k:'S',d:[10.2,15.2],price:28.99, variantId:null, es:'Pequeño', en:'Small'},
                    {k:'M',d:[12.7,17.8],price:34.99, variantId:null, es:'Mediano', en:'Medium'},
                    {k:'L',d:[20.3,25.4],price:44.99, variantId:null, es:'Grande', en:'Large'} ] },
  nevera: { name:'Imán',                 short:'Imán',     hanger:'iman-nevera', def:'XS',
            note:'Imán trasero incluido.',
            /* 24-oct: también en S (10×15, la foto de siempre). Precio provisional; en Shopify su SKU es IMA-S */
            sizes:[ {k:'XS',d:[7,10],price:9.99, variantId:null},
                    {k:'S', d:[10,15],price:14.99, variantId:null} ] },
};
/* 3-nov: el cuadro se vende solo con imán. Los diseños guardados con otro colgado pasan a imán (mountOf). */
const MOUNTS = {
  'iman-pared': { label:'Imán premium', hint:'incluido' },
};
let defaultType = ((window.MOMENTURIES_EDITOR||{}).product && PRODUCTS[(window.MOMENTURIES_EDITOR||{}).product]) ? window.MOMENTURIES_EDITOR.product : 'metal';
const cm = n => String(n).replace('.', ',');     // 29.7 → 29,7
const prodOf = p => PRODUCTS[p.ptype] || PRODUCTS.metal;
/* el colgador que se enseña en la escena: el elegido si el producto deja elegir, si no el suyo */
const mountOf = p => { const pr=prodOf(p); return pr.mounts ? (pr.mounts.includes(p.mount)?p.mount:pr.hanger) : pr.hanger; };
/* tallas del producto actual: si tiene formatos (el Cuadro, con sus 3 proporciones), las del
   formato elegido; si no (Sobremesa/Imán, una sola talla fija), su lista de siempre */
const sizesOf = p => { const pr=prodOf(p); return pr.formats ? pr.formats[p.format||FORMAT_DEFAULT].sizes : pr.sizes; };
const sizeOf  = p => { const list = sizesOf(p); return list.find(s=>s.k===p.sizeKey) || list[0]; };
/* la talla más grande de TODO el producto (todos los formatos, no solo el elegido). Sirve solo
   para calcular el zoom del visor sin entorno, nunca la geometría real: si el zoom se ajusta a
   CADA talla por separado (lo que hacía antes), una S y una XL ocupan el mismo hueco en
   pantalla y no se nota la diferencia real entre ellas — es lo que Aitor pedía arreglar
   ("ajustar tamaños reales a la imagen"). Con esto la S se ve pequeña de verdad, dentro del
   mismo encuadre que usaría la XL. */
function maxSizeOf(p){
  const pr = prodOf(p);
  const all = pr.formats ? Object.values(pr.formats).flatMap(f=>f.sizes) : pr.sizes;
  return all.reduce((m,s) => (s.d[0]*s.d[1] > m.d[0]*m.d[1]) ? s : m, all[0]);
}
const refBaseW = p => { const d = maxSizeOf(p).d; return (isLand(p) ? d[1] : d[0]) * CM; };
const refBaseH = p => { const d = maxSizeOf(p).d; return (isLand(p) ? d[0] : d[1]) * CM; };
function defSizeOf(pr, formatId){
  const list = pr.formats ? pr.formats[formatId||FORMAT_DEFAULT].sizes : pr.sizes;
  return pickSize(list, pr.formats ? SIZE_DEFAULT : pr.def);
}
/* Cambiar de formato o de talla cambia la proporción o el tamaño real del panel: hay que
   rehacer la geometría del póster (no basta con escalarla, como antes con el A4 único). */
function rebuildPosterGeometry(p){
  p.mesh.geometry.dispose();
  p.mesh.geometry = placaGeo(baseW(p), baseH(p), PD);
  rebuildMountParts(p);
  const i = POSTERS.indexOf(p);
  applyFrontTexture(i); applyBackText(i);
  applyMountVisual(p);
  layout(); dirty3D = true;
}
function applyProductSize(p, s, formatId){
  if(formatId) p.format = formatId;
  p.sizeKey = s.k; p.sizeScale = 1; p.price = s.price;
  rebuildPosterGeometry(p);
}

/* precio más bajo del producto: el de la talla S de cualquier formato si tiene formatos,
   si no la primera (y única) talla de su lista de siempre */
function cheapestPrice(pr){
  if(!pr.formats) return pr.sizes[0].price;
  return Math.min(...FORMAT_ORDER.map(fid => Math.min(...pr.formats[fid].sizes.filter(inStock).map(s => s.price))));
}
function renderPtypes(){
  const box=document.getElementById('ptypeChips'); const p=POSTERS[selected]; if(!box||!p) return;
  box.innerHTML='';
  Object.keys(PRODUCTS).forEach(k=>{
    const pr=PRODUCTS[k];
    const b=document.createElement('button');
    b.className='ptype-chip'+(p.ptype===k?' active':'');
    b.innerHTML=`${pr.short}<small>desde ${cheapestPrice(pr).toFixed(2).replace('.',',')}€</small>`;
    b.onclick=()=>setPtype(k);
    box.appendChild(b);
  });
}
/* chips de colgado (solo el póster de pared) + nota fija para los otros dos */
function renderMounts(){
  const box=document.getElementById('mountChips'), note=document.getElementById('mountNote');
  const p=POSTERS[selected]; if(!box||!p) return;
  const pr=prodOf(p);
  box.innerHTML='';
  if(pr.mounts){
    pr.mounts.forEach(id=>{
      const m=MOUNTS[id]; if(!m) return;
      const b=document.createElement('button');
      b.className='mount-chip'+(mountOf(p)===id?' active':'');
      b.innerHTML=`${m.label}<small>${m.hint}</small>`;
      b.onclick=()=>setMount(id);
      box.appendChild(b);
    });
    /* con una sola opción de colgado, el resto de la fila es el botón de verlo */
    const ver=document.createElement('button');
    ver.type='button'; ver.className='mount-chip mount-ver';
    ver.innerHTML='<span class="es">Ver cómo queda</span><span class="en">See how it looks</span><small><span class="es">paso a paso, con tu foto</span><span class="en">step by step, with your photo</span></small>';
    ver.onclick=openHangerModal;
    box.appendChild(ver);
  }
  const lnk=document.getElementById('verMontaje'); if(lnk) lnk.hidden=!!pr.mounts;
  if(note) note.textContent = pr.mounts ? '' : (pr.note||'');
}
function setMount(id){
  mmEv('colgado', id);
  const p=POSTERS[selected]; if(!p||!MOUNTS[id]) return;
  p.mount=id;
  renderMounts(); renderHangerChips(); sceneSelectHanger();
  applyMountVisual(p); showMountPose(p);            // la pieza se pone en el visor
}
/* formato = la PROPORCIÓN real del panel (cuadrado/clásico/retrato). Solo el Cuadro lo tiene
   — Sobremesa e Imán son una sola pieza fija, así que la fila ni se enseña. Cambiar de
   formato reconstruye la geometría del póster (ver applyProductSize → rebuildPosterGeometry). */
/* Productos de una medida por formato (Sobremesa): una tarjeta por medida con su forma a escala
   de su proporción, el nombre, los cm debajo y el precio. Sirve al panel y a la ventana de encuadre. */
function sizeAsFormatChips(box, p, after){
  box.innerHTML='';
  sizesOf(p).forEach(s=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='format-chip format-chip-size'+(p.sizeKey===s.k?' active':'')+(inStock(s)?'':' sold-out');
    const d=isLand(p)?[s.d[1],s.d[0]]:s.d, boxH=22, boxW=Math.max(8,Math.round(boxH*d[0]/d[1]));
    b.innerHTML = `<span class="format-chip-shape" style="width:${boxW}px;height:${boxH}px"></span>`
      + `<span class="es">${s.es||s.k}</span><span class="en">${s.en||s.k}</span>`
      + `<small>${cm(d[0])} × ${cm(d[1])} cm</small><small class="format-chip-price">${String(s.price.toFixed(2)).replace('.',',')}€</small>`
      + sizeStockTag(s);
    if(!inStock(s)){ b.disabled=true; b.title='Sin existencias'; }
    b.onclick=()=>{ if(!inStock(s) || p.sizeKey===s.k) return; applyProductSize(p,s); after(); };
    box.appendChild(b);
  });
}
function renderFormats(){
  const box=document.getElementById('formatChips'), lbl=document.getElementById('formatLabel');
  const p=POSTERS[selected]; if(!box||!p) return;
  const pr=prodOf(p);
  const sizeLbl=document.getElementById('sizeLabel'), sizeGrid=document.getElementById('sizeGrid');
  if(sizeLbl) sizeLbl.hidden=!!pr.oneRow; if(sizeGrid) sizeGrid.hidden=!!pr.oneRow;
  if(pr.oneRow){
    if(lbl){ lbl.hidden=false; lbl.innerHTML='<span class="es">Formato y tamaño</span><span class="en">Format and size</span>'; }
    box.hidden=false;
    sizeAsFormatChips(box, p, ()=>{ renderFormats(); syncPanelHead(); layout(); applySelection(); updateTotal(); applyMountVisual(p); });
    return;
  }
  if(lbl) lbl.innerHTML='<span class="es">Formato</span><span class="en">Format</span>';
  if(!pr.formats || wallMixed(WALL)){ box.innerHTML=''; box.hidden=true; if(lbl) lbl.hidden=true; return; }
  if(lbl) lbl.hidden=false; box.hidden=false;
  box.innerHTML='';
  FORMAT_ORDER.forEach(fid=>{
    const f=pr.formats[fid];
    const b=document.createElement('button');
    b.type='button';
    b.className='format-chip'+(p.format===fid?' active':'')+(isBestFmt(p,fid)?' best':'');
    const boxH=20, boxW=Math.max(6,Math.round(boxH*f.ratio));
    b.innerHTML = `<span class="format-chip-shape" style="width:${boxW}px;height:${boxH}px"></span>`
      + `<span class="es">${f.es}</span><span class="en">${f.en}</span>`;
    b.onclick=()=>{
      if(p.format===fid) return;
      pushUndo();
      applyProductSize(p, pickSize(f.sizes, SIZE_DEFAULT), fid);
      mmEv('formato', fid);
      trasCambiarCuadro();
      renderFormats(); renderSizes(); syncPanelHead(); updateTotal(); applyMountVisual(p);
      offerApplyAll(p);
    };
    box.appendChild(b);
  });
}
function renderSizes(){
  const box=document.getElementById('sizeGrid'); const p=POSTERS[selected]; if(!box||!p) return;
  const list = sizesOf(p);
  box.style.gridTemplateColumns='repeat('+Math.max(list.length,3)+',1fr)';
  box.innerHTML='';
  list.forEach(s=>{
    const b=document.createElement('button');
    b.className='size-btn'+(p.sizeKey===s.k?' active':'')+(isBestSize(p,s)?' best':'');
    const d=isLand(p)?[s.d[1],s.d[0]]:s.d;
    b.innerHTML=(isBestSize(p,s)&&inStock(s)?bestTag:'')+s.k+`<small>${cm(d[0])}×${cm(d[1])}</small><small class="size-price">${precioTxt(s.price||0)}</small>`+sizeStockTag(s);
    if(!inStock(s)){ b.disabled=true; b.classList.add('sold-out'); b.title='Sin existencias'; }
    b.onclick=()=>{ if(!inStock(s) || p.sizeKey===s.k) return; pushUndo(); applyProductSize(p,s); mmEv('talla', p.format + ' ' + s.k); trasCambiarCuadro(); renderSizes(); syncPanelHead(); layout(); applySelection(); updateTotal(); applyMountVisual(p); offerApplyAll(p); };
    box.appendChild(b);
  });
}
/* el imán no lleva dorso: oculta pestañas y dedicatoria (sin borrarla) y repinta el dorso */
function syncBackForProduct(p){
  if(!p) return;
  const noBack = p.ptype === 'nevera';
  document.querySelectorAll('#txtBlock .txt-back, #faceTabs').forEach(el => { el.style.display = noBack ? 'none' : ''; });
  const i = POSTERS.indexOf(p); if(i >= 0) applyBackText(i);
  if(noBack && FACE_BACK) setFace(false);
}
function setPtype(k){
  const p=POSTERS[selected]; if(!p||p.ptype===k||!PRODUCTS[k]) return;
  p.ptype=k;
  p.mount=PRODUCTS[k].hanger;                       // cada producto vuelve a su colgado por defecto
  const pr=PRODUCTS[k], fmt = pr.formats ? FORMAT_DEFAULT : null;
  applyProductSize(p, defSizeOf(pr, fmt), fmt);
  renderPtypes(); renderFormats(); renderSizes(); renderMounts(); renderHangerChips();
  syncPanelHead(); layout(); applySelection(); updateTotal(); syncBackForProduct(p);
  sceneSelectHanger();
  applyMountVisual(p); showMountPose(p);            // peana / imán de nevera / imán de pared
  /* el Sobremesa se APOYA: si había puesto un entorno de pared (foto o escena para colgar), pasa a
     la primera escena donde se apoya; y al revés, un cuadro no se queda encima de una mesita */
  const apoyo = ROOM_CFG.mode === 'geo' && SOBREMESA_SCENES.test(ROOM_CFG.scene);
  if(k === 'madera' && ROOM_CFG.mode !== 'none' && !apoyo){
    const sc = SCENES.find(x => SOBREMESA_SCENES.test(x.id)); if(sc) setScene(sc.id);
  } else if(k !== 'madera' && apoyo) clearRoom();
}

/* ═══ escena de montaje (colgador-scene) en ventana, con la foto del cliente ═══ */
const hangerModalEl = document.getElementById('hangerModal');
const hangerFrame   = document.getElementById('hangerFrame');
let sceneReady = false;

window.addEventListener('message', e=>{
  if(!e.data || e.data.type!=='momenturies-scene-ready') return;
  if(!hangerFrame.contentWindow || e.source!==hangerFrame.contentWindow) return;
  sceneReady = true;
  try{ hangerFrame.contentWindow.postMessage({type:'momenturies-hide-bar'},'*'); }catch(_){}
  pushSceneState();
});

function pushSceneState(){
  const p = POSTERS[selected];
  if(!p || !sceneReady || !hangerFrame.contentWindow) return;
  const cw = hangerFrame.contentWindow;
  try{
    cw.postMessage({type:'momenturies-activate', w:hangerFrame.clientWidth, h:hangerFrame.clientHeight},'*');
    const payload = {type:'momenturies-set-poster', orientation:p.orient};
    if(p.thumb) payload.front = p.thumb;
    const bc = buildBackCanvas(p);
    if(bc){ try{ payload.back = bc.toDataURL('image/jpeg',0.8); }catch(_){} }
    cw.postMessage(payload,'*');
    cw.postMessage({type:'momenturies-select-hanger', id:mountOf(p)},'*');
  }catch(_){}
}
function sceneSelectHanger(){
  const p = POSTERS[selected];
  if(!p || !sceneReady || !hangerFrame.contentWindow) return;
  try{ hangerFrame.contentWindow.postMessage({type:'momenturies-select-hanger', id:mountOf(p)},'*'); }catch(_){}
}
/* dentro de la ventana: chips solo si el producto deja elegir colgado */
function renderHangerChips(){
  const box=document.getElementById('hangerChips'), p=POSTERS[selected];
  if(!box||!p) return;
  const pr=prodOf(p);
  box.innerHTML='';
  if(!pr.mounts || pr.mounts.length<2) return;
  pr.mounts.forEach(id=>{
    const m=MOUNTS[id]; if(!m) return;
    const b=document.createElement('button');
    b.className='mount-chip'+(mountOf(p)===id?' active':'');
    b.textContent=m.label;
    b.onclick=()=>setMount(id);
    box.appendChild(b);
  });
}
const HANGER_TITLES = { madera:['Así se apoya','How it stands'], 'iman-nevera':['Así se pega','How it sticks'] };
function openHangerModal(){
  const p=POSTERS[selected];
  const t=(p && HANGER_TITLES[prodOf(p).hanger]) || ['Así se cuelga','How it mounts'];
  document.getElementById('hangerTitleEs').textContent=t[0];
  document.getElementById('hangerTitleEn').textContent=t[1];
  renderHangerChips();
  hangerModalEl.classList.add('open');
  if(!hangerFrame.src){ hangerFrame.src = 'colgador-scene.html?v=2'; }   // scene-ready hará el resto
  else pushSceneState();
}
function closeHangerModal(){ hangerModalEl.classList.remove('open'); }
document.getElementById('hangerClose').addEventListener('click', closeHangerModal);
document.getElementById('hangerDone').addEventListener('click', closeHangerModal);
document.getElementById('verMontaje').addEventListener('click', openHangerModal);

function dimsLabel(p){
  const s = sizeOf(p);
  const d = isLand(p) ? [s.d[1],s.d[0]] : s.d;
  return cm(d[0])+'×'+cm(d[1])+' cm';
}

/* ═══════════ ENCUADRE (recorte + orientación) ═══════════ */
const cropModalEl = document.getElementById('cropModal');
const cropCanvas  = document.getElementById('cropCanvas');
const cropZoom    = document.getElementById('cropZoom');
let _cropCache = null;

function drawCropPreview(){
  const p = POSTERS[selected];
  if(!p || !p.srcImg){ _cropCache=null; return; }
  const land = isLand(p);
  // proporción del FORMATO real elegido (antes esto era un 264×372 fijo, ratio √2 del único
  // A4 de siempre — con cuadrado/clásico/retrato la caja de recorte tiene que seguir la forma
  // de verdad, si no un cuadrado se recortaba dentro de un rectángulo A4 sin que se notara).
  const ratio = Math.min(baseW(p), baseH(p)) / Math.max(baseW(p), baseH(p));
  const LONG = 372, SHORT = Math.round(LONG * ratio);
  const bW = land?LONG:SHORT, bH = land?SHORT:LONG;          // preview grande (va en su propia ventana)
  /* 28-dic (MOM-96): también a lo alto. Con una foto vertical en una pantalla baja (el navegador de Instagram), «Listo»
     quedaba fuera de la vista. Se mide lo que ocupa el resto de la ventana y la foto se queda con lo que sobra. */
  const tarjeta = cropModalEl.querySelector('.mmodal-card');
  let altoMax = LONG;
  if(tarjeta && cropModalEl.classList.contains('open')){
    const caja = document.getElementById('cropBox');
    cropCanvas.style.height = '0px';
    const resto = tarjeta.scrollHeight - caja.offsetHeight;
    altoMax = Math.max(170, cropModalEl.clientHeight - 24 - resto - 4);
  }
  const k  = Math.min(1, Math.max(200, window.innerWidth-88)/bW, altoMax/bH);   // que quepa en móvil sin deformarse
  const W  = Math.round(bW*k), H = Math.round(bH*k);
  cropCanvas.width=W*2; cropCanvas.height=H*2;               // 2x para nitidez
  cropCanvas.style.width=W+'px'; cropCanvas.style.height=H+'px';
  const x = cropCanvas.getContext('2d');
  const cw = cropWindow(p, W*2, H*2);
  x.drawImage(p.srcImg, cw.sx,cw.sy,cw.sw,cw.sh, 0,0,W*2,H*2);
  _cropCache = { kx:(W*2)/cw.sw, ky:(H*2)/cw.sh, maxX:cw.maxX, maxY:cw.maxY };
  // el botón de girar ofrece la OTRA orientación; en un formato cuadrado no hay nada que girar
  const ob = document.getElementById('cropOrient');
  ob.hidden = Math.abs(baseW(p) - baseH(p)) < 1e-6;
  document.getElementById('cropOrientTxt').innerHTML = land
    ? '<span class="es">Vertical</span><span class="en">Portrait</span>'
    : '<span class="es">Horizontal</span><span class="en">Landscape</span>';
  cropZoom.value = Math.round(((p.crop&&p.crop.scale)||1)*100);
  updateCropQuality();
}

/* formato + talla dentro de la propia ventana de encuadre — mismo botón que el de la barra
   lateral (.format-chip/.size-btn, misma CSS), pero apuntando a #cropFormatChips/#cropSizeGrid
   y refrescando el recorte en el sitio en vez de cerrar la ventana. */
function renderCropFormats(){
  const box=document.getElementById('cropFormatChips'), sbox=document.getElementById('cropSizeGrid');
  const p=POSTERS[selected]; if(!box||!sbox||!p) return;
  const pr=prodOf(p);
  if(pr.oneRow){
    box.hidden=false; sbox.innerHTML=''; sbox.hidden=true;
    sizeAsFormatChips(box, p, ()=>{ renderCropFormats(); drawCropPreview(); syncPanelHead(); updateTotal(); applyMountVisual(p); });
    return;
  }
  if(!pr.formats || wallMixed(WALL)){ box.innerHTML=''; box.hidden=true; sbox.innerHTML=''; sbox.hidden=true; return; }
  box.hidden=false; sbox.hidden=false;
  box.innerHTML='';
  FORMAT_ORDER.forEach(fid=>{
    const f=pr.formats[fid];
    const b=document.createElement('button');
    b.type='button';
    b.className='format-chip'+(p.format===fid?' active':'')+(isBestFmt(p,fid)?' best':'');
    const boxH=20, boxW=Math.max(6,Math.round(boxH*f.ratio));
    b.innerHTML = `<span class="format-chip-shape" style="width:${boxW}px;height:${boxH}px"></span>`
      + `<span class="es">${f.es}</span><span class="en">${f.en}</span>`;
    b.onclick=()=>{
      // si la talla actual (S/M/L…) existe también en el formato nuevo, se mantiene
      if(p.format===fid) return;
      if(WALL) pushUndo();
      applyProductSize(p, pickSize(f.sizes, f.sizes.some(x=>x.k===p.sizeKey) ? p.sizeKey : SIZE_DEFAULT), fid);
      trasCambiarCuadro();
      renderCropFormats(); drawCropPreview(); syncPanelHead(); updateTotal(); applyMountVisual(p);
    };
    box.appendChild(b);
  });
  const list = sizesOf(p);
  sbox.style.gridTemplateColumns='repeat('+Math.max(list.length,3)+',1fr)';
  sbox.innerHTML='';
  list.forEach(s=>{
    const b=document.createElement('button');
    b.type='button';
    b.className='size-btn'+(p.sizeKey===s.k?' active':'')+(isBestSize(p,s)?' best':'');
    const d=isLand(p)?[s.d[1],s.d[0]]:s.d;
    b.innerHTML=(isBestSize(p,s)&&inStock(s)?bestTag:'')+s.k+`<small>${cm(d[0])}×${cm(d[1])}</small><small class="size-price">${precioTxt(s.price||0)}</small>`+sizeStockTag(s);
    if(!inStock(s)){ b.disabled=true; b.classList.add('sold-out'); b.title='Sin existencias'; }
    b.onclick=()=>{ if(!inStock(s) || p.sizeKey===s.k) return; if(WALL) pushUndo(); applyProductSize(p,s); trasCambiarCuadro(); renderCropFormats(); drawCropPreview(); syncPanelHead(); updateTotal(); applyMountVisual(p); };
    sbox.appendChild(b);
  });
}
function openCropModal(){
  const p = POSTERS[selected]; if(!p||!p.srcImg) return;
  cropModalEl.classList.add('open');
  renderCropFormats();
  drawCropPreview();
}
function closeCropModal(){ cropModalEl.classList.remove('open'); }
window.addEventListener('resize', () => { if(cropModalEl.classList.contains('open')) drawCropPreview(); });

/* 28-dic (MOM-96) · «atrás» en el móvil: cierra la ventana abierta (encuadre, conjuntos, entorno, panel, carrito…) y solo
   sale del editor si no hay ninguna. Al abrir la primera se añade un paso al historial; se queda puesto aunque la ventana se
   cierre con su botón, y si entonces se vuelve atrás sin nada abierto, se sigue hacia atrás de verdad. */
(function atrasCierraVentanas(){
  if(window.top !== window || (window.MOMENTURIES_EDITOR||{}).vista || !window.MutationObserver) return;
  const pila = [];
  const puesta = () => !!(history.state && history.state.mmVentana);
  const pone = () => { if(!puesta()) history.pushState({ mmVentana:1 }, ''); };
  /* pasos que hay que retroceder para salir del editor (lo usa editor-abrir.js al pulsar «Salir») */
  window.MM_PASOS_SALIR = () => puesta() ? 2 : 1;
  const cierra = el => {
    if(el.id === 'edPanel') closePanel();
    else if(el.id === 'coRoot') closeCheckout();
    else { const b = el.querySelector('.mmodal-head .edp-icon'); if(b) b.click(); else el.classList.remove('open'); }
  };
  const mira = el => {
    const i = pila.indexOf(el), on = el.classList.contains('open');
    if(on && i < 0){ pila.push(el); pone(); } else if(!on && i >= 0) pila.splice(i, 1);
  };
  const mo = new MutationObserver(l => l.forEach(m => mira(m.target)));
  document.querySelectorAll('.mmodal, #edPanel, #coRoot').forEach(el => { mo.observe(el, { attributes:true, attributeFilter:['class'] }); mira(el); });
  window.addEventListener('popstate', () => {
    if(puesta()) return;   // ha vuelto hacia delante
    const el = pila.filter(x => x.classList.contains('open')).pop();
    if(!el){ history.back(); return; }
    cierra(el);
    if(pila.some(x => x !== el && x.classList.contains('open'))) pone();
  });
})();
document.getElementById('edpCrop').addEventListener('click', openCropModal);
document.getElementById('cropClose').addEventListener('click', closeCropModal);
document.getElementById('cropDone').addEventListener('click', closeCropModal);
/* 16-dic · iPhone: alguna ventana (conjuntos, entorno…) se abría sin pintarse hasta que cambiaba otra cosa en la pantalla.
   Al abrir cualquiera se fuerza el pintado: un fotograma nuevo del 3D y un cambio mínimo de opacidad en la ventana. */
(function ventanasVisibles(){
  if(!window.MutationObserver) return;
  const pinta = el => {
    void el.offsetHeight;
    [0, 60, 250, 700].forEach(ms => setTimeout(() => {
      if(!el.classList.contains('open')) return;
      dirty3D = true; el.style.opacity = '.999';
      setTimeout(() => { el.style.opacity = ''; dirty3D = true; }, 34);
    }, ms));
  };
  const abierta = new WeakSet();
  const mo = new MutationObserver(l => l.forEach(m => {
    const el = m.target, on = el.classList.contains('open');
    if(on && !abierta.has(el)){ abierta.add(el); pinta(el); } else if(!on) abierta.delete(el);
  }));
  document.querySelectorAll('.mmodal').forEach(el => mo.observe(el, { attributes:true, attributeFilter:['class'] }));
})();

function setOrientBtn(o){
  const p = POSTERS[selected]; if(!p || p.orient === o) return;
  if(WALL) pushUndo();
  setOrientation(p, o);
  trasCambiarCuadro();
  syncConfigUI();
}

cropZoom.addEventListener('input', ()=>{
  const p = POSTERS[selected]; if(!p||!p.srcImg) return;
  p.crop.scale = (+cropZoom.value)/100;
  applyFrontTexture(selected); drawCropPreview();
});
document.getElementById('cropOrient').addEventListener('pointerdown', e => e.stopPropagation());   // no empieza a arrastrar la foto
document.getElementById('cropOrient').addEventListener('click', ()=>{
  const p = POSTERS[selected]; if(!p) return;
  setOrientBtn(isLand(p) ? 'portrait' : 'landscape');
  renderCropFormats(); drawCropPreview();          // las medidas de las tallas también se giran
});

/* 8-dic (Marc): en el iPhone de Aitor la barra de zoom del encuadre no se movía. Con el dedo, las barras del editor
   (zoom, tamaño e inclinación del texto) se mueven aquí: el valor sale de dónde está el dedo, sin depender de
   acertar en la bolita ni de que Safari no se quede el gesto para hacer scroll de la ventana. */
(function(){
  let el = null;
  const poner = t => {
    const r = el.getBoundingClientRect(), min = +el.min || 0, max = +el.max || 100, st = +el.step || 1;
    const k = Math.max(0, Math.min(1, (t.clientX - r.left) / (r.width || 1)));
    const v = Math.round((min + k * (max - min)) / st) * st;
    if(+el.value !== v){ el.value = v; el.dispatchEvent(new Event('input', { bubbles:true })); }
  };
  document.addEventListener('touchstart', e => {
    const t = e.target;
    if(!(t instanceof HTMLInputElement) || t.type !== 'range' || !t.closest('.editor, .mmodal') || e.touches.length > 1) return;
    el = t; e.preventDefault(); poner(e.touches[0]);
  }, { passive:false, capture:true });
  document.addEventListener('touchmove', e => { if(!el) return; e.preventDefault(); poner(e.touches[0]); }, { passive:false, capture:true });
  const fin = () => { if(!el) return; el.dispatchEvent(new Event('change', { bubbles:true })); el = null; };
  document.addEventListener('touchend', fin, { capture:true }); document.addEventListener('touchcancel', fin, { capture:true });
})();

/* arrastrar la foto dentro del recuadro de encuadre */
let cropDragId=null, cpx=0, cpy=0;
const cropBox = document.getElementById('cropBox');
cropBox.addEventListener('pointerdown', e=>{
  e.preventDefault(); cropDragId=e.pointerId; cpx=e.clientX; cpy=e.clientY;
  try{ cropBox.setPointerCapture(e.pointerId); }catch(_){}
});
cropBox.addEventListener('pointermove', e=>{
  if(cropDragId!==e.pointerId) return;
  const p = POSTERS[selected]; if(!p||!p.srcImg||!_cropCache) return;
  const dx=e.clientX-cpx, dy=e.clientY-cpy; cpx=e.clientX; cpy=e.clientY;
  const c=_cropCache;
  // el preview se pinta a 2x → el desplazamiento del dedo son dx*2 px de canvas
  // se mueve el punto central (en píxeles de la foto), sin salirse de lo que deja la proporción actual
  const img = p.srcImg, cw = cropWindow(p, texW(p), texH(p)), iw = img.naturalWidth, ih = img.naturalHeight;
  if(c.maxX>0) p.crop.cx = Math.max(cw.sw/2/iw, Math.min(1 - cw.sw/2/iw, p.crop.cx - (dx*2/c.kx)/iw));
  if(c.maxY>0) p.crop.cy = Math.max(cw.sh/2/ih, Math.min(1 - cw.sh/2/ih, p.crop.cy - (dy*2/c.ky)/ih));
  applyFrontTexture(selected); drawCropPreview();
});
['pointerup','pointercancel'].forEach(ev=>cropBox.addEventListener(ev, e=>{ cropDragId=null; }));

/* ═══════════ TEXTOS ═══════════ */
const frontInput=document.getElementById('frontText');
const backInput =document.getElementById('backText');
const frontDateInput=document.getElementById('frontDate');
const backDateInput =document.getElementById('backDate');

/* el tamaño de letra ya no lo toca el cliente (era un control más y desbordaba con frases
   largas): buildFrontCanvas/buildBackCanvas lo calculan solas con fitTextSize y dejan el
   resultado en p.frontSize/p.backSize, solo para el archivo de imprenta y el guardado. */
function bindFront(){ const p=POSTERS[selected]; if(!p) return; p.frontText=frontInput.value; p.frontDate=frontDateInput.value; applyFrontTexture(selected); }
function bindBack(){  const p=POSTERS[selected]; if(!p) return; p.backText =backInput.value;  p.backDate=backDateInput.value; applyBackText(selected); }
[frontInput,frontDateInput].forEach(el=>el.addEventListener('input',bindFront));
if(!FRONT_TEXT){   // sin frase delante: se esconden su rótulo, el campo y la fila de letra y fecha
  const lab = frontInput.previousElementSibling, row = frontInput.nextElementSibling;
  [lab, frontInput, row].forEach(el => { if(el) el.hidden = true; });
  if(row) row.style.display = 'none';
}
[backInput,backDateInput].forEach(el=>el.addEventListener('input',bindBack));
const frontSizeRange = document.getElementById('frontSizeRange');
function syncFrontZoneUI(){
  const p = POSTERS[selected]; if(!p) return;
  const zona = p.frontY < 50 ? 'top' : 'bottom';
  document.querySelectorAll('#frontZoneTabs [data-zone]').forEach(b => { const on = b.dataset.zone === zona; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  frontSizeRange.value = p.frontMax || 260;
  const rr = document.getElementById('frontRotRange'); if(rr) rr.value = p.frontRot || 0;
  rotTxt(p.frontRot || 0);
}
document.querySelectorAll('#frontZoneTabs [data-zone]').forEach(b => b.addEventListener('click', () => {
  const p = POSTERS[selected]; if(!p) return;
  p.frontX = 50; p.frontY = b.dataset.zone === 'top' ? 14 : 86;
  syncFrontZoneUI(); renderTwo('front'); renderDeco('front'); applyFrontTexture(selected);
}));
frontSizeRange.addEventListener('input', () => { const p = POSTERS[selected]; if(!p) return; p.frontMax = +frontSizeRange.value; applyFrontRapido(selected); });
frontSizeRange.addEventListener('change', () => applyFrontTexture(selected));
const frontRotRange = document.getElementById('frontRotRange');
/* 8-dic (Marc): el botón de al lado enseña los grados que lleva (antes ponía siempre «0°»); tocarlo la deja recta */
function rotTxt(v){ const b = document.getElementById('frontRot0'); if(b) b.textContent = (v > 0 ? '+' : '') + v + '°'; }
frontRotRange.addEventListener('input', () => {
  const p = POSTERS[selected]; if(!p) return;
  let v = +frontRotRange.value; if(Math.abs(v) <= 2) v = 0;   // cerca de recto, se queda recto
  p.frontRot = v; rotTxt(v); applyFrontRapido(selected);
});
frontRotRange.addEventListener('change', () => { syncFrontZoneUI(); applyFrontTexture(selected); });
document.getElementById('frontRot0').addEventListener('click', () => { const p = POSTERS[selected]; if(!p) return; p.frontRot = 0; syncFrontZoneUI(); applyFrontTexture(selected); });
const backSizeRange = document.getElementById('backSizeRange');
function syncBackZoneUI(){
  const p = POSTERS[selected]; if(!p) return;
  document.querySelectorAll('#backZoneTabs [data-zone]').forEach(b => {
    const on = b.dataset.zone === (p.backZone || 'bottom');
    b.classList.toggle('active', on); b.setAttribute('aria-pressed', on);
  });
  backSizeRange.value = p.backMax || 200;
}
document.querySelectorAll('#backZoneTabs [data-zone]').forEach(b => b.addEventListener('click', () => {
  const p = POSTERS[selected]; if(!p) return;
  p.backZone = b.dataset.zone; syncBackZoneUI(); setFace(true); applyBackText(selected);
}));
backSizeRange.addEventListener('input', () => {
  const p = POSTERS[selected]; if(!p) return;
  p.backMax = +backSizeRange.value; applyBackText(selected);
});
backSizeRange.addEventListener('focus', () => setFace(true));
[frontInput,frontDateInput].forEach(el=>el.addEventListener('focus',()=>{ setFace(false); }));
/* Aitor: "por detrás se tiene que ver cerca para apreciar lo que has escrito" — al escribir
   la dedicatoria la cámara se acerca sola (como el zoom manual, mismo tZ); al salir de ese
   campo vuelve a alejarse. */
[backInput,backDateInput].forEach(el=>el.addEventListener('focus',()=>{ setFace(true); }));
[backInput,backDateInput].forEach(el=>el.addEventListener('blur',()=>{ zoomForBack(false); }));
document.querySelectorAll('#faceTabs [data-face]').forEach(b => b.addEventListener('click', () => setFace(b.dataset.face === 'back')));

/* 4-nov · Al escribir, el cuadro se acerca y se ve entero. En el móvil se quita todo: solo el cuadro y, justo encima
   del teclado, la barra donde se escribe con su OK (visualViewport dice cuánto queda libre). */
const TXT_CAMPOS = '.txt-input,.txt-area,.txt-date';
const typeOk = document.createElement('button');
typeOk.type = 'button'; typeOk.className = 'type-ok'; typeOk.textContent = 'OK';
typeOk.addEventListener('pointerdown', e => e.preventDefault());   // que no se pierda el foco antes del clic
typeOk.addEventListener('click', () => { const a = document.activeElement; if(a && a.blur) a.blur(); });
function colocaBarra(){
  if(!TYPING_BAR) return;
  const vv = window.visualViewport, abajo = vv ? vv.offsetTop + vv.height : innerHeight;
  panelEl.style.top = Math.max(0, abajo - panelEl.offsetHeight) + 'px';
  applySelection(); dirty3D = true;
}
function typingOn(el){
  TYPING = true;
  TYPING_BAR = isMobileView();
  if(TYPING_BAR){
    panelEl.querySelectorAll('.typing-path').forEach(n => n.classList.remove('typing-path'));
    for(let n = el; n && n !== panelEl; n = n.parentElement) n.classList.add('typing-path');
    el.after(typeOk);
    editorRootEl.classList.add('ed-typing');
    colocaBarra();
    setTimeout(colocaBarra, 350);   // el teclado tarda en salir
  }
  applySelection(); dirty3D = true;
}
function typingOff(){
  if(!TYPING) return;
  TYPING = false; TYPING_BAR = false;
  editorRootEl.classList.remove('ed-typing'); panelEl.style.top = '';
  typeOk.remove();
  panelEl.querySelectorAll('.typing-path').forEach(n => n.classList.remove('typing-path'));
  applySelection(); dirty3D = true;
}
/* 10-nov (Marc): mientras se cambia algo del diseño (cualquier control del panel) el cuadro no se va para atrás */
const enBloqueTexto = el => !!(el && panelEl.contains(el));
let _toqueTexto = 0;
panelEl.addEventListener('pointerdown', e => { if(enBloqueTexto(e.target)) _toqueTexto = Date.now(); }, true);
/* sin barra de teclado (deslizadores, botones): el cuadro sigue grande, pero se quita la barra del móvil */
function barraOff(){
  if(!TYPING_BAR) return;
  TYPING_BAR = false; editorRootEl.classList.remove('ed-typing'); panelEl.style.top = ''; typeOk.remove();
  panelEl.querySelectorAll('.typing-path').forEach(n => n.classList.remove('typing-path'));
  applySelection(); dirty3D = true;
}
function mirandoTexto(){ if(TYPING) return; TYPING = true; applySelection(); dirty3D = true; }
panelEl.addEventListener('focusin', e => { if(e.target.matches(TXT_CAMPOS)) typingOn(e.target); else if(enBloqueTexto(e.target)){ barraOff(); mirandoTexto(); } });
panelEl.addEventListener('focusout', () => setTimeout(() => {
  const a = document.activeElement;
  if(a && a.matches && a.matches(TXT_CAMPOS)) return;
  if(enBloqueTexto(a) || Date.now() - _toqueTexto < 500){ barraOff(); return; }   // sigue en el bloque de Texto
  typingOff();
}, 60));
/* tocar fuera del panel (la escena, las barras) devuelve el cuadro a su sitio, salvo que se esté arrastrando la frase */
document.addEventListener('pointerdown', e => {
  if(!TYPING || (panelEl.contains(e.target))) return;
  /* tocar el propio cuadro tampoco lo devuelve a la pared */
  const q = POSTERS[selected];
  if(q && e.target === canvas){ const objs = [q.mesh]; if(q.backPlane) objs.push(q.backPlane); if(pickHit(e.clientX, e.clientY, objs)){ _toqueTexto = Date.now(); return; } }
  setTimeout(() => { if(!textDrag && !(document.activeElement && document.activeElement.matches && document.activeElement.matches(TXT_CAMPOS))) typingOff(); }, 30);
}, true);
if(window.visualViewport){ visualViewport.addEventListener('resize', colocaBarra); visualViewport.addEventListener('scroll', colocaBarra); }

/* Selector de tipografía: un botón + lista, sin <select> nativo porque no deja pintar
   cada opción con su propia fuente de forma fiable en todos los navegadores. Cada opción
   se escribe con LO QUE EL CLIENTE YA HA PUESTO en ese campo (o un ejemplo si aún no ha
   escrito nada), para que se vea de verdad cómo queda antes de elegir. */
function buildFontDD(container, getInput, getKey, setKey, sample){
  container.innerHTML = '<button type="button" class="font-dd-btn"><span></span>'
    + '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg></button>'
    + '<div class="font-dd-list"></div>';
  const btn = container.querySelector('.font-dd-btn'), lbl = btn.querySelector('span'), list = container.querySelector('.font-dd-list');
  function text(){ const t = getInput().value.trim(); return t || sample; }
  function renderList(){
    list.innerHTML = '';
    FONTS.forEach((f, i) => {
      if(i === 0 || !!f.fav !== !!FONTS[i-1].fav){
        const h = document.createElement('p'); h.className = 'font-dd-head';
        h.innerHTML = f.fav ? '<span class="es">Favoritas</span><span class="en">Favourites</span>' : '<span class="es">Más letras</span><span class="en">More fonts</span>';
        list.appendChild(h);
      }
      const opt = document.createElement('button');
      opt.type = 'button';
      opt.className = 'font-dd-opt' + (f.id === getKey() ? ' active' : '');
      opt.style.fontFamily = f.family; opt.style.fontWeight = f.weight; opt.style.fontStyle = f.style;
      opt.innerHTML = '<small>' + f.label + '</small>' + text();
      opt.onclick = () => { setKey(f.id); close(); render(); };
      list.appendChild(opt);
    });
  }
  function render(){
    const f = fontOf(getKey());
    lbl.textContent = f.label; lbl.style.fontFamily = f.family; lbl.style.fontWeight = f.weight; lbl.style.fontStyle = f.style;
  }
  function close(){ container.classList.remove('open'); document.removeEventListener('click', onDocClick); }
  function onDocClick(e){ if(!container.contains(e.target)) close(); }
  btn.onclick = () => {
    const willOpen = !container.classList.contains('open');
    document.querySelectorAll('.font-dd.open').forEach(d => d !== container && d.classList.remove('open'));
    if(willOpen){ renderList(); container.classList.add('open'); document.addEventListener('click', onDocClick); }
    else close();
  };
  render();
  return { render, renderList };
}
const frontFontDD = buildFontDD(document.getElementById('frontFontDD'),
  () => frontInput, () => (POSTERS[selected]||{}).frontFont || FONT_DEFAULT,
  id => { const p=POSTERS[selected]; if(!p) return; p.frontFont=id; applyFrontTexture(selected); }, 'Para siempre juntos');
const backFontDD = buildFontDD(document.getElementById('backFontDD'),
  () => backInput, () => (POSTERS[selected]||{}).backFont || FONT_DEFAULT,
  id => { const p=POSTERS[selected]; if(!p) return; p.backFont=id; applyBackText(selected); }, 'Con todo mi cariño');
frontInput.addEventListener('input', () => frontFontDD.render());
backInput.addEventListener('input', () => backFontDD.render());

/* ═══════════ TOTAL / SELECCIÓN / CARRITO ═══════════ */
/* ═══ DESCUENTO POR COMBINACIÓN ═══
   Cuantos más cuadros van en el mismo pedido, más barato sale cada uno. Es lo que la ficha
   de producto anuncia como "combinaciones 2, 3 y 4", así que el carrito tiene que cumplirlo.
   OJO AL MARGEN: las Paredes de ensueño llevan de 3 a 10 piezas por definición, así que
   entran de lleno en el tramo más alto. Los porcentajes son un valor de partida:
   se cambian aquí y en el bloque .pk- de cuadro.html / pdp.css. */
const PACK_TIERS = [ {n:4, pct:20}, {n:3, pct:15}, {n:2, pct:10} ];   // 1-dic (Marc): 2 → 10 %, 3 → 15 %, 4 o más → 20 % (antes 3-4 → 15 %, 5+ → 20 %)
/* 10-nov (Marc): quitar del carrito. La pieza se queda en gris con «Volver a ponerlo» durante QUITAR_MIN minutos: no cuenta
   en el precio, el descuento ni el pedido, y no se ve en el 3D. Pasado ese rato se quita de verdad (removePoster). */
const QUITAR_MIN = 10;
const vivo = p => !p.fuera, cuenta = p => !!p.srcImg && !p.fuera;
function quitarDelCarrito(p){
  if(!p || p.fuera) return;
  mmEv('quitar_del_carrito');
  p.fuera = Date.now(); if(p.rig) p.rig.visible = false;
  clearTimeout(p._tFuera); p._tFuera = setTimeout(() => quitarYa(p), QUITAR_MIN * 60e3);
  dirty3D = true; _userEdited = true; refrescaCarrito();
}
function reponerEnCarrito(p){
  if(!p || !p.fuera) return;
  mmEv('reponer_en_carrito');
  clearTimeout(p._tFuera); p.fuera = 0; if(p.rig) p.rig.visible = true;
  dirty3D = true; _userEdited = true; refrescaCarrito();
}
function quitarYa(p){
  if(!p.fuera) return;
  const i = POSTERS.indexOf(p); p.fuera = 0; if(p.rig) p.rig.visible = true;
  if(i >= 0) removePoster(i);
  refrescaCarrito();
}
function refrescaCarrito(){ updateTotal(); coRenderSum(); renderThumbs(); }
function packPieces(){ return POSTERS.filter(cuenta).length; }
function packPct(){ const n = packPieces(), t = PACK_TIERS.find(t=>n>=t.n); return t ? t.pct : 0; }
function coGross(){ return POSTERS.filter(cuenta).reduce((s,p)=>s+(p.price||0),0); }
function coDiscount(){ return Math.round(coGross()*packPct())/100; }
function coSubtotal(){ return Math.round((coGross()-coDiscount())*100)/100; }

function precioTxt(n){ return n.toFixed(2).replace('.',',') + '€'; }
function updateTotal(){
  scheduleSave();
  /* En un conjunto cuenta la pared entera (hay que llenarla para pedirla); sueltos, los que llevan foto,
     y sin ninguna, los huecos que hay. Con descuento por cantidad sale el precio tachado al lado. */
  const conFoto = POSTERS.filter(cuenta);
  const piezas = (WALL || !conFoto.length) ? POSTERS.filter(vivo) : conFoto;
  const bruto = piezas.reduce((s,p)=>s+(p.price||0),0);
  const t = PACK_TIERS.find(t=>piezas.length>=t.n), pct = t ? t.pct : 0;
  const total = Math.round((bruto - Math.round(bruto*pct)/100)*100)/100;
  const el = document.getElementById('cartTotal');
  /* 20-nov (Marc): cambiando un pedido ya pagado, el botón dice si sale más caro, más barato o igual que lo que pagó
     (lo exacto lo da el Vestuario al pulsar «Guardar cambios») */
  if(el && CAMBIO && CAMBIO.pagado != null){
    /* lo de tarifa por lo que de verdad pagó (factor: con un código del 20 %, 0,8; en un pedido a 0 €, 0), igual que el Vestuario */
    const d = Math.round((total * (CAMBIO.factor != null ? CAMBIO.factor : 1) - CAMBIO.pagado)*100)/100;
    el.innerHTML = ' · ' + (Math.abs(d) < 0.01 ? '<span class="es">mismo precio</span><span class="en">same price</span>'
      : d > 0 ? '+' + precioTxt(d) + ' <span class="es">más</span><span class="en">more</span>'
      : precioTxt(-d) + ' <span class="es">menos</span><span class="en">less</span>');
  } else if(el) el.innerHTML = ' · ' + (pct ? '<s>' + precioTxt(bruto) + '</s> ' : '') + precioTxt(total);
  const lb = document.getElementById('cartLabel');
  if(lb) lb.innerHTML = conFoto.length
    ? (CAMBIO ? '<span class="es">Guardar cambios</span><span class="en">Save changes</span>' : '<span class="es">Añadir al carrito</span><span class="en">Add to cart</span>')
    : '<span class="es">Sube tu foto</span><span class="en">Upload your photo</span>';
  programarPreparacion();
}

function selectPoster(i){ selected=i; renderThumbs(); applySelection(); syncConfigUI(); }
function syncPanelHead(){
  const p = POSTERS[selected]; if(!p) return;
  document.getElementById('edpNum').textContent  = (selected+1);
  document.getElementById('edpDims').textContent = (WALL ? 'de ' + POSTERS.length + ' · ' : '') + prodOf(p).name + ' · ' + dimsLabel(p);
  document.getElementById('currentPrice').textContent = (p.price||0).toFixed(2).replace('.',',')+'€';
  const wn = document.getElementById('wallSizeNote');
  if(wn){
    wn.hidden = !WALL;
    if(WALL) wn.innerHTML = WALL.fridge
      ? '<span class="es">Imán <b>' + p.sizeKey + '</b> fijado por el conjunto «' + WALL.name + '». Para otra medida, cambia de conjunto.</span><span class="en">Magnet size <b>' + p.sizeKey + '</b> is set by the “' + WALL.name + '” set. Pick another set for a different size.</span>'
      : wallMixed(WALL)
      ? (wallScales(WALL).length > 1
        ? '<span class="es">Este conjunto mezcla tamaños: no se cambia el formato. Súbelo o bájalo entero arriba, en <b>Tamaño</b>.</span><span class="en">This set mixes sizes, so the format stays. Scale the whole set up top, under <b>Size</b>.</span>'
        : '<span class="es">Este conjunto mezcla tamaños y ya va de la talla más pequeña a la más grande: solo existe en esta medida.</span><span class="en">This set already runs from the smallest size to the largest, so it only comes in this size.</span>')
      : wallSizes(WALL).length > 1
      ? '<span class="es">En un conjunto todos los cuadros van a la misma medida. Cámbiala arriba, en <b>Tamaño</b>.</span><span class="en">In a set every print is the same size. Change it up top, under <b>Size</b>.</span>'
      : '<span class="es">Talla <b>' + p.sizeKey + '</b> fijada por la pared «' + WALL.name + '». Para otra medida, cambia de pared.</span><span class="en">Size <b>' + p.sizeKey + '</b> is set by the “' + WALL.name + '” wall. Pick another wall for a different size.</span>';
  }
}
function syncConfigUI(){
  const p = POSTERS[selected]; if(!p) return;
  frontInput.value=p.frontText||''; frontDateInput.value=p.frontDate||'';
  /* 16-oct · el imán no lleva nada detrás (va pegado a la nevera): fuera pestañas y dedicatoria. La dedicatoria NO se
     borra: en «Todos los formatos» (producto.html) se puede cambiar de producto, y al volver a cuadro sigue ahí. Mientras
     es imán ni se dibuja (applyBackText) ni va al carrito. */
  syncBackForProduct(p);
  backInput.value =p.backText ||''; backDateInput.value =p.backDate ||'';
  syncBackZoneUI();
  if(!p.frontFont) p.frontFont = FONT_DEFAULT;
  if(!p.backFont)  p.backFont  = FONT_DEFAULT;
  frontFontDD.render(); backFontDD.render(); renderTxtExtras();
  document.getElementById('edpCrop').style.display = p.srcImg ? 'block' : 'none';
  document.getElementById('edpSwap').style.display = (WALL && WALL.pieces && WALL.pieces.length > 1 && POSTERS.length > 1) ? 'block' : 'none';
  renderPtypes(); renderFormats(); renderSizes(); renderMounts(); syncPanelHead();
  if(hangerModalEl && hangerModalEl.classList.contains('open')) renderHangerChips();
  if(cropModalEl.classList.contains('open')) drawCropPreview();
}

document.getElementById('addToCart').addEventListener('click', async ()=>{
  const withPhoto = POSTERS.filter(cuenta).length, enPared = POSTERS.filter(vivo).length;
  if(!withPhoto){ pickMode='add'; fileInput.click(); return; }
  // red de seguridad: los botones de talla agotada ya están desactivados, pero un diseño
  // guardado de antes o una pared abierta por URL podrían traer una
  const agotado = POSTERS.findIndex(p=>p.srcImg && !inStock(sizeOf(p)));
  if(agotado >= 0){ toast('Uno de los cuadros lleva una talla sin existencias: cámbiala para seguir'); selectPoster(agotado); return; }
  if(WALL && withPhoto < enPared){
    const faltan = enPared - withPhoto;
    toast(faltan===1 ? 'Falta 1 foto para completar la pared' : 'Faltan ' + faltan + ' fotos para completar la pared');
    const i = POSTERS.findIndex(p=>!p.srcImg); if(i>=0) selectPoster(i);
    return;
  }
  const total = POSTERS.reduce((s,p)=>s+(p.price||0),0).toFixed(2).replace('.',',');

  // foto muy muy pequeña: solo se avisa (no se para la compra; al imprimir se mejora con IA)
  // 10-nov: el aviso de foto pequeña ya sale en el carrito, en su línea
  // el carrito es el panel lateral: de ahí se pasa al pago
  openCheckout();
});

/* ═══════════ ABRIR / CERRAR EDITOR ═══════════ */
const editorEl = document.getElementById('editor');
function openEditor(){
  editorEl.classList.add('open');
  document.body.style.overflow = 'hidden';
  editorOpen = true; dirty3D = true;
  resize3D(); needResize = false;  // encuadre correcto ya en el primer fotograma (y sin repetirlo en el primer animate: 29-nov, cada setSize rehace el lienzo)
  /* 22-nov · velocidad: la primera vez, los shaders se compilan en segundo plano (KHR_parallel_shader_compile)
     antes del primer render; antes el primer render esperaba a la tarjeta gráfica y bloqueaba la página ~0,5-1 s
     en un móvil. Si tarda más de 2,5 s o falla, se dibuja igual (como antes) */
  if(!shadersListos && renderer.compileAsync){
    shadersListos = true;
    let hecho = false; const seguir = () => { if(hecho) return; hecho = true; if(editorOpen && !raf3d){ dirty3D = true; animate(); } };
    try{ renderer.compileAsync(scene, camera).then(seguir, seguir); }catch(e){ seguir(); }
    setTimeout(seguir, 2500);
  } else if(!raf3d) animate();
  syncTools(); syncViewerHint();   // la nevera del imán se pone sin pasar por setScene: rótulo de Entorno y ayuda
}
function closeEditor(){
  /* 13-nov · dentro de la ventana «Ver en 3D» de la cuenta: Salir cierra la ventana, no deja la ficha dentro */
  if(window.top !== window){ try{ parent.postMessage({ mm:'cerrar3d' }, location.origin); }catch(e){} }
  closePanel();
  editorEl.classList.remove('open');
  document.body.style.overflow = '';
  editorOpen = false;              // el bucle 3D se detiene solo en el próximo frame
}
function openEditorWithType(t){
  if(PRODUCTS[t]) defaultType = t;
  const p = POSTERS[selected];
  // si solo está el póster placeholder, adopta el producto elegido
  if(POSTERS.length===1 && p && !p.srcImg){
    p.ptype = defaultType;
    p.mount = PRODUCTS[defaultType].hanger;
    { const pr = PRODUCTS[defaultType], fmt = pr.formats ? FORMAT_DEFAULT : null;
      applyProductSize(p, defSizeOf(pr, fmt), fmt); }
    layout(); updateTotal(); syncConfigUI(); applyMountVisual(p);
  }
  openEditor();
}
(function(){ var _b=document.getElementById('btnOpenEditor'); if(_b) _b.addEventListener('click', function(){ openEditorWithType(defaultType); }); })();
document.getElementById('edClose').addEventListener('click', closeEditor);
window.addEventListener('keydown', e=>{
  if(e.key!=='Escape') return;
  if(cropModalEl.classList.contains('open')) closeCropModal();
  else if(wallModalEl && wallModalEl.classList.contains('open')) closeWallModal();
  else if(document.getElementById('myWallModal').classList.contains('open')) closeMyWall();
  else if(document.getElementById('roomModal').classList.contains('open')) closeRoomModal();
  else if(hangerModalEl.classList.contains('open')) closeHangerModal();
  else if(panelOpen) closePanel();
  else if(editorOpen) closeEditor();
});

/* ═══════════ TOAST / NAV ═══════════ */
let toastTimer=null;
function toast(msg, ms){
  const el = document.getElementById('toast');
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>el.classList.remove('show'), ms || 2200);
}
window.addEventListener('scroll', ()=>{ const n = document.getElementById('nav'); if(n) n.classList.toggle('floating', window.scrollY>20); }, {passive:true});   // 22-dic: en el editor no hay menú y daba error al bajar

/* ═══════════ INIT ═══════════ */
addPoster();   // empieza vacío: un póster "SUBE TU FOTO" listo para personalizar
/* entrada desde la landing con la foto ya elegida (photo-handoff.js):
   se recoge el File original de IndexedDB, se abre el editor y se monta en 3D. */
let HANDOFF_FIT = null;   // formato fijado y sin recorte para la foto que llega de un personalizado
(function pickUpHandoffPhoto(){
  if(!window.MOMENTURIES_PHOTO) return;
  if(new URLSearchParams(location.search).get('foto') !== '1') return;
  window.MOMENTURIES_PHOTO.take().then(async function(file){
    const files = Array.isArray(file) ? file : (file ? [file] : []);   // una (versión vieja) o varias
    if(!files.length) return;
    openEditor();
    /* 3-nov · diseño personalizado añadido desde el personalizador: primero vuelve lo que había y el diseño se suma */
    const _aq = new URLSearchParams(location.search);
    if(_aq.get('anadir') === '1'){
      try{ const st = store(), saved = st && await st.get(SAVE_KEY); if(saved && saved.items && saved.items.length) await restoreDesign(saved); }catch(e){}
      if(_aq.get('encuadre') === '0') HANDOFF_FIT = { format: FORMATS[_aq.get('formato')] ? _aq.get('formato') : 'retrato' };
      history.replaceState(null, '', location.pathname);
      ingestFiles(files, 'add');
      const b = document.getElementById('btnSample'); if(b) b.hidden = true;
      toast('Diseño añadido a tu pedido');
      return;
    }
    /* ?talla= (p. ej. el imán en 10×15 para un diseño): la pieza vacía toma esa medida antes de recibirlo */
    const _tk = _aq.get('talla'), _p = POSTERS[selected];
    if(_tk && _p && !prodOf(_p).formats){ const sz = prodOf(_p).sizes.find(s => s.k === _tk); if(sz && inStock(sz)) applyProductSize(_p, sz); }
    /* 16-oct · los pósters personalizados (cielo.html, mapa.html) llegan con ?formato=retrato&encuadre=0: ya
       vienen en 3:4 con el texto colocado, así que entran directos en Retrato y sin pasar por el recorte.
       Solo para esta foto; después el cliente puede cambiar de formato como siempre. */
    const _hq = new URLSearchParams(location.search);
    if(_hq.get('encuadre') === '0') HANDOFF_FIT = { format: FORMATS[_hq.get('formato')] ? _hq.get('formato') : 'retrato' };
    ingestFiles(files, 'replace');
    const b = document.getElementById('btnSample'); if(b) b.hidden = true;
  });
})();

// entrada directa desde la landing: producto.html?type=metal|madera|nevera
const _urlType = new URLSearchParams(location.search).get('type');
const _EDCFG = window.MOMENTURIES_EDITOR || {};
if(_EDCFG.lock) document.documentElement.classList.add('ed-locked');
if(_urlType && PRODUCTS[_urlType]){
  /* 28-oct · al terminar de cargar el script: abrir aquí mismo tocaba editorRootEl antes de declararse y fallaba */
  if(_urlType === 'nevera' && ROOM_CFG.mode === 'none'){ ROOM_CFG.mode = 'geo'; ROOM_CFG.scene = 'nevera-negra'; }   // el imán, en su nevera
  queueMicrotask(() => openEditorWithType(_urlType));
}else if(_EDCFG.product && PRODUCTS[_EDCFG.product]){
  /* pagina dedicada: fija el producto pero NO abre el editor (se ve antes el marketing) */
  defaultType = _EDCFG.product;
  const _p0 = POSTERS[selected];
  if(POSTERS.length===1 && _p0 && !_p0.srcImg){
    _p0.ptype = _EDCFG.product;
    _p0.mount = PRODUCTS[_EDCFG.product].hanger;
    { const _pr = PRODUCTS[_EDCFG.product], _fmt = _pr.formats ? (FORMATS[_EDCFG.format] ? _EDCFG.format : FORMAT_DEFAULT) : null;
      applyProductSize(_p0, defSizeOf(_pr, _fmt), _fmt); }
    layout(); updateTotal(); syncConfigUI(); applyMountVisual(_p0);
  }
  /* 16-oct · el imán se enseña en una nevera desde el principio */
  if(_EDCFG.product === 'nevera' && ROOM_CFG.mode === 'none'){ ROOM_CFG.mode = 'geo'; ROOM_CFG.scene = 'nevera-negra'; }
}


/* ═══════════ CHECKOUT EN LA PROPIA PÁGINA (panel lateral, patrón Mixtiles) ═══════════
   Es el carrito: enseña el resumen y recoge correo y dirección sin salir del editor.
   El botón final crea el carrito en Shopify con esos datos y lleva a su página de pago.
   Las tarifas de envío de abajo son las mismas que tiene la tienda en Shopify: si se cambian
   allí, hay que cambiarlas aquí. */
const SHIPPING = {
  ES:  [ {id:'std', es:'Envío estándar', en:'Standard shipping', dias:'2-7 días laborables', days:'2-7 working days', price:5.00, free:60} ],
  ESI: [ {id:'std', es:'Envío estándar', en:'Standard shipping', dias:'2-7 días laborables', days:'2-7 working days', price:7.00, free:60} ],
  EU:  [ {id:'std', es:'Envío estándar', en:'Standard shipping', dias:'4-10 días laborables', days:'4-10 working days', price:9.99, free:60} ],
  INT: [ {id:'std', es:'Envío estándar', en:'Standard shipping', dias:'7-15 días laborables', days:'7-15 working days', price:14.90, free:60} ],
};
const ENVIO_INT = ['US','GB','CH','NO','CA','AU','JP','KR','AE','IL','HK','SG','MY','NZ','AR'];
const eur = n => n.toFixed(2).replace('.', ',') + '€';
const coEl = id => document.getElementById(id);
const CO = { step:'mail', ship:'std', mail:'', envio:null };


/* zonas de envío de la tienda (11-nov): España peninsular; Baleares, Canarias, Ceuta y Melilla (por el C.P.: 07, 35, 38, 51, 52);
   la UE con Portugal; e Internacional (ENVIO_INT). Gratis desde 60 € en todas. */
function coShipOpts(){
  const c = (coEl('coCountry')||{}).value || 'ES';
  if(c === 'ES') return /^(07|35|38|51|52)/.test(((coEl('coZip')||{}).value || '').trim()) ? SHIPPING.ESI : SHIPPING.ES;
  return ENVIO_INT.includes(c) ? SHIPPING.INT : SHIPPING.EU;
}
function coShipSel(){ const o=coShipOpts(); return o.find(x=>x.id===CO.ship) || o[0]; }
function coShipCost(){ const o=coShipSel(); return (o.free!=null && coSubtotal()>=o.free) ? 0 : o.price; }

function coRenderShip(){
  const box = coEl('coShipOpts'); if(!box) return;
  const opts = coShipOpts();
  if(!opts.some(o=>o.id===CO.ship)) CO.ship = opts[0].id;
  box.innerHTML = opts.map(o=>{
    const free = (o.free!=null && coSubtotal()>=o.free);
    return `<label class="co-ship-opt${o.id===CO.ship?' on':''}">
      <input type="radio" name="coship" value="${o.id}"${o.id===CO.ship?' checked':''}>
      <span><b><span class="es">${o.es}</span><span class="en">${o.en}</span></b>
        <small><span class="es">${o.dias}</span><span class="en">${o.days}</span></small></span>
      <span class="co-ship-price">${free ? 'Gratis' : eur(o.price)}</span></label>`;
  }).join('');
  box.querySelectorAll('input[name="coship"]').forEach(r=>{
    r.addEventListener('change', ()=>{ CO.ship = r.value; coRenderShip(); coRenderSum(); });
  });
}

/* 31-oct · la frase que va en la pieza (la dedicatoria del dorso, o la de delante), debajo de cada línea del carrito */
const coEsc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
function fraseDe(p){
  const f = (p.ptype !== 'nevera' && p.backText && p.backText.trim()) || (p.frontText && p.frontText.trim()) || '';
  return f.replace(/\s+/g, ' ');
}
const coFrase = p => { const f = fraseDe(p); return f ? `<em class="co-sum-frase">«${coEsc(f)}»</em>` : ''; };
document.addEventListener('change', e => { if(e.target && e.target.id === 'coVerMejora') CO.verMejora = e.target.checked; });
document.addEventListener('click', e => {
  const q = e.target.closest && e.target.closest('[data-quitar],[data-reponer]'); if(!q || !q.closest('#coSum')) return;
  const p = POSTERS[+(q.dataset.quitar ?? q.dataset.reponer)];
  if(q.dataset.quitar != null) quitarDelCarrito(p); else reponerEnCarrito(p);
});
function coRenderSum(){
  const box = coEl('coSum'); if(!box) return;
  const items = POSTERS.filter(p=>p.srcImg);
  const envio = coSubtotal() > 0 ? coShipCost() : 0;   // 28-dic (MOM-97): el envío, a la vista y sumado; sin dirección todavía, el de la península
  const lines = items.map(p=>{
    const pr = prodOf(p), k = POSTERS.indexOf(p);
    const mount = pr.mounts ? ' · ' + (MOUNTS[mountOf(p)]||{}).label : '';
    if(p.fuera) return `<div class="co-sum-line fuera">
      ${p.thumb ? `<img class="co-sum-thumb" src="${p.thumb}" alt="">` : '<div class="co-sum-thumb"></div>'}
      <span class="co-sum-txt"><b>${pr.name}</b><small><span class="es">Quitado · lo guardamos aquí unos minutos</span><span class="en">Removed · kept here for a few minutes</span></small></span>
      <button type="button" class="co-reponer" data-reponer="${k}"><span class="es">Volver a ponerlo</span><span class="en">Put it back</span></button></div>`;
    return `<div class="co-sum-line">
      ${p.thumb ? `<img class="co-sum-thumb" src="${p.thumb}" alt="">` : '<div class="co-sum-thumb"></div>'}
      <span class="co-sum-txt"><b>${pr.name}</b><small>${dimsLabel(p)}${mount}</small>${coFrase(p)}${avisoIA(p)}</span>
      <span class="co-sum-amt">${eur(p.price||0)}<button type="button" class="co-quitar" data-quitar="${k}" aria-label="Quitar del carrito"><span class="es">Quitar</span><span class="en">Remove</span></button></span></div>`;
  }).join('');
  const dto = coDiscount();
  /* 10-nov (Marc): si alguna foto se retoca, el cliente puede pedir verla antes de que se imprima (va en el pedido) */
  const ver = items.some(p => cuenta(p) && mejoraDe(p)) ? `<label class="co-ver"><input type="checkbox" id="coVerMejora"${CO.verMejora ? ' checked' : ''}><span><b><span class="es">Quiero ver la foto retocada antes de imprimirla</span><span class="en">Show me the retouched photo before printing</span></b><small><span class="es">Te la mandamos por correo. Si en 48 h no contestas, la imprimimos.</span><span class="en">We email it to you. No reply in 48 h, we print it.</span></small></span></label>` : '';
  box.innerHTML = lines + ver + `<div class="co-sum-rule"></div>
    ${dto ? `<div class="co-sum-row"><span><span class="es">Subtotal</span><span class="en">Subtotal</span></span><span>${eur(coGross())}</span></div>
    <div class="co-sum-row co-sum-dto"><span><span class="es">Combinación de ${packPieces()} cuadros</span><span class="en">Set of ${packPieces()} prints</span> &minus;${packPct()}%</span><span>&minus;${eur(dto)}</span></div>` : ''}
    <div class="co-sum-row"><span><span class="es">${dto ? 'Subtotal con descuento' : 'Subtotal'}</span><span class="en">${dto ? 'Discounted subtotal' : 'Subtotal'}</span></span><span>${eur(coSubtotal())}</span></div>
    <div class="co-sum-row"><span><span class="es">Envío${envio ? ' a la península' : ''}</span><span class="en">Shipping${envio ? ' to mainland Spain' : ''}</span></span><span>${envio ? eur(envio) : '<span class="es">Gratis</span><span class="en">Free</span>'}</span></div>
    ${envio ? `<small class="co-envio-nota"><span class="es">Baleares, Canarias, Ceuta y Melilla: ${eur(SHIPPING.ESI[0].price)}. Otros países: lo verás al pagar.</span><span class="en">Balearic and Canary Islands, Ceuta and Melilla: ${eur(SHIPPING.ESI[0].price)}. Other countries: shown at checkout.</span></small>` : ''}
    <div class="co-sum-row total"><span>Total</span><span>${eur(coSubtotal() + envio)}<small><span class="es">IVA incl.</span><span class="en">VAT incl.</span></small></span></div>`;
  { const pay = coEl('coPay'); if(pay) pay.disabled = !POSTERS.some(cuenta); }   // todo quitado: no se puede pagar
  const ft = coEl('coFootTotal');
  if(ft) ft.innerHTML = `<span><span class="es">Total</span><span class="en">Total</span> <small><span class="es">IVA incluido · envío ${envio ? 'incluido' : 'gratis'}</span><span class="en">VAT included · ${envio ? 'shipping included' : 'free shipping'}</span></small></span><b>${eur(coSubtotal() + envio)}</b>`;
}

function coOpen(name){
  CO.step = name;
  ['mail','envio'].forEach(k=>{
    const s = coEl('coStep-'+k); if(s) s.classList.toggle('open', k===name);
  });
  const first = coEl('coStep-'+name); if(first){ const i=first.querySelector('.co-in'); if(i) setTimeout(()=>i.focus(),120); }
}

function coMarkDone(name, value){
  const s = coEl('coStep-'+name); if(!s) return;
  s.classList.add('done');
  const v = coEl('coVal-'+name); if(v) v.textContent = value;
}

function coValid(name){
  if(name==='mail'){
    const v = (coEl('coEmail').value||'').trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    coEl('coEmail').classList.toggle('bad', !ok);
    if(ok){ CO.mail = v; coMarkDone('mail', v); if(window.mmIdentificar) mmIdentificar(v); }   // Klaviyo (consent.js): solo con permiso de publicidad
    return ok;
  }
  if(name==='envio'){
    const f = {name:'coName', addr:'coAddr', zip:'coZip', city:'coCity'};
    let ok = true;
    Object.values(f).forEach(id=>{
      const el = coEl(id); const bad = !(el.value||'').trim();
      el.classList.toggle('bad', bad); if(bad) ok = false;
    });
    if(ok){
      CO.envio = {name:coEl('coName').value.trim(), phone:coEl('coPhone').value.trim(), addr:coEl('coAddr').value.trim(),
                  zip:coEl('coZip').value.trim(), city:coEl('coCity').value.trim(), country:coEl('coCountry').value};
      coMarkDone('envio', `${CO.envio.addr}, ${CO.envio.zip} ${CO.envio.city}`);
    }
    return ok;
  }
  return true;
}

/* correo y dirección del panel, en el formato del carrito de Shopify */
function coBuyerIdentity(){
  const id = {email: CO.mail};
  const e = CO.envio;
  if(e){
    const [firstName, ...rest] = e.name.split(/\s+/);
    const deliveryAddress = {firstName, lastName:rest.join(' '), address1:e.addr, zip:e.zip, city:e.city, country:e.country};
    const tel = e.phone.replace(/[^\d+]/g, '');
    if(/^\+\d{8,15}$/.test(tel)) deliveryAddress.phone = tel;
    else if(e.country==='ES' && /^[6-9]\d{8}$/.test(tel)) deliveryAddress.phone = '+34' + tel;
    id.countryCode = e.country;
    id.deliveryAddressPreferences = [{deliveryAddress}];
  }
  return id;
}

/* 24-nov (Marc): si pagar (o guardar un cambio) tarda más de 2 segundos, pantalla con mensajes que van cambiando y el
   avance de verdad (fotos listas de las que son). Si va rápido, ni se ve. */
const ESPERA = { t:null, rot:null, hechas:0, total:0, cerrando:false };
const ESPERA_TXT = [
  ['Creando tu momento perfecto…', 'Creating your perfect moment…'],
  ['Cuidando cada detalle de tus fotos…', 'Taking care of every detail…'],
  ['Preparándolas en alta definición…', 'Preparing them in high definition…'],
  ['Pronto, de tu galería a tu pared…', 'Soon, from your gallery to your wall…'],
];
function esperaPaso(hechas, total){
  if(hechas < 0) ESPERA.cerrando = true; else { ESPERA.cerrando = false; ESPERA.hechas = hechas; ESPERA.total = total; }
  esperaPinta();
}
function esperaPinta(){
  const h = document.getElementById('coEspera'); if(!h) return;
  const n = ESPERA.total || 1, pct = ESPERA.cerrando ? 96 : Math.round(6 + 84 * ESPERA.hechas / n);
  h.querySelector('.co-esp-barra i').style.width = pct + '%';
  h.querySelector('.co-esp-barra').setAttribute('aria-valuenow', pct);
  h.querySelector('.co-esp-sub').innerHTML = ESPERA.cerrando || ESPERA.hechas >= n
    ? '<span class="es">Cargando tu pedido…</span><span class="en">Loading your order…</span>'
    : '<span class="es">Subiendo tus fotos: ' + ESPERA.hechas + ' de ' + n + '</span><span class="en">Uploading your photos: ' + ESPERA.hechas + ' of ' + n + '</span>';
}
function esperaAbrir(){
  esperaCerrar();
  ESPERA.hechas = 0; ESPERA.total = 0; ESPERA.cerrando = false;
  ESPERA.t = setTimeout(() => {
    const h = document.createElement('div');
    h.id = 'coEspera'; h.className = 'co-espera'; h.setAttribute('role', 'status'); h.setAttribute('aria-live', 'polite');
    h.innerHTML = '<div class="co-esp-caja"><div class="co-esp-marco"><i></i></div><p class="co-esp-txt"></p>'
      + '<div class="co-esp-barra" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="co-esp-sub"></p>'
      + '<p class="co-esp-nota"><span class="es">No cierres esta página</span><span class="en">Please keep this page open</span></p></div>';
    document.body.appendChild(h);
    const txt = h.querySelector('.co-esp-txt');
    let k = 0;
    const pon = () => { const m = ESPERA_TXT[k++ % ESPERA_TXT.length]; txt.innerHTML = '<span class="es">' + m[0] + '</span><span class="en">' + m[1] + '</span>'; };
    pon(); esperaPinta();
    requestAnimationFrame(() => h.classList.add('ver'));
    ESPERA.rot = setInterval(() => { txt.classList.add('cambia'); setTimeout(() => { pon(); txt.classList.remove('cambia'); }, 260); }, 2600);
  }, 2000);
}
function esperaCerrar(){
  clearTimeout(ESPERA.t); clearInterval(ESPERA.rot);
  const h = document.getElementById('coEspera'); if(h) h.remove();
}
/* al abrir el carrito se deja abierta la conexión con la tienda y con la página de pago */
function preconectarPago(){
  if(preconectarPago.hecho || !SHOPIFY.domain) return;
  preconectarPago.hecho = true;
  [['https://' + SHOPIFY.domain, true], ['https://shopify-staged-uploads.storage.googleapis.com', true], ['https://checkout.momenturies.com', false]].forEach(([u, cors]) => {
    const l = document.createElement('link'); l.rel = 'preconnect'; l.href = u; if(cors) l.crossOrigin = 'anonymous'; document.head.appendChild(l);
  });
}

/* AddToCart (píxel de Meta y GA4, consent.js): una vez por cada carrito distinto en la pestaña. 22-dic: se mide al abrir el
   carrito, no en «Añadir al carrito»: quien llega desde el carrito de la ficha (?carrito=1) o con pagar() no pasaba por el
   botón y a Meta le llegaba «Iniciar compra» sin «Añadir al carrito» (visto el 21-dic) */
const firmaCarrito = () => POSTERS.filter(cuenta).map(p=>p.ptype+':'+p.sizeKey).join('|');
function medirCarrito(){
  const conFoto = POSTERS.filter(cuenta); if(!conFoto.length || !window.mmTrack) return;
  const firma = firmaCarrito();
  let antes = window.mmCarritoMedido; try{ antes = antes || sessionStorage.getItem('mm_atc'); }catch(e){}
  if(firma === antes) return;
  window.mmCarritoMedido = firma; try{ sessionStorage.setItem('mm_atc', firma); }catch(e){}
  mmTrack('AddToCart', {value:Math.round(conFoto.reduce((s,p)=>s+(p.price||0),0)*100)/100, currency:'EUR', num_items:conFoto.length,
    content_type:'product', content_ids:[...new Set(conFoto.map(p=>p.ptype))]});
}

/* ═══════════ CARRITO GUARDADO (28-dic-2026, MOM-90) ═══════════
   El diseño solo vivía en el navegador donde se hizo: quien diseñaba dentro de Instagram y abría el correo de carrito en
   otra app encontraba el editor vacío. Ahora, al abrir el carrito, consent.js pide este enlace SOLO si la persona aceptó la
   publicidad (sin eso no hay correo): se guarda el diseño en el Vestuario y el enlace va a Klaviyo con «Added to Cart».
   El mismo carrito conserva su código aunque cambie el diseño. Si algo falla, el correo sale con el enlace de siempre. */
var _carritoCod = null;
window.mmEnlaceCarrito = async function(){
  if(CAMBIO || !(SHOPIFY.domain && SHOPIFY.storefrontToken)) return null;
  try{ _carritoCod = _carritoCod || localStorage.getItem('mm_carrito_cod'); }catch(e){}
  const originales = {};
  await Promise.all(POSTERS.filter(cuenta).map(async p => { originales[p.uid] = await subirOriginal(p); }));
  /* Shopify aún procesando la foto: da un id en vez de su dirección, y el servidor no lo admite */
  if(Object.values(originales).some(u => !/^https:/.test(u || ''))) return null;
  const datos = await disenoParaPedido(originales);
  if(!datos) return null;
  const pagina = location.pathname.split('/').pop() || 'cuadro.html';
  const r = await fetch(DISENOS_BASE + '/subidas/cambio/carrito', { method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({ codigo:_carritoCod, datos, pagina }) });
  if(!r.ok) throw new Error('respuesta ' + r.status);
  _carritoCod = (await r.json()).codigo;
  try{ localStorage.setItem('mm_carrito_cod', _carritoCod); }catch(e){}
  return 'https://momenturies.com/' + pagina + '?recuperar=' + _carritoCod;
};

function openCheckout(){
  if(CAMBIO){ cambioGuardar(); return; }   // 19-nov: cambiando un pedido ya pagado, no hay carrito ni pago
  medirCarrito();
  mmEv('carrito', POSTERS.filter(q => q.srcImg).length + ' piezas');
  if(window.mmEstado) mmEstado('carrito', POSTERS.filter(q => q.srcImg).length + ' piezas');
  const items = POSTERS.filter(p=>p.srcImg);
  if(!items.length){ toast('Sube al menos una foto primero'); return; }
  coRenderShip(); coRenderSum();
  const next = !CO.mail ? 'mail' : (!CO.envio ? 'envio' : '');
  coOpen(next);
  coEl('coRoot').classList.add('open');
  preconectarPago();
  prepararCarrito();   // 24-nov: con el carrito ya abierto, sin esperar a que el cliente deje de tocar
  document.body.style.overflow = 'hidden';
}
function closeCheckout(){
  coEl('coRoot').classList.remove('open');
  if(editorOpen) document.body.style.overflow = 'hidden'; else document.body.style.overflow = '';
}

(function coWire(){
  const root = coEl('coRoot'); if(!root) return;
  coEl('coClose').addEventListener('click', closeCheckout);
  coEl('coVeil').addEventListener('click', closeCheckout);
  root.querySelectorAll('.co-row').forEach(r=>{
    r.addEventListener('click', ()=> coOpen(r.dataset.step));
  });
  root.querySelectorAll('.co-next').forEach(b=>{
    b.addEventListener('click', ()=>{
      const cur = b.closest('.co-step').id.replace('coStep-','');
      if(!coValid(cur)) return;
      const nx = b.dataset.next;
      if(nx) coOpen(nx); else { coOpen(''); }
      coRenderSum();
    });
  });
  coEl('coCountry').addEventListener('change', ()=>{ coRenderShip(); coRenderSum(); });
  coEl('coZip').addEventListener('input', ()=>{ coRenderShip(); coRenderSum(); });   // Baleares, Canarias, Ceuta y Melilla van por el C.P.
  const payHtml = coEl('coPay').innerHTML;
  // al volver atrás desde la página de pago, el botón vuelve a estar listo
  window.addEventListener('pageshow', e=>{ if(e.persisted){ esperaCerrar(); const b = coEl('coPay'); b.disabled = false; b.classList.remove('ocupado'); b.innerHTML = payHtml; } });
  coEl('coPay').addEventListener('click', async ()=>{
    if(SHOPIFY.domain && SHOPIFY.storefrontToken){
      const btn = coEl('coPay');
      btn.disabled = true;
      btn.classList.add('ocupado');
      btn.innerHTML = '<span class="es">Preparando pedido…</span><span class="en">Preparing order…</span>';
      esperaAbrir();
      /* 22-dic: el camino al pago queda registrado (seguimiento.js, mmRegistra): empieza, sale hacia Shopify, falla o se va antes */
      const t0 = Date.now(), seg = () => Math.round((Date.now() - t0) / 1000) + ' s', nP = POSTERS.filter(cuenta).length + ' piezas';
      const deja = () => registra('pago_deja', 'preparando el pedido, a los ' + seg());
      registra('pago_inicia', nP); addEventListener('pagehide', deja);
      try{
        mmEv('checkout'); if(window.mmEstado) mmEstado('checkout', POSTERS.filter(q => q.srcImg).length + ' piezas');
        const url = await checkoutWithShopify(null, null);
        removeEventListener('pagehide', deja);
        registra('pago_sale', nP + ' · ' + seg());
        try{ sessionStorage.setItem('mm_pago', String(Date.now())); sessionStorage.setItem('mm_volver', String(Date.now())); }catch(e){}
        window.location.href = url;   // correo, dirección y envío, en el pago de Shopify
      }catch(err){
        console.error(err);
        removeEventListener('pagehide', deja);
        registra('pago_error', err.message + ' · ' + nP + ' · ' + seg() + (navigator.onLine === false ? ' · sin conexión' : ''));
        esperaCerrar();
        toast(/variantId|Failed to fetch|Load failed|NetworkError/i.test(err.message)
          ? 'No hemos podido conectar con la tienda. Tu diseño sigue aquí: espera unos segundos y pulsa otra vez'
          : 'No se ha podido crear el pedido: ' + err.message, 7000);   // 22-dic: 7 s; con 2 no daba tiempo a leerlo
        btn.disabled = false; btn.classList.remove('ocupado'); btn.innerHTML = payHtml;
      }
      return;
    }
    // sin tienda conectada: solo se enseña cómo quedaría el pedido
    const total = eur(coSubtotal());
    document.querySelector('.co-scroll').innerHTML = `<div class="co-ok">
      <div class="co-ok-ico"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></div>
      <h3><span class="es">Así quedaría el pedido</span><span class="en">This is how the order would look</span></h3>
      <p><span class="es">Total ${total}. <b>No se ha cobrado nada</b>: la tienda todavía no está abierta. Escríbenos a <a href="mailto:info@momenturies.com">info@momenturies.com</a> y te avisamos en cuanto lo esté.</span><span class="en">Total ${total}. <b>Nothing was charged</b>: the store isn't open yet. Write to <a href="mailto:info@momenturies.com">info@momenturies.com</a> and we'll let you know when it is.</span></p></div>`;
    const ft = coEl('coFootTotal'); if(ft) ft.innerHTML = '';
    const pay = coEl('coPay');
    pay.innerHTML = '<span class="es">Cerrar</span><span class="en">Close</span>';
    pay.onclick = closeCheckout;
    const legal = document.querySelector('.co-legal'); if(legal) legal.remove();
    clearDesign();
  });
  document.addEventListener('keydown', e=>{
    if(e.key==='Escape' && root.classList.contains('open')){ e.stopPropagation(); closeCheckout(); }
  }, true);
})();


/* ═══════════ AUTOGUARDADO DEL DISEÑO ═══════════
   El diseño (formato, talla, colgado, encuadre, textos) y las FOTOS ORIGINALES se guardan
   en IndexedDB, así una recarga o un cierre de pestaña no borran el trabajo del cliente.
   Al volver no se restaura sin avisar: se ofrece con una barra ("Retomar" / "Descartar").
   Las fotos se guardan como Blob, no como dataURL: se conserva la resolución de imprenta. */
/* var y function a propósito: scheduleSave() se llama desde updateTotal() durante el
   arranque, antes de llegar a estas líneas, y con let/const eso lanza ReferenceError. */
var SAVE_KEY = 'design', SAVE_TTL = 30 * 24 * 3600e3;   // 30 días
function store(){ return window.MOMENTURIES_STORE || null; }
var _saveT = null, _savedBlobs = null, _restoring = false, _userEdited = false;
/* 11-nov (Marc: «ya no se me guardan»): lo guardado solo se borra si en ESTA visita se llegó a guardar algo y luego
   se quitó todo. Antes, entrar con ?pared=… montaba el conjunto vacío y borraba el diseño anterior al instante. */
var _hayGuardado = false;
var _cuentaVin = null;   // 11-nov · {id, refs}: el diseño de la cuenta del cliente al que corresponde este (ver GUARDAR EN MI CUENTA)
/* fotos como bytes (ArrayBuffer), no como Blob: Safari privado y el navegador de Instagram no guardan Blob en
   IndexedDB y fallaba el guardado entero (igual que en photo-handoff.js) */
async function fotoABytes(f){ return { mfoto:1, name:f.name || 'foto.jpg', type:f.type || 'image/jpeg', lastModified:f.lastModified || Date.now(), buf: await f.arrayBuffer() }; }
function bytesAFoto(o){
  if(!o || !o.mfoto) return o;
  try{ return new File([o.buf], o.name, {type:o.type, lastModified:o.lastModified}); }
  catch(e){ const b = new Blob([o.buf], {type:o.type}); b.name = o.name; return b; }
}

function scheduleSave(){
  if((window.MOMENTURIES_EDITOR||{}).vista || _restoring || !store() || typeof POSTERS === 'undefined') return;
  clearTimeout(_saveT);
  _saveT = setTimeout(saveDesign, 700);
  programarPreparacion();   // 24-nov: reencuadrar o cambiar una frase también vuelve a prepararlo en segundo plano (antes, solo si cambiaba el total)
}

async function saveDesign(){
  /* 24-dic: un guardado que ya estaba en marcha caía a mitad de recuperar el diseño y dejaba solo las fotos que ya
     habían vuelto (de 2 cuadros, 1). Lo guardado ya está entero: no se toca hasta terminar */
  if(_restoring) return;
  const st = store(); if((window.MOMENTURIES_EDITOR||{}).vista || !st) return;
  try{
    const items = POSTERS.filter(p => !p.fuera).filter(p => p.srcImg || p.frontText || p.frontText2 || p.backText || p.backText2 || p.frontDate || p.backDate || p.frontDeco || p.backDeco).map(p => ({
      uid:p.uid, ptype:p.ptype, mount:p.mount, format:p.format, sizeKey:p.sizeKey, orient:p.orient, slot:POSTERS.indexOf(p),
      crop:{scale:p.crop.scale, fx:p.crop.fx, fy:p.crop.fy, cx:p.crop.cx, cy:p.crop.cy},
      frontText2:p.frontText2, backText2:p.backText2, frontMax:p.frontMax, frontRot:p.frontRot||0,
      frontColor:p.frontColor, frontDeco:p.frontDeco, frontDecoPos:p.frontDecoPos, frontDecoSize:p.frontDecoSize,
      frontDecoX:p.frontDecoX, frontDecoY:p.frontDecoY, frontDecoColor:p.frontDecoColor,
      backColor:p.backColor, backDeco:p.backDeco, backDecoSize:p.backDecoSize,
      backDecoX:p.backDecoX, backDecoY:p.backDecoY, backDecoColor:p.backDecoColor,
      frontText:p.frontText, frontX:p.frontX, frontY:p.frontY, frontSize:p.frontSize, frontFont:p.frontFont, frontDate:p.frontDate,
      backText:p.backText, backX:p.backX, backY:p.backY, backSize:p.backSize, backFont:p.backFont, backDate:p.backDate,
      backZone:p.backZone, backMax:p.backMax,
      photo: p.file ? ('photo:' + p.uid) : null, thumb: p.thumb || null,
    }));
    if(!items.length){ if(_userEdited && _hayGuardado){ await clearDesign(); _hayGuardado = false; } return; }
    _savedBlobs = _savedBlobs || new Set();
    // las fotos solo se escriben una vez cada una (pesan)
    for(const p of POSTERS){
      if(p.file && p.uid && !_savedBlobs.has(p.uid)){
        try{ await st.put('photo:' + p.uid, await fotoABytes(p.file)); _savedBlobs.add(p.uid); }
        catch(e){ try{ await st.put('photo:' + p.uid, p.file); _savedBlobs.add(p.uid); }catch(_){} }   // sin sitio: el diseño se guarda igual
      }
    }
    // resumen para el carrito de la cabecera (carrito.js), que no carga el editor
    // igual que el botón del editor: en un conjunto cuenta la pared entera, aunque falten fotos
    const conFoto = POSTERS.filter(cuenta), piezas = WALL ? POSTERS.filter(vivo) : conFoto;
    const bruto = piezas.reduce((s, p) => s + (p.price || 0), 0), tramo = PACK_TIERS.find(t => piezas.length >= t.n), pct = tramo ? tramo.pct : 0;
    const dto = Math.round(bruto * pct) / 100;
    const resumen = { lineas: piezas.map(p => ({ nombre: prodOf(p).name, medida: dimsLabel(p), frase: fraseDe(p), precio: p.price || 0, thumb: p.srcImg ? (p.thumb || null) : null, sinFoto: !p.srcImg, mejora: mejoraDe(p) })),
      bruto, dto, total: Math.round((bruto - dto) * 100) / 100, pct,
      pared: WALL ? WALL.name : null, faltan: WALL ? POSTERS.length - conFoto.length : 0 };
    if(window.mmEstado && conFoto.length) mmEstado('editor', conFoto.length + ' piezas');
    _hayGuardado = true;
    await st.put(SAVE_KEY, { v:1, at:Date.now(), cuenta:_cuentaVin, items, resumen, wall: WALL ? WALL.id : null, wallSize: WALL ? (WALL.vk || null) : null, fridgeWall: WALL && WALL.fridge ? WALL : null, customWall: WALL && WALL.custom && !WALL.fridge ? WALL : null, scene: ROOM_CFG.mode === 'geo' ? ROOM_CFG.scene : null,
      sala: ROOM_CFG.mode === 'photo' && ROOM && !ROOM.custom && ROOM_BY_USER ? ROOM.id : null });   // 24-dic: la habitación que eligió, que al volver se perdía
  }catch(e){ /* sin sitio o sin permiso: el editor sigue funcionando igual */ }
}

async function clearDesign(){
  const st = store(); if(!st) return;
  try{
    const saved = await st.get(SAVE_KEY);
    if(saved && saved.items) for(const it of saved.items) if(it.photo) await st.del(it.photo);
    await st.del(SAVE_KEY);
    await st.del(ARTE_KEY);
    if(_savedBlobs) _savedBlobs.clear();
    _cuentaVin = null;
  }catch(e){}
}

async function restoreDesign(saved){
  _restoring = true;
  _cuentaVin = saved.cuenta || null;
  try{
    const st = store();
    const savedWall = saved.fridgeWall && saved.fridgeWall.pieces ? saved.fridgeWall
      : saved.customWall && saved.customWall.pieces ? saved.customWall   // 24-dic: con algún cuadro girado, cambiado o quitado
      : saved.wall && findWall(saved.wall) ? wallAt(findWall(saved.wall), saved.wallSize) : null;
    if(saved.scene){ ROOM_BY_USER = true; ROOM = null; ROOM_CFG.mode = 'geo'; ROOM_CFG.scene = findScene(saved.scene).id; VIEW = '3d'; }
    if(savedWall) applyWall(savedWall, {quiet:true, keepOrder:!!(savedWall.fridge || savedWall.custom)});
    for(let k = 0; k < saved.items.length; k++){
      const it = saved.items[k];
      const p = savedWall ? (POSTERS[it.slot] || POSTERS[k]) : (k === 0 ? POSTERS[0] : addPoster());
      if(!p) break;
      p.uid = it.uid || p.uid;
      if(!savedWall){
        if(PRODUCTS[it.ptype]) p.ptype = it.ptype;
        p.mount = it.mount;
        const pr = prodOf(p);
        const fmt = pr.formats ? (pr.formats[it.format] ? it.format : FORMAT_DEFAULT) : null;
        const list = pr.formats ? pr.formats[fmt].sizes : pr.sizes;
        applyProductSize(p, pickSize(list, list.some(s => s.k === it.sizeKey) ? it.sizeKey : (pr.formats ? SIZE_DEFAULT : pr.def)), fmt);
      } else {
        if(PRODUCTS.metal.mounts.includes(it.mount)) p.mount = it.mount;
        /* 24-dic: guardados de antes, o pedidos, con un cuadro de otra talla que la del conjunto: manda la del cuadro */
        const sz = !savedWall.fridge && it.ptype === 'metal' && FORMATS[it.format] && FORMATS[it.format].sizes.find(s => s.k === it.sizeKey);
        if(sz && inStock(sz) && (p.format !== it.format || p.sizeKey !== it.sizeKey)) applyProductSize(p, sz, it.format);
      }
      Object.assign(p, {
        frontText2:it.frontText2||'', backText2:it.backText2||'', frontMax:it.frontMax||260, frontRot:it.frontRot||0,
        frontColor:it.frontColor, frontDeco:it.frontDeco||'', frontDecoPos:it.frontDecoPos, frontDecoSize:it.frontDecoSize,
        frontDecoX:it.frontDecoX, frontDecoY:it.frontDecoY, frontDecoColor:it.frontDecoColor,
        backColor:it.backColor, backDeco:it.backDeco||'', backDecoSize:it.backDecoSize,
        backDecoX:it.backDecoX, backDecoY:it.backDecoY, backDecoColor:it.backDecoColor,
        frontText:FRONT_TEXT ? it.frontText||'' : '', frontX:it.frontX, frontY:it.frontY, frontSize:it.frontSize, frontFont:it.frontFont||FONT_DEFAULT, frontDate:FRONT_TEXT ? it.frontDate||'' : '',
        backText:it.backText||'',  backX:it.backX,  backY:it.backY,  backSize:it.backSize,  backFont:it.backFont||FONT_DEFAULT,  backDate:it.backDate||'',
        // los guardados antes del 30-oct no tienen franja: se saca de dónde estaba (encima o debajo de la mitad)
        backZone: it.backZone || ((it.backY != null && it.backY < 50) ? 'top' : 'bottom'), backMax: it.backMax || 200,
      });
      const i = POSTERS.indexOf(p);
      if(it.photo && st){
        const blob = bytesAFoto(await st.get(it.photo));
        if(blob){
          p.file = blob;
          _savedBlobs = _savedBlobs || new Set();
          _savedBlobs.add(p.uid);
          await new Promise(res => {
            const url = URL.createObjectURL(blob), img = new Image();
            img.onload = () => {
              p.srcImg = img;
              p.crop = {scale:it.crop.scale, fx:it.crop.fx, fy:it.crop.fy, cx:it.crop.cx, cy:it.crop.cy};
              if(it.orient && !(savedWall && savedWall.fridge) && p.orient !== it.orient) setOrientation(p, it.orient); else applyFrontTexture(i);
              URL.revokeObjectURL(url); res();
            };
            img.onerror = () => { URL.revokeObjectURL(url); res(); };
            img.src = url;
          });
        }
      }
      applyBackText(i); applyMountVisual(p);
    }
    if(savedWall) ajustarConjunto();
    if(saved.sala && !saved.scene){ const s = PHOTO_ROOMS.find(x => x.id === saved.sala); if(s && (!WALL || roomFits(s, WALL))){ ROOM_BY_USER = true; if(ROOM !== s) setRoom(s, true); } }
    _hayGuardado = true;
    layout(); renderThumbs(); applySelection(); syncConfigUI(); updateTotal();
    if(savedWall) syncWallBar();
    dirty3D = true;
  }catch(e){ console.warn('Momenturies: no se ha podido recuperar el diseño', e); }
  _restoring = false;
  /* 21-nov: un diseño recuperado (el cliente vuelve a la página) también se va preparando solo. En un cambio de pedido
     no: ahí los cuadros sin tocar ya tienen sus archivos, y lo que cambie lo prepara programarPreparacion */
  if(!CAMBIO){ await recuperarArte(); POSTERS.forEach(q => { if(q.srcImg) adelantarOriginal(q); }); programarPreparacion(); }
  openEditor();
  syncTools(); syncViewerHint();
}

/* barra de "tienes un diseño sin terminar" */
(async function offerSavedDesign(){
  const st = store(); if(!st) return;
  const _q = new URLSearchParams(location.search);
  if(_q.get('foto') === '1') return;   // viene con foto nueva
  if(_q.get('diseno')) return;         // abre un diseño de la cuenta (abrirDisenoCuenta)
  if(_q.get('cambio')) return;         // 19-nov · cambia un pedido ya hecho (abrirCambioPedido)
  if(_q.get('recuperar')) return;      // 28-dic · viene del correo de carrito (abrirCarritoGuardado)
  let saved;
  try{ saved = await st.get(SAVE_KEY); }catch(e){ return; }
  if(!saved || !saved.items || !saved.items.length) return;
  if(Date.now() - (saved.at || 0) > SAVE_TTL){ clearDesign(); return; }
  /* viene a un conjunto concreto (?pared=…): si es el mismo que tenía guardado (recargar, volver atrás, entrar otra
     vez desde la ficha), vuelve tal cual sin preguntar; si es otro, se le ofrece retomar el suyo */
  if(_q.get('pared') && saved.wall === _q.get('pared') && !POSTERS.some(p => p.srcImg)){ await restoreDesign(saved); return; }
  // desde el carrito de la cabecera: se recupera sin preguntar y, si lo pidió, se abre el pago
  if(_q.get('carrito') === '1' || _q.get('retomar') === '1'){
    await restoreDesign(saved);
    if(_q.get('guardar') === '1') guardarEnCuenta();   // vuelve de entrar en la cuenta para guardarlo
    if(_q.get('carrito') === '1' && POSTERS.some(p => p.srcImg)){ openCheckout(); if(_q.get('pagar') === '1') coEl('coPay').click(); }
    history.replaceState(null, '', location.pathname);
    return;
  }

  /* 22-dic: vuelve atrás desde la página de pago y el navegador ha recargado el editor (los de dentro de Facebook e Instagram lo
     suelen hacer): antes se encontraba el editor vacío y podía creer que lo había perdido todo. Ahora, su diseño y su carrito */
  try{
    const t = Number(sessionStorage.getItem('mm_volver')), nav = performance.getEntriesByType('navigation')[0];
    sessionStorage.removeItem('mm_volver');
    if(t && Date.now() - t < 36e5 && nav && nav.type === 'back_forward' && !POSTERS.some(p => p.srcImg)){
      await restoreDesign(saved);
      if(POSTERS.some(p => p.srcImg)) openCheckout();
      return;
    }
  }catch(e){ registra('js', 'volver del pago: ' + e.message); }

  const n = saved.items.length;
  const bar = document.createElement('div');
  bar.className = 'resume';
  bar.innerHTML = `
    ${saved.items[0].thumb ? `<img class="resume-thumb" src="${saved.items[0].thumb}" alt="">` : ''}
    <span class="resume-txt">
      <b><span class="es">Tienes un diseño sin terminar</span><span class="en">You have an unfinished design</span></b>
      <small><span class="es">${n === 1 ? '1 pieza guardada' : n + ' piezas guardadas'}</span><span class="en">${n === 1 ? '1 saved item' : n + ' saved items'}</span></small>
    </span>
    <button type="button" class="resume-go"><span class="es">Retomar</span><span class="en">Resume</span></button>
    <button type="button" class="resume-x" aria-label="Descartar">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>`;
  document.body.appendChild(bar);
  requestAnimationFrame(() => bar.classList.add('show'));
  bar.querySelector('.resume-go').addEventListener('click', () => { bar.remove(); restoreDesign(saved); });
  bar.querySelector('.resume-x').addEventListener('click', () => { bar.remove(); clearDesign(); });
})();

window.addEventListener('beforeunload', () => { if(!_restoring) saveDesign(); });

/* ═══════════ GUARDAR EN MI CUENTA (11-nov-2026, Marc) ═══════════
   En el navegador el diseño dura 30 días, pero solo en ese móvil, y Safari lo borra si no se vuelve en 7 días.
   Con cuenta de Momenturies (la de cuenta.html: Shopify, entrar con el email) se guarda también en el Vestuario:
   el diseño en JSON y las fotos ORIGINALES en Archivos de Shopify. Se abre desde cuenta.html → «Diseños guardados»
   (cuadro.html?diseno=ID). Sin sesión: «Entrar y guardar» lleva a cuenta.html y, al volver, lo guarda solo.
   El token es el que deja cuenta.js en localStorage (mc_tok); aquí solo se lee y, si caducó, se renueva. */
var CUENTA_ED = { shopId:'108862079310', clientId:'76dc654c-bf59-4d80-80a2-e6eff2bc5e27' };
var DISENOS_BASE = /(^|\.)momenturies\.com$/.test(location.hostname) ? '' : 'https://momenturies.futsides.workers.dev';
var _cuentaHuella = null;   // lo último guardado en la cuenta (para no preguntar al salir si no ha cambiado)
async function accesoCuenta(){
  let t; try{ t = JSON.parse(localStorage.getItem('mc_tok')); }catch(e){}
  if(!t || !t.access) return null;
  if(Date.now() > t.expires_at){
    if(!t.refresh) return null;
    try{
      const r = await fetch('https://shopify.com/authentication/' + CUENTA_ED.shopId + '/oauth/token', { method:'POST',
        headers:{'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({ grant_type:'refresh_token', client_id:CUENTA_ED.clientId, refresh_token:t.refresh }) });
      if(!r.ok) return null;
      const j = await r.json();
      t = { access:j.access_token, refresh:j.refresh_token || t.refresh, id:j.id_token || t.id, expires_at:Date.now() + (j.expires_in || 3600) * 1000 - 60000 };
      localStorage.setItem('mc_tok', JSON.stringify(t));
    }catch(e){ return null; }
  }
  return t.access;
}
async function apiDisenos(accion, cuerpo){
  const token = await accesoCuenta();
  if(!token){ const e = new Error('Entra en tu cuenta'); e.sesion = true; throw e; }
  const r = await fetch(DISENOS_BASE + '/subidas/disenos/' + accion, { method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(Object.assign({}, cuerpo, { token })) });
  if(r.status === 401){ const e = new Error('Entra en tu cuenta'); e.sesion = true; throw e; }
  if(accion === 'foto'){ if(!r.ok) throw new Error('No se pudo bajar una foto'); return r.blob(); }
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error(j.error || 'No se ha podido guardar');
  return j;
}
function huellaCuenta(){ return JSON.stringify(POSTERS.filter(p => p.srcImg).map(p => huellaArte(p))) + (WALL ? WALL.id + (WALL.vk || '') + (WALL.custom ? WALL.width + 'x' + WALL.height : '') : ''); }
function nombreDiseno(){
  const n = POSTERS.filter(p => p.srcImg).length;
  const f = new Date().toLocaleDateString('es-ES', { day:'numeric', month:'short' });
  return (WALL ? WALL.name : n === 1 ? prodOf(POSTERS.find(p => p.srcImg)).name : n + ' fotos') + ' · ' + f;
}

var _guardandoCuenta = null;
function guardarEnCuenta(){ return _guardandoCuenta || (_guardandoCuenta = _guardarEnCuenta().finally(() => { _guardandoCuenta = null; })); }
async function _guardarEnCuenta(){
  if(!POSTERS.some(p => p.srcImg)){ toast('Sube al menos una foto para guardarlo'); return false; }
  const btn = document.getElementById('edSave');
  if(btn){ btn.disabled = true; btn.classList.add('busy'); }
  try{
    if(!(await accesoCuenta())){ pedirCuenta(); return false; }
    await saveDesign();   // primero en el navegador, como siempre
    const st = store(), saved = st && await st.get(SAVE_KEY);
    if(!saved || !saved.items || !saved.items.length) throw new Error('No hay nada que guardar');
    // el diseño de la cuenta al que corresponde este (si salió de ahí o ya se guardó): se actualiza, no se duplica
    const vin = JSON.parse(JSON.stringify(_cuentaVin || { refs:{} }));
    vin.refs = vin.refs || {};
    const datos = JSON.parse(JSON.stringify(Object.assign({}, saved, { resumen:undefined, cuenta:undefined })));
    const miniatura = (saved.items.find(it => it.thumb) || {}).thumb || null;
    const conFoto = datos.items.filter(it => it.photo);
    let n = 0;
    for(const it of datos.items){
      it.thumb = null;   // las miniaturas se rehacen al abrir: así el diseño pesa poco
      if(!it.photo) continue;
      if(!vin.refs[it.uid]){
        const p = POSTERS.find(q => q.uid === it.uid);
        if(!p || !p.srcImg) continue;
        toast('Guardando tus fotos… ' + (++n) + ' de ' + conFoto.length);
        const orig = await originalBlob(p);
        const ext = orig.type === 'image/png' ? 'png' : orig.type === 'image/webp' ? 'webp' : 'jpg';
        vin.refs[it.uid] = await uploadToCloudinary(orig, 'diseno-' + it.uid + '.' + ext);
      }
      it.fotoRef = vin.refs[it.uid];
    }
    const r = await apiDisenos('guardar', { id:vin.id, nombre:nombreDiseno(), pagina:location.pathname.split('/').pop() || 'cuadro.html', datos, miniatura });
    vin.id = r.id; _cuentaVin = vin;
    await saveDesign();   // el enlace con la cuenta queda también en lo guardado en el navegador
    _cuentaHuella = huellaCuenta();
    mmEv('guardar_cuenta', String(r.id));
    toast('Guardado en tu cuenta. Lo tienes en «Mi cuenta» → Diseños guardados');
    return true;
  }catch(e){
    if(e.sesion){ pedirCuenta(); return false; }
    console.warn('[Momenturies] Guardar en la cuenta:', e);
    toast('No se ha podido guardar en tu cuenta: ' + e.message);
    return false;
  }finally{
    if(btn){ btn.disabled = false; btn.classList.remove('busy'); }
  }
}

/* hoja de abajo: sin sesión, para entrar; al salir con cambios sin guardar, para guardarlos */
function hojaCuenta(html, botones){
  document.querySelectorAll('.cuenta-hoja').forEach(x => x.remove());
  const h = document.createElement('div');
  h.className = 'cuenta-hoja';
  h.innerHTML = `<div class="cuenta-hoja-caja" role="dialog" aria-modal="true">${html}<div class="cuenta-hoja-btns"></div></div>`;
  const caja = h.querySelector('.cuenta-hoja-btns');
  botones.forEach(([txt, cls, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.innerHTML = txt; b.onclick = () => { h.remove(); fn && fn(); }; caja.appendChild(b); });
  h.addEventListener('click', e => { if(e.target === h) h.remove(); });
  document.body.appendChild(h);
  requestAnimationFrame(() => h.classList.add('show'));
}
function pedirCuenta(){
  hojaCuenta(`<h3>Guárdalo en tu cuenta</h3><p>Entra con tu email (te mandamos un código, sin contraseñas) y tu diseño queda guardado con sus fotos para seguir otro día, desde cualquier móvil u ordenador.</p>`,
    [['Entrar y guardar', 'cuenta-hoja-si', async () => {
        await saveDesign();
        try{ localStorage.setItem('mm_tras_login', location.pathname + '?retomar=1&guardar=1'); }catch(e){}
        location.href = 'cuenta.html?entrar=1';
      }],
     ['Ahora no', 'cuenta-hoja-no', null]]);
}
document.getElementById('edSave').addEventListener('click', () => guardarEnCuenta());
/* al salir: si hay fotos y lo de ahora no está guardado en la cuenta, se ofrece (una vez por cambio) */
let _salirPreguntado = null;
document.getElementById('edClose').addEventListener('click', e => {
  if(!POSTERS.some(p => p.srcImg)) return;
  const h = huellaCuenta();
  if(h === _cuentaHuella || h === _salirPreguntado) return;
  _salirPreguntado = h;
  e.stopImmediatePropagation();
  /* 28-dic (MOM-98): sin sesión en la cuenta se pide solo el email. Cambiando un pedido no: ya tiene su enlace */
  let sesion = null; try{ sesion = localStorage.getItem('mc_tok'); }catch(_){}
  if(!sesion && !CAMBIO){ hojaEmailDiseno(); return; }
  hojaCuenta(`<h3>¿Lo guardamos para otro día?</h3><p>En este navegador se queda unos días. En tu cuenta lo tienes siempre, con sus fotos, en cualquier dispositivo.</p>`,
    [['Guardar en mi cuenta', 'cuenta-hoja-si', async () => { if(await guardarEnCuenta()) closeEditor(); }],
     ['Salir', 'cuenta-hoja-no', () => closeEditor()]]);
}, true);

/* 28-dic (MOM-98) · «¿Te guardamos el diseño?»: deja su email y recibe el enlace que lo abre en cualquier dispositivo.
   No depende de las cookies: el email lo da para esto. Solo con la casilla marcada se apunta a las ofertas (consent.js). */
function hojaEmailDiseno(){
  hojaCuenta(`<h3>¿Te guardamos el diseño?</h3><p>Déjanos tu email y te mandamos el enlace para seguir cuando quieras.</p>
    <form class="hoja-email" novalidate><input type="email" name="email" autocomplete="email" inputmode="email" placeholder="tu@email.com" aria-label="Tu email" maxlength="160">
    <label><input type="checkbox" name="ofertas"> <span>Quiero recibir también ofertas y mi 10 %</span></label>
    <p class="hoja-email-msg" role="alert" hidden></p>
    <button type="submit" class="cuenta-hoja-si">Enviarme el enlace</button>
    <small>Usamos tu email para mandarte el enlace y ayudarte con tu diseño. <a href="privacidad.html" target="_blank" rel="noopener">Privacidad</a></small></form>`,
    [['Salir sin guardar', 'cuenta-hoja-no', () => closeEditor()]]);
  const f = document.querySelector('.hoja-email'), msg = f.querySelector('.hoja-email-msg'), btn = f.querySelector('button');
  const di = t => { msg.textContent = t; msg.hidden = !t; };
  f.addEventListener('submit', async e => {
    e.preventDefault(); e.stopPropagation();
    if(btn.disabled) return;
    const email = f.elements.email.value.trim(), ofertas = f.elements.ofertas.checked;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){ di('Revisa el email, parece que le falta algo'); f.elements.email.focus(); return; }
    di(''); btn.disabled = true; btn.textContent = 'Guardando tu diseño…';
    try{
      const enlace = await mmEnlaceCarrito();
      if(!enlace) throw new Error('sin enlace');
      btn.textContent = 'Enviando el correo…';
      const r = await fetch(DISENOS_BASE + '/subidas/cambio/carrito-email', { method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({ codigo:_carritoCod, email, ofertas }) });
      if(!r.ok){ const x = await r.json().catch(() => ({})), err = new Error(x.error || 'respuesta ' + r.status); err.claro = x.error; throw err; }
      if(ofertas && window.mmSuscribir) mmSuscribir(email, 'Web · guardar diseño');
      mmEv('guardar_email', ofertas ? 'con ofertas' : 'sin ofertas');
      const hoja = f.closest('.cuenta-hoja');
      if(!hoja.isConnected) return;   // ya la cerró: no se le vuelve a poner delante
      hojaCuenta(`<h3>Enlace enviado</h3><p>Míralo en tu correo. Si no lo ves en unos minutos, busca en spam. Funciona durante 30 días.</p>`,
        [['Salir', 'cuenta-hoja-si', () => closeEditor()], ['Seguir con mi diseño', 'cuenta-hoja-no', null]]);
    }catch(err){
      console.warn('[Momenturies] Enviar el enlace del diseño:', err);
      if(!err.claro) registra('diseno', 'enlace por email: ' + err.message);
      di(err.claro || 'No hemos podido guardarlo. Prueba otra vez en un momento');
      btn.disabled = false; btn.textContent = 'Enviarme el enlace';
    }
  });
}

/* cuadro.html?diseno=ID (desde «Diseños guardados» de cuenta.html): se baja el diseño y sus fotos y se abre tal cual */
setTimeout(async function abrirDisenoCuenta(){   // en el siguiente turno: el resto del editor tiene que existir ya
  const id = new URLSearchParams(location.search).get('diseno');
  if(!id) return;
  history.replaceState(null, '', location.pathname);
  openEditor();
  toast('Abriendo tu diseño…');
  try{
    const r = await apiDisenos('abrir', { id:Number(id) });
    const st = store(), datos = r.datos, refs = {};
    let n = 0;
    const conFoto = datos.items.filter(it => it.fotoRef);
    for(const it of conFoto){
      toast('Cargando tus fotos… ' + (++n) + ' de ' + conFoto.length);
      const blob = await apiDisenos('foto', { id:r.id, ref:it.fotoRef });
      it.photo = 'photo:' + it.uid;
      refs[it.uid] = it.fotoRef;
      if(st) await st.put(it.photo, await fotoABytes(new File([blob], 'foto-' + it.uid, { type:blob.type || 'image/jpeg' })));
    }
    datos.at = Date.now();
    datos.cuenta = { id:r.id, refs };
    if(st) await st.put(SAVE_KEY, datos);
    _savedBlobs = new Set(Object.keys(refs));
    await restoreDesign(datos);
    _cuentaHuella = huellaCuenta();
    toast('Aquí está tu diseño «' + r.nombre + '»');
  }catch(e){
    if(e.sesion){ toast('Entra en tu cuenta para abrir tus diseños'); pedirCuenta(); return; }
    toast('No se ha podido abrir el diseño: ' + e.message);
  }
}, 0);

/* ═══════════ CAMBIAR UN PEDIDO YA HECHO (19-nov-2026, Marc) ═══════════
   cuadro.html?cambio=<pedido>.<firma>: el enlace lo hace el Vestuario (src/cambios-pedido.ts) y va en el correo de la
   foto mejorada. Abre el pedido como se pagó (o como quedó en el último cambio) y el botón del carrito pasa a
   «Guardar cambios». Puede cambiar fotos (con el mismo aviso de calidad de siempre) o la combinación:
     · mismo precio → no pasa por el pago · más caro → paga solo la diferencia en Shopify
     · más barato → se le devuelve la diferencia (la aprueba un socio)
   Vale hasta que el pedido se manda a la impresora, se archiva o se envía. */
var CAMBIO = null, _cambioRefs = null;
async function apiCambio(accion, cuerpo){
  const r = await fetch(DISENOS_BASE + '/subidas/cambio/' + accion, { method:'POST', headers:{'Content-Type':'application/json'},
    body:JSON.stringify(Object.assign({ t:CAMBIO.t }, cuerpo || {})) });
  if(accion === 'foto'){ if(!r.ok) throw new Error('No se pudo bajar una foto'); return r.blob(); }
  const j = await r.json().catch(() => ({}));
  if(!r.ok) throw new Error(j.error || 'Algo ha fallado');
  return j;
}
function barraCambio(pedido){
  document.querySelectorAll('.cambio-barra').forEach(x => x.remove());
  const b = document.createElement('div');
  b.className = 'cambio-barra';
  /* 28-dic: en el móvil y la tableta tapaba «Guardar cambios»: ahí va debajo de la cabecera y se quita solo. Nunca se lleva los toques */
  const estrecha = matchMedia('(max-width:900px)').matches;
  b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);z-index:10050;pointer-events:none;background:#111;color:#fff;padding:9px 16px;font:600 13.5px/1.35 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);text-align:center;'
    + (estrecha ? 'top:64px;width:calc(100% - 32px);box-sizing:border-box;border-radius:14px' : 'top:12px;max-width:calc(100% - 32px);border-radius:99px');
  if(estrecha) setTimeout(() => b.remove(), 9000);
  b.innerHTML = '<span class="es">Estás cambiando tu pedido ' + pedido + '. Cambia lo que quieras y pulsa «Guardar cambios».</span><span class="en">You are changing your order ' + pedido + '. Change anything and press “Save changes”.</span>';
  document.body.appendChild(b);
}
async function cambioGuardar(){
  const btn = document.getElementById('addToCart');
  if(btn) btn.disabled = true;
  try{
    toast('Preparando tus cuadros…');
    esperaAbrir();
    const {lines, originales} = await lineasPedido();
    esperaPaso(-1);
    const piezas = lines.map(l => ({ variantId:l.merchandiseId, attrs:l.attributes }));
    const pre = await apiCambio('presupuesto', { piezas });
    esperaCerrar();
    const d = pre.diferencia;
    const html = d > 0
      ? `<h3>Tu pedido nuevo cuesta ${eur(d)} más</h3><p>Pagaste ${eur(pre.pagado)} y con los cambios son ${eur(pre.nuevo)}. Al confirmar te llevamos a pagar solo la diferencia.</p>`
      : d < 0
        ? `<h3>Tu pedido nuevo cuesta ${eur(-d)} menos</h3><p>Pagaste ${eur(pre.pagado)} y con los cambios son ${eur(pre.nuevo)}. Te devolvemos ${eur(-d)} a tu tarjeta en unos días.</p>`
        : `<h3>¿Guardamos los cambios?</h3><p>${pre.mismosProductos ? 'Son los mismos cuadros, con las fotos y los textos que has dejado.' : 'Cuesta lo mismo que pagaste.'} No tienes que pagar nada.</p>`;
    hojaCuenta(html + '<p>Imprimiremos tu pedido con estos cambios.</p>',
      [[d > 0 ? 'Confirmar y pagar ' + eur(d) : 'Guardar cambios', 'cuenta-hoja-si', () => cambioConfirmar(piezas, originales)],
       ['Seguir cambiando', 'cuenta-hoja-no', null]]);
  }catch(e){
    console.warn('[Momenturies] Cambio de pedido:', e);
    toast('No se ha podido preparar el cambio: ' + e.message);
  }finally{
    esperaCerrar();
    if(btn) btn.disabled = false;
  }
}
async function cambioConfirmar(piezas, originales){
  toast('Guardando los cambios…');
  try{
    const datos = await disenoParaPedido(originales);
    const r = await apiCambio('guardar', { piezas, datos, pagina:location.pathname.split('/').pop() || 'cuadro.html' });
    mmEv('cambio_pedido', CAMBIO.pedido + ' ' + r.estado);
    await clearDesign();   // lo del navegador era el pedido: no tiene que salir como «diseño sin terminar»
    if(r.pagoUrl){ location.href = r.pagoUrl; return; }
    const msg = r.estado === 'pendiente_pago' ? 'Te hemos mandado un correo para pagar la diferencia. En cuanto esté pagada, lo imprimimos.'
      : r.estado === 'devolucion_pendiente' ? `Te devolvemos ${eur(-r.diferencia)} a tu tarjeta en unos días.`
      : r.estado === 'revisar' ? 'Te escribimos enseguida por la diferencia de precio.'
      : 'Imprimiremos tu pedido con estos cambios.';
    hojaCuenta(`<h3>¡Cambios guardados!</h3><p>${msg}</p><p>Si quieres cambiar algo más, vuelve a abrir el enlace del correo mientras no lo hayamos impreso.</p>`,
      [['Vale', 'cuenta-hoja-si', null]]);
  }catch(e){
    console.warn('[Momenturies] Guardar cambio de pedido:', e);
    toast('No se han podido guardar los cambios: ' + e.message);
  }
}
/* 21-nov (Marc: «tarda mucho y primero sale un entorno que no es»): mientras se abre, una tapa con el progreso; debajo
   se ponen ya el conjunto y el entorno del pedido (así su foto carga mientras bajan las del cliente), y las fotos
   bajan a la vez, no una detrás de otra */
function tapaCambio(txt){
  let t = document.getElementById('cambioTapa');
  if(txt == null){ if(t){ t.style.opacity = '0'; setTimeout(() => t.remove(), 250); } return; }
  if(!t){
    t = document.createElement('div');
    t.id = 'cambioTapa';
    t.style.cssText = 'position:fixed;inset:0;z-index:10040;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#f3eee7;color:#1a1a1a;font:600 15px/1.4 system-ui,sans-serif;text-align:center;transition:opacity .25s';
    t.innerHTML = '<style>@keyframes cambioGiro{to{transform:rotate(360deg)}}</style><div style="width:34px;height:34px;border:3px solid rgba(0,0,0,.12);border-top-color:#1a1a1a;border-radius:50%;animation:cambioGiro .8s linear infinite"></div><div class="cambio-tapa-txt"></div>';
    document.body.appendChild(t);
  }
  t.querySelector('.cambio-tapa-txt').textContent = txt;
}
setTimeout(async function abrirCambioPedido(){   // en el siguiente turno, como abrirDisenoCuenta
  const t = new URLSearchParams(location.search).get('cambio');
  if(!t) return;
  CAMBIO = { t };
  tapaCambio('Abriendo tu pedido…');
  openEditor();
  try{
    const r = await apiCambio('abrir');
    CAMBIO.pedido = r.pedido;
    if(!r.abierto){
      tapaCambio(null);
      CAMBIO = null;
      hojaCuenta(`<h3>Pedido ${r.pedido}</h3><p>${r.motivo}</p>`,
        r.pagoUrl ? [['Pagar la diferencia', 'cuenta-hoja-si', () => { location.href = r.pagoUrl; }], ['Cerrar', 'cuenta-hoja-no', null]] : [['Vale', 'cuenta-hoja-si', null]]);
      updateTotal();
      return;
    }
    const datos = r.datos, aqui = location.pathname.split('/').pop() || 'cuadro.html';
    if(datos.pagina && datos.pagina !== aqui){ location.replace(datos.pagina + location.search); return; }
    /* 20-nov · los conjuntos de prueba (T01…) solo existen con ?pared= en la URL (pruebas-conjuntos.js). 21-nov: se
       añaden aquí mismo, sin recargar; recargar queda solo para una página vieja sin MOMENTURIES_pruebaConjunto */
    if(datos.wall && !findWall(datos.wall) && /^T\d{2}$/.test(datos.wall)){
      if(window.MOMENTURIES_pruebaConjunto) window.MOMENTURIES_pruebaConjunto(datos.wall);
      if(!findWall(datos.wall) && !new URLSearchParams(location.search).get('pared')){
        location.replace(location.pathname + location.search + '&pared=' + datos.wall); return;
      }
    }
    /* el conjunto y el entorno del pedido, ya (debajo de la tapa) */
    let sala = null;
    try{
      const base = !datos.fridgeWall && datos.wall && findWall(datos.wall);
      if(base){ _restoring = true; applyWall(wallAt(base, datos.wallSize), {quiet:true}); }
      _restoring = false;
      if(datos.entorno && !datos.scene){ aplicarEntorno(datos.entorno); sala = ROOM; }
    }catch(e){ _restoring = false; console.warn('[Momenturies] Conjunto o entorno del pedido:', e); }
    CAMBIO.pagado = r.pagado;
    CAMBIO.factor = r.factor;
    delete datos.pagina;
    const st = store();
    if(!st) throw new Error('tu navegador no deja guardar fotos (¿modo privado?). Ábrelo en otro navegador');
    const refs = {}, conFoto = datos.items.filter(it => it.fotoRef), cola = conFoto.slice();
    let n = 0;
    tapaCambio('Cargando tus fotos… 0 de ' + conFoto.length);
    const bajar = async () => {
      while(cola.length){
        const it = cola.shift();
        const blob = await apiCambio('foto', { ref:it.fotoRef });
        it.photo = 'photo:' + it.uid;
        refs[it.uid] = it.fotoRef;
        await st.put(it.photo, await fotoABytes(new File([blob], 'foto-' + it.uid, { type:blob.type || 'image/jpeg' })));
        tapaCambio('Cargando tus fotos… ' + (++n) + ' de ' + conFoto.length);
      }
    };
    await Promise.all(Array.from({ length:Math.min(4, conFoto.length) }, bajar));   // 4 a la vez
    const archivos = {};
    for(const it of datos.items){ if(it.archivos) archivos[it.uid] = it.archivos; delete it.archivos; }
    datos.at = Date.now();
    datos.cuenta = null;
    await st.put(SAVE_KEY, datos);
    _savedBlobs = new Set(Object.keys(refs));
    _cambioRefs = refs;
    await restoreDesign(datos);
    /* el entorno: el que ya se puso arriba (si al montar el conjunto se cambió, se vuelve a él sin el viaje de cámara) */
    try{
      if(sala && ROOM !== sala) setRoom(sala, true);
      else if(!sala && datos.entorno && !datos.scene) aplicarEntorno(datos.entorno);
    }catch(e){ console.warn('[Momenturies] Entorno del pedido:', e); }
    /* lo que el pedido ya tiene subido de cada cuadro: si no se toca, se reutiliza al guardar */
    for(const p of POSTERS) if(p.uid && archivos[p.uid]){ p._archivos = archivos[p.uid]; p._huellaAbierta = huellaArte(p); }
    barraCambio(r.pedido);
    updateTotal();
    tapaCambio(null);
    toast('Aquí está tu pedido ' + r.pedido + (r.nombre ? ', ' + r.nombre : ''));
    /* 28-dic · …?cambio=…&detras=1: directo a la frase de detrás, para quien pide añadir una dedicatoria */
    if(new URLSearchParams(location.search).get('detras')) setTimeout(() => { document.getElementById('btnEditIc').click(); setFace(true); }, 600);
  }catch(e){
    console.warn('[Momenturies] Abrir pedido para cambiarlo:', e);
    tapaCambio(null);
    _restoring = false;
    CAMBIO = null;
    updateTotal();
    hojaCuenta(`<h3>No hemos podido abrir tu pedido</h3><p>${String(e.message || e)}</p><p>Si sigue sin abrirse, respóndenos al correo y te ayudamos.</p>`, [['Vale', 'cuenta-hoja-si', null]]);
  }
}, 0);

/* 28-dic (MOM-90) · cuadro.html?recuperar=<código>, el botón del correo de carrito: baja el diseño guardado, lo deja como
   suyo en este navegador y abre el carrito. Si en este navegador ya hay uno igual de nuevo o más, vale el de aquí. */
setTimeout(async function abrirCarritoGuardado(){
  const codigo = new URLSearchParams(location.search).get('recuperar');
  if(!codigo) return;
  const seguir = new URLSearchParams(location.search).get('seguir') === '1';   // MOM-98: enlace de «¿Te guardamos el diseño?», sigue en el editor
  const api = async (accion, cuerpo) => {
    const r = await fetch(DISENOS_BASE + '/subidas/cambio/' + accion, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(Object.assign({ codigo }, cuerpo)) });
    if(r.ok) return accion === 'carrito-foto' ? r.blob() : r.json();
    const e = new Error('respuesta ' + r.status); e.caducado = r.status === 410; throw e;
  };
  tapaCambio('Abriendo tu diseño…');
  openEditor();
  try{
    const st = store();
    if(!st) throw new Error('sin almacén');
    const r = await api('carrito-abrir'), datos = r.datos, aqui = location.pathname.split('/').pop() || 'cuadro.html';
    if(r.pagina && r.pagina !== aqui){ location.replace(r.pagina + location.search); return; }
    let aqui_ = null; try{ aqui_ = await st.get(SAVE_KEY); }catch(e){}
    if(aqui_ && aqui_.items && aqui_.items.some(it => it.photo) && (aqui_.at || 0) >= (datos.at || 0) && Date.now() - aqui_.at < SAVE_TTL){
      await restoreDesign(aqui_);
    } else {
      const cola = datos.items.filter(it => it.fotoRef), total = cola.length, ids = [];
      let n = 0;
      const bajar = async () => {
        while(cola.length){
          const it = cola.shift(), blob = await api('carrito-foto', { ref:it.fotoRef });
          it.photo = 'photo:' + it.uid; ids.push(it.uid);
          await st.put(it.photo, await fotoABytes(new File([blob], 'foto-' + it.uid, { type:blob.type || 'image/jpeg' })));
          tapaCambio('Cargando tus fotos… ' + (++n) + ' de ' + total);
        }
      };
      await Promise.all(Array.from({ length:Math.min(4, total) }, bajar));   // 4 a la vez
      datos.at = Date.now(); datos.cuenta = null;
      await st.put(SAVE_KEY, datos);
      _savedBlobs = new Set(ids);
      await restoreDesign(datos);
      if(datos.entorno && !datos.scene) try{ aplicarEntorno(datos.entorno); }catch(e){}
      _carritoCod = codigo; try{ localStorage.setItem('mm_carrito_cod', codigo); }catch(e){}
    }
    history.replaceState(null, '', location.pathname);
    tapaCambio(null);
    if(POSTERS.some(p => p.srcImg)){
      /* es el mismo carrito que ya se midió: no cuenta otra vez como «Added to Cart» (y no vuelve a entrar en los correos) */
      window.mmCarritoMedido = firmaCarrito(); try{ sessionStorage.setItem('mm_atc', window.mmCarritoMedido); }catch(e){}
      _salirPreguntado = huellaCuenta();   // ya lo tiene guardado: solo se pregunta al salir si cambia algo
      if(!seguir) openCheckout();
    }
  }catch(e){
    console.warn('[Momenturies] Abrir el carrito guardado:', e);
    if(!e.caducado) registra('diseno', 'recuperar carrito: ' + e.message);
    tapaCambio(null); _restoring = false;
    history.replaceState(null, '', location.pathname);
    hojaCuenta(e.caducado
      ? '<h3>Este enlace ha caducado</h3><p>Guardamos los diseños 30 días. Vuelve a subir tu foto y en un minuto lo tienes otra vez.</p>'
      : '<h3>No hemos podido abrir tu diseño</h3><p>Prueba otra vez en un momento. Si sigue sin abrirse, respóndenos al correo y te ayudamos.</p>', [['Vale', 'cuenta-hoja-si', null]]);
  }
}, 0);

/* para carrito.js: en una página con editor, el diseño de ahora mismo se abre sin recargar */
window.MOMENTURIES_EDITOR_VIVO = {
  hay: () => POSTERS.some(p => p.srcImg),
  pagar: () => { openEditor(); openCheckout(); coEl('coPay').click(); },   // 31-oct: del carrito de la cabecera, directo al pago de Shopify
  editar: () => openEditor(),
};


/* ═══════════ PAREDES DE ENSUEÑO (composiciones prediseñadas, tipo Mixtiles) ═══════════
   Las paredes viven en paredes.js (generado por paredes/_build_paredes.py) con las medidas
   exactas. Con una pared activa:
     · hay tantos cuadros como huecos, cada uno con SU talla y orientación (no se cambian)
     · las posiciones vienen de la pared (cm → unidades 3D), no de la rejilla automática
     · "Añadir fotos" rellena los huecos vacíos en orden; la X de una miniatura vacía el hueco
     · el pedido se hace con la pared completa
   `var` a propósito: layout() se llama en el arranque, antes de llegar aquí. */
var WALL = null, WALL_PREV_N = 0;
/* 24-oct · los imanes que entran en la nevera aparecen uno detrás de otro, con un pequeño rebote */
function dropMagnets(from){
  const list = POSTERS.slice(from), paso = Math.min(.06, 1.1 / Math.max(1, list.length));
  list.forEach((p, k) => {
    gsap.killTweensOf(p.rig.scale);
    p.rig.scale.set(.01, .01, .01);
    gsap.to(p.rig.scale, { x:1, y:1, z:1, duration:.42, delay:.2 + k*paso, ease:'back.out(1.8)', onUpdate:()=>{ dirty3D = true; } });
  });
  dirty3D = true;
}
/* 24-oct · NEVERA. Los imanes sueltos van con el borde de abajo a furnCm+gapCm (100 cm, a mano); un conjunto de
   imanes va con su centro en medio de la puerta (que va de 10,5 a 149,5 cm del suelo). NEVERA_PAN = cuántos cm
   se ha subido (+) o bajado (−) la vista con las flechas; neveraPan() lo limita para no salirse de la nevera. */
var NEVERA_PAN = 0, _panNow = false, FRIDGE_VIEW = null;   // FRIDGE_VIEW: qué trozo de nevera se ve (cm), para el mapa
function enNevera(){ return ROOM_CFG.mode === 'geo' && /^nevera-/.test(ROOM_CFG.scene || ''); }
function neveraCentro(sc, Hcm){
  if(WALL && WALL.fridge) return Math.max(80, Math.min(118, 152 - Hcm/2));   // 5-nov: más arriba si cabe; lo que llena la puerta sigue centrado
  /* sueltos: el de abajo a 130 cm, a mano; si son muchos, bajan lo que haga falta para no salirse por arriba */
  const c = sc.furnCm + sc.gapCm + 30 + Hcm/2;
  return Math.max(Math.min(c, 154 - Hcm/2), Math.min(80, 14 + Hcm/2));
}
function neveraPan(sc, Hcm, topCm, botCm){
  const C = neveraCentro(sc, Hcm), mid = C + (topCm + botCm)/2, half = (topCm - botCm)/2;
  const lo = Math.min(0, half - 6 - mid), hi = Math.max(0, 168 - half - mid);   // del suelo a un poco por encima de la nevera
  NEVERA_PAN = Math.max(lo, Math.min(hi, NEVERA_PAN || 0));
  return NEVERA_PAN;
}
const WALLS = window.MOMENTURIES_WALLS || [];
/* medida en cm de lo que hay colgado ahora mismo (una pared o los cuadros sueltos).
   La usa el arrastre sobre la foto del cliente para no dejar que se salga de la foto. */
/* Se guarda en UNIDADES 3D, no en cm: layout() corre en el arranque, antes de que exista `CM`,
   y dividir aquí petaba con "Cannot access 'CM' before initialization". La conversión a cm se
   hace en moveComposition(), que solo se llama con el editor ya montado. */
var COMP_U = { w:0, h:0 };
function findWall(id){ return WALLS.find(w => w.id === id) || null; }

/* ── CONJUNTOS DE NEVERA (24-oct) ──
   Como las paredes de ensueño, pero de imanes XS (7×10) y S (10×15), y van en medio de la puerta de la nevera.
   Se pueden juntar varios (uno debajo de otro) o llenar la puerta entera de arriba a abajo. Una pieza:
   [talla, 'v'|'h', x, y] en cm, origen arriba a la izquierda. */
const NEVERA_HUECO = { w:52, h:132 };     // lo que se aprovecha de la puerta (57,8 × 139 cm), con margen
const NEVERA_GAP = 1.5;
function fridgeWall(id, name, list){
  const pieces = list.map(([size, orient, x, y]) => {
    const d = PRODUCTS.nevera.sizes.find(s => s.k === size).d, w = orient === 'h' ? d[1] : d[0], h = orient === 'h' ? d[0] : d[1];
    return { format:'iman', size, orient, x, y, w, h };
  });
  const width = Math.max(...pieces.map(pc => pc.x + pc.w)), height = Math.max(...pieces.map(pc => pc.y + pc.h));
  return { id, name, fridge:true, n:pieces.length, width:+width.toFixed(1), height:+height.toFixed(1), pieces };
}
/* rejilla de cols × rows imanes de una talla */
function fridgeGrid(size, cols, rows, orient){
  const d = PRODUCTS.nevera.sizes.find(s => s.k === size).d, w = orient === 'h' ? d[1] : d[0], h = orient === 'h' ? d[0] : d[1], out = [];
  for(let r = 0; r < rows; r++) for(let c = 0; c < cols; c++) out.push([size, orient || 'v', c*(w + NEVERA_GAP), r*(h + NEVERA_GAP)]);
  return out;
}
const FRIDGE_WALLS = [
  fridgeWall('N01', 'Trío en fila',        fridgeGrid('XS', 3, 1)),
  fridgeWall('N02', 'Columna de tres',     fridgeGrid('XS', 1, 3)),
  fridgeWall('N03', 'Cuatro en cuadro',    fridgeGrid('XS', 2, 2)),
  fridgeWall('N04', 'Dos grandes',         fridgeGrid('S', 2, 1)),
  fridgeWall('N05', 'Uno grande y dos',    [['S','v',0,0], ['XS','h',11.5,0], ['XS','h',11.5,8]]),
  fridgeWall('N06', 'El del medio grande', [['XS','v',0,2.5], ['S','v',8.5,0], ['XS','v',20,2.5]]),
  fridgeWall('N07', 'Escalera',            [['XS','v',0,0], ['XS','v',8.5,4], ['XS','v',17,8], ['XS','v',25.5,12]]),
  fridgeWall('N08', 'Postal y tres',       [['S','h',4.5,0], ['XS','v',0,11.5], ['XS','v',8.5,11.5], ['XS','v',17,11.5]]),
  fridgeWall('N09', 'Seis en rejilla',     fridgeGrid('XS', 3, 2)),
  fridgeWall('N10', 'Cuatro grandes',      fridgeGrid('S', 2, 2)),
  fridgeWall('N11', 'Mosaico',             [['S','v',0,0], ['XS','v',11.5,0], ['XS','v',20,0], ['S','h',11.5,11.5], ['XS','h',0,16.5]]),
  fridgeWall('N12', 'Doce en rejilla',     fridgeGrid('XS', 4, 3)),
];
/* la puerta entera, de arriba a abajo: todos los imanes de una talla que caben */
function fridgeFill(size){
  const d = PRODUCTS.nevera.sizes.find(s => s.k === size).d;
  const cols = Math.floor((NEVERA_HUECO.w + NEVERA_GAP) / (d[0] + NEVERA_GAP)), rows = Math.floor((NEVERA_HUECO.h + NEVERA_GAP) / (d[1] + NEVERA_GAP));
  return fridgeWall('LL-' + size, size === 'XS' ? 'Nevera llena de pequeños' : 'Nevera llena de grandes', fridgeGrid(size, cols, rows));
}
/* b debajo de a (4 cm de separación), los dos centrados. null si no cabe en la puerta. */
const NEVERA_SEP = 4;
function fridgeStack(a, b){
  const width = Math.max(a.width, b.width), height = a.height + NEVERA_SEP + b.height;
  if(width > NEVERA_HUECO.w + 0.01 || height > NEVERA_HUECO.h + 0.01) return null;
  const mv = (w, dy) => w.pieces.map(pc => Object.assign({}, pc, { x: +(pc.x + (width - w.width)/2).toFixed(2), y: +(pc.y + dy).toFixed(2) }));
  const parts = (a.parts || [a.name]).concat(b.parts || [b.name]);
  const pieces = mv(a, 0).concat(mv(b, a.height + NEVERA_SEP));
  return { id:'MIX', name:'Tu nevera', parts, fridge:true, n:pieces.length, width:+width.toFixed(1), height:+height.toFixed(1), pieces };
}
/* el mismo conjunto repetido hacia abajo hasta llenar la puerta */
function fridgeRepeat(w){
  const base = w.unit || w;
  let out = base, k = 1;
  for(;;){ const nx = fridgeStack(out, base); if(!nx) break; out = nx; k++; }
  if(k < 2) return null;
  return Object.assign({}, out, { name: base.name + ' ×' + k, unit: base });
}
const isFridgeMode = () => defaultType === 'nevera';
const wallList = () => isFridgeMode() ? FRIDGE_WALLS : WALLS;
/* con un conjunto de nevera puesto, ¿tocar otro lo añade debajo (true) o lo cambia (false)? */
let fridgeAdd = true;
const wallModalEl = document.getElementById('wallModal');
const editorRootEl = document.getElementById('editor');

/* 28-dic (MOM-93) · «Escalera de cinco» sube hacia la derecha, pero en las fotos de escalera clásica y rústica la escalera
   sube hacia la izquierda: ahí el conjunto se pone en espejo. Se cambian las piezas de WALL, así que la imagen de la pared
   y las medidas del pedido salen igual que lo que ve el cliente. En cualquier otro entorno vuelve a como es. */
const SUBE_A_LA_IZQUIERDA = /^escalera-(clasica|rustica)/;
function espejoEscalera(){
  if(!WALL || WALL.id !== 'W78') return;
  const pide = ROOM_CFG.mode === 'photo' && !!ROOM && !ROOM.custom && SUBE_A_LA_IZQUIERDA.test(ROOM.id);
  if(pide === !!WALL.espejo) return;
  const w = Object.assign({}, WALL, { espejo:pide, pieces:WALL.pieces.map(pc => Object.assign({}, pc, { x:Math.round((WALL.width - pc.x - pc.w)*100)/100 })) });
  if(!w.custom) w.base = WALL.base || WALL;   // al cambiar de talla se parte siempre del original
  WALL = w;
}
function layoutWall(){
  espejoEscalera();
  const W = WALL.width, H = WALL.height;
  COMP_U = { w:W*CM, h:H*CM };
  WALL.pieces.forEach((pc, i) => {
    const p = POSTERS[i]; if(!p) return;
    p.baseX =  (pc.x + pc.w/2 - W/2) * CM;
    p.baseY = -(pc.y + pc.h/2 - H/2) * CM;
    syncShadow(p);
  });
  placeRoom(H*CM);
  const R = ROOM_CFG;
  // sin entorno no hay habitación que enseñar: solo la composición, con su aire
  if(R.mode === 'none') return { maxW: (W + 24)*CM, totalH: (H + 24)*CM, cx: 0, cy: 0 };
  // se encuadra la composición con aire y el sofá debajo (hasta un poco por debajo del suelo)
  if(R.mode === 'photo' && ROOM){
    // con foto: se encuadra solo la composición (la foto cubre el visor y el sofá queda donde está)
    return { maxW: (W + 24)*CM, totalH: (H + 24)*CM, cx: 0, cy: 0 };
  }
  const sc = findScene(R.scene);
  /* con escena dibujada se encuadra la composición MÁS un trozo mínimo de habitación (sc.viewCm de ancho
     y el mueble entero por debajo): si no, con composiciones pequeñas se veía solo la pared y un mueble gigante */
  /* 20-sep-2026: menos aire (antes 16 cm arriba y 0,75 del mueble abajo). Marc quería que los cuadros
     ocupen más pared y no queden pequeños en medio de una pared enorme. */
  const revealW = sc.restCm != null ? sc.restCm : muebleBajo(sc, W)*0.42;
  let top = H*CM/2 + (sc.restCm != null ? 48*CM : 9*CM), bot = -H*CM/2 - (sc.gapCm + revealW)*CM;
  if(sc.verCm){
    if(WALL.fridge){
      /* 24-oct · conjunto de imanes, en medio de la puerta: se ve el conjunto con aire y como poco 90 cm de nevera.
         Con las flechas (neveraPan) se sube y se baja por la puerta. */
      const half = Math.max(H/2 + 12, 45);
      top = half*CM; bot = -half*CM;
    } else {
      const C = neveraCentro(sc, H);
      top = Math.max(H*CM/2 + 4*CM, (sc.verCm[1] - C)*CM); bot = Math.min(-H*CM/2 - 4*CM, (sc.verCm[0] - C)*CM);
    }
    const pan = neveraPan(sc, H, top/CM, bot/CM); top += pan*CM; bot += pan*CM;
  }
  return { maxW: Math.max(W + 60, sc.viewCm)*CM, totalH: top - bot, cx: 0, cy: (top + bot)/2 };
}

/* ── ENTORNO DEL VISOR ──────────────────────────────────────────────────────
   mode 'geo' (lo normal): una habitación DIBUJADA en 3D de verdad, con medidas reales en cm
   (ver SCENES más abajo: salón y habitación). Se puede orbitar.
   mode 'photo': solo la foto que sube el cliente en "Ver en mi pared" (plano con paralaje suave;
   las fotos de habitación nuestras se retiraron del 3D el 19-sep-2026 y viven en pared2d.html).
     pxPerCm: píxeles por cm reales · anchorX: columna del centro de la composición ·
     anchorBottomY: fila donde apoya el borde inferior de la composición. */
/* Las fotos de habitación (fotos/entornos/entornos.js) YA NO se usan en 3D: desde el 19-sep-2026
   viven solo en la vista 2D (pared2d.html). Aquí ROOM solo puede ser la foto del cliente
   ({custom:true,...} de "Ver en mi pared"); el resto del tiempo se ve una escena dibujada. */

function loadTex(url, cb, onErr, mip){
  new THREE.TextureLoader().load(url, tex => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = MAXANI;
    /* la normal se enseña casi 1:1; la HD se ve a menudo reducida (habitación entera) y sin mipmaps
       parpadea al moverla */
    tex.generateMipmaps = !!mip; tex.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    cb(tex);
  }, undefined, onErr);
}
/* 14-oct · Las fotos de entorno miden 1536 px y, al acercarse a un conjunto, salían borrosas. Hay una
   versión al doble en fotos/entornos/hd/ (ampliada con Real-ESRGAN ×4 y reducida a ×2: nítida sin pesar
   demasiado). La del cliente y las que no tengan HD van como siempre. */
const roomHD = r => !r.custom && /^fotos\/entornos\/[^/]+\.jpg$/.test(r.img || '') ? r.img.replace('fotos/entornos/', 'fotos/entornos/hd/') : null;
/* La capa de muebles va por delante de la pared y, proyectada desde la cámara, sobresale de la foto por los
   lados (fotos sin relleno lateral: se vería la planta flotando sobre el fondo del editor). Se descarta cada
   fragmento cuyo rayo desde la cámara NO cae dentro de la foto de la pared (plano local de photoMesh, ±0.5). */
const FG_U = { uWallInv:{ value:new THREE.Matrix4() }, uCamPos:{ value:new THREE.Vector3() } };
function fgClipMat(mat){
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, FG_U);
    sh.vertexShader = 'varying vec4 vFgW;\n' + sh.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\n\tvFgW = modelMatrix * vec4(transformed, 1.0);');
    sh.fragmentShader = 'uniform mat4 uWallInv; uniform vec3 uCamPos; varying vec4 vFgW;\n'
      + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'
      + '\tvec3 c = (uWallInv * vec4(uCamPos, 1.0)).xyz; vec3 q = (uWallInv * vFgW).xyz;\n'
      + '\tfloat t = -c.z / (q.z - c.z); vec2 h = c.xy + t * (q.xy - c.xy);\n'
      + '\tif(abs(h.x) > 0.5 || abs(h.y) > 0.5) discard;');
  };
  mat.customProgramCacheKey = () => 'momenturies-fgclip';
  return mat;
}
function ensurePhotoRoom(){
  if(photoMesh) return photoMesh;
  photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ toneMapped:false }));
  photoMesh.renderOrder = -10; photoMesh.visible = false;
  group.add(photoMesh);
  fgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), fgClipMat(new THREE.MeshBasicMaterial({ toneMapped:false, transparent:true, alphaTest:0.02 })));
  fgMesh.renderOrder = 30; fgMesh.visible = false;
  group.add(fgMesh);
  return photoMesh;
}
/* texturas del entorno activo: pared (sin muebles si hay capa) y muebles recortados */
function setRoomTextures(room){
  /* Siempre la FOTO ENTERA, con sus muebles. La separación pared (_wall) + muebles (_fg)
     se pensó para el paralaje del 3D, pero la capa de muebles nunca llegó a alinear bien y
     además esos ficheros no se despliegan (pesan 4 MB y no se publican).
     Con la foto entera el 2D sale nítido y el 3D no echa nada de menos. */
  const plana = true;
  const base = room.img;
  const key = room.id + ':' + base;
  if(photoMesh.userData.key === key) return;
  photoMesh.userData.key = key;
  const pm = photoMesh.material, fm = fgMesh.material;
  if(pm.map){ pm.map.dispose(); pm.map = null; pm.needsUpdate = true; }
  if(fm.map){ fm.map.dispose(); fm.map = null; fm.needsUpdate = true; }
  fgMesh.visible = false;
  const poner = tex => {
    if(photoMesh.userData.key !== key){ tex.dispose(); return; }
    if(tex.image && tex.image.naturalWidth && !room.w){ room.w = tex.image.naturalWidth; room.h = tex.image.naturalHeight; }
    if(pm.map) pm.map.dispose();
    pm.map = tex; pm.needsUpdate = true; dirty3D = true;
    if(WALL) layout();
  };
  const hd = roomHD(room);
  /* primero la normal (sale al momento) y encima la HD en cuanto llega */
  loadTex(base, tex => { poner(tex); if(hd) loadTex(hd, poner, () => {}, true); });
  if(room.fg && !plana) loadTex(room.fg, tex => {
    if(photoMesh.userData.key !== key){ tex.dispose(); return; }
    fm.map = tex; fm.needsUpdate = true; fgMesh.visible = true; dirty3D = true;
  });
  // mapa de luz (datos lineales, sin sRGB): mientras no cargue, o si el entorno no lo trae, los cuadros van sin luz
  if(LIGHT_U.uLightTex.value){ LIGHT_U.uLightTex.value.dispose(); LIGHT_U.uLightTex.value = null; }
  LIGHT_U.uLightOn.value = 0;
  lightRef = photoMesh;
  if(room.light) new THREE.TextureLoader().load(room.light, tex => {
    if(photoMesh.userData.key !== key){ tex.dispose(); return; }
    tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
    LIGHT_U.uLightTex.value = tex; LIGHT_U.uLightOn.value = 1; dirty3D = true;
  });
}
function placePhotoRoom(compH){
  const m = ensurePhotoRoom(), R = ROOM, U = CM / R.pxPerCm;   // unidades 3D por píxel
  setRoomTextures(R);
  m.scale.set(R.w*U, R.h*U, 1);
  /* 2-oct-2026: la composición, siempre dentro de la PARED LIBRE de la foto (R.free, ver
     fotos/_calibracion_entornos.py): si con el anclaje de siempre pisaría una planta o un mueble,
     se corre lo justo para quedar en la pared lisa. La foto del cliente no trae pared libre. */
  let ax = R.anchorX, by = R.anchorBottomY;
  if(R.free && typeof COMP_U !== 'undefined' && COMP_U){
    const [fx0, fy0, fx1, fy1] = R.free, wpx = COMP_U.w / U, hpx = compH / U;
    ax = wpx > fx1 - fx0 ? (fx0 + fx1) / 2 : Math.max(fx0 + wpx/2, Math.min(fx1 - wpx/2, ax));
    by = hpx > fy1 - fy0 ? (fy0 + fy1 + hpx) / 2 : Math.max(fy0 + hpx, Math.min(fy1, by));
  }
  m.position.set(-(ax - R.w/2)*U, -compH/2 - (R.h/2 - by)*U, -0.22);
  m.visible = true;
}
/* la capa de muebles va fgDepthCm por delante de la pared, escalada y desplazada para que, vista de
   frente, coincida píxel a píxel con la foto (proyección desde la cámara); al orbitar, hace paralaje */
function alignForeground(){
  if(!fgMesh || !fgMesh.visible || !ROOM || !ROOM.fg) return;
  const s = group.scale.x, px = group.position.x, py = group.position.y;
  const D = (ROOM.fgDepthCm || 55) * CM;
  const zw = -0.22*s, zf = zw + D*s;                    // z en mundo de pared y muebles (grupo en z=0 mundo)
  const f = (cZ - zw) / (cZ - zf);
  fgMesh.scale.set(photoMesh.scale.x*f, photoMesh.scale.y*f, 1);
  const wx = px + s*photoMesh.position.x, wy = py + s*photoMesh.position.y;
  fgMesh.position.set((f*wx - px)/s, (f*wy - py)/s, -0.22 + D);
}
/* una foto de entorno: las nuestras (fotos/entornos/entornos.js) o la del cliente */
function setRoom(room, sinViaje){
  FACE_BACK = false; syncFaceTabs(); zoomForBack(false);
  ROOM = room; ROOM_LEJOS = 0;
  if(room && !room.custom && !sinViaje){ _roomFly = true; tZ = BASEZ; }   // al entrar, de la habitación entera al conjunto
  ROOM_CFG.mode = room ? 'photo' : 'none';
  setZoom(tZ);                            // si venía alejado, que no asomen los bordes de la foto
  VIEW = '2d';                            // sobre una foto lo natural es mirarla de frente
  tRy = tRx = cRy = cRx = 0;
  layout(); renderRoomModal(); syncTools(); syncViewerHint();
  scheduleSave();
}
/* una de las habitaciones dibujadas */
var _roomFly = false, _roomFlyInner = false;   // viaje de entrada en las fotos de entorno (ver layout)
var _flyIn = false, _flyUntil = 0;   // la próxima vez que se encuadre, viaje de la habitación al Sobremesa
function setScene(id){
  FACE_BACK = false; syncFaceTabs(); zoomForBack(false);
  ROOM = null; ROOM_CFG.mode = 'geo'; ROOM_CFG.scene = findScene(id).id;
  if(findScene(id).restCm != null) _flyIn = true;
  VIEW = '3d';                            // si es geometría, que se note
  layout(); renderRoomModal(); syncTools(); syncViewerHint();
  scheduleSave();
}
/* sin entorno: el cuadro solo, que es como entra un producto suelto */
function clearRoom(){
  FACE_BACK = false; syncFaceTabs(); zoomForBack(false);
  ROOM = null; ROOM_CFG.mode = 'none';
  VIEW = '3d'; tRy = tRx = cRy = cRx = 0;
  layout(); renderRoomModal(); syncTools(); syncViewerHint();
  scheduleSave();
}
/* 2D = de frente y quieto · 3D = se puede girar */
function setView(v){
  VIEW = v === '2d' ? '2d' : '3d';
  if(isFlat()) tRy = tRx = 0;
  layout(); syncTools(); syncViewerHint();
  scheduleSave();
}

function shadedMat(hex, k){ return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped:false }); }
/* caja con una tonalidad por cara: [derecha, izquierda, arriba, abajo, frente, atrás] */
function shadedBox(w, h, d, hex, r){
  const g = r ? (() => { const geo = new THREE.ExtrudeGeometry(roundedRect(w, h, r), { depth:d, bevelEnabled:false, curveSegments:8 }); geo.translate(0, 0, -d/2); return geo; })()
              : new THREE.BoxGeometry(w, h, d);
  const mats = [0.90, 0.84, 1.07, 0.78, 1.0, 0.9].map(k => shadedMat(hex, k));
  const m = new THREE.Mesh(g, r ? [shadedMat(hex, 1.0), shadedMat(hex, 0.9)] : mats);
  return m;
}
function gradientTex(c1, c2, vertical){
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d'), g = vertical ? x.createLinearGradient(0, 0, 0, 256) : x.createLinearGradient(0, 0, 256, 0);
  g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ═══════════ ESCENAS 3D (las habitaciones dibujadas) ═══════════
   Desde el 19-sep-2026 el visor 3D SOLO usa escenas dibujadas: las fotos de habitación
   pasaron a la vista 2D (pared2d.html), porque una foto plana con los cuadros en 3D
   encima no acababa de colar. Aquí la habitación es geometría de verdad y se puede
   mirar alrededor. Cada escena declara:
     furnCm  alto del mueble que va contra la pared (sofá, cabecero): el suelo se coloca
             a (gapCm + furnCm) por debajo del borde inferior de la composición
     gapCm   hueco entre ese mueble y el primer cuadro
     build   (g, U) monta los muebles; U = unidades 3D por cm
   El sombreado va "horneado" por cara (MeshBasicMaterial): las luces del visor están
   pensadas para el aluminio y quemarían una habitación con materiales físicos. */
/* Caja de la habitación POR ESCENA. Antes era una constante y todas las habitaciones
   medían lo mismo: cambiabas el sofá pero seguía pareciendo la misma sala. Un pasillo
   estrecho y alto, un estudio pequeño y un salón ancho se leen distinto por la caja, no
   por los muebles. `buildShell` la lee de ROOM_BOX, que fija cada escena antes de montarse. */

/* Mancha de luz de ventana sobre la pared. Devuelve un canvas en GRIS donde el valor es
   ratio×100 (100 = pared sin luz), el mismo formato que los <id>_light.jpg de las fotos:
   así los cuadros se iluminan con el mismo shader (lightPatch) y la luz les cae encima. */
function windowLightCanvas(){
  const W = 1024, H = 512, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.fillStyle = '#646464'; x.fillRect(0, 0, W, H);                  // 100 = pared sin luz
  x.save();
  x.translate(W*0.26, H*0.46); x.transform(1, 0.70, 0, 1, 0, 0);     // el sol entra por la izquierda, inclinado
  x.filter = 'blur(30px)';
  x.fillStyle = '#727272'; x.fillRect(-W*0.19, -H*0.30, W*0.38, H*0.60);   // halo ancho
  x.filter = 'blur(10px)';
  x.fillStyle = '#8e8e8e';                                          // los dos cristales
  x.fillRect(-W*0.135, -H*0.22, W*0.12, H*0.44);
  x.fillRect(W*0.015, -H*0.22, W*0.12, H*0.44);
  x.filter = 'blur(8px)';
  x.fillStyle = '#6c6c6c';                                          // el travesaño
  x.fillRect(-W*0.15, -H*0.02, W*0.30, H*0.04);
  x.restore();
  x.filter = 'none';
  return c;
}
let wallLightCv = null, wallLightTex = null;
function wallLight(){
  if(!wallLightTex){
    wallLightCv = windowLightCanvas();
    wallLightTex = new THREE.CanvasTexture(wallLightCv);
    wallLightTex.colorSpace = THREE.NoColorSpace; wallLightTex.generateMipmaps = false;
    wallLightTex.minFilter = THREE.LinearFilter;
  }
  return wallLightTex;
}
/* textura de la pared = degradado vertical MULTIPLICADO por el mismo mapa de luz que reciben los
   cuadros (ratio^(1/2.2), el ratio es lineal y el canvas es sRGB): así la mancha de sol de la pared
   y la de los cuadros son exactamente la misma luz. */
function wallTex(c1, c2){
  wallLight();
  const W = 1024, H = 512, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const img = x.getImageData(0, 0, W, H), d = img.data;
  const lit = wallLightCv.getContext('2d').getImageData(0, 0, W, H).data;
  const lut = new Float32Array(256);
  for(let v = 0; v < 256; v++) lut[v] = Math.pow(Math.max(v, 1) / 100, 1 / 2.2);
  for(let i = 0; i < d.length; i += 4){
    const f = lut[lit[i]];
    d[i] = Math.min(255, d[i]*f); d[i+1] = Math.min(255, d[i+1]*f); d[i+2] = Math.min(255, d[i+2]*f);
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI;
  return t;
}

/* caja de la habitación: pared del fondo (z=0, donde cuelgan los cuadros), suelo, laterales y rodapié */
function buildShell(g, U, o){
  const W = ROOM_BOX.w*U, H = ROOM_BOX.h*U, D = ROOM_BOX.d*U;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wallTex(o.wall1, o.wall2), toneMapped:false }));
  wall.scale.set(W, H, 1); wall.position.set(0, H/2, 0); g.add(wall);
  g.userData.wall = wall;                       // referencia para el mapa de luz de los cuadros
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: gradientTex(o.floor1, o.floor2, true), toneMapped:false }));
  floor.rotation.x = -Math.PI/2; floor.position.set(0, 0, D/2); g.add(floor);
  [-1, 1].forEach(sg => {
    const side = new THREE.Mesh(new THREE.PlaneGeometry(D, H), shadedMat(o.side, sg < 0 ? 0.99 : 0.90));
    side.rotation.y = sg < 0 ? Math.PI/2 : -Math.PI/2; side.position.set(sg*W/2, H/2, D/2); g.add(side);
  });
  const skirt = shadedBox(W, 9*U, 1.4*U, o.skirt); skirt.position.set(0, 4.5*U, 0.7*U); g.add(skirt);
}
/* sombra de contacto: mancha oscura difusa en el suelo bajo un mueble (le da peso a la escena) */
let softShadowTex = null;
function softShadow(){
  if(softShadowTex) return softShadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(60,48,36,.55)'); g.addColorStop(0.55, 'rgba(60,48,36,.26)'); g.addColorStop(1, 'rgba(60,48,36,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  softShadowTex = new THREE.CanvasTexture(c);
  return softShadowTex;
}
function addContactShadow(g, U, w, d, x, z, op){
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w*U, d*U),
    new THREE.MeshBasicMaterial({ map:softShadow(), transparent:true, opacity:op == null ? 0.85 : op, depthWrite:false, toneMapped:false }));
  m.rotation.x = -Math.PI/2; m.position.set(x, 0.9*U, z); m.renderOrder = -3; g.add(m);
}
/* alfombra con un borde más claro */
function addRug(g, U, w, d, z, hex){
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(w*U, d*U), shadedMat(hex, 1));
  rug.rotation.x = -Math.PI/2; rug.position.set(0, 0.3*U, z*U); g.add(rug);
  const edge = new THREE.Mesh(new THREE.PlaneGeometry((w - 14)*U, (d - 14)*U), shadedMat(hex, 1.09));
  edge.rotation.x = -Math.PI/2; edge.position.set(0, 0.5*U, z*U); g.add(edge);
}
/* lámpara de sobremesa (mesita de noche) */
function addTableLamp(g, U, x, y, z, brass, shade){
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(5*U, 6*U, 2*U, 18), shadedMat(brass, 0.92)); foot.position.set(x, y + U, z); g.add(foot);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.1*U, 1.1*U, 18*U, 10), shadedMat(brass, 1)); pole.position.set(x, y + 11*U, z); g.add(pole);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(8.5*U, 11.5*U, 13*U, 22, 1, true),
    new THREE.MeshBasicMaterial({ color:new THREE.Color(shade), side:THREE.DoubleSide, toneMapped:false }));
  sh.position.set(x, y + 25*U, z); g.add(sh);
  const top = new THREE.Mesh(new THREE.CircleGeometry(8.5*U, 22), shadedMat(shade, 1.12));
  top.rotation.x = -Math.PI/2; top.position.set(x, y + 31.4*U, z); g.add(top);
}
/* planta de hojas redondeadas */
function addPlant(g, U, x, z, potHex){
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(15*U, 12*U, 30*U, 20), shadedMat(potHex, 1)); pot.position.set(x, 15*U, z); g.add(pot);
  [[0, 52, 0, 24], [-14, 62, 6, 19], [15, 66, -4, 20], [4, 80, 4, 17], [-8, 44, 12, 14]].forEach(([dx, dy, dz, r], i) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(r*U, 14, 10), shadedMat('#6f8a63', 0.85 + (i%3)*0.08));
    leaf.position.set(x + dx*U, dy*U, z + dz*U); g.add(leaf);
  });
}

/* ── HABITACIÓN: cama de 160 con cabecero, dos mesitas con lámpara, alfombra y planta ── */
function buildDormitorio(g, U){
  buildShell(g, U, { wall1:'#e7e0d9', wall2:'#d6cec6', floor1:'#c5b8a7', floor2:'#b1a492', side:'#e6e0da', skirt:'#d8d0c6' });
  const BW = 160*U, BL = 200*U, HB_H = 105*U, HB_D = 9*U;     // cama de 160×200, cabecero de 105 de alto
  const wood = '#9d7c56', wood2 = '#836547', sheet = '#efeae1', duvet = '#d5cbbb', pillow = '#f7f3ec';
  addRug(g, U, 300, 230, 150, '#cfc3b2');
  // cabecero contra la pared
  const hb = shadedBox(BW + 14*U, HB_H, HB_D, wood, 2.5*U); hb.position.set(0, HB_H/2, HB_D/2 + 0.5*U); g.add(hb);
  const hbPad = shadedBox(BW + 2*U, HB_H - 26*U, 3*U, '#cfc2ae', 2*U); hbPad.position.set(0, HB_H/2 + 8*U, HB_D + 1.5*U); g.add(hbPad);
  // canapé + colchón (la cama se ve de frente, así que lo que la hace legible son las capas:
  // canapé oscuro, colchón claro, edredón por encima con vuelo a los lados y las almohadas al fondo)
  const bz = HB_D + BL/2;
  addContactShadow(g, U, 230, 260, 0, bz, 0.9);
  const bedBase = shadedBox(BW - 6*U, 24*U, BL, wood2);   bedBase.position.set(0, 12*U, bz); g.add(bedBase);
  const mat = shadedBox(BW, 22*U, BL, sheet);             mat.position.set(0, 24*U + 11*U, bz); g.add(mat);
  // almohadas apoyadas en el cabecero
  [-1, 1].forEach(sg => {
    const p = shadedBox(BW/2 - 9*U, 17*U, 46*U, pillow, 6*U);
    p.position.set(sg*(BW/4 - 1*U), 46*U + 8*U, HB_D + 28*U);
    p.rotation.x = -0.26; g.add(p);
  });
  // edredón: cubre desde los pies hasta media cama, con vuelo a los lados
  const dv = shadedBox(BW + 14*U, 15*U, BL*0.58, duvet, 3*U);
  dv.position.set(0, 46*U + 5*U, HB_D + BL - BL*0.29); g.add(dv);
  [-1, 1].forEach(sg => {                                  // el vuelo que cae por el lado
    const fall = shadedBox(3*U, 20*U, BL*0.58, duvet);
    fall.position.set(sg*(BW/2 + 6*U), 46*U - 6*U, HB_D + BL - BL*0.29); g.add(fall);
  });
  const roll = shadedBox(BW + 14*U, 9*U, 20*U, '#cabfad', 4*U);   // el doblez de arriba
  roll.position.set(0, 46*U + 11*U, HB_D + BL*0.42); g.add(roll);
  const throwB = shadedBox(BW + 10*U, 7*U, 44*U, '#b9a894', 3*U); // manta doblada a los pies
  throwB.position.set(0, 46*U + 14*U, HB_D + BL - 34*U); g.add(throwB);
  // mesitas + lámparas
  const NX = BW/2 + 34*U, NW = 46*U, ND = 38*U, NH = 54*U;
  [-1, 1].forEach(sg => {
    const x = sg*NX;
    const body = shadedBox(NW, NH, ND, wood, 2*U); body.position.set(x, NH/2, HB_D + ND/2 + 4*U); g.add(body);
    const drawer = shadedBox(NW - 8*U, 14*U, 1.5*U, '#c2a67f'); drawer.position.set(x, NH*0.62, HB_D + ND + 4.8*U); g.add(drawer);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(1.8*U, 12, 10), shadedMat('#7a6244', 1)); knob.position.set(x, NH*0.62, HB_D + ND + 6*U); g.add(knob);
    addTableLamp(g, U, x, NH, HB_D + ND/2 + 4*U, '#a48f74', '#f2e9da');
    addContactShadow(g, U, 80, 70, x, HB_D + ND/2 + 4*U, 0.6);
  });
  addPlant(g, U, -(BW/2 + 108*U), 52*U, '#b3a08b');
  addContactShadow(g, U, 80, 70, -(BW/2 + 108*U), 52*U, 0.6);
}

/* ── MUEBLES NUESTROS CON MATERIAL REAL ─────────────────────────────────────
   El catálogo CC0 de Poly Haven no tiene ni sofá ni escritorio modernos (todos los sofás son
   de época). Así que estas dos piezas las montamos nosotros con la forma que queremos y les
   ponemos TEXTURAS reales CC0 de Poly Haven (`texturas/`, 1k en WebP: color + normal + ARM):
   bouclé crema para el sofá y roble claro para el escritorio. Van con MeshStandardMaterial y
   el mismo mapa de entorno del visor, así que reciben la luz igual que los modelos descargados. */
const TEX_CACHE = {};
/* OJO con `repeat`: las UV que genera ExtrudeGeometry son las coordenadas del objeto en unidades
   3D (1 unidad = 5,37 cm), no 0..1. Así que repeat 0,18 ≈ un azulejo de tela cada 30 cm, que es lo
   que se quiere; con repeat 5 la tela salía como ruido invisible. */
function pbrTex(base, repeat){
  const key = base + '|' + repeat;
  if(TEX_CACHE[key]) return TEX_CACHE[key];
  const L = new THREE.TextureLoader();
  const set = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); t.anisotropy = MAXANI; return t; };
  const map = set(L.load('texturas/' + base + '_diff.webp', () => { dirty3D = true; }));
  map.colorSpace = THREE.SRGBColorSpace;
  const nor = set(L.load('texturas/' + base + '_nor.webp'));
  const arm = set(L.load('texturas/' + base + '_arm.webp'));   // R=AO, G=rugosidad, B=metal
  TEX_CACHE[key] = { map, nor, arm };
  return TEX_CACHE[key];
}
function pbrMat(base, repeat, o){
  const t = pbrTex(base, repeat);
  const m = new THREE.MeshStandardMaterial({
    map: t.map, normalMap: t.nor, aoMap: t.arm, roughnessMap: t.arm, metalnessMap: t.arm,
    color: new THREE.Color((o && o.color) || '#ffffff'),
    roughness: (o && o.roughness) != null ? o.roughness : 1, metalness: 0,
    envMapIntensity: (o && o.env) != null ? o.env : 0.45,
  });
  m.normalScale = new THREE.Vector2(0.7, 0.7);
  return calmMat(m);
}
/* caja con esquinas redondeadas y UV que no estira la tela (la geometría extruida trae UV plana) */
function softBox(w, h, d, r, mat){
  const geo = new THREE.ExtrudeGeometry(roundedRect(w, h, Math.min(r, Math.min(w, h)/2 - 0.001)),
    { depth: d, bevelEnabled: true, bevelThickness: Math.min(r*0.5, d*0.12), bevelSize: Math.min(r*0.5, 0.04), bevelSegments: 3, curveSegments: 10 });
  geo.translate(0, 0, -d/2);
  geo.computeVertexNormals();
  const uv = geo.attributes.uv; if(uv) geo.setAttribute('uv2', uv.clone());   // el aoMap usa uv2
  return new THREE.Mesh(geo, mat);
}

/* SOFÁ MODERNO de 215 cm: base baja, dos cojines de asiento, dos de respaldo, brazos finos
   y patas de metal negro. Tapizado en bouclé (la tela de moda) para que no parezca de dibujo. */
function addSofaModerno(g, U, o){
  /* Proporciones de sofá moderno de verdad (cm): patas 14, zócalo hasta 34, asiento hasta 52,
     respaldo hasta 88, brazos finos de 14 y 72 de alto, fondo 92. Visto de frente se tiene que
     leer la línea del zócalo, la del asiento y la de los cojines: por eso van por capas. */
  const x0 = (o && o.xCm || 0)*U, z0 = (o && o.zCm || 10)*U;
  const W = ((o && o.wCm) || 215)*U, D = 92*U;      // wCm: sofá más corto (p. ej. 165, de dos plazas)
  const c1 = (o && o.c1) || '#f6efe4', c2 = (o && o.c2) || '#ddd3c4', c3 = (o && o.c3) || '#e9e0d2';
  const tela  = pbrMat('curly_teddy_natural', 0.18, { color:c1, roughness:1, env:0.30 });
  const telaB = pbrMat('curly_teddy_natural', 0.18, { color:c2, roughness:1, env:0.28 });
  const telaC = pbrMat('curly_teddy_natural', 0.18, { color:c3, roughness:1, env:0.30 });
  const metal = new THREE.MeshStandardMaterial({ color:0x35353a, roughness:0.4, metalness:0.85, envMapIntensity:0.55 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); g.add(G);
  const box = (w, h, d, r, mat, x, y, z, rx) => { const m = softBox(w, h, d, r, mat); m.position.set(x, y, z); if(rx) m.rotation.x = rx; G.add(m); return m; };
  box(W, 20*U, D, 3*U, telaB, 0, 24*U, D/2);                                  // zócalo
  box(W - 26*U, 52*U, 14*U, 4*U, telaB, 0, 60*U, 7*U);                        // respaldo
  [-1, 1].forEach(sg => box(14*U, 58*U, D, 5*U, telaC, sg*(W/2 - 7*U), 43*U, D/2));   // brazos
  [-1, 1].forEach(sg => {
    box(W/2 - 22*U, 18*U, D - 30*U, 4*U, tela, sg*(W/4 - 5*U), 43*U, D/2 + 8*U);      // asiento
    box(W/2 - 24*U, 36*U, 13*U, 5*U, tela, sg*(W/4 - 5*U), 70*U, 21*U, -0.13);        // cojín de respaldo
  });
  [-1, 1].forEach(sx => [17*U, D - 13*U].forEach(dz => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.7*U, 1.4*U, 14*U, 10), metal);
    leg.position.set(sx*(W/2 - 11*U), 7*U, dz); G.add(leg);
  }));
  addContactShadow(g, U, W/U + 40, 135, (o && o.xCm || 0)*U, z0 + D/2, 0.9);
  return G;
}

/* BUTACA MODERNA de 78 cm, a juego con el sofá: mismas alturas y la misma tela de bouclé,
   solo que para una plaza. Es lo que pide una "sala de estar" y lo que el catálogo CC0 no tiene:
   todos sus sillones son de época o de cuero oscuro. */
function addButacaModerna(g, U, o){
  const x0 = (o && o.xCm || 0)*U, z0 = (o && o.zCm || 10)*U;
  const W = 78*U, D = 86*U;
  const c1 = (o && o.c1) || '#f4ecdf', c2 = (o && o.c2) || '#dcd1c1', c3 = (o && o.c3) || '#e8dfd0';
  const tela  = pbrMat('curly_teddy_natural', 0.30, { color:c1, roughness:1, env:0.30 });
  const telaB = pbrMat('curly_teddy_natural', 0.30, { color:c2, roughness:1, env:0.28 });
  const telaC = pbrMat('curly_teddy_natural', 0.30, { color:c3, roughness:1, env:0.30 });
  const metal = new THREE.MeshStandardMaterial({ color:0x35353a, roughness:0.4, metalness:0.85, envMapIntensity:0.55 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); if(o && o.rotY) G.rotation.y = o.rotY; g.add(G);
  const box = (w, h, d, r, mat, x, y, z, rx) => { const m = softBox(w, h, d, r, mat); m.position.set(x, y, z); if(rx) m.rotation.x = rx; G.add(m); return m; };
  box(W, 20*U, D, 3*U, telaB, 0, 24*U, D/2);                                   // zócalo
  box(W - 26*U, 52*U, 14*U, 4*U, telaB, 0, 60*U, 7*U);                         // respaldo
  [-1, 1].forEach(sg => box(13*U, 56*U, D, 5*U, telaC, sg*(W/2 - 6.5*U), 42*U, D/2));   // brazos
  box(W - 30*U, 18*U, D - 30*U, 4*U, tela, 0, 43*U, D/2 + 8*U);                // asiento
  box(W - 32*U, 36*U, 13*U, 5*U, tela, 0, 70*U, 21*U, -0.13);                  // cojín de respaldo
  [-1, 1].forEach(sx => [17*U, D - 13*U].forEach(dz => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(1.7*U, 1.4*U, 14*U, 10), metal);
    leg.position.set(sx*(W/2 - 10*U), 7*U, dz); G.add(leg);
  }));
  addContactShadow(g, U, 105, 105, (o && o.xCm || 0)*U, z0 + D/2, 0.8);
  return G;
}

/* ESCRITORIO MODERNO de 150×62: tablero fino de roble, faldón y patas rectas. Nada de cajones
   con tiradores: lo que se quiere es una mesa limpia debajo de los cuadros. */
function addEscritorioModerno(g, U, o){
  const x0 = (o && o.xCm || 0)*U, z0 = (o && o.zCm || 8)*U;
  const W = 150*U, D = 62*U, H = 74*U;
  const roble = pbrMat('oak_veneer_01', 0.11, { color:'#e8dcc8', roughness:0.55, env:0.5 });
  const roble2 = pbrMat('oak_veneer_01', 0.09, { color:'#d8cab3', roughness:0.6, env:0.45 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); g.add(G);
  const top = softBox(W, 3.4*U, D, 1.2*U, roble);  top.position.set(0, H - 1.7*U, D/2); G.add(top);
  const skirt = softBox(W - 18*U, 9*U, 2.5*U, 1*U, roble2); skirt.position.set(0, H - 12*U, 4*U); G.add(skirt);
  [-1, 1].forEach(sx => {
    const leg = softBox(4.5*U, H - 3.4*U, 4.5*U, 1*U, roble2);
    leg.position.set(sx*(W/2 - 5*U), (H - 3.4*U)/2, 6*U); G.add(leg);
    const leg2 = softBox(4.5*U, H - 3.4*U, 4.5*U, 1*U, roble2);
    leg2.position.set(sx*(W/2 - 5*U), (H - 3.4*U)/2, D - 6*U); G.add(leg2);
    const bar = softBox(3*U, 3*U, D - 16*U, 1*U, roble2);
    bar.position.set(sx*(W/2 - 5*U), 12*U, D/2); G.add(bar);
  });
  addContactShadow(g, U, 190, 100, (o && o.xCm || 0)*U, z0 + D/2, 0.85);
  return G;
}

/* ── SALÓN REALISTA: misma pared y suelo, pero los muebles son modelos reales descargados ── */
function buildSalonReal(g, U){
  /* Muebles reales de Poly Haven, a su tamaño de verdad y a propósito PEQUEÑOS: mesita auxiliar de 55,
     butaca de 82, mesa baja de 120×60 y planta de 84. Nada de aparadores ni sofás grandes: la pared
     tiene que ser lo que manda, y aquí se mira de frente (lo que se acerca a la cámara sale enorme).
     Medidas reales de cada .glb: `python _medir_modelos.py`. */
  buildShell(g, U, { wall1:'#ece7e0', wall2:'#ded8ce', floor1:'#c8beb2', floor2:'#b4aa9c', side:'#eae5de', skirt:'#ded8cf' });
  addRug(g, U, 300, 180, 118, '#d6ccbc');
  addModel(g, 'modelos/side_table_01.glb',   { xCm:-112, zCm:8, back:true });           // 55×55×45
  addContactShadow(g, U, 80, 70, -112*U, 32*U, 0.7);
  addModel(g, 'modelos/ceramic_vase_01.glb', { xCm:-112, zCm:30, yCm:55 });             // encima de la mesita
  /* El asiento: por defecto la butaca de bouclé nuestra. Con ?butaca=cc0 se ve en su lugar
     el sillón descargado, aclarado, para poder comparar los dos. */
  const _bt = new URLSearchParams(location.search).get('butaca');
  if(_bt === 'cc0'){
    addModel(g, 'modelos/modern_arm_chair_01.glb', { xCm:140, zCm:70, rotY:-0.55, tint:'#e9e0d1', tintKeep:['wood','madera','frame'] });
    addContactShadow(g, U, 120, 115, 150*U, 76*U, 0.6);
  } else if(_bt === 'pp'){
    // butaca low-poly de poly.pizza (CreativeTrio, CC0): sin textura, así que el tinte SÍ funciona
    addModel(g, 'modelos/butaca_polypizza_cc0.glb', { xCm:118, zCm:58, rotY:-0.4, widthCm:82, tint:'#e6ddcd' });
    addContactShadow(g, U, 118, 112, 118*U, 62*U, 0.6);
  } else if(_bt === 'q'){
    addModel(g, 'modelos/silla_quaternius_cc0.glb', { xCm:118, zCm:58, rotY:-0.4, widthCm:82, tint:'#e6ddcd' });
    addContactShadow(g, U, 118, 112, 118*U, 62*U, 0.6);
  } else {
    addButacaModerna(g, U, { xCm:104, zCm:58, rotY:-0.38 });
  }
  addModel(g, 'modelos/potted_plant_02.glb', { xCm:-202, zCm:58 });                     // 70×84
  addContactShadow(g, U, 88, 82, -202*U, 58*U, 0.6);
}

/* ── ESCRITORIO: mesa pequeña contra la pared, silla clara, libreta y plantas ── */
function buildDespachoReal(g, U){
  buildShell(g, U, { wall1:'#eae5df', wall2:'#dbd5cd', floor1:'#c3b9ad', floor2:'#b0a698', side:'#e7e2dc', skirt:'#dbd5cc' });
  addRug(g, U, 270, 175, 128, '#d0c7bb');
  addEscritorioModerno(g, U, { xCm:-14, zCm:8 });                                      // 150×62, roble claro
  addModel(g, 'modelos/binder_notebook.glb',   { xCm:-52, zCm:34, yCm:74, rotY:0.2 });
  addModel(g, 'modelos/potted_plant_04.glb',   { xCm:16,  zCm:30, yCm:74 });           // suculenta de 27
  addModel(g, 'modelos/painted_wooden_chair_01.glb', { xCm:96, zCm:80, rotY:Math.PI - 0.55 });
  addContactShadow(g, U, 70, 70, 96*U, 80*U, 0.6);
  addModel(g, 'modelos/side_table_01.glb',     { xCm:182, zCm:8, back:true });
  addContactShadow(g, U, 80, 70, 182*U, 32*U, 0.65);
  addModel(g, 'modelos/ceramic_vase_01.glb',   { xCm:182, zCm:28, yCm:55 });
  addModel(g, 'modelos/potted_plant_02.glb',   { xCm:-178, zCm:52 });
  addContactShadow(g, U, 88, 82, -178*U, 52*U, 0.6);
}

/* ── SALÓN CON SOFÁ: el sofá de bouclé nuestro, una mesita real y plantas ── */
function buildSalonSofa(g, U){
  buildShell(g, U, { wall1:'#ece7e0', wall2:'#ded8ce', floor1:'#c8beb2', floor2:'#b4aa9c', side:'#eae5de', skirt:'#ded8cf' });
  addRug(g, U, 340, 200, 140, '#d6ccbc');
  addSofaModerno(g, U, { xCm:0, zCm:8 });                                              // 215 de ancho, 78 de alto
  addModel(g, 'modelos/side_table_01.glb',   { xCm:-152, zCm:14, back:true });
  addContactShadow(g, U, 80, 70, -152*U, 38*U, 0.7);
  addModel(g, 'modelos/ceramic_vase_01.glb', { xCm:-152, zCm:36, yCm:55 });
  addModel(g, 'modelos/potted_plant_02.glb', { xCm:158, zCm:56 });
  addContactShadow(g, U, 88, 82, 158*U, 56*U, 0.6);
}


/* ── PARED DE RETORNO: un trozo de pared perpendicular que entra hacia la cámara.
   Es lo que hace que una escena se lea como "una esquina" o como un pasillo, y no como
   un decorado plano. `faceIn` es hacia dónde mira la cara buena: +1 al centro, -1 afuera. ── */
function addReturnWall(g, U, o){
  const H = ROOM_BOX.h*U, D = o.depthCm*U, T = 12*U, x = o.xCm*U;
  const w = shadedBox(T, H, D, o.wall || '#eae5de');
  w.position.set(x, H/2, D/2); g.add(w);
  const sk = shadedBox(T + 1.2*U, 9*U, D, o.skirt || '#ded8cf');
  sk.position.set(x, 4.5*U, D/2); g.add(sk);
  // el canto vertical, un pelo más claro: es la arista que dibuja la esquina
  const edge = shadedBox(1.2*U, H, 1.6*U, o.wall || '#eae5de');
  edge.scale.setScalar(1); edge.position.set(x + (o.faceIn || 1)*T/2, H/2, D - 0.8*U);
  edge.material = shadedMat(o.wall || '#eae5de', 1.14); g.add(edge);
  return w;
}

/* ── PUERTA sobre la pared del fondo: hueco oscuro con su marco y su jamba.
   Va en la pared del fondo y no en una lateral porque el visor mira de frente: una puerta
   en la pared de al lado se vería de canto, es decir, no se vería. ── */
function addDoorway(g, U, o){
  const x = o.xCm*U, W = 82*U, H = 203*U, z = 0.4*U;
  const hueco = new THREE.Mesh(new THREE.PlaneGeometry(W, H),
    new THREE.MeshBasicMaterial({ map: gradientTex('#d2cbbe', '#ada496', true), toneMapped:false }));
  hueco.position.set(x, H/2, z); g.add(hueco);
  // la jamba: un canto claro a la derecha del hueco, que es lo que le da grosor a la pared
  const jamba = new THREE.Mesh(new THREE.PlaneGeometry(9*U, H), shadedMat('#d9d3c9', 1));
  jamba.position.set(x + W/2 - 4.5*U, H/2, z + 0.4*U); g.add(jamba);
  const marco = '#f4f1ea';
  [-1, 1].forEach(sg => {
    const j = new THREE.Mesh(new THREE.PlaneGeometry(7*U, H + 14*U), shadedMat(marco, 1.04));
    j.position.set(x + sg*(W/2 + 3.5*U), (H + 14*U)/2 - 7*U, z + 0.8*U); g.add(j);
  });
  const dintel = new THREE.Mesh(new THREE.PlaneGeometry(W + 14*U, 7*U), shadedMat(marco, 1.07));
  dintel.position.set(x, H + 3.5*U, z + 0.8*U); g.add(dintel);
}

/* ── ALFOMBRA DE PASILLO: estrecha y larga, va hacia la cámara (no como la del salón) ── */
function addRunner(g, U, o){
  const w = o.wCm*U, d = o.dCm*U;
  const r = new THREE.Mesh(new THREE.PlaneGeometry(w, d), shadedMat(o.hex, 1));
  r.rotation.x = -Math.PI/2; r.position.set((o.xCm||0)*U, 0.3*U, (o.zCm||0)*U + d/2); g.add(r);
  const c = new THREE.Mesh(new THREE.PlaneGeometry(w - 12*U, d - 12*U), shadedMat(o.hex, 1.08));
  c.rotation.x = -Math.PI/2; c.position.set((o.xCm||0)*U, 0.5*U, (o.zCm||0)*U + d/2); g.add(c);
}

/* Panel de madera en la pared, del suelo hasta `altoCm`: el cabecero moderno que cubre
   media pared. Va pegado a la pared (z casi 0) para que los cuadros caigan justo encima. */
function addPanelMadera(g, U, o){
  const W = (o.wCm || 320)*U, H = (o.altoCm || 110)*U, T = 3*U;
  const madera = pbrMat('oak_veneer_01', 0.22, { color:o.color || '#dfcdae', roughness:0.6, env:0.4 });
  const p = softBox(W, H, T, 0.6*U, madera);
  p.position.set((o.xCm || 0)*U, H/2, T/2 + 0.4*U); g.add(p);
  // ceja superior: un canto claro que separa el panel de la pared pintada
  const ceja = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.6*U), shadedMat('#c2ad8a', 1));
  ceja.position.set((o.xCm || 0)*U, H + 0.8*U, T + 0.6*U); g.add(ceja);
  return p;
}


/* ── TERRAZAS: la pared del fondo sigue siendo maciza (ahí se cuelga el aluminio, como en
   una casa real); lo que cambia es el lateral, que en vez de otra pared lleva cristal o
   barandilla, con un cielo/verde detrás para que no se vea un hueco negro. ── */
function addVidrieraLateral(g, U, o){
  const sg = o.sg, H = ROOM_BOX.h*U, D = ROOM_BOX.d*U, x = sg*ROOM_BOX.w/2*U;
  // cielo/verde tras el cristal primero, para que se transparente por debajo del panel
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(D*1.5, H*1.5),
    new THREE.MeshBasicMaterial({ map: gradientTex(o.sky1 || '#bfe0ea', o.sky2 || '#eef2df', true), toneMapped:false }));
  sky.rotation.y = sg < 0 ? Math.PI/2 : -Math.PI/2; sky.position.set(x + sg*40*U, H*0.55, D/2); g.add(sky);
  const cristal = new THREE.Mesh(new THREE.PlaneGeometry(D, H),
    new THREE.MeshBasicMaterial({ color:new THREE.Color(o.tinte || '#dfeef0'), transparent:true, opacity:0.22, toneMapped:false, side:THREE.DoubleSide }));
  cristal.rotation.y = sg < 0 ? Math.PI/2 : -Math.PI/2; cristal.position.set(x, H/2, D/2); g.add(cristal);
  // carpintería de aluminio: antes solo había junquillos verticales de 3cm sueltos, sin
  // remate arriba ni abajo — parecía un cristal flotando. Ahora hay perfil superior e
  // inferior corridos (como una carpintería de verdad) y los verticales son más gruesos.
  const marco = new THREE.MeshStandardMaterial({ color:new THREE.Color(o.marco || '#e2e2e0'), roughness:0.4, metalness:0.55, envMapIntensity:0.5 });
  for(let z = 8; z < o.depthCm; z += 90){
    const bar = new THREE.Mesh(new THREE.BoxGeometry(5*U, H, 5*U), marco);
    bar.position.set(x, H/2, z*U); g.add(bar);
  }
  const remate = (y) => { const r = new THREE.Mesh(new THREE.BoxGeometry(6*U, 6*U, D), marco); r.position.set(x, y, D/2); g.add(r); };
  remate(3*U); remate(H - 3*U);
  const zocalo = shadedBox(10*U, 9*U, D, o.marco || '#e2e2e0');
  zocalo.position.set(x - sg*5*U, 4.5*U, D/2); g.add(zocalo);
}
function addBarandilla(g, U, o){
  const sg = o.sg, HP = 98*U, D = ROOM_BOX.d*U, x = sg*ROOM_BOX.w/2*U, H = ROOM_BOX.h*U;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(D*1.5, H*1.4),
    new THREE.MeshBasicMaterial({ map: gradientTex(o.sky1 || '#bcdbe8', o.sky2 || '#eef3e0', true), toneMapped:false }));
  sky.rotation.y = sg < 0 ? Math.PI/2 : -Math.PI/2; sky.position.set(x + sg*45*U, H*0.5, D/2); g.add(sky);
  const metal = new THREE.MeshStandardMaterial({ color:0x2c2c30, roughness:0.4, metalness:0.75 });
  // Antes el peto (macizo) y los barrotes ocupaban la MISMA altura entera, montados casi
  // pegados: un muro sólido justo detrás de una barandilla, que no se lee ni como una cosa
  // ni como la otra. Lo normal en una terraza española es peto bajo (fábrica, ~45cm) y
  // barandilla de hierro encima hasta la altura de seguridad — eso es lo que hay ahora.
  const PET = 14*U, PH = 46*U;                          // peto: grueso de muro, hasta la rodilla
  const peto = shadedBox(PET, PH, D, o.peto || '#e4ddd0');
  peto.position.set(x - sg*(PET/2 - 2*U), PH/2, D/2); g.add(peto);
  const remate = new THREE.Mesh(new THREE.BoxGeometry(PET + 2*U, 3*U, D), shadedMat(o.peto || '#e4ddd0', 1.1));
  remate.position.set(x - sg*(PET/2 - 2*U), PH - 1.5*U, D/2); g.add(remate);       // vierteaguas
  const pasamanos = new THREE.Mesh(new THREE.BoxGeometry(7*U, 3.5*U, D), metal);
  pasamanos.position.set(x, HP + 1.8*U, D/2); g.add(pasamanos);                    // pasamanos, arriba del todo
  const zocaloBarra = new THREE.Mesh(new THREE.BoxGeometry(3*U, 2.4*U, D), metal);
  zocaloBarra.position.set(x, PH + 1.2*U, D/2); g.add(zocaloBarra);                // pletina que recoge los barrotes desde el peto
  // barrotes: solo desde el remate del peto hasta el pasamanos, no desde el suelo
  for(let z = 6; z < o.depthCm; z += 16){
    const barrote = new THREE.Mesh(new THREE.CylinderGeometry(0.8*U, 0.8*U, HP - PH, 10), metal);
    barrote.position.set(x, PH + (HP - PH)/2, z*U); g.add(barrote);
  }
}
/* Trenzado de ratán pintado a canvas (mismo truco que buildBambooTex para el bambú): dos
   juegos de tiras diagonales que se cruzan por encima/debajo, con veta suelta en cada tira.
   Antes el ratán era un MeshBasicMaterial de color plano — sin luz ni textura, por eso se
   veía "de plástico" al lado de los muebles de dentro (que sí llevan mapa PBR). */
let _ratanTex = null;
function buildRatanTex(){
  if(_ratanTex) return _ratanTex;
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const ctx = c.getContext('2d'), N = c.width;
  ctx.fillStyle = '#b6905f'; ctx.fillRect(0, 0, N, N);
  const strip = 34, gap = 6;
  const drawSet = (flip) => {
    for(let o2 = -N; o2 < N*2; o2 += strip + gap){
      ctx.save();
      ctx.translate(N/2, N/2); ctx.rotate(flip ? Math.PI/4 : -Math.PI/4); ctx.translate(-N/2, -N/2);
      const g2 = ctx.createLinearGradient(o2, 0, o2 + strip, 0);
      const base = 0.86 + Math.sin(o2*0.7)*0.03;
      g2.addColorStop(0, `rgba(70,48,26,${0.30})`);
      g2.addColorStop(0.18, `rgba(255,235,205,${base})`);
      g2.addColorStop(0.5, `rgba(214,171,116,${base})`);
      g2.addColorStop(0.82, `rgba(255,235,205,${base*0.9})`);
      g2.addColorStop(1, `rgba(70,48,26,0.30)`);
      ctx.fillStyle = g2;
      ctx.fillRect(o2, -N, strip, N*3);
      // veta suelta dentro de la tira
      ctx.globalAlpha = 0.14;
      for(let k = 0; k < 10; k++){
        ctx.strokeStyle = Math.random() < 0.5 ? '#5a3d20' : '#f4e2c4';
        ctx.lineWidth = 0.8;
        const lx = o2 + Math.random()*strip;
        ctx.beginPath(); ctx.moveTo(lx, -N); ctx.lineTo(lx + (Math.random()-0.5)*6, N*2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();
    }
  };
  drawSet(false); drawSet(true);
  _ratanTex = tune(new THREE.CanvasTexture(c));
  _ratanTex.wrapS = _ratanTex.wrapT = THREE.RepeatWrapping;
  return _ratanTex;
}
function ratanMat(hex, repeat){
  const t = buildRatanTex().clone(); t.needsUpdate = true; t.repeat.set(repeat || 1.6, repeat || 1.6);
  return calmMat(new THREE.MeshStandardMaterial({ map:t, color:new THREE.Color(hex || '#ffffff'), roughness:0.86, metalness:0, envMapIntensity:0.4 }));
}
/* tumbona de ratán, hecha con cajas: el kit descargado no trae mobiliario de exterior */
function addRatanLounge(g, U, o){
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||10)*U, W = 170*U, D = 82*U;
  const ratan = ratanMat(o.color || '#c9ad81', 0.4);
  const cojin = pbrMat('curly_teddy_natural', 0.4, { color:o.cojin || '#eee6d6', roughness:1, env:0.3 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); if(o.rotY) G.rotation.y = o.rotY; g.add(G);
  const base = softBox(W, 15*U, D, 2*U, ratan); base.position.set(0, 7.5*U, D/2); G.add(base);
  const respaldo = softBox(W, 42*U,9*U, 3*U, ratan); respaldo.position.set(0, 15*U + 21*U, 7*U); respaldo.rotation.x = -0.2; G.add(respaldo);
  const asiento = softBox(W - 10*U, 9*U, D - 12*U, 2*U, cojin); asiento.position.set(0, 20*U, D/2 + 2*U); G.add(asiento);
  const cojinResp = softBox(W - 16*U, 30*U, 8*U, 3*U, cojin); cojinResp.position.set(0, 40*U, 15*U); cojinResp.rotation.x = -0.2; G.add(cojinResp);
  [-1, 1].forEach(sgn => { const brazo = softBox(11*U, 24*U, D, 3*U, ratan); brazo.position.set(sgn*(W/2 - 5.5*U), 22*U, D/2); G.add(brazo); });
  addContactShadow(g, U, W/U*1.15, D/U*1.2, x0, z0 + D/2, 0.6);
  return G;
}
function addMesaRatan(g, U, o){
  const x = (o.xCm||0)*U, z = (o.zCm||10)*U, ratan = ratanMat(o.color || '#c9ad81', 3);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(22*U, 22*U, 3*U, 22), ratan); top.position.set(x, 44*U, z); g.add(top);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(13*U, 16*U, 41*U, 16), ratan); base.position.set(x, 21.5*U, z); g.add(base);
  addContactShadow(g, U, 55, 55, x, z, 0.55);
}


/* ── CAMA MODERNA de plataforma: base baja tapizada + cabecero acolchado con costuras
   verticales (canalé), sin somier visto ni patas torneadas. El estilo "boutique hotel". ── */
function addCamaModerna(g, U, o){
  const anchoCm = o.anchoCm || 160, largoCm = o.largoCm || 200;
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||6)*U, W = anchoCm*U, D = largoCm*U;
  const tela = shadedMat(o.color || '#d8cbb8', 1), telaOsc = shadedMat(o.color || '#d8cbb8', 0.88);
  const ropa = shadedMat(o.ropaCm || o.ropa || '#f5f1e8', 1);
  const G = new THREE.Group(); G.position.set(x0, 0, z0); if(o.rotY) G.rotation.y = o.rotY; g.add(G);
  // cabecero: panel con canalé (franjas verticales en relieve, siete cajas finas pegadas)
  const HC = 108*U, WC = W + 10*U;
  const panel = softBox(WC, HC, 6*U, 2*U, telaOsc); panel.position.set(0, HC/2, -2*U); G.add(panel);
  const nCanal = 7, wCanal = WC/nCanal;
  for(let i=0;i<nCanal;i++){
    const c = softBox(wCanal*0.72, HC*0.94, 2.2*U, wCanal*0.3, tela);
    c.position.set(-WC/2 + wCanal*(i+0.5), HC/2, 1.2*U); G.add(c);
  }
  // base de plataforma, baja y con zócalo retranqueado (efecto "flota")
  const BH = 32*U;
  const zocaloB = shadedBox(W - 6*U, BH - 8*U, D - 6*U, o.color || '#c7b9a2');
  zocaloB.position.set(0, (BH-8*U)/2, D/2); zocaloB.material.forEach ? null : null; G.add(zocaloB);
  const base = softBox(W, 8*U, D, 1.5*U, telaOsc); base.position.set(0, BH - 4*U, D/2); G.add(base);
  // colchón + ropa de cama
  const colchon = softBox(W - 4*U, 16*U, D - 4*U, 2*U, ropa); colchon.position.set(0, BH + 8*U, D/2); G.add(colchon);
  const funda = softBox(W - 2*U, 4*U, D*0.42, 2*U, ropa); funda.position.set(0, BH + 18*U, D*0.24); G.add(funda);
  // almohadas: dos cajas redondeadas apoyadas en el cabecero
  [-1,1].forEach(sg => {
    const alm = softBox(W*0.42, 12*U, 20*U, 5*U, shadedMat('#ffffff', 0.98));
    alm.position.set(sg*W*0.24, BH + 22*U, 14*U); alm.rotation.x = -0.08; G.add(alm);
  });
  addContactShadow(g, U, anchoCm*1.15, largoCm*1.08, x0, z0 + D/2, 0.55);
  return G;
}
/* mesita de noche moderna: un cajón + hueco abierto debajo, sin tiradores (canto como uña) */
function addMesitaModerna(g, U, o){
  const x=(o.xCm||0)*U, z=(o.zCm||6)*U, W=44*U, D=38*U, H=52*U;
  const mat = pbrMat(o.tex || 'oak_veneer_01', 0.16, { color:o.color || '#d9c9ab', roughness:0.55, env:0.45 });
  const G = new THREE.Group(); G.position.set(x,0,z); if(o.rotY) G.rotation.y = o.rotY; g.add(G);
  /* 15-oct: las patas no llegaban al cajón (quedaban 4 cm de aire) y solo había las dos de delante */
  const top = softBox(W, 3*U, D, 0.8*U, mat); top.position.set(0, H - 1.5*U, D/2); G.add(top);
  const LH = H*0.42, cajH = (H - 3*U) - LH;                 // patas hasta el cajón, cajón hasta la tapa
  const cajon = softBox(W - 4*U, cajH + 0.4*U, D - 6*U, 0.8*U, mat); cajon.position.set(0, LH + cajH/2, D/2); G.add(cajon);
  const uña = softBox(W - 10*U, 1.1*U, 0.6*U, 0.2*U, shadedMat('#2a2119', 0.9));   // la ranura del cajón, oscura
  uña.position.set(0, LH + cajH*0.80, D - 3*U + 0.15*U); G.add(uña);          // justo bajo la tapa, como el tirador de uñero
  [-1,1].forEach(sx => [5*U, D - 5*U].forEach(pz => {
    const pata = softBox(2.4*U, LH + 0.6*U, 2.4*U, 0.6*U, mat); pata.position.set(sx*(W/2 - 5*U), (LH + 0.6*U)/2, pz); G.add(pata);
  }));
  addContactShadow(g, U, 55, 48, x, z, 0.5);
  return G;
}
/* lámpara de techo colgante, sencilla, para dormitorios modernos (sin mesita con lámpara) */
function addLamparaColgante(g, U, xCm, zCm, hCm, color){
  const x=xCm*U, z=zCm*U, y=(hCm||150)*U;
  const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.25*U,0.25*U, (ROOM_BOX.h*U - y), 6), shadedMat('#2a2a2a',1));
  cable.position.set(x, y + (ROOM_BOX.h*U - y)/2, z); g.add(cable);
  const globo = new THREE.Mesh(new THREE.SphereGeometry(9*U, 20, 16), shadedMat(color || '#efe6d6', 1.05));
  globo.position.set(x, y, z); g.add(globo);
}
/* mueble de TV bajo, moderno, sin tiradores; opcional pantalla encima */
function addConsolaTV(g, U, o){
  const x=(o.xCm||0)*U, z=(o.zCm||8)*U, W=(o.wCm||190)*U, D=40*U, H=42*U;
  const mat = pbrMat(o.tex || 'oak_veneer_01', 0.22, { color:o.color || '#5a4636', roughness:0.5, env:0.4 });
  const G = new THREE.Group(); G.position.set(x,0,z); g.add(G);
  const cuerpo = softBox(W, H, D, 1.2*U, mat); cuerpo.position.set(0, H/2 + 6*U, D/2); G.add(cuerpo);
  [-1,1].forEach(sx=>{ const pata = new THREE.Mesh(new THREE.CylinderGeometry(1.1*U,0.9*U,6*U,10), new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:0.5,metalness:0.6}));
    pata.position.set(sx*(W/2-10*U), 3*U, D-8*U); G.add(pata); });
  for(let i=1;i<3;i++){ const hueco=new THREE.Mesh(new THREE.PlaneGeometry(1*U,H-8*U), shadedMat('#000',1)); hueco.position.set(-W/2+W*i/3, H/2+6*U, D+0.3*U); G.add(hueco); }
  if(o.tv !== false){
    const pant = softBox(W*0.62, W*0.62*0.58, 3*U, 0.4*U, shadedMat('#111214', 0.9));
    pant.position.set(0, H + 6*U + W*0.62*0.29 + 4*U, 6*U); G.add(pant);
    const marco = new THREE.Mesh(new THREE.PlaneGeometry(W*0.62-3*U, W*0.62*0.58-3*U), new THREE.MeshBasicMaterial({ color:0x171a1d, toneMapped:false }));
    marco.position.set(0, H + 6*U + W*0.62*0.29 + 4*U, 6*U + 1.6*U); G.add(marco);
  }
  addContactShadow(g, U, o.wCm||190, 60, x, z + D/2, 0.55);
  return G;
}
/* estantería alta y abierta (para el Sobremesa: se apoya encima, o en una balda entre libros).
   `shelvesCm` = alturas (desde el suelo) de las baldas intermedias; la de arriba y la de abajo
   son fijas (tapa y base del mueble). */
function addEstanteria(g, U, o){
  const x=(o.xCm||0)*U, z=(o.zCm||10)*U, W=(o.wCm||88)*U, D=(o.dCm||32)*U, H=(o.hCm||190)*U, T=2.2*U;
  const mat = pbrMat(o.tex || 'oak_veneer_01', 0.3, { color:o.color || '#5a4636', roughness:0.55, env:0.4 });
  const G = new THREE.Group(); G.position.set(x,0,z); if(o.rotY) G.rotation.y = o.rotY; g.add(G);
  [-1,1].forEach(sx=>{ const lado = softBox(T, H, D, 0.4*U, mat); lado.position.set(sx*(W/2-T/2), H/2, D/2); G.add(lado); });
  const tapa = softBox(W, T, D, 0.4*U, mat); tapa.position.set(0, H-T/2, D/2); G.add(tapa);
  const base = softBox(W, T, D, 0.4*U, mat); base.position.set(0, T/2, D/2); G.add(base);
  (o.shelvesCm || []).forEach(yCm => {
    const balda = softBox(W - T*0.3, T*0.85, D - 1*U, 0.3*U, mat);
    balda.position.set(0, yCm*U, D/2); G.add(balda);
  });
  /* sin trasera (noBack): para la balda donde se apoya el cuadro. Con trasera, en esa misma
     altura, el panel quedaría por delante del cuadro (el cuadro siempre pinta a la profundidad
     de "la pared", fija) y lo taparía entero. Sin ella se ve la pared de la habitación al fondo,
     que cuela igual de bien. */
  if(o.noBack !== true){
    const back = new THREE.Mesh(new THREE.PlaneGeometry(W - T*1.6, H - T*1.6), shadedMat(o.backColor || '#33261a', 0.6));
    back.position.set(0, H/2, 0.08*U); G.add(back);
  }
  addContactShadow(g, U, o.wCm||88, (o.dCm||32)*1.7, x, z + D/2, 0.5);
  return G;
}
/* fila de "libros" (cajas de colores, altura y ancho ligeramente al azar): decora una balda
   sin depender de un modelo con proporciones desconocidas */
function addBookRow(g, U, xCm, yCm, zCm, n, wTotalCm){
  const colors = ['#8a3b3b','#3b5d8a','#c9a227','#446644','#7a4a8a','#c9793f','#33475b'];
  const G = new THREE.Group(); G.position.set(xCm*U, yCm*U, zCm*U); g.add(G);
  let x = -wTotalCm*U/2;
  for(let i=0;i<n;i++){
    const w = (wTotalCm/n)*(0.6+((i*37)%10)/14)*U, h=(13+((i*53)%9))*U, d=17*U;
    const mat = new THREE.MeshStandardMaterial({ color:colors[i%colors.length], roughness:0.75, metalness:0 });
    const book = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), mat);
    book.position.set(x+w/2, h/2, 0); G.add(book);
    x += w + 0.2*U;
  }
  return G;
}
/* aparador/consola alto (para el Sobremesa: se apoya encima). Cuerpo con puertas simuladas
   (huecos finos) sobre patas metálicas cortas. */
function addAparadorAlto(g, U, o){
  const x=(o.xCm||0)*U, z=(o.zCm||10)*U, W=(o.wCm||130)*U, D=(o.dCm||42)*U, H=(o.hCm||96)*U, legH=9*U;
  const mat = pbrMat(o.tex || 'oak_veneer_01', 0.24, { color:o.color || '#4d3a28', roughness:0.5, env:0.42 });
  const G = new THREE.Group(); G.position.set(x,0,z); if(o.rotY) G.rotation.y = o.rotY; g.add(G);
  const cuerpo = softBox(W, H-legH, D, 1*U, mat); cuerpo.position.set(0, legH + (H-legH)/2, D/2); G.add(cuerpo);
  [-1,1].forEach(sx=>{ [-1,1].forEach(sz=>{
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(1.1*U,0.9*U,legH,10), new THREE.MeshStandardMaterial({color:0x2a2a2a,roughness:0.5,metalness:0.55}));
    pata.position.set(sx*(W/2-8*U), legH/2, D/2 + sz*(D/2-6*U)); G.add(pata);
  }); });
  const nPuertas = o.puertas || 3;
  for(let i=1;i<nPuertas;i++){
    const hueco = new THREE.Mesh(new THREE.PlaneGeometry(0.6*U, H-legH-6*U), shadedMat('#000000', 1));
    hueco.position.set(-W/2 + W*i/nPuertas, legH+(H-legH)/2, D+0.3*U); G.add(hueco);
  }
  for(let i=0;i<nPuertas;i++){
    const tirador = new THREE.Mesh(new THREE.CylinderGeometry(0.35*U,0.35*U, W/nPuertas*0.45, 8),
      new THREE.MeshStandardMaterial({color:0x1c1c1c,roughness:0.35,metalness:0.7}));
    tirador.rotation.z = Math.PI/2; tirador.position.set(-W/2 + W*(i+0.5)/nPuertas, legH+(H-legH)*0.55, D+0.5*U); G.add(tirador);
  }
  addContactShadow(g, U, o.wCm||130, (o.dCm||42)*1.5, x, z + D/2, 0.55);
  return G;
}
/* pérgola de madera para terrazas: cuatro postes + vigas cruzadas, con opción de tela de toldo */
function addPergola(g, U, o){
  const W = (o.wCm||280)*U, D = (o.dCm||220)*U, H = (o.hCm||230)*U;
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||40)*U;
  const madera = pbrMat('oak_veneer_01', 0.3, { color:o.color || '#8a6a45', roughness:0.65, env:0.35 });
  const G = new THREE.Group(); G.position.set(x0,0,z0); g.add(G);
  const postes = [[-W/2,0],[W/2,0],[-W/2,D],[W/2,D]];
  postes.forEach(([px,pz])=>{ const p=new THREE.Mesh(new THREE.BoxGeometry(6*U,H,6*U), madera); p.position.set(px,H/2,pz); G.add(p); });
  const vigaLateral = (pz)=>{ const v=new THREE.Mesh(new THREE.BoxGeometry(W+8*U,7*U,7*U), madera); v.position.set(0,H-3.5*U,pz); G.add(v); };
  vigaLateral(0); vigaLateral(D);
  const nVigas = 6;
  for(let i=0;i<=nVigas;i++){
    const vz = i*D/nVigas;
    const v = new THREE.Mesh(new THREE.BoxGeometry(W+2*U,5*U,5*U), madera); v.position.set(0,H-9*U,vz); G.add(v);
  }
  if(o.toldo){
    const tela = new THREE.Mesh(new THREE.PlaneGeometry(W-4*U, D-4*U), new THREE.MeshBasicMaterial({ color:new THREE.Color(o.toldo), transparent:true, opacity:0.88, side:THREE.DoubleSide, toneMapped:false }));
    tela.rotation.x = Math.PI/2; tela.position.set(0, H-13*U, D/2); G.add(tela);
  }
  return G;
}
/* ── ESCALERA: tramo de peldaños que sube hacia el fondo, con zanca y barandilla. La pared
   de aterrizaje (donde se cuelga el aluminio) sigue siendo la pared normal del fondo. ── */
function addEscalones(g, U, o){
  const nPelda = o.n || 11, hPelda = 17.5*U, dPelda = 27*U, W = (o.wCm||96)*U;
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||0)*U;
  const madera = pbrMat('oak_veneer_01', 0.28, { color:o.color || '#c7ad84', roughness:0.55, env:0.4 });
  const zanca = shadedMat(o.zanca || '#f1ede4', 1);
  const G = new THREE.Group(); G.position.set(x0, 0, z0); g.add(G);
  for(let i=0;i<nPelda;i++){
    const y = i*hPelda, z = i*dPelda;
    const huella = softBox(W, 3.2*U, dPelda + 1*U, 0.6*U, madera); huella.position.set(0, y + hPelda, z + dPelda/2); G.add(huella);
    const tabica = new THREE.Mesh(new THREE.PlaneGeometry(W, hPelda), zanca); tabica.position.set(0, y + hPelda/2, z + 0.3*U); G.add(tabica);
  }
  // barandilla: pasamanos + barrotes, en el lado abierto
  const sg = o.sg || 1, HB = 92*U;
  const metal = new THREE.MeshStandardMaterial({ color:new THREE.Color(o.metalColor || '#2c2c30'), roughness:o.metalColor ? 0.35 : 0.4, metalness:o.metalColor ? 0.15 : 0.7 });
  for(let i=0;i<nPelda;i+=2){
    const y = i*hPelda, z = i*dPelda + dPelda/2;
    const barrote = new THREE.Mesh(new THREE.CylinderGeometry(0.55*U,0.55*U,HB,8), metal);
    barrote.position.set(sg*(W/2 - 1*U), y + hPelda + HB/2, z); G.add(barrote);
  }
  const pasHex = o.pasamanos || o.metalColor || '#2c2c30';
  const pasMat = o.pasamanos ? pbrMat('oak_veneer_01', 0.2, { color:pasHex, roughness:0.5, env:0.4 }) : metal;
  const pasCurva = new THREE.Mesh(new THREE.BoxGeometry(4*U,4*U, nPelda*dPelda*1.02), pasMat);
  pasCurva.position.set(sg*(W/2-1*U), (nPelda-1)/2*hPelda + hPelda + HB, (nPelda-1)*dPelda/2 + dPelda/2);
  pasCurva.rotation.x = -Math.atan(hPelda/dPelda); G.add(pasCurva);
  return G;
}
/* Escalera moderna "flotante": peldaños de madera en voladizo sobre una viga de acero negra,
   sin tabica (se ve el hueco debajo de cada uno) y barrotes de cable fino — el look de las
   escaleras de arquitecto que salían en las fotos de referencia, bien distinto de la rústica. */
function addEscalonesFlotantes(g, U, o){
  const nPelda = o.n || 11, hPelda = 17.5*U, dPelda = 27*U, W = (o.wCm||100)*U;
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||0)*U, sg = o.sg || 1;
  const madera = pbrMat('oak_veneer_01', 0.24, { color:o.color || '#4a3626', roughness:0.45, env:0.4 });
  const acero = new THREE.MeshStandardMaterial({ color:0x1c1c1f, roughness:0.3, metalness:0.85 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); g.add(G);
  // viga central, en diagonal, que hace de zanca vista (así "flotan" los peldaños)
  const largoViga = Math.hypot(nPelda*hPelda, nPelda*dPelda);
  const viga = new THREE.Mesh(new THREE.BoxGeometry(14*U, 7*U, largoViga), acero);
  viga.position.set(0, (nPelda-1)/2*hPelda + hPelda*0.55, (nPelda-1)/2*dPelda + dPelda*0.55);
  viga.rotation.x = -Math.atan(hPelda/dPelda); G.add(viga);
  for(let i=0;i<nPelda;i++){
    const y = i*hPelda, z = i*dPelda;
    const huella = softBox(W, 5*U, dPelda - 2*U, 0.8*U, madera); huella.position.set(0, y + hPelda, z + dPelda/2); G.add(huella);
    // tira de luz baja bajo cada peldaño (detalle que se repetía en las fotos "modernas")
    const tira = new THREE.Mesh(new THREE.PlaneGeometry(W - 4*U, 1.2*U), new THREE.MeshBasicMaterial({ color:new THREE.Color(o.luz || '#ffd9a0'), toneMapped:false }));
    tira.rotation.x = -Math.PI/2; tira.position.set(0, y + hPelda - 2.3*U, z + dPelda - 3*U); G.add(tira);
  }
  const HB = 92*U;
  for(let i=0;i<nPelda;i++){
    const y = i*hPelda, z = i*dPelda + dPelda/2;
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.3*U,0.3*U,HB,6), acero);
    cable.position.set(sg*(W/2 - 1*U), y + hPelda + HB/2, z); G.add(cable);
  }
  const pasamanos = new THREE.Mesh(new THREE.BoxGeometry(5*U,3*U, nPelda*dPelda*1.02), acero);
  pasamanos.position.set(sg*(W/2-1*U), (nPelda-1)/2*hPelda + hPelda + HB, (nPelda-1)*dPelda/2 + dPelda/2);
  pasamanos.rotation.x = -Math.atan(hPelda/dPelda); G.add(pasamanos);
  return G;
}

/* mesa de centro redonda, para salones sin sofá con mesa auxiliar cuadrada */
function addMesaCentro(g, U, o){
  const x=(o.xCm||0)*U, z=(o.zCm||60)*U, R=(o.rCm||34)*U;
  const mat = o.piedra ? liso(o.color || '#cfc9bf', 0.45) : pbrMat('oak_veneer_01', 0.14, { color:o.color || '#c8ab82', roughness:0.5, env:0.45 });
  const top = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 3.4*U, 32), mat); top.position.set(x, 34*U, z); g.add(top);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R*0.16, R*0.22, 32.3*U, 20), mat); base.position.set(x, 16*U, z); g.add(base);
  addContactShadow(g, U, o.rCm*2.3||78, o.rCm*2.3||78, x, z, 0.6);
}
/* ── COCINA: fila de muebles bajos sin tiradores, encimera de roble y columna alta a un lado.
   Nada de muebles altos sobre la encimera: ahí es justo donde van los cuadros. ── */
function addCocinaRun(g, U, o){
  const x0 = (o.xCm||0)*U, W = (o.wCm||300)*U, D = 62*U;
  const ALTO = 88*U, ENC = 4*U;                       // carcasa 88 + encimera 4 = 92 de alto
  /* colores parametrizados: la misma cocina sale en tres versiones cambiando cuatro hex */
  const frente = o.frente || '#e4dfd6', frente2 = o.frente2 || '#d6d0c5', zocalo = o.zocalo || '#a9a298';
  const roble = o.encimera === 'piedra'
    ? liso('#d9d5cd', 0.5)
    : pbrMat('oak_veneer_01', 0.10, { color:o.encimeraHex || '#e7dbc6', roughness:0.5, env:0.5 });
  const G = new THREE.Group(); G.position.set(x0, 0, 0); g.add(G);

  // zócalo retranqueado 5 cm: el mueble parece que flota, que es lo que hace moderna una cocina
  const zoc = shadedBox(W, 10*U, D - 10*U, zocalo); zoc.position.set(0, 5*U, 5*U + (D - 10*U)/2); G.add(zoc);
  // carcasa
  const caja = shadedBox(W, ALTO - 10*U, D, frente2); caja.position.set(0, 10*U + (ALTO - 10*U)/2, D/2); G.add(caja);
  // frentes: un cajonero de 3 a la izquierda y dos puertas grandes, con junta de 2 cm entre ellos
  const fz = D + 0.6*U, y0 = 10*U, fh = ALTO - 10*U;
  const modulo = W/3;
  [0, 1, 2].forEach(i => {
    const cx = -W/2 + modulo*(i + 0.5);
    if(i === 0){
      [0, 1, 2].forEach(k => {                         // tres cajones
        const h = (fh - 4*U)/3;
        const fr = softBox(modulo - 2*U, h - 1.2*U, 1.8*U, 0.5*U, shadedMat(frente, 1.0));
        fr.position.set(cx, y0 + 2*U + h*(k + 0.5) - 0.6*U, fz); G.add(fr);
        // la junta de arriba es la que hace de tirador (sin herrajes a la vista)
        const gap = new THREE.Mesh(new THREE.PlaneGeometry(modulo - 2*U, 1.2*U), shadedMat('#8f887e', 1));
        gap.position.set(cx, y0 + 2*U + h*(k + 1) - 0.6*U, fz + 1*U); G.add(gap);
      });
    } else {
      const fr = softBox(modulo - 2*U, fh - 4*U, 1.8*U, 0.5*U, shadedMat(frente, i === 1 ? 1.0 : 0.985));
      fr.position.set(cx, y0 + 2*U + (fh - 4*U)/2, fz); G.add(fr);
      const gap = new THREE.Mesh(new THREE.PlaneGeometry(modulo - 2*U, 1.4*U), shadedMat('#8f887e', 1));
      gap.position.set(cx, y0 + fh - 2.4*U, fz + 1*U); G.add(gap);
    }
  });
  // encimera de roble, con un vuelo de 2 cm sobre los frentes
  const enc = softBox(W + 3*U, ENC, D + 3*U, 0.8*U, roble);
  enc.position.set(0, ALTO + ENC/2, (D + 3*U)/2); G.add(enc);
  addContactShadow(g, U, (o.wCm||300) + 40, 90, x0, D/2 + 6*U, 0.85);
  return { topY: ALTO + ENC, x0: o.xCm||0, D:62 };
}

/* Fregadero SOBRE encimera (tipo cubeta). Hundido no se veía: la cámara mira casi a ras de
   la encimera y una pila plana queda de canto. Con la cubeta por encima, su frente cae dentro
   del encuadre y se lee al momento, que es lo que se busca. */
function addFregadero(g, U, xCm, topYCm){
  const x = xCm*U, y = topYCm*U, W = 54*U, H = 13*U, D = 38*U, z = 30*U;
  const cuerpo = shadedBox(W, H, D, '#dcd8d0', 1.2*U);
  cuerpo.position.set(x, y + H/2, z); g.add(cuerpo);
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(W - 5*U, D - 5*U), shadedMat('#9a968f', 1));
  interior.rotation.x = -Math.PI/2; interior.position.set(x, y + H - 1.6*U, z); g.add(interior);
  const desague = new THREE.Mesh(new THREE.CircleGeometry(2.6*U, 18), shadedMat('#6d6a66', 1));
  desague.rotation.x = -Math.PI/2; desague.position.set(x, y + H - 1.4*U, z); g.add(desague);
  // línea de sombra bajo la cubeta: la despega de la encimera
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(W + 1*U, 1.4*U), shadedMat('#b9b4ab', 1));
  sombra.position.set(x, y + 0.7*U, z + D/2 + 0.4*U); g.add(sombra);
}

/* Grifo de cuello de cisne: columna, arco completo hacia delante y caño que cae sobre la pila.
   El anterior era medio toro en el plano equivocado y se leía como un signo de interrogación. */
function addGrifo(g, U, xCm, zCm, topYCm){
  const metal = new THREE.MeshStandardMaterial({ color:0x2f3034, roughness:0.28, metalness:0.9, envMapIntensity:0.6 });
  const x = xCm*U, z = zCm*U, y = topYCm*U;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3*U, 3.6*U, 2*U, 20), metal);
  base.position.set(x, y + 1*U, z); g.add(base);
  /* 15-oct: antes eran tres piezas sueltas (cuerpo, arco y caño separados en el aire). Ahora un solo
     tubo: sube desde la base, se curva hacia la pila y baja en el caño. */
  const camino = new THREE.CurvePath();
  camino.add(new THREE.LineCurve3(new THREE.Vector3(x, y + 1.5*U, z), new THREE.Vector3(x, y + 24*U, z)));
  camino.add(new THREE.CubicBezierCurve3(new THREE.Vector3(x, y + 24*U, z), new THREE.Vector3(x, y + 35*U, z),
    new THREE.Vector3(x, y + 35*U, z + 16*U), new THREE.Vector3(x, y + 25*U, z + 16*U)));
  camino.add(new THREE.LineCurve3(new THREE.Vector3(x, y + 25*U, z + 16*U), new THREE.Vector3(x, y + 21*U, z + 16*U)));
  const cuello = new THREE.Mesh(new THREE.TubeGeometry(camino, 64, 1.8*U, 16, false), metal); g.add(cuello);
  const boca = new THREE.Mesh(new THREE.CylinderGeometry(1.95*U, 1.95*U, 1.2*U, 16), metal);
  boca.position.set(x, y + 21*U, z + 16*U); g.add(boca);
  const mando = new THREE.Mesh(new THREE.CylinderGeometry(1.1*U, 1.1*U, 8*U, 12), metal);
  mando.rotation.z = -1.05; mando.position.set(x - 4.6*U, y + 11*U, z); g.add(mando);        // sale del cuerpo, sin hueco
}

/* ── CONSOLA DE RECIBIDOR: 110×28, tablero fino de roble y patas de metal negro.
   Poco fondo a propósito: en un pasillo no cabe otra cosa. ── */
function addConsola(g, U, o){
  const x0 = (o.xCm||0)*U, z0 = (o.zCm||6)*U, W = 110*U, D = 28*U, H = 78*U;
  const roble = pbrMat('oak_veneer_01', 0.13, { color:'#e8dcc8', roughness:0.55, env:0.5 });
  const metal = new THREE.MeshStandardMaterial({ color:0x2f2f33, roughness:0.45, metalness:0.8, envMapIntensity:0.5 });
  const G = new THREE.Group(); G.position.set(x0, 0, z0); g.add(G);
  const top = softBox(W, 3*U, D, 1*U, roble); top.position.set(0, H - 1.5*U, D/2); G.add(top);
  const balda = softBox(W - 8*U, 2.2*U, D - 6*U, 0.8*U, roble); balda.position.set(0, 22*U, D/2); G.add(balda);   // de pata a pata (antes flotaba entre ellas)
  [-1, 1].forEach(sx => [4*U, D - 4*U].forEach(dz => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(2.2*U, H - 3*U, 2.2*U), metal);
    leg.position.set(sx*(W/2 - 4*U), (H - 3*U)/2, dz); G.add(leg);
  }));
  addContactShadow(g, U, 140, 55, x0, z0 + D/2, 0.8);
  return G;
}

/* ── COCINA MODERNA (tres paletas sobre la misma geometría) ── */
function buildCocina(g, U, pal){
  pal = pal || {};
  buildShell(g, U, pal.shell || { wall1:'#eeeae3', wall2:'#e0dbd2', floor1:'#c9c2b6', floor2:'#b6afa2', side:'#ece8e1', skirt:'#e0dbd2' });
  addCocinaRun(g, U, Object.assign({ xCm:0, wCm:300 }, pal.run || {}));
  addFregadero(g, U, 62, 92);
  addGrifo(g, U, 62, 12, 92);

  // columna alta a la izquierda, justo en el borde del encuadre: rompe la horizontal
  // de la encimera y le da fondo a la cocina sin acercarse a los cuadros
  const colX = -188*U;
  const col = shadedBox(62*U, 208*U, 64*U, (pal.run && pal.run.frente) || '#e4dfd6'); col.position.set(colX, 104*U, 32*U); g.add(col);
  const colZ = shadedBox(62*U, 10*U, 54*U, (pal.run && pal.run.zocalo) || '#a9a298'); colZ.position.set(colX, 5*U, 5*U + 27*U); g.add(colZ);
  [88, 120].forEach(y => {                                   // las dos juntas horizontales de la columna
    const j = new THREE.Mesh(new THREE.PlaneGeometry(58*U, 1.4*U), shadedMat('#8f887e', 1));
    j.position.set(colX, y*U, 64.6*U); g.add(j);
  });
  addContactShadow(g, U, 100, 90, colX, 32*U, 0.8);

  addModel(g, 'modelos/ceramic_vase_01.glb',  { xCm:-116, zCm:26, yCm:92 });
  addModel(g, 'modelos/potted_plant_04.glb',  { xCm:-74,  zCm:24, yCm:92 });
  addModel(g, 'modelos/potted_plant_02.glb',  { xCm:196,  zCm:50 });
  addContactShadow(g, U, 88, 82, 196*U, 50*U, 0.6);
}

/* ── PASILLO ── */
function buildPasillo(g, U){
  buildShell(g, U, { wall1:'#efebe4', wall2:'#e1dcd3', floor1:'#c4bcaf', floor2:'#b0a89a', side:'#ebe7e0', skirt:'#e1dcd3' });
  // Las dos paredes que estrechan la vista: es lo que se lee como pasillo. Van a ±174 porque
  // el visor encuadra unos 380 cm de ancho; más afuera no se ven y la escena se queda en
  // "una pared con una consola". La composición más ancha (195 cm) sigue cabiendo de sobra.
  addReturnWall(g, U, { xCm:-186, depthCm:320, faceIn:1,  wall:'#e7e2da', skirt:'#dad4ca' });
  addReturnWall(g, U, { xCm:186,  depthCm:320, faceIn:-1, wall:'#efebe4', skirt:'#e1dcd3' });
  addDoorway(g, U, { xCm:134 });                       // la puerta del fondo, al lado de los cuadros
  addRunner(g, U, { wCm:130, dCm:300, zCm:8, hex:'#b2a591' });
  addConsola(g, U, { xCm:-76, zCm:6 });
  addModel(g, 'modelos/ceramic_vase_01.glb', { xCm:-104, zCm:20, yCm:78 });
  addModel(g, 'modelos/binder_notebook.glb', { xCm:-50,  zCm:19, yCm:78, rotY:0.35 });
  addModel(g, 'modelos/potted_plant_02.glb', { xCm:-168, zCm:26 });
  addContactShadow(g, U, 88, 82, -168*U, 26*U, 0.6);
}

/* ── RINCÓN DE CASA: la esquina de verdad (dos paredes que se encuentran) con la planta al lado ── */
function buildRincon(g, U){
  buildShell(g, U, { wall1:'#ece7df', wall2:'#ded8ce', floor1:'#c7bdb0', floor2:'#b3a99b', side:'#eae5de', skirt:'#ded8cf' });
  // La esquina de verdad: un trozo de pared perpendicular que entra hacia la cámara. A 172 cm
  // entra en el encuadre (unos 380 cm de ancho) sin comerse la composición, que va centrada.
  addReturnWall(g, U, { xCm:152, depthCm:165, faceIn:-1, wall:'#dcd6cb', skirt:'#cfc8bc' });
  addRug(g, U, 250, 170, 115, '#d4cabb');
  addModel(g, 'modelos/potted_plant_02.glb',     { xCm:112, zCm:40 });      // la planta, metida en la esquina
  addContactShadow(g, U, 92, 86, 112*U, 40*U, 0.68);
  addModel(g, 'modelos/modern_arm_chair_01.glb', { xCm:-186, zCm:52, rotY:-0.3 });
  addContactShadow(g, U, 120, 115, -186*U, 52*U, 0.55);
  addModel(g, 'modelos/side_table_01.glb',       { xCm:-104, zCm:8, back:true });
  addContactShadow(g, U, 80, 70, -104*U, 32*U, 0.7);
  addModel(g, 'modelos/ceramic_vase_01.glb',     { xCm:-104, zCm:28, yCm:55 });
  // lámpara de pie, al filo del encuadre por la izquierda
  const lx = -176*U, lz = 150*U, brass = '#9d8b74';
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(1.3*U, 1.3*U, 148*U, 10), shadedMat(brass, 0.95));
  pole.position.set(lx, 74*U, lz); g.add(pole);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(13*U, 13*U, 2.4*U, 20), shadedMat(brass, 0.9));
  foot.position.set(lx, 1.2*U, lz); g.add(foot);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(17*U, 22*U, 26*U, 24, 1, true),
    new THREE.MeshBasicMaterial({ color:new THREE.Color('#f0e8da'), side:THREE.DoubleSide, toneMapped:false }));
  shade.position.set(lx, 153*U, lz); g.add(shade);
  const shadeTop = new THREE.Mesh(new THREE.CircleGeometry(17*U, 24), shadedMat('#f6f0e6', 1.1));
  shadeTop.rotation.x = -Math.PI/2; shadeTop.position.set(lx, 166*U, lz); g.add(shadeTop);
  addContactShadow(g, U, 66, 58, lx, lz, 0.5);
}

/* ══════════ MATERIALES DEL KIT ══════════
   Tres telas y dos maderas, más colores planos. Los muebles descargados se repintan con
   esto: es lo que les quita el aire de videojuego sin tener que modelarlos nosotros. */
const MAT_KIT = {
  'tela-crema':  () => pbrMat('curly_teddy_natural', 0.5,  { color:'#f2e9da', roughness:1, env:0.28 }),
  'tela-arena':  () => pbrMat('curly_teddy_natural', 0.5,  { color:'#ddd1bd', roughness:1, env:0.26 }),
  'tela-gris':   () => pbrMat('curly_teddy_natural', 0.5,  { color:'#c8c4bd', roughness:1, env:0.26 }),
  'roble':       () => pbrMat('oak_veneer_01', 0.35, { color:'#e6d9c2', roughness:0.55, env:0.45 }),
  'roble-medio': () => pbrMat('oak_veneer_01', 0.35, { color:'#c8ab82', roughness:0.6,  env:0.4 }),
  'blanco':      () => liso('#eae5dd', 0.85),
  'hueso':       () => liso('#ded6c9', 0.85),
  'piedra':      () => liso('#c6c1b8', 0.8),
  'verde':       () => liso('#93a08d', 0.8),
  'negro':       () => liso('#3a3a3e', 0.55),
  'rojo':        () => liso('#b03b3b', 0.6),
  'grafito':     () => liso('#54565c', 0.6),
  'metal':       () => new THREE.MeshStandardMaterial({ color:0x35353a, roughness:0.4, metalness:0.85, envMapIntensity:0.55 }),
};
function liso(hex, rough){ return calmMat(new THREE.MeshStandardMaterial({ color:new THREE.Color(hex), roughness:rough, metalness:0, envMapIntensity:0.4 })); }
const _matCache = {};
function matKit(n){
  if(!_matCache[n]) _matCache[n] = (MAT_KIT[n] || MAT_KIT['hueso'])();
  return _matCache[n];
}

/* ══════════ ESCENAS POR DATOS ══════════
   `shell` = colores de la caja (pared, suelo, laterales, rodapié).
   `muebles` = lista de piezas: m (fichero de modelos/pp/), xCm, zCm, wCm (ancho real),
   rotY, yCm, back, mat. Con esto una habitación nueva son seis líneas. */
const KIT = 'modelos/pp/';
function buildEscena(g, U, def){
  buildShell(g, U, def.shell);
  if(def.esquina) addReturnWall(g, U, Object.assign({ faceIn:-1, wall:'#e2dacd', skirt:'#d4ccbf' }, def.esquina));   // la pared que cierra el rincón
  if(def.panel) addPanelMadera(g, U, def.panel);
  if(def.alfombra) addRug(g, U, def.alfombra[0], def.alfombra[1], def.alfombra[2], def.alfombra[3]);
  (def.muebles || []).forEach(p => {
    addModel(g, KIT + p.m + '.glb', {
      xCm:p.xCm, zCm:p.zCm, yCm:p.yCm, rotY:p.rotY, back:p.back, widthCm:p.wCm, mat:p.mat
    });
    if(p.sombra !== false && !p.yCm) addContactShadow(g, U, (p.wCm || 60)*1.25, (p.dCm || p.wCm || 60)*1.1,
      (p.xCm || 0)*U, ((p.zCm || 0) + (p.dCm || p.wCm || 60)*0.45)*U, 0.62);
  });
}

/* ── NEVERA RETRO + COCINA ─────────────────────────────────────────────────
   Todo en cm desde la pared (z=0) y el suelo (y=0); la nevera centrada en x=0, que es donde van los imanes. */
const NEVERA_FRONT = 69.7;   // cara de la puerta, en cm desde la pared (cuerpo 2–66 + puerta 3,7)
function canvasTex(w, h, draw, rx, ry){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx || 1, ry || 1); return t;
}
// azulejo metro 15 × 7,5 cm al tresbolillo; una tesela = 60 × 60 cm
function subwayTex(c1, grout, wCm, hCm){
  return canvasTex(512, 512, (x, W, H) => {
    x.fillStyle = grout; x.fillRect(0, 0, W, H);
    const tw = W / 4, th = H / 8, gp = 4;
    for(let r = 0; r < 8; r++) for(let k = -1; k < 5; k++){
      const ox = (r % 2) * tw / 2, x0 = k * tw + ox + gp / 2, y0 = r * th + gp / 2;
      const gr = x.createLinearGradient(0, y0, 0, y0 + th); gr.addColorStop(0, c1); gr.addColorStop(1, shade(c1, 0.94));
      x.fillStyle = gr; x.beginPath(); x.roundRect ? x.roundRect(x0, y0, tw - gp, th - gp, 5) : x.rect(x0, y0, tw - gp, th - gp); x.fill();
      x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(x0 + 6, y0 + 4, tw - gp - 12, 3);
    }
  }, wCm / 60, hCm / 60);
}
function shade(hex, k){ const c = new THREE.Color(hex).multiplyScalar(k); return '#' + c.getHexString(); }
// suelo: damero de 30 cm, baldosa de barro 30 cm o tablas de roble
function floorTex(a, b, kind, wCm, dCm){
  return canvasTex(512, 512, (x, W, H) => {
    if(kind === 'roble'){
      for(let r = 0; r < 8; r++){ const off = (r * 157) % W;
        for(let k = -1; k < 3; k++){ x.fillStyle = (r + k) % 2 ? a : b; x.fillRect(k * W / 2 + off % (W / 2), r * H / 8, W / 2, H / 8); }
        x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, r * H / 8, W, 2); }
      return;
    }
    const n = 2, s = W / n;
    for(let i = 0; i < n; i++) for(let j = 0; j < n; j++){
      x.fillStyle = kind === 'barro' ? ((i + j) % 2 ? a : b) : ((i + j) % 2 ? b : a);
      x.fillRect(i * s, j * s, s, s);
      if(kind === 'barro'){ x.strokeStyle = 'rgba(80,40,20,.35)'; x.lineWidth = 6; x.strokeRect(i * s, j * s, s, s); }
    }
  }, wCm / 60, dCm / 60);
}
function addNeveraRetro(g, U, o){
  const W = 60, x0 = (o.xCm || 0);
  /* el visor ilumina fuerte (ambiente 1,85 + focos, pensado para el aluminio): con el color tal cual la nevera salía
     casi blanca. El color base va oscurecido (0,58) para que en pantalla salga el tono de verdad, y la laca con poco
     reflejo de entorno y algo de rugosidad: brilla como un esmalte, sin la mancha blanca del foco. */
  const esmalte = new THREE.MeshPhysicalMaterial({ color:new THREE.Color(o.color).multiplyScalar(0.58), roughness:0.5, metalness:0, clearcoat:0.8, clearcoatRoughness:0.28, envMapIntensity:0.35, specularIntensity:0.35 });
  const cromo = new THREE.MeshStandardMaterial({ color:0xe2e4e6, metalness:1, roughness:0.14, envMapIntensity:1.25 });
  const goma = new THREE.MeshStandardMaterial({ color:0x2a2a2a, roughness:0.8, metalness:0 });
  const B = (w, h, d, r, mat, x, y, z) => { const m = softBox(w*U, h*U, d*U, r*U, mat); m.position.set(x*U, y*U, z*U); g.add(m); return m; };
  // cuerpo (6–154 cm de alto, 2–66 cm de fondo) y puerta delante, algo más pequeña para que se lea la junta
  B(W, 148, 56, 8, esmalte, x0, 6 + 74, 34);
  B(W - 2.2, 139, 3, 7, esmalte, x0, 6 + 4.5 + 69.5, 66 + 1.86);
  // junta de goma entre cuerpo y puerta
  B(W - 3, 137, 0.8, 6.5, goma, x0, 80, 65.9);
  // tirador cromado en el canto izquierdo de la puerta (no tapa los imanes)
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(1.1*U, 1.1*U, 44*U, 16), cromo); bar.position.set((x0 - W/2 - 2.4)*U, 118*U, 64*U); g.add(bar);
  [-1, 1].forEach(sy => {
    const brazo = softBox(4.2*U, 2.2*U, 2.6*U, 1*U, cromo); brazo.position.set((x0 - W/2 - 0.6)*U, (118 + sy*19)*U, 64*U); g.add(brazo);
    const tapa = new THREE.Mesh(new THREE.SphereGeometry(1.25*U, 14, 10), cromo); tapa.position.set((x0 - W/2 - 2.4)*U, (118 + sy*22)*U, 64*U); g.add(tapa);
  });
  // bisagras cromadas a la derecha y placa cromada arriba (sin marca)
  [148, 14].forEach(y => B(2.4, 6, 3.5, 1, cromo, x0 + W/2 - 0.4, y, 66));
  B(14, 2.4, 0.7, 0.9, cromo, x0, 147.5, NEVERA_FRONT + 0.2);
  // zócalo con rejilla y patas cromadas
  B(W - 6, 5, 2, 1, goma, x0, 9, 63);
  [-1, 1].forEach(sx => [-1, 1].forEach(sz => {
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(1.6*U, 2.1*U, 6*U, 14), cromo); pata.position.set((x0 + sx*(W/2 - 6))*U, 3*U, (34 + sz*24)*U); g.add(pata);
  }));
  addContactShadow(g, U, 78, 84, x0*U, 36*U, 0.7);
}
function buildCocinaNevera(g, U, o){
  buildShell(g, U, { wall1:o.wall1, wall2:o.wall2, floor1:'#888', floor2:'#777', side:o.wall1, skirt:o.wall2 });
  const BW = ROOM_BOX.w, BD = ROOM_BOX.d;
  // suelo propio encima del de la caja
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(BW*U, BD*U), new THREE.MeshBasicMaterial({ map: floorTex(o.floor[0], o.floor[1], o.floor[2], BW, BD), toneMapped:false }));
  fl.rotation.x = -Math.PI/2; fl.position.set(0, 0.2*U, BD/2*U); g.add(fl);
  // pared alicatada hasta 150 cm con un remate de madera
  const TH = 150;
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(BW*U, TH*U), new THREE.MeshBasicMaterial({ map: subwayTex(o.tiles[0], o.tiles[1], BW, TH), toneMapped:false }));
  tiles.position.set(0, TH/2*U, 0.15*U); g.add(tiles);
  const madera = pbrMat('oak_veneer_01', 0.3, { color:'#c99d6a', roughness:0.55, env:0.4 });
  const remate = softBox(BW*U, 2.2*U, 2.4*U, 0.6*U, madera); remate.position.set(0, (TH + 1.1)*U, 1.2*U); g.add(remate);
  // muebles bajos a la derecha de la nevera, con encimera y cosas encima
  const mx = 34 + 80, mW = 160;
  const frente = new THREE.MeshPhysicalMaterial({ color:new THREE.Color(o.mueble).multiplyScalar(0.7), roughness:0.45, metalness:0, clearcoat:0.35, clearcoatRoughness:0.4, envMapIntensity:0.45 });
  const mueble = softBox(mW*U, 80*U, 58*U, 1*U, frente); mueble.position.set(mx*U, 48*U, 31*U); g.add(mueble);
  const zocalo = softBox((mW - 4)*U, 8*U, 54*U, 0.5*U, shadedMat('#222222', 1)); zocalo.position.set(mx*U, 4*U, 29*U); g.add(zocalo);
  const tir = new THREE.MeshStandardMaterial({ color:0xc9a46a, metalness:1, roughness:0.25, envMapIntensity:1 });
  for(let k = 0; k < 4; k++){
    const xd = mx - mW/2 + mW*(k + 0.5)/4;
    if(k) { const j = new THREE.Mesh(new THREE.PlaneGeometry(0.5*U, 76*U), shadedMat('#000000', 1)); j.material.transparent = true; j.material.opacity = 0.35; j.position.set((mx - mW/2 + mW*k/4)*U, 48*U, 63.6*U); g.add(j); }
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.6*U, 0.6*U, 12*U, 10), tir); t.rotation.z = Math.PI/2; t.position.set(xd*U, 80*U, 64.6*U); g.add(t);
  }
  const top = softBox((mW + 4)*U, 4*U, 64*U, 0.6*U, o.encimera === '#c79a63' ? madera : new THREE.MeshPhysicalMaterial({ color:new THREE.Color(o.encimera), roughness:0.3, clearcoat:0.6, envMapIntensity:0.5 }));
  top.position.set(mx*U, 90*U, 32*U); g.add(top);
  // frutero con limones y un bote
  const cuenco = new THREE.Mesh(new THREE.SphereGeometry(11*U, 24, 12, 0, Math.PI*2, Math.PI/2, Math.PI/2), new THREE.MeshStandardMaterial({ color:0xf3efe6, roughness:0.4, side:THREE.DoubleSide }));
  cuenco.position.set((mx + 30)*U, 103*U, 34*U); g.add(cuenco);
  const limon = new THREE.MeshStandardMaterial({ color:0xf3cd38, roughness:0.55 });
  [[-4, 0], [4, 1], [0, -4], [1, 4]].forEach(([dx, dz], i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(4*U, 16, 12), limon); l.scale.set(1, 0.85, 0.85); l.position.set((mx + 30 + dx)*U, (95.5 + (i > 1 ? 3 : 0))*U, (34 + dz)*U); g.add(l); });
  const bote = new THREE.Mesh(new THREE.CylinderGeometry(5*U, 5*U, 18*U, 20), new THREE.MeshPhysicalMaterial({ color:0xffffff, roughness:0.05, transmission:0.6, transparent:true, opacity:0.55 }));
  bote.position.set((mx - 40)*U, 101*U, 22*U); g.add(bote);
  const tapaB = new THREE.Mesh(new THREE.CylinderGeometry(5.3*U, 5.3*U, 2.4*U, 20), madera); tapaB.position.set((mx - 40)*U, 111*U, 22*U); g.add(tapaB);
  addContactShadow(g, U, mW*1.05, 70, mx*U, 31*U, 0.5);
  // planta a la izquierda
  addNeveraRetro(g, U, { color:o.fridge, xCm:0 });
}

const SCENES = [

  /* ── SALONES ───────────────────────────────────────────────────────────── */
  { id:'salon-moderno-gris', caja:{ w:640, h:296, d:430 }, es:'Salón gris', en:'Grey living room', des:'sofá grafito y mesa de centro', den:'graphite sofa and coffee table',
    furnCm:88, gapCm:24, viewCm:400, build:(g,U) => {
      buildShell(g, U, { wall1:'#e6e6e6', wall2:'#d7d7d7', floor1:'#a9a49c', floor2:'#918c84', side:'#e3e3e3', skirt:'#d7d7d7' });
      addRug(g, U, 320, 200, 150, '#8f8c86');
      addSofaModerno(g, U, { xCm:0, zCm:8, c1:'#5c5d61', c2:'#46474b', c3:'#525359' });
      addMesaCentro(g, U, { xCm:0, zCm:150, rCm:32, piedra:true, color:'#3a3a3c' });
      addModel(g, KIT + 'lamp_round_floor_kenney.glb', { xCm:200, zCm:36, wCm:42, dCm:42, mat:'negro' });
      addContactShadow(g, U, 52, 52, 200*U, 36*U, 0.62);
      addModel(g, KIT + 'houseplant_quaternius.glb', { xCm:-206, zCm:34, wCm:60, dCm:60, mat:'verde' });
      addContactShadow(g, U, 75, 75, -206*U, 34*U, 0.6);
    } },
  { id:'salon-butacas', caja:{ w:600, h:284, d:410 }, es:'Salón con butacas', en:'Armchair living room', des:'dos butacas y mesa redonda', den:'two armchairs and round table',
    furnCm:78, gapCm:26, viewCm:390, build:(g,U) => {
      buildShell(g, U, { wall1:'#eee8dd', wall2:'#e0d9cb', floor1:'#c9beac', floor2:'#b5a998', side:'#ebe5da', skirt:'#e0d9cb' });
      addRug(g, U, 300, 195, 148, '#cabb9d');
      addButacaModerna(g, U, { xCm:-118, zCm:78, rotY:0.5, c1:'#e3d3b6', c2:'#cbb996', c3:'#d8c6a5' });
      addButacaModerna(g, U, { xCm:118,  zCm:78, rotY:-0.5, c1:'#e3d3b6', c2:'#cbb996', c3:'#d8c6a5' });
      addMesaCentro(g, U, { xCm:0, zCm:88, rCm:36 });
      addModel(g, KIT + 'houseplant_quaternius.glb', { xCm:-206, zCm:26, wCm:58, dCm:58, mat:'verde' });
      addContactShadow(g, U, 72, 72, -206*U, 26*U, 0.6);
    } },
  /* ── ESCRITORIOS ───────────────────────────────────────────────────────── */
  { id:'estudio', caja:{ w:520, h:266, d:350 }, es:'Estudio', en:'Study', des:'mesa de roble y estantería', den:'oak desk and shelves',
    furnCm:74, gapCm:30, viewCm:380, build:(g,U) => buildEscena(g, U, {
      shell:{ wall1:'#efeae2', wall2:'#e1dbd1', floor1:'#ccc3b6', floor2:'#b8afa1', side:'#ece7e0', skirt:'#e0dbd2' },
      muebles:[
        { m:'desk_kenney',              xCm:-20,  zCm:8,  wCm:150, dCm:80, back:true, rotY:Math.PI, mat:'roble' },
        { m:'desk_chair_kenney',        xCm:-34,  zCm:112, wCm:46, dCm:44, rotY:Math.PI - 0.2, mat:'tela-gris' },
        { m:'bookcase_with_books_quaternius', xCm:176, zCm:10, wCm:90, dCm:32, back:true, mat:'roble-medio' },
        { m:'lamp_round_table_kenney',  xCm:-84,  zCm:30, wCm:26,  dCm:26, yCm:78, mat:'hueso' },
      ]}) },
  { id:'despacho-gris', caja:{ w:560, h:278, d:380 }, es:'Despacho', en:'Home office', des:'mesa en L y silla', den:'L-desk and chair',
    furnCm:74, gapCm:30, viewCm:400, build:(g,U) => buildEscena(g, U, {
      shell:{ wall1:'#eceded', wall2:'#dee0e0', floor1:'#c5c3bd', floor2:'#b1afa8', side:'#eaebeb', skirt:'#dee0e0' },
      muebles:[
        { m:'desk_creativetrio',        xCm:-30,  zCm:8,  wCm:160, dCm:80, back:true, rotY:Math.PI, mat:'hueso' },
        { m:'desk_chair_kenney',        xCm:-42,  zCm:114, wCm:46, dCm:44, rotY:Math.PI - 0.24, mat:'negro' },
        { m:'bookcase_with_books_quaternius', xCm:176, zCm:10, wCm:84, dCm:30, back:true, mat:'hueso' },
        { m:'houseplant_quaternius',    xCm:-196, zCm:30, wCm:56,  dCm:56, mat:'verde' },
      ]}) },

  { id:'despacho-gamer', caja:{ w:560, h:288, d:360 }, es:'Escritorio gamer', en:'Gaming desk', des:'mesa regulable, monitor y altavoces', den:'standing desk, monitor and speakers',
    furnCm:120, gapCm:20, viewCm:400, build:(g,U) => buildEscena(g, U, {
      shell:{ wall1:'#e6e7ea', wall2:'#d4d6db', floor1:'#b9b7b2', floor2:'#a4a29d', side:'#e2e3e6', skirt:'#d4d6db' },
      alfombra:[280, 180, 120, '#aeb0b4'],
      muebles:[
        /* OJO licencia: la mesa regulable es CC-BY 3.0 (jeff cobesign, poly.pizza). Si va a producción,
           crédito visible en Nosotros o en el pie. Alternativa CC0 lista: 'desk_creativetrio'. */
        { m:'adjustable_desk_jeffcobesign_CCBY', xCm:0, zCm:2, wCm:160, dCm:78, back:true, rotY:Math.PI, mat:'grafito' },
        { m:'monitor_creativetrio',     xCm:0,    zCm:26, wCm:70,  dCm:14, yCm:74, mat:'negro' },
        { m:'speaker_ipoly3d',          xCm:-54,  zCm:28, wCm:13,  dCm:11, yCm:74, mat:'grafito' },
        { m:'speaker_ipoly3d',          xCm:54,   zCm:28, wCm:13,  dCm:11, yCm:74, mat:'grafito' },
        { m:'open_book_quaternius',     xCm:-2,   zCm:56, wCm:44,  dCm:16, yCm:74, mat:'grafito' },
        { m:'office_chair_quaternius',  xCm:-14,  zCm:152, wCm:60, dCm:66, rotY:Math.PI - 0.18, mat:'rojo' },
        { m:'bookcase_with_books_quaternius', xCm:184, zCm:10, wCm:84, dCm:30, back:true, mat:'grafito' },
        { m:'light_floor_quaternius',   xCm:-190, zCm:26, wCm:34,  dCm:34, mat:'negro' },
      ]}) },

  /* ── HABITACIONES ──────────────────────────────────────────────────────── */
  { id:'dormitorio-doble', caja:{ w:680, h:296, d:500 }, es:'Dormitorio', en:'Double bedroom', des:'cama de 150, panel de madera', den:'double bed, wood panel',
    furnCm:112, gapCm:24, viewCm:400, build:(g,U) => buildEscena(g, U, {
      shell:{ wall1:'#ece5da', wall2:'#ded5c7', floor1:'#c6bbab', floor2:'#b2a796', side:'#eae3d8', skirt:'#ded5c8' },
      panel:{ wCm:340, altoCm:112, color:'#ddc9a8' },
      muebles:[
        { m:'bed_double_kenney',        xCm:0,    zCm:4,  wCm:200, dCm:210, back:true, alinear:false, rotY:Math.PI, mat:'tela-crema' },
        { m:'cabinet_bed_drawer_kenney', xCm:-136, zCm:8, wCm:46,  dCm:40, back:true, mat:'roble' },
        { m:'cabinet_bed_drawer_kenney', xCm:136,  zCm:8, wCm:46,  dCm:40, back:true, mat:'roble' },
        { m:'lamp_round_table_kenney',  xCm:-136, zCm:22, wCm:24,  dCm:24, yCm:46, mat:'hueso' },
        { m:'lamp_round_table_kenney',  xCm:136,  zCm:22, wCm:24,  dCm:24, yCm:46, mat:'hueso' },
      ]}) },
  { id:'dormitorio-juvenil', caja:{ w:500, h:262, d:360 }, es:'Habitación juvenil', en:'Small bedroom', des:'cama individual y estante', den:'single bed and shelf',
    furnCm:120, gapCm:20, viewCm:360, build:(g,U) => { buildEscena(g, U, {
      shell:{ wall1:'#e6e9e2', wall2:'#d6dbd1', floor1:'#c6bfb1', floor2:'#b2ab9c', side:'#e4e7e0', skirt:'#d6dbd1' },
      alfombra:[240, 170, 150, '#cfc7b8'],
      muebles:[
        { m:'night_stand_quaternius',   xCm:92,   zCm:8,  wCm:44,  dCm:40, back:true, mat:'roble' },
        { m:'small_plant_quaternius',   xCm:92,   zCm:20, wCm:24,  dCm:24, yCm:38.2, mat:'verde' },   // tapa de la mesita (medida)
      ]});
      /* 15-oct: la cama descargada era una losa plana con un bloque encima; ahora la misma cama que
         los otros dormitorios, en individual de 90×190, con cabecero de 108 cm (por eso furnCm 120) */
      addCamaModerna(g, U, { xCm:20, zCm:6, anchoCm:90, largoCm:190, color:'#c9c1ae', ropa:'#f4f1ea' });
    } },


  { id:'dormitorio-boutique', caja:{ w:640, h:294, d:460 }, es:'Dormitorio boutique', en:'Boutique bedroom', des:'cabecero acolchado terracota', den:'padded terracotta headboard',
    furnCm:112, gapCm:22, viewCm:400, build:(g,U) => {
      buildShell(g, U, { wall1:'#e9e2d8', wall2:'#dbd2c4', floor1:'#c2b6a4', floor2:'#ae9f8c', side:'#e6ded2', skirt:'#dbd2c4' });
      addRug(g, U, 300, 195, 170, '#c9b89a');
      addCamaModerna(g, U, { xCm:0, zCm:6, anchoCm:160, largoCm:200, color:'#a8583f', ropa:'#f2ece0' });
      addMesitaModerna(g, U, { xCm:-138, zCm:8, color:'#8a5c3a' });
      addMesitaModerna(g, U, { xCm:138,  zCm:8, color:'#8a5c3a' });
      addLamparaColgante(g, U, -138, 20, 168, '#f0e6d6');
      addLamparaColgante(g, U, 138,  20, 168, '#f0e6d6');
      addModel(g, KIT + 'small_plant_quaternius.glb', { xCm:196, zCm:56, wCm:26, dCm:26, yCm:0, mat:'verde' });
      addContactShadow(g, U, 40, 40, 196*U, 56*U, 0.55);
    } },
  { id:'dormitorio-nordico', caja:{ w:600, h:280, d:430 }, es:'Dormitorio nórdico', en:'Nordic bedroom', des:'lino claro y banco a los pies', den:'pale linen, bench at the foot',
    furnCm:106, gapCm:20, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#f1efe9', wall2:'#e5e2da', floor1:'#d3c9b8', floor2:'#bfb4a0', side:'#eeece5', skirt:'#e5e2da' });
      addCamaModerna(g, U, { xCm:0, zCm:6, anchoCm:150, largoCm:200, color:'#e4ddcd', ropa:'#faf8f2' });
      addMesitaModerna(g, U, { xCm:-130, zCm:8, color:'#e8dcc4', tex:'oak_veneer_01' });
      addMesitaModerna(g, U, { xCm:130,  zCm:8, color:'#e8dcc4', tex:'oak_veneer_01' });
      const bancoMat = pbrMat('oak_veneer_01', 0.16, { color:'#e0d3b6', roughness:0.55, env:0.45 });
      const banco = softBox(120*U, 15*U, 40*U, 2*U, bancoMat); banco.position.set(0, 30*U, 214*U); g.add(banco);
      [-1,1].forEach(sx => { const pata = softBox(3*U, 28*U, 3*U, 0.6*U, bancoMat); pata.position.set(sx*54*U, 14*U, 214*U); g.add(pata); });
      addContactShadow(g, U, 150, 60, 0, 214*U, 0.55);
      addModel(g, KIT + 'small_plant_quaternius.glb', { xCm:196, zCm:40, wCm:26, dCm:26, mat:'verde' });
      addContactShadow(g, U, 40, 40, 196*U, 40*U, 0.55);
    } },
  /* ── COCINAS ───────────────────────────────────────────────────────────── */
  { id:'dormitorio', caja:{ w:660, h:292, d:470 }, es:'Habitación', en:'Bedroom',     des:'cama con mesitas',       den:'bed and nightstands',  furnCm:105, gapCm:18, viewCm:300, build:buildDormitorio },
  { id:'salon-real', caja:{ w:640, h:286, d:420 },    es:'Sala de estar', en:'Sitting room',    des:'sofá, butaca y lámpara', den:'sofa, armchair and lamp', furnCm:82, gapCm:22, viewCm:340, build:buildSalonReal },
  { id:'despacho-real', caja:{ w:560, h:274, d:380 }, es:'Escritorio',   en:'Desk',             des:'mesa de roble y silla',   den:'oak desk and chair',        furnCm:74, gapCm:22, viewCm:340, build:buildDespachoReal },
  { id:'salon-sofa', caja:{ w:800, h:300, d:480 },    es:'Salón sofá',   en:'Sofa',             des:'sofá de bouclé',          den:'bouclé sofa',               furnCm:88, gapCm:20, viewCm:360, build:buildSalonSofa },
  { id:'cocina', caja:{ w:600, h:276, d:400 },        es:'Cocina',        en:'Kitchen',        des:'frentes greige y roble',  den:'greige fronts and oak',  furnCm:92, gapCm:42, viewCm:380, build:buildCocina },
  /* Cocina marfil en 3D: la de la foto 2D, modelada y horneada en Blender. viewCm: en pantallas verticales (móvil, tableta) se encuadra más cerca,
     para que nunca se vean a la vez el final del suelo y el del techo (asomaba un hueco claro). Ver también rx en BAKED_ROOMS */
  { id:'cocina-marfil-3d', caja:{ w:470, h:270, d:900 }, es:'Cocina marfil', en:'Ivory kitchen', des:'isla de piedra y ventanal', den:'stone island and large window',
    furnCm:130, gapCm:12, get viewCm(){ return Math.round(Math.min(560, 570 * window.innerWidth / window.innerHeight)); }, build:(g,U) => buildCocina(g, U) },
  { id:'cocina-marmol-negro-3d', caja:{ w:724, h:274, d:1000 }, es:'Cocina mármol negro', en:'Black marble kitchen', des:'isla de mármol y lámparas de latón', den:'marble island and brass lamps',
    furnCm:126, gapCm:12, get viewCm(){ return vistaSala(615, 520); },
    build:(g,U) => buildShell(g, U, { wall1:'#a08d79', wall2:'#a08d79', floor1:'#8a6549', floor2:'#8a6549', side:'#a08d79', skirt:'#a08d79' }) },
  { id:'cocina-retro-3d', caja:{ w:432, h:262, d:1000 }, es:'Cocina retro', en:'Retro kitchen', des:'azulejo de flores y madera', den:'flower tiles and wood',
    furnCm:104, gapCm:28, get viewCm(){ return vistaSala(505); },
    build:(g,U) => buildShell(g, U, { wall1:'#c9b397', wall2:'#c9b397', floor1:'#b59c74', floor2:'#b59c74', side:'#c9b397', skirt:'#c9b397' }) },
  { id:'cocina-country-verde-3d', caja:{ w:368, h:254, d:1000 }, es:'Cocina country verde', en:'Green country kitchen', des:'salvia, roble y fregadero de loza', den:'sage, oak and belfast sink',
    furnCm:100, gapCm:32, get viewCm(){ return vistaSala(492, 560); },
    build:(g,U) => buildShell(g, U, { wall1:'#d3c9ba', wall2:'#d3c9ba', floor1:'#8f6546', floor2:'#8f6546', side:'#d3c9ba', skirt:'#d3c9ba' }) },
  { id:'comedor-rustico-3d', caja:{ w:444, h:286, d:1000 }, es:'Comedor rústico', en:'Rustic dining room', des:'madera vieja, barro y olivos', den:'old wood, terracotta and olive trees',
    furnCm:124, gapCm:6, get viewCm(){ return vistaSala(585); },
    build:(g,U) => buildShell(g, U, { wall1:'#d2c3b1', wall2:'#d2c3b1', floor1:'#a9674a', floor2:'#a9674a', side:'#d2c3b1', skirt:'#d2c3b1' }) },
  { id:'comedor-midcentury-3d', caja:{ w:600, h:272, d:1000 }, es:'Comedor midcentury', en:'Midcentury dining room', des:'mesa y aparador de nogal', den:'walnut table and sideboard',
    furnCm:108, gapCm:18, get viewCm(){ return vistaSala(570); },
    build:(g,U) => buildShell(g, U, { wall1:'#cebdac', wall2:'#cebdac', floor1:'#9a7350', floor2:'#9a7350', side:'#cebdac', skirt:'#cebdac' }) },
  { id:'recibidor-contemporaneo-3d', caja:{ w:640, h:260, d:1000 }, es:'Aparador contemporáneo', en:'Contemporary console', des:'mueble volado de nogal y piedra', den:'floating walnut and stone console',
    furnCm:108, gapCm:10, get viewCm(){ return vistaSala(540); },
    build:(g,U) => buildShell(g, U, { wall1:'#a99885', wall2:'#a99885', floor1:'#baab9e', floor2:'#baab9e', side:'#a99885', skirt:'#a99885' }) },
  { id:'recibidor-elegante-3d', caja:{ w:456, h:288, d:1000 }, es:'Aparador elegante', en:'Classic console', des:'consola torneada verde y banqueta', den:'turned green console and bench',
    furnCm:122, gapCm:10, get viewCm(){ return vistaSala(525); },
    build:(g,U) => buildShell(g, U, { wall1:'#cec2b4', wall2:'#cec2b4', floor1:'#8a6a4c', floor2:'#8a6a4c', side:'#cec2b4', skirt:'#cec2b4' }) },
  { id:'despacho-gaming-3d', caja:{ w:536, h:292, d:1000 }, es:'Escritorio gaming', en:'Gaming desk', des:'pantalla panorámica y luz cálida', den:'ultrawide screen and warm light',
    furnCm:128, gapCm:6, get viewCm(){ return vistaSala(590); },
    build:(g,U) => buildShell(g, U, { wall1:'#b0a6a1', wall2:'#b0a6a1', floor1:'#a88d78', floor2:'#a88d78', side:'#b0a6a1', skirt:'#b0a6a1' }) },
  { id:'despacho-nogal-3d', caja:{ w:492, h:288, d:1000 }, es:'Escritorio de nogal', en:'Walnut desk', des:'luz natural y flexo de latón', den:'daylight and brass desk lamp',
    furnCm:122, gapCm:6, get viewCm(){ return vistaSala(540); },
    build:(g,U) => buildShell(g, U, { wall1:'#cbbaa6', wall2:'#cbbaa6', floor1:'#8a6a4e', floor2:'#8a6a4e', side:'#cbbaa6', skirt:'#cbbaa6' }) },
  { id:'dormitorio-oscuro-3d', caja:{ w:472, h:266, d:1000 }, es:'Dormitorio oscuro', en:'Dark bedroom', des:'cama tapizada y luz cálida de noche', den:'upholstered bed and warm evening light',
    furnCm:112, gapCm:14, get viewCm(){ return vistaSala(610); },
    build:(g,U) => buildShell(g, U, { wall1:'#735d4b', wall2:'#735d4b', floor1:'#3a2013', floor2:'#3a2013', side:'#735d4b', skirt:'#735d4b' }) },
  { id:'dormitorio-clasico-3d', caja:{ w:584, h:286, d:1000 }, es:'Dormitorio clásico', en:'Classic bedroom', des:'molduras, lámpara de araña y cama tapizada', den:'wall mouldings, chandelier and upholstered bed',
    furnCm:126, gapCm:13, get viewCm(){ return vistaSala(600); },
    build:(g,U) => buildShell(g, U, { wall1:'#c8bcad', wall2:'#c8bcad', floor1:'#9a7247', floor2:'#9a7247', side:'#c8bcad', skirt:'#c8bcad' }) },
  { id:'dormitorio-boucle-3d', caja:{ w:600, h:270, d:1000 }, es:'Dormitorio bouclé', en:'Bouclé bedroom', des:'cama de bouclé, roble claro y verde oliva', den:'bouclé bed, light oak and olive green',
    furnCm:104, gapCm:15, get viewCm(){ return vistaSala(600); },
    build:(g,U) => buildShell(g, U, { wall1:'#d0c3b3', wall2:'#d0c3b3', floor1:'#c39d74', floor2:'#c39d74', side:'#d0c3b3', skirt:'#d0c3b3' }) },
  { id:'cocina-blanca', caja:{ w:600, h:282, d:400 }, es:'Cocina blanca', en:'White kitchen',  des:'frentes blancos y piedra', den:'white fronts and stone', furnCm:92, gapCm:42, viewCm:380,
    build:(g,U) => buildCocina(g, U, { shell:{ wall1:'#f0eeea', wall2:'#e2e0dc', floor1:'#c9c4bb', floor2:'#b5b0a7', side:'#eeece8', skirt:'#e2e0dc' },
                                       run:{ frente:'#f3f1ec', frente2:'#e6e3dd', zocalo:'#b9b5ad', encimera:'piedra' } }) },
  { id:'cocina-verde', caja:{ w:580, h:272, d:390 },  es:'Cocina verde',  en:'Green kitchen',  des:'frentes salvia y roble',   den:'sage fronts and oak',    furnCm:92, gapCm:42, viewCm:380,
    build:(g,U) => buildCocina(g, U, { shell:{ wall1:'#ece9e1', wall2:'#dedacf', floor1:'#c6bdaf', floor2:'#b2a99a', side:'#eae7df', skirt:'#dedacf' },
                                       run:{ frente:'#9fae9a', frente2:'#8f9e8a', zocalo:'#6f7a6b', encimeraHex:'#e9dcc4' } }) },


  { id:'cocina-negra', caja:{ w:600, h:280, d:400 }, es:'Cocina negra mate', en:'Matte black kitchen', des:'frentes negros y piedra clara', den:'matte black fronts, pale stone',
    furnCm:92, gapCm:42, viewCm:380,
    build:(g,U) => buildCocina(g, U, { shell:{ wall1:'#e9e6e1', wall2:'#dbd7d0', floor1:'#c0bab0', floor2:'#aba49a', side:'#e6e3dd', skirt:'#dbd7d0' },
                                       run:{ frente:'#22221f', frente2:'#2b2b27', zocalo:'#121210', encimera:'piedra' } }) },
  { id:'cocina-terracota', caja:{ w:600, h:278, d:400 }, es:'Cocina terracota', en:'Terracotta kitchen', des:'frentes cálidos y encimera clara', den:'warm fronts, pale counter',
    furnCm:92, gapCm:42, viewCm:380,
    build:(g,U) => buildCocina(g, U, { shell:{ wall1:'#f0e8de', wall2:'#e2d8ca', floor1:'#c9b9a4', floor2:'#b5a48c', side:'#eee5d9', skirt:'#e2d8ca' },
                                       run:{ frente:'#c1694a', frente2:'#a85a3e', zocalo:'#5c3626', encimeraHex:'#f0e6d6' } }) },
  /* 5-nov · cocinas en esquina: la encimera va en la pared lateral, se ve de lado, y el cuadro en la pared de al lado */
  { id:'cocina-esquina', caja:{ w:360, h:272, d:400 }, es:'Cocina en esquina', en:'Corner kitchen', des:'encimera en la pared de al lado', den:'worktop on the side wall',
    furnCm:60, gapCm:40, viewCm:380, build:(g,U) => buildShell(g, U, { wall1:'#efe9dd', wall2:'#e2dbcd', floor1:'#b49a78', floor2:'#a38968', side:'#ece6da', skirt:'#efeae0' }) },
  { id:'cocina-rincon', caja:{ w:360, h:268, d:400 }, es:'Cocina con mesa', en:'Kitchen with table', des:'salvia en la pared de al lado', den:'sage units on the side wall',
    furnCm:74, gapCm:34, viewCm:380, build:(g,U) => buildShell(g, U, { wall1:'#ebe5d8', wall2:'#ded7c8', floor1:'#c7bfb0', floor2:'#b5ad9e', side:'#e8e2d5', skirt:'#e4decf' }) },
  { id:'cocina-galeria', caja:{ w:340, h:276, d:420 }, es:'Cocina en pasillo', en:'Galley kitchen', des:'pared azul al fondo', den:'blue end wall',
    furnCm:60, gapCm:40, viewCm:380, build:(g,U) => buildShell(g, U, { wall1:'#2f4256', wall2:'#26364a', floor1:'#bdbab4', floor2:'#a8a59f', side:'#eeeae1', skirt:'#26364a' }) },
  /* ── TERRAZAS ──────────────────────────────────────────────────────────── */
  { id:'terraza-cristal', caja:{ w:480, h:280, d:170 }, es:'Terraza acristalada', en:'Glass-enclosed terrace', des:'cristal de suelo a techo', den:'floor-to-ceiling glass',
    furnCm:52, gapCm:28, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#ece6da', wall2:'#ddd4c3', floor1:'#c9beac', floor2:'#b5a998', side:'#e8e2d5', skirt:'#ddd4c3' });
      addVidrieraLateral(g, U, { sg:1, depthCm:170, sky1:'#bfe0ea', sky2:'#eef2df' });
      addRatanLounge(g, U, { xCm:-130, zCm:54, rotY:0.3 });
      addMesaRatan(g, U, { xCm:22, zCm:64 });
      addModel(g, 'modelos/potted_plant_02.glb', { xCm:180, zCm:38 });
      addContactShadow(g, U, 88, 82, 180*U, 38*U, 0.6);
    } },
  { id:'terraza-abierta', caja:{ w:480, h:268, d:170 }, es:'Terraza abierta', en:'Open terrace', des:'barandilla y vistas', den:'railing and views',
    furnCm:46, gapCm:30, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#eee7da', wall2:'#e0d8c8', floor1:'#c7bca8', floor2:'#b2a48f', side:'#e9e2d3', skirt:'#e0d8c8' });
      addBarandilla(g, U, { sg:1, depthCm:170, sky1:'#bcdbe8', sky2:'#f1f0dc' });
      addRatanLounge(g, U, { xCm:-122, zCm:50, rotY:0.26 });
      addMesaRatan(g, U, { xCm:30, zCm:58 });
      addModel(g, 'modelos/potted_plant_04.glb', { xCm:186, zCm:32 });
      addContactShadow(g, U, 60, 60, 186*U, 32*U, 0.55);
    } },

  { id:'terraza-jardin', caja:{ w:490, h:300, d:175 }, es:'Terraza con jardín', en:'Garden terrace', des:'ratán y plantas', den:'rattan and plants',
    furnCm:52, gapCm:26, viewCm:390, build:(g,U) => {
      buildShell(g, U, { wall1:'#eee8d9', wall2:'#e1d9c4', floor1:'#c3b89e', floor2:'#ab9e82', side:'#eae4d3', skirt:'#e1d9c4' });
      addVidrieraLateral(g, U, { sg:1, depthCm:175, sky1:'#bfe3d0', sky2:'#f0f2df', tinte:'#e4efe0' });
      addRatanLounge(g, U, { xCm:-134, zCm:52, rotY:0.3 });
      addMesaRatan(g, U, { xCm:16, zCm:62 });
      addModel(g, 'modelos/potted_plant_04.glb', { xCm:190, zCm:34 });
      addContactShadow(g, U, 64, 64, 190*U, 34*U, 0.6);
      addModel(g, 'modelos/potted_plant_02.glb', { xCm:200, zCm:70 });
      addContactShadow(g, U, 88, 82, 200*U, 70*U, 0.55);
    } },
  { id:'terraza-urbana', caja:{ w:480, h:282, d:170 }, es:'Terraza urbana', en:'Rooftop terrace', des:'barandilla de acero y hormigón', den:'steel railing, concrete floor',
    furnCm:46, gapCm:28, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#dedcd8', wall2:'#cfccc6', floor1:'#9a978f', floor2:'#84817a', side:'#dad7d1', skirt:'#cfccc6' });
      addBarandilla(g, U, { sg:1, depthCm:170, sky1:'#8fa6c2', sky2:'#e7d9c6' });
      addRatanLounge(g, U, { xCm:-112, zCm:48, rotY:0.2, color:'#4a4a4c', cojin:'#d8d4cb' });
      addMesaRatan(g, U, { xCm:34, zCm:56, color:'#4a4a4c' });
      addModel(g, 'modelos/potted_plant_02.glb', { xCm:188, zCm:30 });
      addContactShadow(g, U, 60, 60, 188*U, 30*U, 0.55);
    } },
  { id:'pasillo', caja:{ w:470, h:314, d:540 },       es:'Pasillo',      en:'Hallway',          des:'consola y alfombra',      den:'console and runner',        furnCm:78, gapCm:24, viewCm:330, build:buildPasillo },
  { id:'rincon', caja:{ w:540, h:288, d:400 },        es:'Rincón',       en:'Corner',           des:'la esquina, con planta',  den:'the corner, with a plant',  furnCm:55, gapCm:26, viewCm:340, build:buildRincon },

  /* ── ESCALERA ──────────────────────────────────────────────────────────── */
  { id:'escalera-galeria', caja:{ w:520, h:300, d:420 }, es:'Escalera rústica', en:'Rustic staircase', des:'la pared del rellano, con la subida al lado', den:'landing wall, stairs alongside',
    furnCm:70, gapCm:24, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#eeeae2', wall2:'#e0dbd0', floor1:'#c7bfaf', floor2:'#b3aa99', side:'#ebe7df', skirt:'#e0dbd0' });
      addEscalones(g, U, { xCm:164, zCm:26, sg:-1, wCm:96, n:10, color:'#c7ad84', zanca:'#f1ede4' });
      addRunner(g, U, { wCm:100, dCm:260, zCm:8, hex:'#b2a591' });
      addConsola(g, U, { xCm:-160, zCm:6 });
      addModel(g, 'modelos/ceramic_vase_01.glb', { xCm:-188, zCm:20, yCm:78 });
      addModel(g, 'modelos/potted_plant_02.glb', { xCm:-196, zCm:60 });
      addContactShadow(g, U, 76, 72, -196*U, 60*U, 0.6);
    } },
  { id:'escalera-blanca', caja:{ w:840, h:302, d:420 }, es:'Escalera clásica', en:'Classic staircase', des:'los cuadros, por encima de la barandilla', den:'prints above the banister',
    furnCm:146, gapCm:26, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#f1eee6', wall2:'#e4e0d6', floor1:'#c9b797', floor2:'#b5a37f', side:'#eeece4', skirt:'#e4e0d6' });
      addEscalones(g, U, { xCm:164, zCm:26, sg:-1, wCm:96, n:10, color:'#a9744a', zanca:'#faf8f4', metalColor:'#f5f3ee', pasamanos:'#5a4028' });
      addRunner(g, U, { wCm:96, dCm:260, zCm:8, hex:'#c9b6a1' });
      addConsola(g, U, { xCm:-160, zCm:6 });
      addModel(g, 'modelos/ceramic_vase_01.glb', { xCm:-188, zCm:20, yCm:78 });
      addModel(g, 'modelos/potted_plant_04.glb', { xCm:-196, zCm:58 });
      addContactShadow(g, U, 60, 56, -196*U, 58*U, 0.55);
    } },
  { id:'escalera-moderna', caja:{ w:640, h:296, d:420 }, es:'Escalera moderna', en:'Modern staircase', des:'los cuadros, en la pared bajo la subida', den:'prints on the wall under the stairs',
    furnCm:74, gapCm:30, viewCm:380, build:(g,U) => {
      buildShell(g, U, { wall1:'#e2ded9', wall2:'#d2cdc6', floor1:'#3a342e', floor2:'#2a2621', side:'#ded9d3', skirt:'#d2cdc6' });
      addEscalonesFlotantes(g, U, { xCm:170, zCm:22, sg:-1, wCm:100, n:10, color:'#3f2c1d', luz:'#ffcf94' });
      const bancoMat = new THREE.MeshStandardMaterial({ color:0x232323, roughness:0.5, metalness:0.2 });
      const banco = softBox(120*U, 15*U, 40*U, 2*U, bancoMat); banco.position.set(-150*U, 30*U, 60*U); g.add(banco);
      [-1,1].forEach(sx => { const pata = softBox(3*U, 28*U, 3*U, 0.6*U, bancoMat); pata.position.set(-150*U + sx*54*U, 14*U, 60*U); g.add(pata); });
      addContactShadow(g, U, 150, 60, -150*U, 60*U, 0.55);
      addMesaCentro(g, U, { xCm:-40, zCm:70, rCm:26, piedra:true, color:'#1c1c1c' });
      addModel(g, 'modelos/potted_plant_02.glb', { xCm:-196, zCm:34 });
      addContactShadow(g, U, 88, 82, -196*U, 34*U, 0.6);
    } },

  /* ── SOBREMESA: se apoya, no se cuelga ───────────────────────────────────
     Escenas propias para el Sobremesa (madera): estanterías y aparadores altos
     donde se pone encima, o una balda entre libros; y mesitas de noche. furnCm
     es aquí la altura REAL de la superficie (la balda, la tapa del aparador o
     de la mesita), casi sin gapCm: el sobremesa se apoya justo encima, no cuelga. */
  /* 2-oct-2026: rehechas a petición de Marc. Cada una es una HABITACIÓN (dormitorio con cama, salón
     con sofá pequeño) y al entrar la cámara arranca viendo la habitación y se acerca sola hasta el
     Sobremesa (flyIn en layout). Sin plantas. restCm = cara de ARRIBA exacta de la superficie (antes
     iba 1-2 cm por debajo y el Sobremesa parecía metido dentro de la mesita); restZCm = a cuántos cm
     de la pared queda el centro de esa superficie. */
  { id:'estanteria-cima', flyRy:0.3, flyRy0:0.5, restZCm:18, caja:{ w:560, h:270, d:420 }, es:'Salón con estantería baja', en:'Living room, low bookcase', des:'encima de la estantería, junto al sofá', den:'on the bookcase, next to the sofa',
    restCm:84, gapCm:0, furnCm:84, viewCm:330, build:(g,U) => {
      buildShell(g, U, { wall1:'#efe9df', wall2:'#e1dbcd', floor1:'#c9beac', floor2:'#b5a998', side:'#ece6da', skirt:'#e1dbcd' });
      addRug(g, U, 260, 170, 150, '#d6cbb8');
      addEstanteria(g, U, { xCm:0, zCm:2, wCm:96, dCm:32, hCm:84, shelvesCm:[42], color:'#6b4f36' });
      addBookRow(g, U, -22, 2.2, 18, 6, 40); addBookRow(g, U, 24, 43, 18, 4, 30);
      addBookRow(g, U, -32, 84, 18, 3, 16);                               // tres libros en la tapa, lejos del cuadro
      addSofaModerno(g, U, { xCm:150, zCm:8, wCm:165 });
      addTableLamp(g, U, 30*U, 84*U, 14*U, '#b08d57', '#f3ece0');
    } },
  { id:'estanteria-hueco', flyRy:-0.3, flyRy0:-0.5, restZCm:18, caja:{ w:560, h:270, d:420 }, es:'Salón con estantería', en:'Living room, bookshelf', des:'en una balda, entre libros, junto al sofá', den:'on a shelf between books, next to the sofa',
    restCm:96, gapCm:0, furnCm:96, viewCm:330, build:(g,U) => {
      buildShell(g, U, { wall1:'#ede6d9', wall2:'#ddd4c1', floor1:'#c5b9a5', floor2:'#b1a48e', side:'#eae3d5', skirt:'#ddd4c1' });
      addRug(g, U, 260, 170, 150, '#cfc3ae');
      // balda del cuadro con la cara de arriba en 96 cm (centro 95.07 + medio grosor 0.93)
      addEstanteria(g, U, { xCm:0, zCm:2, wCm:96, dCm:32, hCm:190, shelvesCm:[48, 95.07, 142], color:'#4a3826', backColor:'#3a2c1e' });
      addBookRow(g, U, -30, 96, 18, 4, 24); addBookRow(g, U, 30, 96, 18, 4, 24);
      addBookRow(g, U, -12, 2.2, 18, 6, 56); addBookRow(g, U, 10, 49, 18, 6, 60); addBookRow(g, U, -18, 143, 18, 4, 34);
      addSofaModerno(g, U, { xCm:-150, zCm:8, wCm:165, c1:'#e9dfcf', c2:'#cfc2ae', c3:'#ddd2c0' });
    } },
  { id:'aparador-alto', restZCm:35, caja:{ w:420, h:260, d:340 }, es:'Aparador alto', en:'Tall sideboard', des:'de pie encima del aparador', den:'standing on top of the sideboard',
    restCm:96, gapCm:0, furnCm:96, viewCm:280, build:(g,U) => {
      buildShell(g, U, { wall1:'#e9e3d7', wall2:'#dbd3c1', floor1:'#c4b9a5', floor2:'#b0a48d', side:'#e6e0d3', skirt:'#dbd3c1' });
      addAparadorAlto(g, U, { xCm:0, zCm:14, wCm:150, dCm:42, hCm:96, puertas:3, color:'#4d3a28' });
      addBookRow(g, U, 50, 96, 35, 3, 15);
      addModel(g, KIT + 'lamp_round_table_kenney.glb', { xCm:-50, zCm:35, wCm:20, dCm:20, yCm:96, mat:'negro' });
    } },
  { id:'aparador-consola', restZCm:33, caja:{ w:400, h:255, d:330 }, es:'Consola alta', en:'Tall console', des:'de pie encima de la consola', den:'standing on top of the console',
    restCm:88, gapCm:0, furnCm:88, viewCm:260, build:(g,U) => {
      buildShell(g, U, { wall1:'#e7e2da', wall2:'#d8d2c6', floor1:'#beb3a1', floor2:'#aa9e8b', side:'#e4dfd6', skirt:'#d8d2c6' });
      addAparadorAlto(g, U, { xCm:0, zCm:14, wCm:130, dCm:38, hCm:88, puertas:2, color:'#8a5c3a' });
      addBookRow(g, U, 44, 88, 33, 3, 14);
      addModel(g, KIT + 'lamp_round_table_kenney.glb', { xCm:-46, zCm:33, wCm:18, dCm:18, yCm:88, mat:'negro' });
    } },
  { id:'mesita-boutique', flyRy:-0.3, flyRy0:-0.5, restZCm:33, caja:{ w:560, h:270, d:430 }, es:'Dormitorio', en:'Bedroom', des:'encima de la mesita, junto a la cama', den:'on the nightstand, next to the bed',
    restCm:52, gapCm:0, furnCm:52, viewCm:330, build:(g,U) => {
      buildShell(g, U, { wall1:'#e9ddd2', wall2:'#dbcbb8', floor1:'#c2b6a4', floor2:'#ae9f8c', side:'#e6ded2', skirt:'#dbd2c4' });
      addRug(g, U, 300, 200, 175, '#c9b89a');
      addCamaModerna(g, U, { xCm:-108, zCm:4, anchoCm:160, largoCm:200, color:'#a8583f', ropa:'#f2ece0' });
      addMesitaModerna(g, U, { xCm:0,    zCm:4, color:'#8a5c3a' });
      addMesitaModerna(g, U, { xCm:-216, zCm:4, color:'#8a5c3a' });
      /* 15-oct: la pantalla mide 11,5 cm de radio: a 6 cm de la pared se metía dentro. El Sobremesa va
         más adelante en la mesita (restZCm 33) y la lámpara detrás, a un lado, sin tocar ni pared ni cuadro */
      addTableLamp(g, U, 16*U, 52*U, 13*U, '#b08d57', '#f3ece0');
      addTableLamp(g, U, -216*U, 52*U, 20*U, '#b08d57', '#f3ece0');
    } },
  { id:'mesita-nordica', flyRy:-0.3, flyRy0:-0.5, restZCm:33, caja:{ w:560, h:270, d:430 }, es:'Dormitorio nórdico', en:'Nordic bedroom', des:'encima de la mesita, junto a la cama', den:'on the nightstand, next to the bed',
    restCm:52, gapCm:0, furnCm:52, viewCm:330, build:(g,U) => {
      buildShell(g, U, { wall1:'#f1efe9', wall2:'#e5e2da', floor1:'#d3c9b8', floor2:'#bfb4a0', side:'#eeece5', skirt:'#e5e2da' });
      addCamaModerna(g, U, { xCm:-108, zCm:4, anchoCm:160, largoCm:200, color:'#e4ddcd', ropa:'#faf8f2' });
      addMesitaModerna(g, U, { xCm:0,    zCm:4, color:'#e8dcc4', tex:'oak_veneer_01' });
      addMesitaModerna(g, U, { xCm:-216, zCm:4, color:'#e8dcc4', tex:'oak_veneer_01' });
      const bancoMat = pbrMat('oak_veneer_01', 0.16, { color:'#e0d3b6', roughness:0.55, env:0.45 });
      const banco = softBox(120*U, 15*U, 40*U, 2*U, bancoMat); banco.position.set(-108*U, 30*U, 230*U); g.add(banco);
      [-1,1].forEach(sx => { const pata = softBox(3*U, 28*U, 3*U, 0.6*U, bancoMat); pata.position.set((-108 + sx*54)*U, 14*U, 230*U); g.add(pata); });
      addTableLamp(g, U, 16*U, 52*U, 13*U, '#2b2b2b', '#efeae0');
      addTableLamp(g, U, -216*U, 52*U, 20*U, '#2b2b2b', '#efeae0');
    } },

  /* ── NEVERAS (imán) ──────────────────────────────────────────────────────
     16-oct-2026. Nevera retro de una puerta, tamaño real (60 × 154 × 70 cm) y no una americana enorme,
     para que los imanes (7 × 10 cm) se vean grandes. La cara de la puerta hace de «pared»: restZCm =
     dónde queda esa cara (NEVERA_FRONT), así la escena se retrasa y los imanes quedan pegados a la puerta.
     furnCm + gapCm = altura del borde de abajo de la composición (100 cm, a la altura de la mano). */
  /* 3-nov · Sobremesa en la esquina del escritorio: el escritorio queda a la izquierda y su esquina derecha
     debajo del Sobremesa. */
  { id:'escritorio-roble', flyRy:-0.3, flyRy0:-0.5, restZCm:30, caja:{ w:560, h:272, d:380 }, es:'Escritorio de roble', en:'Oak desk', des:'en la esquina de la mesa', den:'on the corner of the desk',
    restCm:74, gapCm:0, furnCm:74, viewCm:330, build:(g,U) => buildShell(g, U, { wall1:'#ede8df', wall2:'#e0d9cc', floor1:'#c0a684', floor2:'#ad9270', side:'#e9e3d8', skirt:'#e0d9cc' }) },
  { id:'escritorio-blanco', flyRy:-0.3, flyRy0:-0.5, restZCm:30, caja:{ w:560, h:272, d:380 }, es:'Escritorio blanco', en:'White desk', des:'en la esquina de la mesa', den:'on the corner of the desk',
    restCm:74, gapCm:0, furnCm:74, viewCm:330, build:(g,U) => buildShell(g, U, { wall1:'#e9eaea', wall2:'#dcdddc', floor1:'#b3ada2', floor2:'#a29c90', side:'#e4e5e4', skirt:'#dcdddc' }) },
  { id:'escritorio-nogal', flyRy:-0.3, flyRy0:-0.5, restZCm:30, caja:{ w:560, h:272, d:380 }, es:'Escritorio de nogal', en:'Walnut desk', des:'en la esquina de la mesa', den:'on the corner of the desk',
    restCm:74, gapCm:0, furnCm:74, viewCm:330, build:(g,U) => buildShell(g, U, { wall1:'#dfe3d8', wall2:'#d1d6c9', floor1:'#a98f70', floor2:'#987f62', side:'#dbdfd3', skirt:'#d1d6c9' }) },
  { id:'nevera-menta', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera retro menta', en:'Mint retro fridge', des:'cocina con suelo de damero', den:'kitchen with checkerboard floor',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#f3efe6', wall2:'#e6e0d3', fridge:'#a9d8c4', tiles:['#fbfaf6', '#d9d6cc'], floor:['#f4f1ea', '#262626'],
      mueble:'#f2efe8', encimera:'#c79a63' }) },
  { id:'nevera-roja', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera retro roja', en:'Red retro fridge', des:'cocina verde con baldosa de barro', den:'green kitchen, terracotta floor',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#f1e9dc', wall2:'#e4d9c6', fridge:'#c8382f', tiles:['#2f5a46', '#23463a'], floor:['#b8613f', '#a5553a', 'barro'],
      mueble:'#2f5a46', encimera:'#e9e2d4' }) },
  { id:'nevera-rincon', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera crema en el rincón', en:'Cream fridge in the corner', des:'retro, cocina terracota en esquina', den:'retro, terracotta corner kitchen',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#efe7da', wall2:'#e2d8c8', fridge:'#e8dcc2', tiles:['#efe9db', '#e0d8c6'], floor:['#b49a78', '#a38968', 'roble'],
      mueble:'#a8583f', encimera:'#b98e62' }) },
  { id:'nevera-empotrada', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera entre columnas', en:'Built-in fridge', des:'entre muebles salvia', den:'between sage units',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#ece7dc', wall2:'#dfd9cc', fridge:'#f1eee6', tiles:['#f4f2ed', '#e4e2dc'], floor:['#b8b4ab', '#a5a198'],
      mueble:'#7f9184', encimera:'#e9e4da' }) },
  { id:'nevera-azul', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera blanca, pared azul', en:'White fridge, blue wall', des:'cocina en la pared de al lado', den:'kitchen on the side wall',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#3d5a73', wall2:'#33495d', fridge:'#f4f2ec', tiles:['#3d5a73', '#33495d'], floor:['#c9a67c', '#b8946a', 'roble'],
      mueble:'#f2efe8', encimera:'#b98e62' }) },
  { id:'nevera-acero', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera de acero', en:'Steel fridge', des:'combi moderna, azulejo azul y roble', den:'modern fridge, blue tiles and oak',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#f4efe6', wall2:'#e7e0d2', fridge:'#c6c9cb', tiles:['#2d5b8c', '#244c77'], floor:['#c9a67c', '#b8946a', 'roble'],
      mueble:'#f6f2ea', encimera:'#2b2b2b' }) },
  { id:'nevera-negra', restZCm:NEVERA_FRONT, caja:{ w:420, h:270, d:380 }, es:'Nevera negra', en:'Black fridge', des:'combi mate, frentes de roble', den:'matte fridge, oak fronts',
    furnCm:92, gapCm:8, viewCm:90, verCm:[88, 158], build:(g,U) => buildCocinaNevera(g, U, {
      wall1:'#efece5', wall2:'#e2ded4', fridge:'#2b2c2e', tiles:['#ecebe6', '#dddbd4'], floor:['#c7bfb0', '#b5ad9e'],
      mueble:'#b98e62', encimera:'#e9e4da' }) },
];
for(let i = SCENES.length - 1; i >= 0; i--) if(/^terraza/.test(SCENES[i].id)) SCENES.splice(i, 1);   // 3-nov: sin terrazas
/* ── MUEBLES DESCARGADOS (Poly Haven, CC0) ─────────────────────────────────
   Modelos reales CC0 de polyhaven.com (uso comercial permitido, sin atribución obligatoria),
   comprimidos a `modelos/<id>.glb` por `_build_modelos.py` (geometría cuantizada + texturas WebP:
   21 MB de fuentes → 5 MB). Se cargan SOLO cuando el cliente elige una escena realista, con el
   GLTFLoader de gltf-loader.js.
   Las medidas del glTF están en METROS: 1 m = 100*CM unidades nuestras. Cada mueble se coloca por
   su caja: apoyado en el suelo (y=0) y, si se pide, con la espalda pegada a la pared (z=0). */
let _gltfLoader = null, _gltfPending = null;
const MODEL_CACHE = {};
/* el loader (107 KB) se baja solo cuando hace falta: las páginas de producto no lo cargan de entrada */
function ensureGltfLoader(cb){
  if(window.GLTFLoader) return cb();
  if(!_gltfPending){
    _gltfPending = new Promise(res => {
      const sc = document.createElement('script');
      sc.src = 'gltf-loader.js'; sc.onload = () => res(); sc.onerror = () => res();
      document.head.appendChild(sc);
    });
  }
  _gltfPending.then(() => { if(window.GLTFLoader) cb(); });
}
/* Los muebles se pintan apagados: se les quita ~30% de saturación y un punto de luz. Un mueble con
   color fuerte (madera roja, una lámpara naranja) se come los pósters, que es lo que se vende. */
function calmMat(mat){
  if(mat.userData._calm) return mat;
  mat.userData._calm = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    if(prev) prev(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'
      + '\tdiffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114))), diffuseColor.rgb, 0.70) * 0.96;');
  };
  // OJO: hay que atar la original al material. La de three hace `this.onBeforeCompile.toString()`
  // y suelta (this undefined) petaba con "Cannot read properties of undefined".
  const key = mat.customProgramCacheKey.bind(mat);
  mat.customProgramCacheKey = () => 'calm|' + key();
  return mat;
}
function loadModel(url, cb){
  if(MODEL_CACHE[url]){ cb(MODEL_CACHE[url].clone(true)); return; }
  if(!window.GLTFLoader){ ensureGltfLoader(() => loadModel(url, cb)); return; }
  _gltfLoader = _gltfLoader || new window.GLTFLoader();
  _gltfLoader.load(url, gltf => {
    const root = gltf.scene;
    root.traverse(o => { if(o.isMesh && o.material){
      o.material.envMapIntensity = 0.5;                   // el visor está iluminado para el aluminio: quemaría los muebles
      if(o.material.roughness != null) o.material.roughness = Math.min(1, o.material.roughness * 1.15 + 0.14);
      calmMat(o.material);                                // la habitación no puede tirar más que los cuadros
    }});
    MODEL_CACHE[url] = root;
    cb(root.clone(true));
  }, undefined, () => {});
}
/* Coloca un modelo: xCm/zCm en cm (x = centro, z = distancia a la pared), `back:true` = pegado a la pared,
   `yCm` = altura de apoyo (encima de un mueble), `rotY` = giro. Los modelos de Poly Haven vienen a TAMAÑO REAL,
   así que por defecto se respeta su medida; `widthCm` solo si hay que forzarla. */
function addModel(g, url, o){
  loadModel(url, root => {
    /* `tint`: repinta el mueble de un color liso. OJO: hay que QUITAR el mapa de color, porque
       en un modelo texturizado el color multiplica la textura y un cuero negro se queda negro
       hagas lo que hagas. A cambio se pierde el dibujo del material: solo vale para tapizados
       lisos, no para maderas. `tintKeep` deja fuera las partes que no se repintan (la madera). */
    /* `mat`: le pone al modelo un material NUESTRO. Los muebles de poly.pizza vienen sin
       textura (colores planos), así que aquí es donde dejan de parecer de videojuego. */
    if(o.mat){
      const m = matKit(o.mat);
      root.traverse(x => { if(x.isMesh) x.material = m; });
    }
    if(o.tint){
      const c = new THREE.Color(o.tint), keep = o.tintKeep || [];
      root.traverse(m => { if(m.isMesh && m.material){
        const nom = (m.material.name || '') + ' ' + (m.name || '');
        if(keep.some(k => nom.toLowerCase().includes(k))) return;
        m.material = m.material.clone();
        m.material.map = null;
        m.material.color = c.clone();
        if(m.material.roughness != null) m.material.roughness = Math.min(1, m.material.roughness * 0.6 + 0.55);
        m.material.needsUpdate = true;
      }});
    }
    const U = CM;
    root.updateMatrixWorld(true);                         // sin esto la caja sale mal (matrices sin actualizar) y la escala del mueble se va al garete
    const box = new THREE.Box3().setFromObject(root), size = new THREE.Vector3(); box.getSize(size);
    let k = 100*U;                                        // metros → unidades
    /* `widthCm` = el lado LARGO en horizontal, no el eje X: los muebles del kit vienen con
       orientaciones distintas y medir siempre en X hacía sofás de tres metros. */
    if(o.widthCm) k = (o.widthCm*U) / Math.max(size.x, size.z);
    root.scale.setScalar(k);
    let ry = o.rotY || 0;
    // si es más largo de fondo que de ancho, se gira un cuarto para que quede a lo ancho de la pared
    if(o.alinear !== false && size.z > size.x*1.25) ry += Math.PI/2;
    if(ry) root.rotation.y = ry;
    root.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(root), c = new THREE.Vector3(); b2.getCenter(c);
    root.position.x += (o.xCm||0)*U - c.x;
    root.position.y += (o.yCm||0)*U - b2.min.y;           // apoyado en el suelo (o a yCm, encima de un mueble)
    root.position.z += o.back ? -b2.min.z + (o.zCm||0)*U : (o.zCm||0)*U - c.z;
    g.add(root);
    dirty3D = true;
  });
}

/* ── HABITACIONES HORNEADAS (Blender, nov-2026) ────────────────────────────────────────────────
   Cada habitación se modela y se ilumina en Blender (blender/momenturies-rooms) y aquí llega como
   geometría + mapas de luz ya calculados (rebotes y sombras de verdad). La textura (madera, tela…) es
   una imagen aparte que comparten todas las habitaciones, así que sigue nítida aunque se acerque el zoom.
   Las luces del visor (pensadas para el aluminio) no les afectan: color = textura × luz horneada + reflejo.
   La luz de la pared también va a los cuadros (rooms/<id>/light.webp), con el mismo shader de siempre.
   Si algo no carga, se dibuja la escena antigua (sc.build). */
const BAKED_ROOMS = {
  'aparador-alto':{w:420,h:260,wall:'#e9e2d5',floor:'#b69c7b'},'aparador-consola':{w:400,h:255,wall:'#e6e1d8',floor:'#a58c6e'},'cocina':{w:600,h:276,wall:'#e9e4da',floor:'#c0a684'},'cocina-blanca':{w:600,h:282,wall:'#eeece7',floor:'#c0a684'},'cocina-esquina':{w:360,h:272,wall:'#efe9dd',floor:'#b49a78'},'cocina-galeria':{w:340,h:276,wall:'#2f4256',floor:'#bdbab4'},'cocina-marfil-3d':{w:470,h:270,wall:'#ddd5cb',floor:'#c8a684',get ry(){ const a = window.innerWidth / window.innerHeight; return a > .58 && a < 1.25 ? [-.15,.45] : [-.25,.45]; },get rx(){ return window.innerWidth < window.innerHeight * 1.25 ? [-.05,.08] : [-.05,.12]; },env:{min:[-4.7,0,-.3],max:[2.35,2.7,9],pos:[-.2,1.25,2.3]}},'cocina-marmol-negro-3d':{w:724,h:274,wall:'#a08d79',floor:'#8a6549',get ry(){ return pantallaAncha() ? [-.22,.42] : [-.22,.35]; },rx:[-.05,.12],env:{min:[-3.62,0,-0.02],max:[2.32,2.74,10],pos:[0,1.25,2.3]}},'cocina-retro-3d':{w:432,h:262,wall:'#c9b397',floor:'#b59c74',get ry(){ return pantallaAncha() ? [-.25,.25] : [-.15,.25]; },rx:[-.05,.12],env:{min:[-2.16,0,-0.02],max:[2.06,2.62,10],pos:[0,1.25,2.3]}},'cocina-country-verde-3d':{w:368,h:254,wall:'#d3c9ba',floor:'#8f6546',get ry(){ return pantallaAncha() ? [-.25,.25] : [-.15,.15]; },rx:[-.05,.12],env:{min:[-1.84,0,-0.02],max:[1.84,2.54,10],pos:[0,1.25,2.3]}},'comedor-rustico-3d':{w:444,h:286,wall:'#d2c3b1',floor:'#a9674a',ry:[-.36,.36],rx:[-.05,.12],env:{min:[-3.6,0,-0.3],max:[3.6,2.86,10],pos:[0,1.25,2.3]}},'comedor-midcentury-3d':{w:600,h:272,wall:'#cebdac',floor:'#9a7350',get ry(){ return pantallaAncha() ? [-.45,.25] : [-.35,.25]; },rx:[-.05,.12],env:{min:[-2.75,0,-0.02],max:[3,2.72,10],pos:[0,1.25,2.3]}},'recibidor-contemporaneo-3d':{w:640,h:260,wall:'#a99885',floor:'#baab9e',get ry(){ return pantallaAncha() ? [-.45,.25] : [-.35,.25]; },rx:[-.05,.12],env:{min:[-2.47,0,-0.02],max:[3.2,2.6,10],pos:[0,1.25,2.3]}},'recibidor-elegante-3d':{w:456,h:288,wall:'#cec2b4',floor:'#8a6a4c',get ry(){ return pantallaAncha() ? [-.25,.3] : [-.25,.25]; },rx:[-.05,.12],env:{min:[-2.28,0,-0.02],max:[2.26,2.88,10],pos:[0,1.25,2.3]}},'despacho-gaming-3d':{w:536,h:292,wall:'#b0a6a1',floor:'#a88d78',get ry(){ return pantallaAncha() ? [-.35,.28] : [-.25,.25]; },rx:[-.05,.12],env:{min:[-2.38,0,-0.02],max:[2.68,2.92,10],pos:[0,1.25,2.3]}},'despacho-nogal-3d':{w:492,h:288,wall:'#cbbaa6',floor:'#8a6a4e',get ry(){ return pantallaAncha() ? [-.35,.25] : [-.25,.25]; },rx:[-.05,.12],env:{min:[-2.12,0,-0.02],max:[2.46,2.88,10],pos:[0,1.25,2.3]}},'dormitorio-oscuro-3d':{w:472,h:266,wall:'#735d4b',floor:'#3a2013',get ry(){ return pantallaAncha() ? [-.25,.25] : [-.15,.25]; },rx:[-.05,.12],env:{min:[-2.36,0,-0.02],max:[2.32,2.66,10],pos:[0,1.25,2.3]}},'dormitorio-clasico-3d':{w:584,h:286,wall:'#c8bcad',floor:'#9a7247',ry:[-.35,.25],rx:[-.05,.12],env:{min:[-2.36,0,-0.02],max:[2.92,2.86,10],pos:[0,1.25,2.3]}},'dormitorio-boucle-3d':{w:600,h:270,wall:'#d0c3b3',floor:'#c39d74',ry:[-.35,.25],rx:[-.05,.12],env:{min:[-2.36,0,-0.02],max:[3,2.7,10],pos:[0,1.25,2.3]}},'cocina-negra':{w:600,h:280,wall:'#e7e4de',floor:'#b8b4ab'},'cocina-rincon':{w:360,h:268,wall:'#ebe5d8',floor:'#c7bfb0'},'cocina-terracota':{w:600,h:278,wall:'#eee6da',floor:'#d0c5b4'},'cocina-verde':{w:580,h:272,wall:'#ebe7dd',floor:'#c7bfb0'},'despacho-gamer':{w:560,h:288,wall:'#d9dade',floor:'#8e8a84'},'despacho-gris':{w:560,h:278,wall:'#e9eaea',floor:'#b3ada2'},'despacho-real':{w:560,h:274,wall:'#e9e4dd',floor:'#b39a7c'},'dormitorio':{w:660,h:292,wall:'#e5ded6',floor:'#c0a684'},'dormitorio-boutique':{w:640,h:294,wall:'#e9e1d6',floor:'#a98f70'},'dormitorio-doble':{w:680,h:296,wall:'#eae3d8',floor:'#c0a684'},'dormitorio-juvenil':{w:500,h:262,wall:'#dde2d8',floor:'#c0a684'},'dormitorio-nordico':{w:600,h:280,wall:'#f0eee8',floor:'#d5c6ad'},'escalera-blanca':{w:840,h:302,wall:'#f0ede6',floor:'#b39a78'},'escalera-galeria':{w:520,h:300,wall:'#eeeae1',floor:'#c7b08a'},'escalera-moderna':{w:640,h:296,wall:'#dfdbd5',floor:'#6d6a64'},'escritorio-blanco':{w:560,h:272,wall:'#e9eaea',floor:'#b3ada2'},'escritorio-nogal':{w:560,h:272,wall:'#dfe3d8',floor:'#a98f70'},'escritorio-roble':{w:560,h:272,wall:'#ede8df',floor:'#c0a684'},'estanteria-cima':{w:560,h:270,wall:'#ede7dc',floor:'#c0a684'},'estanteria-hueco':{w:560,h:270,wall:'#ebe4d7',floor:'#ae9273'},'estudio':{w:520,h:266,wall:'#ede8df',floor:'#c0a684'},'mesita-boutique':{w:560,h:270,wall:'#e9ddd1',floor:'#a98f70'},'mesita-nordica':{w:560,h:270,wall:'#f0eee8',floor:'#d5c6ad'},'nevera-acero':{w:420,h:270,wall:'#f2ede3',floor:'#c9a67c'},'nevera-azul':{w:420,h:270,wall:'#3d5a73',floor:'#c9a67c'},'nevera-empotrada':{w:420,h:270,wall:'#ece7dc',floor:'#b8b4ab'},'nevera-menta':{w:420,h:270,wall:'#f1ece2',floor:'#bdbab4'},'nevera-negra':{w:420,h:270,wall:'#efece5',floor:'#c7bfb0'},'nevera-rincon':{w:420,h:270,wall:'#efe7da',floor:'#b49a78'},'nevera-roja':{w:420,h:270,wall:'#efe7da',floor:'#ad6a4a'},'pasillo':{w:372,h:314,wall:'#eeeae2',floor:'#ae9273'},'rincon':{w:540,h:288,wall:'#ebe5dc',floor:'#c0a684',ry:[-.32,.85]},'salon-butacas':{w:600,h:284,wall:'#eee6d8',floor:'#b49a78'},'salon-moderno-gris':{w:640,h:296,wall:'#e4e3e0',floor:'#ab8f70'},'salon-real':{w:640,h:286,wall:'#ebe6dd',floor:'#c0a684'},'salon-sofa':{w:800,h:300,wall:'#ebe5da',floor:'#c0a684'},'terraza-abierta':{w:480,h:268,wall:'#ece2cd',floor:'#a9673f',ry:[-.32,.85]},'terraza-cristal':{w:480,h:280,wall:'#ece4d5',floor:'#c9bda8',ry:[-.32,.85]},'terraza-jardin':{w:490,h:300,wall:'#eee8d8',floor:'#b2997a',ry:[-.32,.85]},'terraza-urbana':{w:480,h:282,wall:'#d9d7d2',floor:'#9e9b93',ry:[-.32,.85]}
};
const BAKED_V = '2207a4a4';
const _bakedTex = {};
function bakedTexture(url){
  if(_bakedTex[url]) return _bakedTex[url];
  let ok, ko; const ready = new Promise((a, b) => { ok = a; ko = b; });
  const t = new THREE.TextureLoader().load(url, () => { dirty3D = true; ok(); }, undefined, ko);
  t.userData.ready = ready;
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAXANI; t.flipY = false;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return _bakedTex[url] = t;
}
/* Lo que refleja lo brillante (metal, cristal, barniz): una habitación clara con ventanas, pintada a mano */
let _bakedEnv = null;
function bakedEnv(){
  if(_bakedEnv) return _bakedEnv;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#fbfaf6'); g.addColorStop(.48, '#d9d6cf'); g.addColorStop(.52, '#8f8a80'); g.addColorStop(1, '#6e675c');
  x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.fillStyle = '#ffffff';
  [[10, 26, 38, 44], [60, 26, 38, 44], [176, 22, 56, 50]].forEach(r => x.fillRect(r[0], r[1], r[2], r[3]));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  return _bakedEnv = t;
}
const BAKED_VERT = `
  varying vec2 vU0, vU1; varying vec3 vN, vP;
  void main(){ vU0 = uv; vU1 = uv1; vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz;
    vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
const BAKED_FRAG = `
  uniform sampler2D map, lm, env; uniform float envCaja; uniform mat4 envInv; uniform vec3 envMin, envMax, envPos; uniform vec3 color; uniform float rough, metal, spec, alpha, useMap, useLm;
  varying vec2 vU0, vU1; varying vec3 vN, vP;
  float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    vec3 a = color; if(useMap > .5) a *= texture2D(map, vU0).rgb * 2.0;
    vec3 L = useLm > .5 ? texture2D(lm, vU1).rgb * 4.0 : vec3(1.0);
    vec3 V = normalize(cameraPosition - vP), N = normalize(vN); if(dot(N, V) < 0.0) N = -N;
    vec3 R = reflect(-V, N);
    vec2 e = vec2(atan(R.z, R.x) / 6.28318 + .5, acos(clamp(R.y, -1., 1.)) / 3.14159);
    vec3 E = texture2D(env, vec2(e.x, 1. - e.y), rough * 7.0).rgb;
    if(envCaja > .5){ /* refleja la habitación de verdad (panorámica de Blender), corregida por la posición en la sala */
    vec3 P = (envInv * vec4(vP, 1.)).xyz, D = normalize(mat3(envInv) * R), t = max((envMin - P)/D, (envMax - P)/D);
    vec3 Q = normalize(P + D * max(0., min(min(t.x, t.y), t.z)) - envPos);
    E = textureLod(env, vec2(atan(Q.z, Q.x)/6.28318 + .5, acos(clamp(Q.y, -1., 1.))/3.14159), rough * 7.).rgb * 4.; }
  float lum = dot(L, vec3(.33)), occ = clamp(lum * 1.3, 0., 1.);
    float nv = clamp(dot(N, V), 0., 1.), gl = (1. - rough) * (1. - rough);
    vec3 F0 = mix(vec3(.08 * spec), a, metal);
    vec3 F = F0 + (max(vec3(gl), F0) - F0) * pow(1. - nv, 5.);
    vec3 col = a * (1. - metal) * L + E * F * occ * (metal > .5 ? max(.45, lum) : 1.);
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (rnd(gl_FragCoord.xy) - .5) / 255.;       /* sin bandas en los degradados de pared */
  }`;
const ENV_INV = new THREE.Matrix4(), v3 = a => new THREE.Vector3(...(a || [0, 0, 0]));
function bakedMat(m, base, lmg, caja){
  const u = m.userData || {}, c = u.c || [1, 1, 1];
  if(u.unlit) return new THREE.MeshBasicMaterial({ map: bakedTexture('rooms/tex/' + u.map + '.webp?v=' + BAKED_V), toneMapped:false, side:THREE.DoubleSide, fog:false });
  const hasLm = lmg !== 'glass', a = u.alpha == null ? 1 : u.alpha;
  return new THREE.ShaderMaterial({
    vertexShader: BAKED_VERT, fragmentShader: BAKED_FRAG, side: (u.ds || !hasLm) ? THREE.DoubleSide : THREE.FrontSide,
    transparent: a < 1, depthWrite: !(a < 1),
    uniforms: {
      map: { value: u.map ? bakedTexture('rooms/tex/' + u.map + '.webp?v=' + BAKED_V) : null }, useMap: { value: u.map ? 1 : 0 },
      lm: { value: hasLm ? bakedTexture(base + 'lm_' + lmg + '.webp?v=' + BAKED_V) : null }, useLm: { value: hasLm ? 1 : 0 },
      env: { value: caja ? bakedTexture(base + 'env.webp?v=' + BAKED_V) : bakedEnv() }, envCaja: { value: caja ? 1 : 0 }, envInv: { value: ENV_INV },
      envMin: { value: v3(caja && caja.min) }, envMax: { value: v3(caja && caja.max) }, envPos: { value: v3(caja && caja.pos) }, color: { value: new THREE.Color(c[0], c[1], c[2]) },
      rough: { value: u.rough == null ? .6 : u.rough }, metal: { value: u.metal || 0 }, spec: { value: u.spec == null ? .5 : u.spec }, alpha: { value: a }
    }
  });
}
/* Alto real de los muebles según x (franjas de 5 cm, de -400 a 400), para que los cuadros nunca queden
   detrás. Las plantas, las lámparas de techo y lo que no es mueble no cuentan. */
const NO_TAPA = /^(hoja|tallo|rama|flor|espiga|suculenta|cuerda|opal|difusor)/;
function medirMuebles(root, meshes, U){
  const t = new Float32Array(160), v = new THREE.Vector3();
  root.updateMatrixWorld(true);
  meshes.forEach(o => {
    const u = o.material.userData || {};
    if(u.lmg !== 'furn' || NO_TAPA.test(o.material.name || '')) return;
    const p = o.geometry.attributes.position;
    for(let i = 0; i < p.count; i++){
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      const k = Math.floor((v.x/U + 400)/5);
      if(k >= 0 && k < 160 && v.y/U > t[k]) t[k] = v.y/U;
    }
  });
  return t;
}
/* Altura del mueble que queda debajo de la composición (de anchoCm + 15 cm a cada lado).
   Con habitación aún sin cargar, o sin medir, vale lo declarado en la escena. */
function muebleBajo(sc, anchoCm){
  const g = sceneGroups[sc.id], t = g && g.userData.alturas;
  if(!t || sc.restCm != null || sc.verCm) return sc.furnCm;
  const m = anchoCm/2 + 15; let top = 0;
  for(let k = Math.max(0, Math.floor((400-m)/5)); k <= Math.min(159, Math.floor((400+m)/5)); k++) top = Math.max(top, t[k]);
  return Math.max(sc.furnCm, Math.ceil(top));
}
/* Cuántos cm hay del suelo al borde de abajo: encima del mueble, sin pasar de 165 cm (salvo que el
   mueble declarado ya pida más) y sin chocar con el techo. */
function alturaCuadros(sc, compHcm, anchoCm){
  const base = sc.furnCm + sc.gapCm, techo = (BAKED_ROOMS[sc.id] ? BAKED_ROOMS[sc.id].h : 280) - compHcm - 10;
  return Math.max(Math.min(base, techo), Math.min(muebleBajo(sc, anchoCm) + sc.gapCm, Math.max(base, 165), techo));
}
function buildBakedRoom(g, sc, U){
  const info = BAKED_ROOMS[sc.id];
  /* mientras llega: pared y suelo con su color, para que no se vea un hueco */
  buildShell(g, U, { wall1:info.wall, wall2:info.wall, floor1:info.floor, floor2:info.floor, side:info.wall, skirt:info.wall });
  const base = 'rooms/' + sc.id + '/';
  const fail = () => {
    while(g.children.length) g.remove(g.children[0]);
    Object.assign(ROOM_BOX, ROOM_BOX_DEF, sc.caja || {}); sc.build(g, U); Object.assign(ROOM_BOX, ROOM_BOX_DEF);
    dirty3D = true; if(g.visible) layout();
  };
  const go = () => {
    _gltfLoader = _gltfLoader || new window.GLTFLoader();
    _gltfLoader.load(base + 'room.glb?v=' + BAKED_V, gltf => {
      const root = gltf.scene, meshes = [];
      root.traverse(o => { if(o.isMesh) meshes.push(o); });
      root.scale.setScalar(100*U);                         // el glb viene en metros
      g.userData.alturas = medirMuebles(root, meshes, U);
      meshes.forEach(o => {
        const u = o.material.userData || {};
        o.userData.noApoyo = !u.rest;                      // solo la tapa del mueble cuenta para apoyar el Sobremesa
        o.material = bakedMat(o.material, base, u.lmg, info.env);
        if(info.env) o.onBeforeRender = () => { ENV_INV.copy(root.matrixWorld).invert(); };
        o.frustumCulled = false;
      });
      const tex = [];
      meshes.forEach(o => { const m = o.material, un = m.uniforms;
        (un ? [un.map.value, un.lm.value] : [m.map]).forEach(t => { if(t && t.userData.ready) tex.push(t.userData.ready); }); });
      Promise.all(tex).then(() => {
      while(g.children.length) g.remove(g.children[0]);
      g.add(root);
      const ref = new THREE.Object3D();                    // la pared, para situar el mapa de luz de los cuadros
      ref.position.set(0, info.h/2*U, 0); ref.scale.set(info.w*U, info.h*U, 1); g.add(ref);
      g.userData.wall = ref;
      const lt = new THREE.TextureLoader().load(base + 'light.webp?v=' + BAKED_V, () => { dirty3D = true; });
      lt.colorSpace = THREE.NoColorSpace; lt.generateMipmaps = false; lt.minFilter = THREE.LinearFilter;
      g.userData.lightTex = lt;
      if(g.visible){ LIGHT_U.uLightTex.value = lt; lightRef = ref; layout(); }
      dirty3D = true;
      }, fail);
    }, undefined, fail);
  };
  if(window.GLTFLoader) go(); else ensureGltfLoader(go);
}

const findScene = id => SCENES.find(s => s.id === id) || SCENES[0];
function getScene(id){
  const sc = findScene(id);
  if(!sceneGroups[sc.id]){
    const g = new THREE.Group();
    Object.assign(ROOM_BOX, ROOM_BOX_DEF, sc.caja || {});   // la caja de ESTA escena
    if(BAKED_ROOMS[sc.id]) buildBakedRoom(g, sc, CM); else sc.build(g, CM);
    Object.assign(ROOM_BOX, ROOM_BOX_DEF);
    g.visible = false;
    group.add(g);
    sceneGroups[sc.id] = g;
  }
  return sceneGroups[sc.id];
}

/* coloca la escena: el suelo queda a (gap + mueble) cm por debajo del borde inferior de la
   composición, y la cara de la pared justo detrás de los cuadros */
function placeRoom(compH){
  const R = ROOM_CFG;
  if(R.mode === 'none'){
    Object.values(sceneGroups).forEach(g => g.visible = false);
    if(photoMesh){ photoMesh.visible = false; fgMesh.visible = false; photoMesh.userData.key = null; }
    LIGHT_U.uLightOn.value = 0; lightRef = null;
    POSTERS.forEach(p => { if(p.shadow) p.shadow.visible = false; });
    return;
  }
  if(R.mode === 'photo' && ROOM){
    if(!WALL) POSTERS.forEach(p => { if(p.shadow) p.shadow.visible = false; });
    Object.values(sceneGroups).forEach(g => g.visible = false);
    placePhotoRoom(compH);
    return;
  }
  if(photoMesh){ photoMesh.visible = false; fgMesh.visible = false; photoMesh.userData.key = null; }
  const sc = findScene(R.scene);
  Object.entries(sceneGroups).forEach(([id, g]) => { if(id !== sc.id) g.visible = false; });
  const g = getScene(sc.id);
  /* restCm = altura REAL de la superficie donde se apoya (solo en las escenas del Sobremesa);
     en el resto furnCm hace las dos cosas (altura del mueble Y cuánto se ve en el encuadre,
     ver layout()) porque ahí el cuadro se CUELGA por encima, no se apoya. */
  /* restZCm (2-oct-2026): a cuántos cm de la pared queda el centro de la superficie donde se apoya
     el Sobremesa. La escena se retrasa eso para que el Sobremesa quede ENCIMA del mueble, en medio
     de la balda o la mesita, y no pegado a la pared a la altura del mueble. */
  /* Sobremesa: lo que hay entre el borde de abajo del póster y la superficie es SOLO la peana de
     bambú (lo que asoma por debajo del póster: BASE_H - BAMBU_SINK), sin gapCm; con gapCm la peana
     quedaba 1-4 cm en el aire. Los cuadros colgados siguen con su gapCm. */
  const below = sc.restCm != null ? (BASE_H - BAMBU_SINK) + sc.restCm*CM : alturaCuadros(sc, compH/CM, (COMP_U ? COMP_U.w : 0)/CM)*CM;
  const colgado = sc.restCm == null && !sc.verCm;       // cuadro en la pared: 1 cm entre su dorso y la pared (ahí van los imanes)
  g.position.set(0, -compH/2 - below, colgado ? -(PD/2 + 1*CM) : -0.22 - (sc.restZCm || 0)*CM);
  if(sc.verCm) g.position.y = -neveraCentro(sc, compH/CM)*CM;   // nevera: el centro de los imanes, a su altura
  if(sc.restCm != null){
    /* la primera vez el póster aún no está colocado en este punto de layout(): se repite en el
       fotograma siguiente y cuando han llegado los muebles descargados */
    const yBase = g.position.y; apoyarSobremesa(g);
    const otraVez = () => { if(!g.visible || findScene(ROOM_CFG.scene) !== sc) return; g.position.y = yBase; apoyarSobremesa(g); dirty3D = true; };
    requestAnimationFrame(otraVez); setTimeout(otraVez, 700);
  }
  g.visible = true;
  POSTERS.forEach(syncShadow);
  // los cuadros reciben la luz de ventana de la pared dibujada (mismo shader que con foto)
  LIGHT_U.uLightTex.value = g.userData.lightTex || wallLight(); LIGHT_U.uLightOn.value = 1;
  lightRef = g.userData.wall || null;
}

/* 15-oct · La altura de la peana salía de una fórmula (restCm + lo que asoma la peana) que no contaba
   la inclinación del póster ni el canto redondeado de las tapas: la peana se metía 5-6 mm dentro de la
   balda o la mesita, más cuanto más grande el Sobremesa. Ahora se mide: la base de la peana en reposo
   (sin la animación de entrada) y la cara de arriba de lo que tiene justo debajo, y la escena se mueve
   lo que haga falta para que se toquen. */
function apoyarSobremesa(g){
  const p = POSTERS.find(q => q.ptype === 'madera' && q.bamboo); if(!p) return;
  const bg = p.bambooGroup, y0 = bg.position.y;
  bg.position.y = 0;                                   // en reposo, no a mitad de la animación
  /* todo se mide en el sistema del grupo (la habitación), no en el de la pantalla: el visor inclina y
     gira el grupo y entonces «arriba» en pantalla no es «arriba» en la habitación */
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), M = new THREE.Matrix4();
  /* caja de una malla en el sistema del grupo, desde su geometría (pasar la caja de pantalla al grupo
     con el visor inclinado la inflaba varios cm) */
  const cajaEnGrupo = o => {
    if(!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    return o.geometry.boundingBox.clone().applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld));
  };
  const pb = cajaEnGrupo(p.bamboo);
  bg.position.y = y0;
  const s = 1, tol = 4*CM;
  let top = -Infinity;
  g.traverse(o => {
    if(!o.isMesh || o.userData.noApoyo) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if(m && m.transparent && m.depthWrite === false) return;          // sombras de contacto
    const b = cajaEnGrupo(o);
    const cx = (pb.min.x + pb.max.x)/2, cz = (pb.min.z + pb.max.z)/2;
    if(b.min.x > cx || b.max.x < cx || b.min.z > cz || b.max.z < cz) return;   // justo debajo del centro de la peana
    if(b.max.y > pb.min.y + tol || b.max.y < pb.min.y - tol) return;
    top = Math.max(top, b.max.y);
  });
  if(isFinite(top)) g.position.y += (pb.min.y - top) / s;
  bg.updateMatrixWorld(true);
}

/* sombra suave detrás de cada cuadro (solo se ve con pared) */
let shadowTex = null;
function getShadowTex(){
  if(shadowTex) return shadowTex;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.filter = 'blur(13px)'; x.fillStyle = 'rgba(0,0,0,.62)';
  x.beginPath(); x.roundRect(30, 30, 196, 196, 6); x.fill();
  shadowTex = new THREE.CanvasTexture(c);
  return shadowTex;
}
function syncShadow(p){
  if(!p.shadow){
    p.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map:getShadowTex(), transparent:true, opacity:.5, depthWrite:false, toneMapped:false }));
    p.shadow.renderOrder = -5;
    p.rig.add(p.shadow);
  }
  p.shadow.scale.set(baseW(p)*1.3, baseH(p)*1.3, 1);
  const sc_ = ROOM_CFG.mode === 'geo' ? findScene(ROOM_CFG.scene) : null, colgado = !!sc_ && sc_.restCm == null && !sc_.verCm;
  /* colgado: la sombra cae SOBRE la pared, 1 cm por detrás y corrida: es lo que hace ver que no está pegado */
  if(colgado) p.shadow.position.set(.45*CM, -.8*CM, -(PD/2 + 1*CM) + .004); else p.shadow.position.set(0.04, -0.06, -0.12);
  p.shadow.visible = colgado || (!!WALL && ROOM_CFG.mode !== 'none');   // sin entorno no hay pared: la sombra sobraba
}

/* la talla de una pieza de conjunto: de FORMATS (cuadros) o, en los conjuntos de nevera (format 'iman'), del Imán */
function pieceSize(pc){
  const list = pc.format === 'iman' ? PRODUCTS.nevera.sizes : (FORMATS[pc.format] || {sizes:[]}).sizes;
  return list.find(x => x.k === pc.size);
}
function wallGross(w){
  return w.pieces.reduce((s, pc) => { const sz = pieceSize(pc); return s + (sz ? sz.price : 0); }, 0);
}
/* El precio que se enseña de un conjunto YA lleva el descuento por cantidad (PACK_TIERS),
   igual que en la portada, en paredes.html y en pared2d. Si aquí saliera el bruto, el
   cliente vería un precio en el selector y otro distinto en el carrito. */
function wallPct(w){ const t = PACK_TIERS.find(t => w.pieces.length >= t.n); return t ? t.pct : 0; }
function wallPrice(w){ return Math.round(wallGross(w) * (100 - wallPct(w))) / 100; }
/* un conjunto solo se puede elegir si TODAS sus tallas tienen existencias */
function wallInStock(w){ return w.pieces.every(pc => inStock(pieceSize(pc))); }
/* ── TAMAÑO DEL CONJUNTO ── (la geometría la calcula paredes.js: MOMENTURIES_wallAt)
   Un conjunto de una sola talla se puede pedir en las demás tallas de su formato. WALL es
   entonces esa versión: mismo id y nombre, con .vk (talla) y .base (el original). */
const wallAt = window.MOMENTURIES_wallAt || (w => w);
const wallSizeKeys = window.MOMENTURIES_wallSizeKeys || (() => []);
const HUECOS = window.MOMENTURIES_HUECOS || [];
const huecoOf = window.MOMENTURIES_huecoOf || (() => '');
function wallKOf(w){ return w.mixta ? '' : w.vk || w.pieces[0].size; }   // 24-dic · mixta: ninguna talla marcada
/* 4-nov: conjunto que mezcla tallas: no se cambia el formato, todos suben o bajan a la vez y la figura se mantiene */
function wallMixed(w){ return !!w && !w.fridge && !w.mixta && !wallSizeKeys(w).length; }
function wallScales(w){ return (window.MOMENTURIES_wallSteps ? window.MOMENTURIES_wallSteps(w) : []).map(d => d ? wallAt(w, (d > 0 ? '+' : '') + d) : (w.base || w)); }
const wallCm = w => cm(w.width) + '×' + cm(w.height);
function wallSizes(w){ if(w.mixta) return w.origen ? wallSizes(w.origen) : []; return w.fridge ? [] : wallSizeKeys(w).map(k => wallAt(w, k)); }     // [] si mezcla tallas (o es de nevera)
function wallPieceDims(w){ const d = FORMATS[w.pieces[0].format].sizes.find(s => s.k === wallKOf(w)).d; return cm(d[0]) + ' × ' + cm(d[1]); }
/* la talla pedida (o la suya) si hay existencias, y si no la más cercana que tenga · qué versión
   se enseña en cada hueco. Las dos viven en paredes.js; aquí mandan las existencias de FORMATS. */
function wallPick(w, k){ return window.MOMENTURIES_wallPick ? window.MOMENTURIES_wallPick(w, k, wallInStock) : (w.base || w); }
function wallForHueco(w, h){ return window.MOMENTURIES_wallForHueco ? window.MOMENTURIES_wallForHueco(w, h, wallInStock) : w; }
function setWallSize(k){
  if(!WALL || wallKOf(WALL) === k) return;
  const v = wallAt(WALL.mixta && WALL.origen ? WALL.origen : WALL, k);
  if(!wallInStock(v)) return;
  applyWall(v, {quiet:true, keepRoom:true, sizeChange:true});
  toast((wallMixed(v) ? 'Todos los cuadros cambian a la vez. ' : 'Cuadros de ' + wallPieceDims(v) + ' cm. ') + 'El conjunto ocupa ' + cm(v.width) + ' × ' + cm(v.height) + ' cm');
}
const wallSoldOutTag = '<em class="wall-soldout"><span class="es">Sin existencias</span><span class="en">Out of stock</span></em>';

/* miniatura SVG de una pared: la dibuja paredes.js (compartida con paredes.html y la landing) */
const wallSVG = window.MOMENTURIES_wallSVG || function(){ return ''; };

function clearPosterPhoto(i){
  const p = POSTERS[i]; if(!p) return;
  _userEdited = true;
  p.srcImg = null; p.file = null; p.pendingImg = false; p.crop = {scale:1, fx:0, fy:0, cx:0.5, cy:0.5};
  applyFrontTexture(i);
  p.thumb = null;
  closePanel(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar();
  dirty3D = true;
}

function disposePoster(i){
  const p = POSTERS[i];
  group.remove(p.rig);
  POSTERS.splice(i, 1);
}

/* 16-oct-2026 · Cada foto al hueco de su forma. Antes, al elegir un conjunto, las fotos iban por orden a los
   huecos: una foto vertical (p. ej. el cielo de estrellas) podía caer en un hueco horizontal y quedar recortada.
   Ahora se reparte por parecido de proporción (vertical con vertical, horizontal con horizontal, la cuadrada
   donde menos se recorte). Lo mismo al subir fotos con un conjunto puesto (moveToFittingSlot). */
function applyPieceTo(p, pc){
  if(pc.format === 'iman'){                // conjunto de nevera: cada hueco es un imán XS o S
    p.ptype = 'nevera'; p.mount = PRODUCTS.nevera.hanger;
    applyProductSize(p, pieceSize(pc) || PRODUCTS.nevera.sizes[0]);
    const o = pc.orient === 'h' ? 'landscape' : 'portrait';
    if(p.orient !== o) setOrientation(p, o); else applyMountVisual(p);
    return;
  }
  p.ptype = 'metal';
  if(!PRODUCTS.metal.mounts.includes(p.mount)) p.mount = PRODUCTS.metal.hanger;
  applyProductSize(p, FORMATS[pc.format].sizes.find(s => s.k === pc.size) || defSizeOf(PRODUCTS.metal, pc.format), pc.format);
  const o = pc.orient === 'h' ? 'landscape' : 'portrait';
  if(p.orient !== o) setOrientation(p, o); else applyMountVisual(p);
}
function photoRatio(p){ const im = p && p.srcImg; return im && im.naturalWidth ? im.naturalWidth / im.naturalHeight : 0; }
function pieceRatio(pc){   // ancho/alto del hueco
  const sz = pieceSize(pc) || (pc.format === 'iman' ? PRODUCTS.nevera.sizes[0] : null);
  const r = sz ? sz.d[0] / sz.d[1] : FORMATS[pc.format].ratio;   // el clásico S es 2:3 y el resto ~1:1,41
  return pc.orient === 'h' ? 1 / r : r;
}
function fitCost(ph, pc){ return ph ? Math.abs(Math.log(ph) - Math.log(pieceRatio(pc))) : 0; }
function matchPhotosToPieces(w){
  const n = w.pieces.length;
  if(!POSTERS.some(p => p.srcImg)) return;
  const slotOf = POSTERS.map(() => -1), taken = w.pieces.map(() => false), pairs = [];
  POSTERS.forEach((p, i) => { if(p.srcImg) w.pieces.forEach((pc, k) => pairs.push([fitCost(photoRatio(p), pc), i, k])); });
  // el par más parecido primero; a igualdad, se respeta el orden de las fotos y de los huecos
  pairs.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  pairs.forEach(([, i, k]) => { if(slotOf[i] < 0 && !taken[k]){ slotOf[i] = k; taken[k] = true; } });
  let free = 0;
  POSTERS.forEach((p, i) => { if(slotOf[i] >= 0) return; while(free < n && taken[free]) free++; if(free < n){ slotOf[i] = free; taken[free] = true; } });
  const sel = POSTERS[selected], next = new Array(n);
  POSTERS.forEach((p, i) => { next[slotOf[i]] = p; });
  POSTERS.splice(0, POSTERS.length, ...next);
  selected = Math.max(0, POSTERS.indexOf(sel));
}
/* foto recién subida en un hueco que no le va: si hay otro hueco vacío con su forma, se cambia allí */
function moveToFittingSlot(p){
  if(!WALL) return false;
  const pcs = WALL.pieces, i = POSTERS.indexOf(p); if(i < 0 || !pcs[i]) return false;
  const ph = photoRatio(p); let best = i, bc = fitCost(ph, pcs[i]);
  POSTERS.forEach((q, j) => {
    if(j === i || !pcs[j] || q.srcImg || q.pendingImg) return;
    const c = fitCost(ph, pcs[j]); if(c < bc - 0.05){ bc = c; best = j; }
  });
  if(best === i) return false;
  const q = POSTERS[best];
  POSTERS[best] = p; POSTERS[i] = q;
  applyPieceTo(p, pcs[best]); applyPieceTo(q, pcs[i]);
  if(selected === i) selected = best; else if(selected === best) selected = i;
  layout(); renderThumbs(); applySelection(); dirty3D = true;
  return true;
}

function applyWall(w, opts){
  opts = opts || {};
  if(!w) return;
  ROOM_LEJOS = 0;
  if(!wallInStock(w)){ toast('La pared «' + w.name + '» no tiene existencias ahora mismo'); return; }
  WALL_PREV_N = WALL && WALL.fridge ? POSTERS.length : 0;
  WALL = w;
  _userEdited = true;
  mmEv('conjunto', w.id + ' ' + w.name + (w.vk ? ' ' + w.vk : ''));
  const n = w.pieces.length;
  // sobran cuadros: se van primero los vacíos, y si no queda otra, los últimos
  /* 13-nov · las fotos que no caben no se pierden: se apartan (FOTOS_FUERA) y vuelven al elegir un conjunto más
     grande o al quitar el conjunto. Antes, 4 fotos + conjunto de 3 + quitarlo = 1 sola foto. */
  while(POSTERS.length > n){
    let i = POSTERS.findIndex(p => !p.srcImg && !p.pendingImg);
    if(i < 0){ i = POSTERS.length - 1; FOTOS_FUERA.push(POSTERS[i]); }
    disposePoster(i);
  }
  while(POSTERS.length < n){ if(!volverFoto()) createPoster(); }
  if(FOTOS_FUERA.length && !opts.quiet) setTimeout(() => toast(FOTOS_FUERA.length + (FOTOS_FUERA.length === 1 ? ' foto no cabe' : ' fotos no caben') + ' en este conjunto: las guardamos por si eliges otro o lo quitas'), 1800);
  /* al añadir un conjunto a la nevera, los imanes que ya había se quedan en su sitio (van primero) */
  if(!opts.keepOrder) matchPhotosToPieces(w);   // cada foto al hueco de su forma (vertical con vertical…)
  const nuevos = w.fridge && !_restoring ? (opts.keepOrder && WALL_PREV_N ? WALL_PREV_N : 0) : -1;
  // cada hueco impone producto (cuadro de pared), talla y orientación
  w.pieces.forEach((pc, i) => applyPieceTo(POSTERS[i], pc));
  if(selected >= n) selected = n - 1;
  /* el entorno: la foto 2D que mejor le va a este conjunto, salvo que el cliente ya haya elegido
     uno (y le quepa). Antes se ponía directamente el salón 3D. */
  /* al cambiar solo la talla, la habitación se queda mientras el conjunto quepa (aunque una S quede pequeña en ella:
     es justo lo que se quiere ver) */
  const keep = (ROOM_BY_USER || opts.keepRoom) && !(ROOM_CFG.mode === 'photo' && ROOM && !ROOM.custom && !(opts.sizeChange ? roomFits(ROOM, w) : roomOk(ROOM, w)));
  NEVERA_PAN = 0;
  if(w.fridge){
    /* los imanes, siempre en una nevera (la que hubiera puesta, o la menta) */
    if(!(ROOM_CFG.mode === 'geo' && NEVERA_SCENES.test(ROOM_CFG.scene))) setScene('nevera-negra');
  } else if(!keep){
    /* si el cliente había elegido la habitación, primero la otra foto de esa misma (la cercana) */
    const alt = (ROOM_BY_USER || opts.keepRoom) && ROOM_CFG.mode === 'photo' && ROOM && !ROOM.custom ? roomFor(ROOM, w) : null;
    const r = alt || roomForAllSizes(w) || bestRoomFor(w); if(r) setRoom(r);
  }
  editorRootEl.classList.add('ed-wall');
  wallPreferN = 0; syncSuggest();
  flipToFace(0); tRx = 0;                 // la pared se ve de frente
  closePanel();
  layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar();
  if(!ROOM_BY_USER && !w.fridge) arreglarEncuadre(w);
  if(nuevos >= 0) dropMagnets(nuevos);
  const hint = document.getElementById('pvHint');
  if(hint) hint.innerHTML = w.fridge
    ? '<span class="es">Toca un imán para poner tu foto · arrastra a los lados para girar la nevera</span><span class="en">Tap a magnet to add your photo · drag sideways to turn the fridge</span>'
    : ROOM_CFG.mode === 'photo'
    ? '<span class="es">Toca un cuadro para poner tu foto · arrastra para verlos en 3D</span><span class="en">Tap a print to add your photo · drag to see them in 3D</span>'
    : '<span class="es">Toca un cuadro para poner tu foto · arrastra para girar la pared</span><span class="en">Tap a print to add your photo · drag to rotate the wall</span>';
  dirty3D = true;
  if(!opts.quiet){
    const b = document.getElementById('btnSample'); if(b) b.hidden = true;
    toast(w.fridge ? '«' + w.name + '» · ' + n + (n === 1 ? ' imán' : ' imanes') + '. Toca cada uno para poner tu foto'
                   : 'Pared «' + w.name + '» · ' + n + ' cuadros. Toca cada uno para poner tu foto');
  }
}

/* ── ENTORNO AUTOMÁTICO AL ELEGIR CONJUNTO ──
   Se busca la foto en la que el conjunto se vea bien: que quepa en la pared libre de la foto
   (`free`, encima de su línea de apoyo `anchorBottomY`) y que ocupe más o menos un tercio del
   ancho de la foto. Así los conjuntos grandes caen en fotos tomadas desde lejos y los pequeños
   en fotos más cercanas, donde no salen diminutos. Solo fotos de la orientación de la pantalla
   (vertical en móvil, horizontal en PC). */
let ROOM_BY_USER = false;   // el cliente eligió entorno (selector, ?entorno= o su propia pared)
const ROOM_FILL = 0.33;
/* dónde se cuelgan fotos de verdad: primero salón, aparador, comedor y dormitorio */
const ROOM_CAT_PEN = { salon:0, aparador:0, comedor:.05, dormitorio:.1, despacho:.35, cocina:.35, terraza:.4, escalera:.45 };
function roomFit(r, w){
  if(!r.free || !r.pxPerCm) return null;
  const cw = w.width * r.pxPerCm, ch = w.height * r.pxPerCm;
  const fw = r.free[2] - r.free[0], fh = (r.anchorBottomY || r.free[3]) - r.free[1];
  return { fits: cw <= fw*0.92 && ch <= fh*0.95, fill: cw / r.w, fillH: ch / r.h };
}
function roomFits(r, w){ const f = roomFit(r, w); return !f || f.fits; }
/* 11-oct · Un conjunto pequeño en una foto tomada desde lejos (se ven 5 m de pared) salía enano.
   Con conjunto el visor se acerca a la foto hasta ROOM_ZOOM_MAX (layout), y aun así una foto
   solo vale si el conjunto ocupa al menos ROOM_MIN_FILL de su ancho: con el acercamiento queda
   en torno a una cuarta parte de lo que se ve. Cada habitación tiene una foto de lejos y otra
   cercana (la vertical): si la de la pantalla no vale, se usa la otra. */
/* 14-oct · con las fotos HD el visor puede acercarse más sin que se vea borroso: 1,6 → 2,4, y el conjunto
   ocupa más (40/28% → 48/34%) */
const ROOM_MIN_FILL = 0.16, ROOM_ZOOM_MAX = 2.4;
/* ancho que ocupa el conjunto en el visor: 40% hasta 60 cm de ancho, bajando hasta 28% a partir de 150 cm */
const ROOM_FILL_SMALL = 0.48, ROOM_FILL_BIG = 0.34;
function roomOk(r, w){
  if(!w || r.custom) return true;
  /* 16-oct: un conjunto estrecho y alto (una columna de tres) nunca ocupa mucho de ancho: cuenta también el alto */
  const f = roomFit(r, w); return !f || (f.fits && Math.max(f.fill, f.fillH*0.7) >= minFillFor(w));
}
/* Los conjuntos más pequeños (dos o tres cuadros de 12×16) casi no llegan al mínimo en ninguna foto,
   porque las que hay están hechas desde lejos. Para que el selector nunca se quede vacío, si con el
   mínimo normal le quedarían menos de 6 habitaciones se rebaja para ese conjunto. */
const _minFill = {};
function minFillFor(w){
  const key = w.id + '@' + (w.vk || '') + ':' + w.width;
  if(_minFill[key] != null) return _minFill[key];
  const vistos = {}; let n = 0;
  PHOTO_ROOMS.forEach(r => {
    const g = r.group || r.id; if(vistos[g]) return;
    const f = roomFit(r, w);
    if(f && f.fits && Math.max(f.fill, f.fillH*0.7) >= ROOM_MIN_FILL){ vistos[g] = true; n++; }
  });
  return (_minFill[key] = n >= 6 ? ROOM_MIN_FILL : ROOM_MIN_FILL*0.6);
}
/* la foto de la habitación de r en la que el conjunto w se ve bien: la de la orientación de la
   pantalla si puede ser, si no la otra. null = en esa habitación no queda bien. */
function roomFor(r, w){
  const g = r.group || r.id, want = isMobileView() ? 'v' : 'h';
  const par = PHOTO_ROOMS.filter(x => (x.group || x.id) === g)
    .sort((a, b) => (a.orient === want ? 0 : 1) - (b.orient === want ? 0 : 1));
  return par.find(x => roomOk(x, w)) || null;
}
function bestRoomFor(w, ranked){
  const want = isMobileView() ? 'v' : 'h';
  const vistos = {}, cands = [];
  PHOTO_ROOMS.forEach(r => {          // una por grupo: la de la pantalla, o la que le vaya al conjunto
    const g = r.group || r.id; if(vistos[g]) return; vistos[g] = true;
    const par = PHOTO_ROOMS.filter(x => (x.group || x.id) === g);
    cands.push(roomFor(r, w) || par.find(x => x.orient === want) || par[0]);
  });
  const scored = [];
  cands.forEach(r => {
    const f = roomFit(r, w); if(!f) return;
    const pen = ROOM_CAT_PEN[r.cat || 'salon'] ?? .3, gamer = /gaming|gamer/.test(r.id) ? 1 : 0;
    const otra = r.orient && r.orient !== want ? .15 : 0;   // la foto de la otra orientación, solo si hace falta
    scored.push({ r, score: Math.abs(Math.log(f.fill / ROOM_FILL)) + pen + gamer + otra + (f.fits ? 0 : 10) + (roomOk(r, w) ? 0 : 5) });
  });
  if(!scored.length) return null;
  scored.sort((a, b) => a.score - b.score);
  if(ranked) return scored.map(x => x.r);
  /* entre las que quedan casi igual de bien, una fija por conjunto: así no caen todos en la misma */
  const near = scored.filter(x => x.score <= scored[0].score + .12);
  let h = 0; for(const c of w.id) h = (h*31 + c.charCodeAt(0)) >>> 0;
  return near[h % near.length].r;
}
/* Si en la habitación que tocaba el conjunto no entra entero sin alejarse de más (layout lo marca
   en FIT.apurado), se van probando las siguientes hasta dar con una donde quede bien. Solo
   cuando la habitación la ha puesto el editor: la que elige el cliente se respeta. */
/* 30-oct · un conjunto que se puede pedir en varias tallas va a la habitación que le toca a la más grande: si no,
   al cambiar de talla se saltaba a otra foto (más de lejos) y el conjunto se veía igual de grande */
function wallBiggest(w){
  const vs = wallSizes(w).filter(wallInStock);
  return vs.length < 2 ? null : vs.reduce((m, v) => v.width*v.height > m.width*m.height ? v : m);
}
function roomForAllSizes(w){ const big = wallBiggest(w); return big ? bestRoomFor(big) : null; }
function arreglarEncuadre(w){
  if(!FIT || !FIT.apurado || ROOM_CFG.mode !== 'photo' || !ROOM || ROOM.custom) return;
  const big = wallBiggest(w), cabeTodo = r => !big || roomFits(r, big) ? 0 : 1;
  const primera = ROOM, lista = (bestRoomFor(w, true) || []).filter(r => r !== primera && roomOk(r, w))
    .sort((a, b) => cabeTodo(a) - cabeTodo(b)).slice(0, 10);
  for(const r of lista){ setRoom(r); if(FIT && !FIT.apurado) return; }
  setRoom(primera);
}

/* vuelve a la pared libre (rejilla automática); los cuadros y sus fotos se quedan */
/* 13-nov · fotos apartadas por un conjunto más pequeño (ver applyWall) */
const FOTOS_FUERA = [];
function volverFoto(){
  const p = FOTOS_FUERA.shift(); if(!p) return null;
  group.add(p.rig); POSTERS.push(p);
  return p;
}
function clearWall(){
  if(!WALL) return;
  /* 24-oct · nevera: al quitar el conjunto quedan sueltos los imanes con foto (o uno vacío) */
  if(WALL.fridge){
    /* se quedan los que tienen foto, en filas dentro de la puerta; si ninguno la tiene, uno solo vacío */
    while(volverFoto());
    const conFoto = POSTERS.filter(p => p.srcImg || p.pendingImg), keep = conFoto.length ? conFoto : [POSTERS[0]];
    for(let i = POSTERS.length - 1; i >= 0; i--) if(!keep.includes(POSTERS[i])) disposePoster(i);
    const p0 = POSTERS[0];
    if(!p0.srcImg){ applyProductSize(p0, defSizeOf(PRODUCTS.nevera)); setOrientation(p0, 'portrait'); }   // el de partida: XS
    selected = 0; NEVERA_PAN = 0;
  } else {
    /* 4-nov: al quitar el conjunto quedaba un solo cuadro. 13-nov (Marc): se quedan TODAS las fotos, en fila
       (también las que no cabían en el conjunto); si no hay ninguna, un cuadro vacío */
    while(volverFoto());
    const conFoto = POSTERS.filter(p => p.srcImg || p.pendingImg), keep = conFoto.length ? conFoto : [POSTERS[0]];
    for(let i = POSTERS.length - 1; i >= 0; i--) if(!keep.includes(POSTERS[i])) disposePoster(i);
    selected = 0; FREE_PAN = 0;
  }
  WALL = null;
  editorRootEl.classList.remove('ed-wall');
  if(roomGroup) roomGroup.visible = false;
  if(photoMesh){ photoMesh.visible = false; fgMesh.visible = false; }
  POSTERS.forEach(p => { if(p.shadow) p.shadow.visible = false; });
  if(ROOM_CFG.mode !== 'none' && !enNevera()) clearRoom();   // 4-nov: sin conjunto, el cuadro solo; el entorno se elige de nuevo si se quiere
  flipToFace(REST_RY); tRx = REST_RX;
  closePanel();
  layout(); renderThumbs(); syncConfigUI(); updateTotal(); syncWallBar();
  const hint = document.getElementById('pvHint');
  if(hint) hint.innerHTML = '<span class="es">Arrastra para girar · rueda o pellizco para zoom · toca un cuadro para editarlo</span><span class="en">Drag to rotate · scroll or pinch to zoom · tap a print to edit it</span>';
  dirty3D = true;
  if(enNevera()) syncViewerHint();   // en la nevera, la ayuda de recorrerla
}

/* Nombre de lo que hay puesto ahora mismo, para la barra de arriba */
function roomLabel(){
  if(ROOM_CFG.mode === 'none') return '<span class="es">Ninguno</span><span class="en">None</span>';
  if(ROOM_CFG.mode === 'photo') return ROOM && ROOM.custom
    ? '<span class="es">Mi pared</span><span class="en">My wall</span>'
    : (ROOM ? ROOM.name : '');
  const sc = findScene(ROOM_CFG.scene);
  return '<span class="es">' + sc.es + '</span><span class="en">' + sc.en + '</span>';
}
function syncTools(){
  const nm = document.getElementById('edWallName'), rn = document.getElementById('edRoomName');
  if(nm) nm.innerHTML = WALL
    ? WALL.name + ' <i>' + POSTERS.filter(p => p.srcImg).length + '/' + POSTERS.length + '</i>'
    : '<span class="es">Uno suelto</span><span class="en">Single print</span>';
  if(rn) rn.innerHTML = roomLabel();
  const wx = document.getElementById('btnWallFree'); if(wx) wx.hidden = !WALL;
  const rx = document.getElementById('btnRoomFree'); if(rx) rx.hidden = ROOM_CFG.mode === 'none';
  const ts = document.getElementById('toolSize');
  if(ts){
    const mixto = wallMixed(WALL), vs = !WALL ? [] : mixto ? wallScales(WALL) : wallSizes(WALL);
    /* 13-nov (Marc): lo que ocupa se ve en TODOS los conjuntos (también los de una sola medida, como «Nuestra
       historia»); los botones de talla, solo si hay más de una */
    const conj = !!WALL && !WALL.fridge;
    ts.hidden = !conj;
    editorRootEl.classList.toggle('ed-sized', conj);
    document.getElementById('edSizeSeg').hidden = vs.length < 2;
    if(conj) document.getElementById('edSizeInfo').innerHTML = '<span class="es">Ocupa ' + Math.round(WALL.width) + ' × ' + Math.round(WALL.height) + ' cm</span><span class="en">Takes ' + Math.round(WALL.width) + ' × ' + Math.round(WALL.height) + ' cm</span>';
    if(vs.length > 1){
      document.getElementById('edSizeInfo').innerHTML = '<span class="es">Ocupa ' + Math.round(WALL.width) + ' × ' + Math.round(WALL.height) + ' cm</span><span class="en">Takes ' + Math.round(WALL.width) + ' × ' + Math.round(WALL.height) + ' cm</span>';
      const seg = document.getElementById('edSizeSeg'); seg.innerHTML = '';
      vs.forEach(v => {
        const b = document.createElement('button'), ok = wallInStock(v);
        b.type = 'button'; b.textContent = mixto ? wallCm(v) : wallPieceDims(v).replace(/ /g, '');
        if(wallKOf(v) === wallKOf(WALL)) b.className = 'active';
        if(!ok){ b.disabled = true; b.title = 'Sin existencias'; }
        else b.title = 'Ocupa ' + cm(v.width) + ' × ' + cm(v.height) + ' cm · ' + wallPrice(v).toFixed(2).replace('.', ',') + ' €';
        b.onclick = () => setWallSize(wallKOf(v));
        seg.appendChild(b);
      });
    }
  }
}
const syncWallBar = syncTools;            // nombre viejo, lo llaman varios sitios

/* ── ventana de elección ── */
let wallFilter = 'all';
const WALL_NS = [{k:'2-3', es:'2-3'}, {k:'4-4', es:'4'}, {k:'5-5', es:'5'}, {k:'6-6', es:'6'}, {k:'7-8', es:'7-8'}, {k:'9-10', es:'9-10'}, {k:'11-99', es:'11 o más'}];
const wallNIn = (w, k) => { const [a, b] = String(k).split('-').map(Number); return b ? w.n >= a && w.n <= b : true; };
let wallPreferN = 0;   // >0: el cliente tiene N fotos y viene de «verlas juntas»: primero los de N cuadros
function renderWallModal(){
  const fl = document.getElementById('wallFilters'), grid = document.getElementById('wallGrid');
  if(!fl || !grid) return;
  if(isFridgeMode()){ renderFridgeModal(fl, grid); return; }
  /* 13-nov (Marc): el filtro vuelve a ser el nº de cuadros, no el hueco (rincón, sofá…). Tramos para que no
     salgan 16 botones: 2-3, 4, 5, 6, 7-8, 9-10 y 11 o más */
  fl.innerHTML = '';
  [{k:'all'}].concat(WALL_NS).forEach(h => {
    if(h.k !== 'all' && !WALLS.some(w => wallNIn(w, h.k))) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'wall-filter' + (wallFilter === h.k ? ' active' : '');
    b.innerHTML = h.k === 'all' ? '<span class="es">Todas</span><span class="en">All</span>'
      : '<span class="es">' + h.es + ' <i>cuadros</i></span><span class="en">' + h.es + ' <i>prints</i></span>';
    b.onclick = () => { wallFilter = h.k; renderWallModal(); };
    fl.appendChild(b);
  });
  grid.innerHTML = '';
  // opción "pared libre"
  const free = document.createElement('button');
  free.type = 'button'; free.className = 'wall-opt wall-opt-free' + (WALL ? '' : ' active');
  free.innerHTML = '<div class="wall-opt-svg"><svg viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="14" width="30" height="42" rx="2" fill="none" stroke="#8a929a" stroke-width="2" stroke-dasharray="4 3"/><rect x="46" y="14" width="30" height="42" rx="2" fill="none" stroke="#8a929a" stroke-width="2" stroke-dasharray="4 3"/><rect x="82" y="14" width="30" height="42" rx="2" fill="none" stroke="#8a929a" stroke-width="2" stroke-dasharray="4 3"/></svg></div>'
    + '<b><span class="es">Pared libre</span><span class="en">Free wall</span></b><small><span class="es">Tú eliges cuántos cuadros y de qué tamaño.</span><span class="en">You choose how many prints and which sizes.</span></small>';
  free.onclick = () => { clearWall(); closeWallModal(); };
  if(wallFilter === 'all') grid.appendChild(free);
  // primero las que se pueden pedir en su talla de siempre, luego las que solo quedan en otra, y las agotadas al final
  const orden = w => (wallInStock(w) ? (w.base ? 1 : 0) - (w.best ? .5 : 0) : 4) + (wallPreferN && w.n !== wallPreferN ? 2 : 0);   // 3-nov: los más vendidos delante
  WALLS.filter(w => wallFilter === 'all' || wallNIn(w, wallFilter)).map(w => wallForHueco(w, 'all')).filter(Boolean)
    .sort((a, b) => orden(a) - orden(b)).forEach(w => {
    const b = document.createElement('button');
    const ok = wallInStock(w);
    const otras = wallSizes(w).filter(v => wallKOf(v) !== wallKOf(w) && wallInStock(v)).map(v => wallPieceDims(v).replace(/ /g, ''));
    b.type = 'button'; b.className = 'wall-opt' + (WALL && WALL.id === w.id ? ' active' : '') + (ok ? '' : ' sold-out'); b.dataset.id = w.id;
    if(!ok){ b.disabled = true; b.title = 'Sin existencias'; }
    b.innerHTML = '<div class="wall-opt-svg">' + wallSVG(w) + (w.best && ok ? '<em class="wall-best"><span class="es">Más vendido</span><span class="en">Best seller</span></em>' : '') + '</div>'
      + '<b>' + w.name + '</b>'
      + '<small>' + w.n + ' <span class="es">cuadros' + (wallSizeKeys(w).length ? ' de ' + wallPieceDims(w) : '') + '</span><span class="en">prints' + (wallSizeKeys(w).length ? ', ' + wallPieceDims(w) : '') + '</span><br>'
      + '<span class="es">Ocupa ' + cm(w.width) + ' × ' + cm(w.height) + ' cm</span><span class="en">Takes ' + w.width + ' × ' + w.height + ' cm</span></small>'
      + '<span class="wall-opt-price">' + wallPrice(w).toFixed(2).replace('.', ',') + '€'
      + (wallPct(w) ? '<s>' + wallGross(w).toFixed(2).replace('.', ',') + '€</s>' : '') + '</span>'
      + (otras.length ? '<em class="wall-sizes"><span class="es">También en ' + otras.join(' y ') + '</span><span class="en">Also in ' + otras.join(' and ') + '</span></em>' : '')
      + (ok ? '' : wallSoldOutTag);
    b.onclick = () => { if(!ok) return; applyWall(w); closeWallModal(); };
    grid.appendChild(b);
  });
}
function openWallModal(){ renderWallModal(); wallModalEl.classList.add('open'); }
/* ── ventana de los conjuntos de nevera ── */
/* iman.html no carga paredes.js (ni su wallSVG): la miniatura se dibuja aquí. 24-oct: la puerta del color de la
   nevera puesta, los imanes con fotos de ejemplo y, si el conjunto es pequeño, acercada a él (para que se vea). */
const FRIDGE_SAMPLES = ['1472719674214-480x640', '1474552226712-300x420', '1491013516836-300x420', '1548858806-480x640',
  '1557495235-480x640', '1586498024141-480x640', '1603367563698-480x640', '1624272864537-480x640', '1655141011386-480x640',
  '1606983340126-480x640', '1738956952892-480x640', '1752652011858-480x640', '1758686254601-480x640', '1770831208268-480x640']
  .map(n => 'fotos/stock/mini/' + n + '.webp');   // 29-nov: miniaturas de 180 px (en la nevera se ven a ~40 px; antes 1,3 MB de fotos de 960 px)
function fridgeSVG(w, opts){
  opts = opts || {};
  const DW = 57.8, DH = 139, col = FRIDGE_COLORS[ROOM_CFG.scene] || '#a9d8c4';
  const ox = (DW - w.width)/2, oy = (DH - w.height)/2;
  /* encuadre: la puerta entera para «llenar»; si no, el conjunto con aire (como poco 34 cm de alto) */
  const vh = opts.entera ? DH + 8 : Math.max(w.height + 12, 34), vw = opts.entera ? DW + 8 : Math.max(w.width + 12, vh * 0.9);
  const vx = DW/2 - vw/2, vy = opts.entera ? -4 : DH/2 - vh/2;
  let out = '<svg viewBox="' + vx.toFixed(1) + ' ' + vy.toFixed(1) + ' ' + vw.toFixed(1) + ' ' + vh.toFixed(1) + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + w.name + '">'
    + '<rect x="-30" y="-30" width="' + (DW + 60) + '" height="' + (DH + 60) + '" fill="#ece8e1"/>'
    + '<rect x="0" y="0" width="' + DW + '" height="' + DH + '" rx="6" fill="' + col + '" stroke="rgba(0,0,0,.18)" stroke-width=".6"/>'
    + '<rect x="-1.6" y="30" width="1.4" height="44" rx=".7" fill="#d9dcdf" stroke="rgba(0,0,0,.2)" stroke-width=".3"/>';
  w.pieces.forEach((pc, i) => {
    const x = ox + pc.x, y = oy + pc.y, id = 'fc' + w.id.replace(/\W/g, '') + i;
    out += '<rect x="' + (x + .35) + '" y="' + (y + .5) + '" width="' + pc.w + '" height="' + pc.h + '" rx=".5" fill="rgba(0,0,0,.18)"/>'
      + '<clipPath id="' + id + '"><rect x="' + x + '" y="' + y + '" width="' + pc.w + '" height="' + pc.h + '" rx=".5"/></clipPath>'
      + '<image href="' + FRIDGE_SAMPLES[i % FRIDGE_SAMPLES.length] + '" x="' + x + '" y="' + y + '" width="' + pc.w + '" height="' + pc.h + '" preserveAspectRatio="xMidYMid slice" clip-path="url(#' + id + ')"/>';
  });
  return out + '</svg>';
}
/* ── ventana de los conjuntos de nevera ── */
function fridgeCard(w, small, onPick, opts){
  opts = opts || {};
  const b = document.createElement('button'), ok = wallInStock(w) && !opts.noFit;
  b.type = 'button'; b.className = 'wall-opt' + (opts.active ? ' active' : '') + (ok ? '' : ' sold-out');
  if(!ok){ b.disabled = true; b.title = opts.noFit ? 'No cabe en la nevera' : 'Sin existencias'; }
  b.innerHTML = '<div class="wall-opt-svg wall-opt-fridge">' + fridgeSVG(w, opts) + '</div>'
    + '<b>' + (opts.title || w.name) + '</b>'
    + '<small>' + small + '</small>'
    + '<span class="wall-opt-price">' + wallPrice(w).toFixed(2).replace('.', ',') + '€'
    + (wallPct(w) ? '<s>' + wallGross(w).toFixed(2).replace('.', ',') + '€</s>' : '') + '</span>'
    + (opts.noFit ? '<em class="wall-soldout"><span class="es">No cabe más</span><span class="en">No room left</span></em>' : ok ? '' : wallSoldOutTag);
  b.onclick = () => { if(!b.disabled){ onPick(); closeWallModal(); } };
  return b;
}
const imanesTxt = w => w.n + ' <span class="es">' + (w.n === 1 ? 'imán' : 'imanes') + '</span><span class="en">' + (w.n === 1 ? 'magnet' : 'magnets') + '</span>';
const ocupaTxt = w => '<br><span class="es">Ocupa ' + cm(w.width) + ' × ' + cm(w.height) + ' cm</span><span class="en">Takes ' + w.width + ' × ' + w.height + ' cm</span>';
function fridgeHead(es, en, sub_es, sub_en){
  const h = document.createElement('div');
  h.className = 'wall-sec';
  h.innerHTML = '<b><span class="es">' + es + '</span><span class="en">' + en + '</span></b>'
    + (sub_es ? '<small><span class="es">' + sub_es + '</span><span class="en">' + sub_en + '</span></small>' : '');
  return h;
}
function renderFridgeModal(fl, grid){
  const hay = !!(WALL && WALL.fridge), add = hay && fridgeAdd;
  const t = wallModalEl.querySelector('.mmodal-title');
  if(t) t.innerHTML = add
    ? '<span class="es">Añade otro conjunto</span><span class="en">Add another set</span><span class="qty"><span class="es">va debajo de los que ya tienes</span><span class="en">it goes below the ones you have</span></span>'
    : '<span class="es">Conjuntos de imanes</span><span class="en">Magnet sets</span><span class="qty"><span class="es">van en medio de la puerta de la nevera</span><span class="en">they go in the middle of the fridge door</span></span>';
  /* con un conjunto puesto: el siguiente se añade debajo o lo sustituye */
  fl.innerHTML = '';
  if(hay){
    [[true, '+ Añadir debajo', '+ Add below'], [false, 'Cambiar el que hay', 'Replace it']].forEach(([v, es, en]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wall-filter' + (fridgeAdd === v ? ' active' : '');
      b.innerHTML = '<span class="es">' + es + '</span><span class="en">' + en + '</span>';
      b.onclick = () => { fridgeAdd = v; renderWallModal(); };
      fl.appendChild(b);
    });
  }
  grid.innerHTML = '';
  // 1 · empieza con un conjunto
  grid.appendChild(add ? fridgeHead('Elige el que quieres añadir', 'Pick the one to add')
                       : fridgeHead('Empieza con un conjunto', 'Start with a set', 'Pon una foto en cada imán', 'Put a photo on each magnet'));
  FRIDGE_WALLS.forEach(w => {
    const st = add ? fridgeStack(WALL, w) : null;
    grid.appendChild(fridgeCard(w, imanesTxt(w) + ocupaTxt(w), () => {
      if(add){
        applyWall(st, { keepOrder:true, quiet:true });
        toast('Añadido «' + w.name + '» · ' + st.n + ' imanes en la nevera');
      } else applyWall(w);
    }, { active: !add && hay && WALL.id === w.id, noFit: add && !st }));
  });
  // 2 · llena tu nevera
  grid.appendChild(fridgeHead('Llena tu nevera', 'Fill your fridge', 'De arriba a abajo', 'From top to bottom'));
  if(hay && !/^LL-/.test(WALL.id)){
    const r = fridgeRepeat(WALL);
    if(r) grid.appendChild(fridgeCard(r, '<span class="es">Tu conjunto repetido hasta abajo</span><span class="en">Your set repeated to the bottom</span><br>' + imanesTxt(r),
      () => applyWall(r, { keepOrder:true }), { title:'<span class="es">Repite el tuyo</span><span class="en">Repeat yours</span>', entera:true }));
  }
  ['XS', 'S'].forEach(k => {
    const w = fridgeFill(k), d = PRODUCTS.nevera.sizes.find(s => s.k === k).d;
    grid.appendChild(fridgeCard(w, imanesTxt(w) + ' <span class="es">de ' + cm(d[0]) + '×' + cm(d[1]) + ' cm</span><span class="en">of ' + cm(d[0]) + '×' + cm(d[1]) + ' cm</span>',
      () => applyWall(w), { active: hay && WALL.id === w.id, entera:true,
        title: k === 'XS' ? '<span class="es">Llena de pequeños</span><span class="en">Full of small ones</span>' : '<span class="es">Llena de grandes</span><span class="en">Full of big ones</span>' }));
  });
  // 3 · sueltos
  grid.appendChild(fridgeHead('O sueltos', 'Or loose', 'Tú eliges cuántos y de qué tamaño', 'You choose how many and which size'));
  const free = document.createElement('button');
  free.type = 'button'; free.className = 'wall-opt wall-opt-free' + (WALL ? '' : ' active');
  free.innerHTML = '<div class="wall-opt-svg wall-opt-fridge">' + fridgeSVG({ id:'free', name:'', width:7, height:10, pieces:[{x:0, y:0, w:7, h:10}] }) + '</div>'
    + '<b><span class="es">Imanes sueltos</span><span class="en">Loose magnets</span></b><small><span class="es">Empiezas con uno y añades los que quieras.</span><span class="en">Start with one and add as many as you like.</span></small>';
  free.onclick = () => { clearWall(); closeWallModal(); };
  grid.appendChild(free);
}
/* 14-oct · Quien sube varias fotos sueltas casi siempre quiere colgarlas juntas: se le ofrece verlas
   en un conjunto de ese mismo número de cuadros (el selector los pone primero). Las fotos se quedan. */
function syncSuggest(){
  const b = document.getElementById('edSuggest'); if(!b) return;
  const n = POSTERS.filter(p => p.srcImg).length;
  const hay = !WALL && n >= 2 && n <= 20 && (isFridgeMode() ? FRIDGE_WALLS.some(w => w.n === n)
    : WALLS.some(w => !w.dup && w.n === n && wallInStock(wallPick(w))));
  b.hidden = !hay;
  if(hay) b.innerHTML = isFridgeMode()
    ? '<span class="es">' + n + ' fotos · <b>Míralas juntas en la nevera</b> →</span><span class="en">' + n + ' photos · <b>See them together on the fridge</b> →</span>'
    : '<span class="es">' + n + ' fotos · <b>Míralas juntas en una pared</b> →</span><span class="en">' + n + ' photos · <b>See them together on a wall</b> →</span>';
  // con alguna foto ya puesta, sobra «o prueba con una foto de ejemplo»
  const ej = document.getElementById('btnSample'); if(ej && n > 0) ej.hidden = true;
}
document.getElementById('edSuggest').addEventListener('click', () => {
  wallPreferN = POSTERS.filter(p => p.srcImg).length; wallFilter = 'all';
  openWallModal();
  const g = document.getElementById('wallGrid'); if(g) g.scrollTop = 0;
});
function closeWallModal(){ wallModalEl.classList.remove('open'); }
document.getElementById('btnWalls').addEventListener('click', openWallModal);
/* sin paredes cargadas, o en una página fijada a sobremesa/imán, no hay "conjunto" que elegir:
   son un cuadro suelto por naturaleza, así que también se quita la píldora "Conjunto" de arriba
   (antes solo se ocultaba el botón de abajo, y la de arriba se podía seguir tocando). */
/* 24-oct: el imán sí tiene conjuntos (los de nevera, FRIDGE_WALLS) */
if(isFridgeMode() ? false : (!WALLS.length || (_EDCFG.lock && _EDCFG.product && _EDCFG.product !== 'metal'))){
  document.getElementById('btnWalls').hidden = true;
  const tw = document.getElementById('toolWall'); if(tw) tw.hidden = true;
}
if(isFridgeMode()){
  const bw = document.getElementById('btnWalls');
  if(bw) bw.innerHTML = bw.innerHTML.replace(/<span class="es">[^<]*<\/span><span class="en">[^<]*<\/span>/, '<span class="es">Conjuntos de imanes</span><span class="en">Magnet sets</span>');
}
document.getElementById('btnWallChange').addEventListener('click', openWallModal);
document.getElementById('btnWallFree').addEventListener('click', clearWall);
document.getElementById('wallClose').addEventListener('click', closeWallModal);
wallModalEl.addEventListener('click', e => { if(e.target === wallModalEl) closeWallModal(); });

/* entrada directa: desde una tarjeta de paredes.html / la landing, o por URL (?pared=P12) */
window.MOMENTURIES_openWalls = function(){ openEditorWithType('metal'); openWallModal(); };
window.MOMENTURIES_openWall = function(id, k){
  let base = findWall(id); if(!base){ openEditorWithType('metal'); return; }
  /* repetido de otro conjunto (paredes.js lo marca con `dup`): se abre aquel, en la talla de este */
  if(base.dup && findWall(base.dup)){ k = k || base.pieces[0].size; base = findWall(base.dup); }
  openEditorWithType('metal');
  /* 9-nov: ?talla=+1 / -1 = escalón de un conjunto que mezcla tallas (lo manda paredes-ensueno.html) */
  const w = /^[+-]\d+$/.test(k || '') ? wallAt(base, k) : wallPick(base, k);   // la talla pedida, o la más cercana que tenga existencias
  if(!wallInStock(w)){ openWallModal(); toast('La pared «' + w.name + '» no tiene existencias ahora mismo. Elige otra'); return; }
  applyWall(w);
  if(wallKOf(w) !== (k || wallKOf(base))) toast('Ese tamaño está agotado. Te lo enseñamos con cuadros de ' + wallPieceDims(w) + ' cm');
};
(function wallEntry(){
  const qs = new URLSearchParams(location.search);
  const id = qs.get('pared') || _EDCFG.wall;
  if(id && findWall(id)) window.MOMENTURIES_openWall(id, qs.get('talla'));
})();
/* 28-oct · ficha del imán: iman.html?conjunto=N03 (o LL-XS / LL-S, la nevera llena) abre el editor con ese conjunto de nevera;
   ?conjunto=suelto lo abre con un imán suelto (&talla=S para el de 10×15). ?type=nevera no sirve aquí: corre antes de que exista el editor. */
(function fridgeEntry(){
  const qs = new URLSearchParams(location.search), id = qs.get('conjunto');
  if(!id || !isFridgeMode()) return;
  const w = /^LL-(XS|S)$/.test(id) ? fridgeFill(id.slice(3)) : FRIDGE_WALLS.find(x => x.id === id);
  openEditorWithType('nevera');
  if(w){ applyWall(w); return; }
  const p = POSTERS[selected], s = PRODUCTS.nevera.sizes.find(x => x.k === qs.get('talla'));
  if(p && s && !p.srcImg){ applyProductSize(p, s); layout(); updateTotal(); syncConfigUI(); }
})();
/* 28-dic · ficha del Cuadro: cuadro.html?formato=clasico&talla=S abre el editor con ese cuadro. Antes, con 1 solo cuadro, la
   talla elegida en la ficha se perdía y salía siempre el retrato M. */
(function tallaEntry(){
  const qs = new URLSearchParams(location.search), f = FORMATS[qs.get('formato')], k = qs.get('talla');
  if(!f || !k || qs.get('pared') || qs.get('encuadre') || qs.get('anadir') || isFridgeMode()) return;
  const s = f.sizes.find(x => x.k === k); if(!inStock(s)) return;
  if(!editorOpen) openEditorWithType('metal');
  const p = POSTERS[selected];
  if(p && prodOf(p).formats && !p.srcImg){ applyProductSize(p, s, f.id); layout(); updateTotal(); syncConfigUI(); }
})();
/* ?entorno=geo → salón geométrico (versión 1) · ?entorno=<id> → esa foto de entorno */
/* ?entorno=salon|dormitorio (escenas dibujadas). Los ids viejos de foto (salon-claro, aparador,
   salon-luz...) ya no existen en 3D: se quedan en el salón, las fotos están en pared2d.html */
/* 6-oct: las tarjetas de la portada, de paredes.html y de esta misma página traen aquí sus fotos de
   entorno (antes iban a pared2d.html): ?entorno=<id de foto> pone esa foto, en su versión vertical u
   horizontal según la pantalla. Las paredes lisas (pared-beige/blanca/gris) solo existen en 2D: aquí
   se quedan sin entorno, con la composición sola. */
/* 20-nov · también lo usa el enlace de cambios: el pedido se abre en el entorno donde se diseñó (_entorno) */
function aplicarEntorno(e){
  if(!e) return;
  if(!/^pared-/.test(e)) ROOM_BY_USER = true;
  if(e === 'geo'){ setScene('salon'); return; }
  const r = PHOTO_ROOMS.find(x => x.id === e);
  if(r){
    const g = r.group || r.id, want = isMobileView() ? 'v' : 'h';
    const cands = PHOTO_ROOMS.filter(x => (x.group || x.id) === g);
    /* con conjunto, la foto de esa habitación donde se vea bien; si en ninguna, la mejor otra */
    /* 16-oct (Marc): de una tarjeta de la portada se llega a ESA foto, la misma de la miniatura, sin
       cambiarla por la otra orientación ni por otra habitación. Solo si el conjunto no cabe se busca otra. */
    if(WALL){ if(roomFits(r, WALL)){ setRoom(r); return; }
      const ok = roomFor(r, WALL) || bestRoomFor(WALL); if(ok){ setRoom(ok); return; } }
    setRoom(cands.find(x => x.orient === want) || r);
    return;
  }
  if(/^pared-/.test(e)) return;
  /* con conjunto, un id que ya no existe no manda al 3D: la mejor foto para ese conjunto */
  if(WALL && !SCENES.some(s => s.id === e)){ const ok = bestRoomFor(WALL); if(ok){ setRoom(ok); return; } }
  setScene(e);
}
(function roomEntry(){ aplicarEntorno(new URLSearchParams(location.search).get('entorno')); })();


/* ═══════════ ENTORNOS: selector + "VER EN MI PARED" ═══════════ */
const roomModalEl = document.getElementById('roomModal');
/* ══════════ SELECTOR DE ENTORNO: lista por tipos, desplegable ══════════ */


function roomCard(o){
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'room-opt' + (o.on ? ' active' : '');
  b.innerHTML = '<span class="room-opt-img"' + (o.img ? ' style="background-image:url(\'' + o.img + '\')"' : ' data-ico="1"') + '>'
      + (o.img ? '' : o.svg || '')
      + (o.dim ? '<em class="room-dim room-dim-' + o.dim.toLowerCase() + '">' + o.dim + '</em>' : '') + '</span>'
    + '<b>' + (o.num ? '<i class="room-n">' + o.num + '</i>' : '') + o.title + '</b>'
    + (o.sub ? '<small>' + o.sub + '</small>' : '');
  b.onclick = o.click;
  if(o.id) b.dataset.id = o.id;          // para localizar la tarjeta (grabación de demos, pruebas)
  return b;
}
function sceneCard(sc){
  sc._n = ++_numEntorno;
  return roomCard({
    num: sc._n,
    on: ROOM_CFG.mode === 'geo' && ROOM_CFG.scene === sc.id,
    img: 'fotos/escenas/' + sc.id + '.webp', dim: '3D',
    title: '<span class="es">' + sc.es + '</span><span class="en">' + sc.en + '</span>',
    sub: '<span class="es">' + sc.des + '</span><span class="en">' + sc.den + '</span>',
    click: () => { ROOM_BY_USER = true; setScene(sc.id); closeRoomModal(); }, id: sc.id
  });
}
function photoCard(r){
  r._n = ++_numEntorno;
  return roomCard({
    num: r._n,
    on: ROOM_CFG.mode === 'photo' && ROOM && ROOM.id === r.id,
    img: r.thumb || r.img, dim: '2D',
    title: r.name,
    sub: '<span class="es">foto real</span><span class="en">real photo</span>',
    click: () => { ROOM_BY_USER = true; setRoom(r); closeRoomModal(); }, id: r.id
  });
}
/* fila de la lista: nombre, cuántas opciones hay y cuál está puesta; al tocar se despliega */
function groupRow(o){
  const row = document.createElement('div');
  row.className = 'room-group' + (o.open ? ' open' : '');
  const head = document.createElement('button');
  head.type = 'button'; head.className = 'room-group-head'; head.dataset.group = o.id;
  head.innerHTML = '<span class="room-group-name">' + o.title + '</span>'
    + '<span class="room-group-meta">' + (o.active ? '<b>' + o.active + '</b> · ' : '') + o.n + ' <span class="es">opciones</span><span class="en">options</span>'
    + (o.dims ? ' · ' + o.dims : '') + '</span>'
    + '<span class="room-group-chev">›</span>';
  head.onclick = () => { grupoAbierto = o.open ? '' : o.id; renderRoomModal(); };   // cerrar: '' y no null, que volvía a abrir el del entorno puesto
  row.appendChild(head);
  if(o.open){
    const grid = document.createElement('div'); grid.className = 'room-group-grid';
    o.cards.forEach(c => grid.appendChild(c));
    row.appendChild(grid);
  }
  return row;
}
function renderRoomModal(){
  const grid = document.getElementById('roomGrid'); if(!grid) return;
  grid.innerHTML = '';
  grid.classList.add('room-list');
  _numEntorno = 0;                       // numeración estable: siempre en el orden de la lista
  const es = document.documentElement.getAttribute('data-lang') !== 'en';

  // arriba, los dos accesos directos: sin entorno y tu pared
  const top = document.createElement('div'); top.className = 'room-group-grid room-top';
  top.appendChild(roomCard({
    on: ROOM_CFG.mode === 'none',
    svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="10" height="14" rx="1"/><path d="M3 21h18"/></svg>',
    title: '<span class="es">Sin entorno</span><span class="en">No room</span>',
    sub: '<span class="es">solo el cuadro</span><span class="en">just the print</span>',
    click: () => { clearRoom(); closeRoomModal(); }
  }));
  top.appendChild(roomCard({
    on: !!(ROOM && ROOM.custom),
    img: ROOM && ROOM.custom ? ROOM.img : null, dim: ROOM && ROOM.custom ? '2D' : '',
    svg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>',
    title: '<span class="es">Mi pared</span><span class="en">My wall</span>',
    sub: ROOM && ROOM.custom ? '<span class="es">tu foto · toca para cambiarla</span><span class="en">your photo · tap to change</span>' : '<span class="es">sube una foto de tu casa</span><span class="en">upload a photo of your home</span>',
    click: () => { closeRoomModal(); openMyWall(); }
  }));
  grid.appendChild(top);

  // un grupo por tipo de habitación (el Sobremesa se apoya: solo entornos con mesa/consola/escritorio)
  GRUPOS_ENTORNO.forEach(G => {
    if(defaultType === 'madera' && !G.mesa) return;
    if((defaultType === 'nevera') !== (G.id === 'nevera')) return;     // el imán, solo neveras; el resto, nunca
    // el Sobremesa solo ve sus propias escenas (se apoya de verdad); el resto de productos
    // nunca ven esas, para no colgar un cuadro a la altura de una mesita de noche
    const scs = defaultType === 'madera'
      ? SCENES.filter(sc => SOBREMESA_SCENES.test(sc.id) && G.test(sc.id))
      : SCENES.filter(sc => !SOBREMESA_SCENES.test(sc.id) && G.test(sc.id));
    const fotos = defaultType === 'madera' || defaultType === 'nevera' ? [] : roomsForCat(G.id);
    if(!scs.length && !fotos.length) return;
    const activa = (ROOM_CFG.mode === 'geo' && scs.find(x => x.id === ROOM_CFG.scene))
                 || (ROOM_CFG.mode === 'photo' && ROOM && !ROOM.custom && fotos.find(x => x.id === ROOM.id));
    const dims = (fotos.length ? '<i class="room-dim-mini room-dim-2d">2D</i> ' : '') + (scs.length ? '<i class="room-dim-mini room-dim-3d">3D</i>' : '');
    grid.appendChild(groupRow({
      id: G.id, open: grupoAbierto === G.id || (grupoAbierto === null && !!activa),
      title: '<span class="es">' + G.es + '</span><span class="en">' + G.en + '</span>',
      n: scs.length + fotos.length, dims,
      active: activa ? (activa.es ? (es ? activa.es : activa.en) : activa.name) : '',
      /* 16-dic (Marc): las salas 3D nuevas (-3d), lo primero de cada grupo; luego las fotos y, al final, las 3D de antes */
      cards: scs.filter(x => /-3d$/.test(x.id)).map(sceneCard).concat(fotos.map(photoCard), scs.filter(x => !/-3d$/.test(x.id)).map(sceneCard)),
    }));
  });
}
function openRoomModal(){ renderRoomModal(); roomModalEl.classList.add('open'); }
function closeRoomModal(){ roomModalEl.classList.remove('open'); }
document.getElementById('btnRoom').addEventListener('click', openRoomModal);
document.getElementById('btnRoomFree').addEventListener('click', clearRoom);
document.getElementById('roomClose').addEventListener('click', closeRoomModal);
roomModalEl.addEventListener('click', e => { if(e.target === roomModalEl) closeRoomModal(); });

/* ── VER EN MI PARED: foto del cliente + dos puntos de medida + arrastrar la composición ──
   No hay 3D ni IA: la escala la pone el cliente (marca algo que sepa cuánto mide), por eso
   funciona siempre. Después esa foto se usa como entorno, igual que los nuestros. */
const mwEl = document.getElementById('myWallModal'), mwCanvas = document.getElementById('mywallCanvas'), mwCtx = mwCanvas.getContext('2d');
const MW = { img:null, w:0, h:0, step:1, p1:null, p2:null, cx:0, cby:0, drag:null, scale:1, ref:80, grab:null };
const MW_MAX = 2000;                                     // lado mayor de la foto guardada

/* Referencias para dar la escala. Nadie sale a medir el sofá con un metro, pero una puerta,
   un enchufe o la altura del techo los tiene todo el mundo y miden casi lo mismo en toda casa
   española. `cm:0` = "otra medida", que abre el campo para escribirla. */
const MW_REFS = [
  { cm:80,  es:'Una puerta',        en:'A door',            sub:'80 cm' },
  { cm:250, es:'Del suelo al techo', en:'Floor to ceiling', sub:'250 cm' },
  { cm:200, es:'Un sofá de 3 plazas', en:'A 3-seat sofa',    sub:'200 cm' },
  { cm:8,   es:'Un enchufe',        en:'A plug socket',     sub:'8 cm' },
  { cm:0,   es:'Otra cosa',         en:'Something else',    sub:'' },
];
function mwRenderChips(){
  const box = document.getElementById('mywallChips'); if(!box) return;
  box.innerHTML = '';
  MW_REFS.forEach(r => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mywall-chip' + (MW.ref === r.cm ? ' on' : '');
    b.innerHTML = '<b><span class="es">' + r.es + '</span><span class="en">' + r.en + '</span></b>'
      + (r.sub ? '<small>' + r.sub + '</small>' : '');
    b.onclick = () => { MW.ref = r.cm; mwRenderChips(); mwSetStep(MW.step); };
    box.appendChild(b);
  });
  document.getElementById('mywallLenRow').hidden = MW.ref !== 0;
}
function mwRefCm(){
  if(MW.ref === 0) return Math.max(5, +document.getElementById('mywallCm').value || 180);
  return MW.ref;
}

function openMyWall(){
  mwEl.classList.add('open');
  mwSetStep(MW.img ? 2 : 1);
}
function closeMyWall(){ mwEl.classList.remove('open'); }
function mwSetStep(n){
  MW.step = n;
  const es = { 1:'paso 1 de 3 · la foto', 2:'paso 2 de 3 · la medida', 3:'paso 3 de 3 · el sitio' };
  const en = { 1:'step 1 of 3 · the photo', 2:'step 2 of 3 · the size', 3:'step 3 of 3 · the spot' };
  document.getElementById('mywallStep').innerHTML = '<span class="es">' + es[n] + '</span><span class="en">' + en[n] + '</span>';
  document.getElementById('mywallEmpty').hidden = !!MW.img;
  document.getElementById('mywallRefRow').hidden = n !== 2;
  if(n === 2) mwRenderChips();
  const hint = document.getElementById('mywallHint');
  hint.innerHTML = n === 1 ? ''
    : n === 2 ? '<span class="es">Arrastra las dos bolitas a los extremos de algo que salga en la foto y dinos qué es. Los cuadros que ves cambian de tamaño a la vez: cuando parezcan del tamaño real, está bien.</span><span class="en">Drag the two handles to the ends of something in the photo and tell us what it is. The prints resize as you go: when they look life-size, you got it.</span>'
    : '<span class="es">Arrastra la composición hasta donde la quieres. Está a escala real.</span><span class="en">Drag the layout to where you want it. It is to scale.</span>';
  document.getElementById('mywallBack').hidden = n === 1;
  const next = document.getElementById('mywallNext');
  next.hidden = n === 1;
  next.innerHTML = n === 3 ? '<span class="es">Ver mi pared</span><span class="en">See my wall</span>' : '<span class="es">Siguiente</span><span class="en">Next</span>';
  mwDraw();
}
function mwLoad(file){
  const url = URL.createObjectURL(file), img = new Image();
  img.onload = () => {
    const k = Math.min(1, MW_MAX / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth*k); c.height = Math.round(img.naturalHeight*k);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    MW.img = c; MW.w = c.width; MW.h = c.height;
    // la regla se coloca sola: si hay que arrastrarla se ve enseguida, y si no, ya vale
    MW.p1 = { x: MW.w*0.28, y: MW.h*0.70 };
    MW.p2 = { x: MW.w*0.60, y: MW.h*0.70 };
    MW.cx = MW.w/2; MW.cby = MW.h*0.62;
    URL.revokeObjectURL(url);
    mwSetStep(2);
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast('No se ha podido abrir la foto'); };
  img.src = url;
}
function mwPxPerCm(){
  if(!MW.p1 || !MW.p2) return 0;
  return Math.hypot(MW.p2.x - MW.p1.x, MW.p2.y - MW.p1.y) / mwRefCm();
}
function mwDraw(){
  const stage = document.getElementById('mywallStage');
  const maxW = Math.max(200, stage.clientWidth || 700), maxH = Math.min(520, Math.round(window.innerHeight*0.5));
  if(!MW.img){ mwCanvas.width = maxW; mwCanvas.height = Math.round(maxW*0.6); mwCtx.clearRect(0,0,mwCanvas.width,mwCanvas.height); return; }
  const k = Math.min(maxW / MW.w, maxH / MW.h);
  MW.scale = k;
  mwCanvas.width = Math.round(MW.w*k); mwCanvas.height = Math.round(MW.h*k);
  mwCtx.drawImage(MW.img, 0, 0, mwCanvas.width, mwCanvas.height);
  const S = v => v*k;
  if(MW.step === 2 && MW.p1 && MW.p2){
    const ax = S(MW.p1.x), ay = S(MW.p1.y), bx = S(MW.p2.x), by = S(MW.p2.y);
    // la línea, con un halo blanco debajo para que se vea sobre cualquier foto
    mwCtx.lineCap = 'round';
    mwCtx.strokeStyle = 'rgba(255,255,255,.9)'; mwCtx.lineWidth = 6;
    mwCtx.beginPath(); mwCtx.moveTo(ax, ay); mwCtx.lineTo(bx, by); mwCtx.stroke();
    mwCtx.strokeStyle = '#1a1a1a'; mwCtx.lineWidth = 2.5;
    mwCtx.beginPath(); mwCtx.moveTo(ax, ay); mwCtx.lineTo(bx, by); mwCtx.stroke();
    // las agarraderas: gordas y con aro blanco, para que se vea que se cogen
    [[ax, ay], [bx, by]].forEach(([x, y]) => {
      mwCtx.beginPath(); mwCtx.arc(x, y, 13, 0, Math.PI*2);
      mwCtx.fillStyle = '#fff'; mwCtx.fill();
      mwCtx.strokeStyle = 'rgba(0,0,0,.18)'; mwCtx.lineWidth = 1; mwCtx.stroke();
      mwCtx.beginPath(); mwCtx.arc(x, y, 6.5, 0, Math.PI*2);
      mwCtx.fillStyle = '#1a1a1a'; mwCtx.fill();
    });
    // la medida, en el centro de la línea
    const txt = mwRefCm() + ' cm';
    mwCtx.font = '700 12px Inter, sans-serif'; mwCtx.textAlign = 'center'; mwCtx.textBaseline = 'middle';
    const mx = (ax + bx)/2, my = (ay + by)/2 - 22, tw = mwCtx.measureText(txt).width + 18;
    mwCtx.fillStyle = 'rgba(26,26,26,.92)';
    mwCtx.beginPath(); mwCtx.roundRect(mx - tw/2, my - 11, tw, 22, 11); mwCtx.fill();
    mwCtx.fillStyle = '#fff'; mwCtx.fillText(txt, mx, my);
    mwCtx.textBaseline = 'alphabetic';
  }
  if(MW.step >= 2 && WALL){
    mwCtx.globalAlpha = MW.step === 2 ? 0.8 : 1;      // en el paso de la medida van en fantasma
    const ppc = mwPxPerCm() || 5;
    const ox = MW.cx - WALL.width/2*ppc, oy = MW.cby - WALL.height*ppc;
    WALL.pieces.forEach((pc, i) => {
      const x = S(ox + pc.x*ppc), y = S(oy + pc.y*ppc), w = S(pc.w*ppc), h = S(pc.h*ppc);
      const p = POSTERS[i];
      mwCtx.fillStyle = 'rgba(0,0,0,.28)'; mwCtx.fillRect(x+3, y+4, w, h);
      if(p && p.thumb){ const im = mwThumb(p); if(im) mwCtx.drawImage(im, x, y, w, h); else { mwCtx.fillStyle='#fff'; mwCtx.fillRect(x,y,w,h); } }
      else { mwCtx.fillStyle = '#fff'; mwCtx.fillRect(x, y, w, h); mwCtx.fillStyle = '#b5ada3'; mwCtx.font = '600 ' + Math.max(9, h*0.14) + 'px Inter, sans-serif'; mwCtx.textAlign = 'center'; mwCtx.fillText(pc.size, x + w/2, y + h/2 + 4); }
      mwCtx.strokeStyle = 'rgba(255,255,255,.5)'; mwCtx.lineWidth = 1; mwCtx.strokeRect(x, y, w, h);
    });
    mwCtx.globalAlpha = 1;
  }
}
const _mwThumbs = {};
function mwThumb(p){
  if(!p.thumb) return null;
  let im = _mwThumbs[p.uid];
  if(im && im.src === p.thumb) return im.complete ? im : null;
  im = new Image(); im.onload = mwDraw; im.src = p.thumb; _mwThumbs[p.uid] = im;
  return null;
}
function mwPos(e){ const r = mwCanvas.getBoundingClientRect(); return { x:(e.clientX - r.left)/MW.scale, y:(e.clientY - r.top)/MW.scale }; }
mwCanvas.addEventListener('pointerdown', e => {
  if(!MW.img) return;
  e.preventDefault();
  const p = mwPos(e);
  if(MW.step === 2){
    // se coge la bolita más cercana; si se toca lejos de las dos, salta la más cercana ahí
    const d1 = Math.hypot(p.x - MW.p1.x, p.y - MW.p1.y), d2 = Math.hypot(p.x - MW.p2.x, p.y - MW.p2.y);
    MW.grab = d1 <= d2 ? 'p1' : 'p2';
    const cerca = Math.min(d1, d2) * MW.scale <= 26;       // 26 px de pantalla: el radio del dedo
    if(!cerca) MW[MW.grab] = p;
    mwCanvas.setPointerCapture(e.pointerId);
    mwDraw(); return;
  }
  if(MW.step === 3){ MW.drag = { x:p.x, y:p.y, cx:MW.cx, cby:MW.cby }; mwCanvas.setPointerCapture(e.pointerId); }
});
mwCanvas.addEventListener('pointermove', e => {
  if(MW.step === 2 && MW.grab){
    const p = mwPos(e);
    MW[MW.grab] = { x: Math.max(0, Math.min(MW.w, p.x)), y: Math.max(0, Math.min(MW.h, p.y)) };
    mwDraw(); return;
  }
  if(MW.step !== 3 || !MW.drag) return;
  const p = mwPos(e);
  MW.cx = MW.drag.cx + (p.x - MW.drag.x); MW.cby = MW.drag.cby + (p.y - MW.drag.y);
  mwDraw();
});
['pointerup','pointercancel'].forEach(ev => mwCanvas.addEventListener(ev, () => { MW.drag = null; MW.grab = null; }));
document.getElementById('mywallCm').addEventListener('input', mwDraw);
document.getElementById('mywallPick').addEventListener('click', () => document.getElementById('mywallFile').click());
document.getElementById('mywallFile').addEventListener('change', e => { if(e.target.files && e.target.files[0]) mwLoad(e.target.files[0]); e.target.value = ''; });
document.getElementById('mywallBack').addEventListener('click', () => { if(MW.step === 2){ MW.img = null; MW.p1 = MW.p2 = null; mwSetStep(1); } else mwSetStep(MW.step - 1); });
document.getElementById('mywallNext').addEventListener('click', () => {
  if(MW.step === 2){
    if(!MW.p1 || !MW.p2){ toast('Coloca las dos bolitas'); return; }
    if(mwPxPerCm() <= 0){ toast('Separa un poco las dos bolitas'); return; }
    mwSetStep(3); return;
  }
  if(MW.step === 3){
    const ppc = mwPxPerCm(); if(!ppc) return;
    _userEdited = true;
    ROOM_BY_USER = true;
    setRoom({ id:'custom', name:'Mi pared', custom:true, img: MW.img.toDataURL('image/jpeg', 0.9), w: MW.w, h: MW.h,
              pxPerCm: ppc, anchorX: MW.cx, anchorBottomY: MW.cby, fg:null, wall:null, fgDepthCm:0 });
    closeMyWall();
    toast('Esta es tu pared. Arrastra los cuadros para colocarlos');
  }
});
document.getElementById('mywallClose').addEventListener('click', closeMyWall);
mwEl.addEventListener('click', e => { if(e.target === mwEl) closeMyWall(); });
window.addEventListener('resize', () => { if(mwEl.classList.contains('open')) mwDraw(); });
