/* anuncios-ficha.js (22-dic-2026, Aitor) · Qué ve PRIMERO en la ficha del Cuadro quien llega de cada anuncio de Meta.

   Cómo funciona
   - Meta pone el nombre del anuncio en utm_content («NAV-I-NIETO · Abuelos (nieto lejos) · Cada día en su salón»).
     El código es lo de antes del primer «·» (NAV-I-NIETO).
   - Si el código está en ANUNCIOS: la primera foto (o vídeo) de la galería es la del anuncio, con su titular y su frase.
     Detrás van las fotos de la ficha de su mismo ángulo, luego las de los ángulos más cercanos y después el resto.
   - Si el anuncio no está en la tabla (nuevo o sin creativo propio): se adivina el ángulo por las palabras del nombre
     (PALABRAS) y sale primero la foto de la ficha de ese ángulo (PORTADA). Nunca se queda en blanco.
   - Sin anuncio (orgánico, directo…): la ficha de siempre. Se puede probar con ?ad=NAV-I-NIETO o ?ang=sin-agujeros,
     y ver la ficha normal con ?ficha=normal.

   Añadir un anuncio nuevo
   1. python3 _anuncios/anuncio-a-ficha.py CODIGO <enlace del creativo 1:1 en la biblioteca de media del Vestuario>
      (deja la foto o el vídeo ligeros en fotos/anuncios/ y escribe la línea para copiarla aquí)
   2. Pegar la línea en ANUNCIOS y rellenar ángulo, titular y frase.
   3. Subir el número de anuncios-ficha.js?v=… en ficha-cuadro.html (también al quitar o cambiar): si no, el navegador
      puede seguir usando la tabla anterior.
   Quitar un anuncio: borrar su línea (y, si se quiere, sus archivos de fotos/anuncios/). No pasa nada si se queda:
   solo se usa si alguien llega con ese código.

   Ángulos (los mismos de la biblioteca de media del Vestuario): regalo, emocion, movil, sin-agujeros, casa-vacia,
   navidad, distancia, aluminio, verlo-antes, lugares.
   Las fotos de la ficha llevan su ángulo en ficha-cuadro.html (GAL, campo ang). */
window.MM_ANUNCIOS = {

  /* código → creativo propio. foto = ruta sin .webp (con sus tamaños en sz/); video + poster para los vídeos */
  ANUNCIOS: {
    'NAV-I-NIETO':       { angulo:'distancia', foto:'fotos/anuncios/nav-i-nieto', titular:'Cada día en su salón', frase:'Aunque estéis lejos: vuestra foto en metal, en su salón, cada día.' },
    'NAV-I-GEL':         { angulo:'regalo', foto:'fotos/anuncios/nav-i-gel', titular:'El regalo que le hará llorar', frase:'Ni otro set de gel ni otra colonia: vuestra foto en metal, con tu dedicatoria detrás.' },
    'NAV-I-DEDICATORIA': { angulo:'regalo', foto:'fotos/anuncios/nav-i-dedicatoria', titular:'El regalo que dice lo que sientes', frase:'Por delante, vuestra foto; por detrás, tu dedicatoria. Un regalo que se entiende solo.' },
    'NAV-F572b':         { angulo:'sin-agujeros', video:'fotos/anuncios/nav-f572b.mp4', poster:'fotos/anuncios/nav-f572b-poster.webp', titular:'Cuélgalo con un imán', frase:'Sin taladro ni clavos: pega la base, acerca el cuadro y el imán hace clic.' },
    'NAV-A1':            { angulo:'navidad', video:'fotos/anuncios/nav-a1.mp4', poster:'fotos/anuncios/nav-a1-poster.webp', titular:'Regálales su historia', frase:'La foto de su vida en metal HD, con vuestra dedicatoria detrás.' },
    'NAV-A5':            { angulo:'distancia', video:'fotos/anuncios/nav-a5.mp4', poster:'fotos/anuncios/nav-a5-poster.webp', titular:'Que os vean cada día', frase:'Para los abuelos: sus nietos en el salón, cada día, aunque estéis lejos.' },
    'NAV-M579':          { angulo:'regalo', video:'fotos/anuncios/nav-m579.mp4', poster:'fotos/anuncios/nav-m579-poster.webp', titular:'Vuestro momento, para siempre', frase:'Vuestra foto favorita en metal, con tu dedicatoria detrás.' },
    'NAV-V2v5':          { angulo:'emocion', video:'fotos/anuncios/nav-v2v5.mp4', poster:'fotos/anuncios/nav-v2v5-poster.webp', titular:'Una pared que crece con ellos', frase:'Sus primeros años, fuera del móvil y en vuestra pared.' },
    'NAV-V7v6':          { angulo:'regalo', video:'fotos/anuncios/nav-v7v6.mp4', poster:'fotos/anuncios/nav-v7v6-poster.webp', titular:'Lo que de verdad quieren', frase:'Te lo han dado todo: regálales estar juntos cada día.' },
    'NAV-V11b':          { angulo:'verlo-antes', video:'fotos/anuncios/nav-v11b.mp4', poster:'fotos/anuncios/nav-v11b-poster.webp', titular:'Míralo en tu pared antes', frase:'Sube tu foto y mira cómo queda en tu pared antes de pagar nada.' },
    /* 25-dic: relevo del anuncio de colgado, con el vídeo real que ya está en la ficha (MOM-77) */
    'ENE-CM':            { angulo:'sin-agujeros', video:'fotos/pdp/video/ficha-colgado-claudia-marc-1x1-v2.mp4', poster:'fotos/pdp/video/ficha-colgado-claudia-marc-1x1-poster.webp', titular:'Cuélgalo con un imán', frase:'Limpia, pega el protector, pon el imán y cuelga tu cuadro. Sin taladro y sin agujeros.' },
    /* sin creativo propio: solo ángulo y textos (sale primero la foto de la ficha de su ángulo) */
    'NAV-C-PADRES':      { angulo:'emocion', titular:'Crecen tan rápido', frase:'Sus primeros años, fuera del móvil y en vuestra pared.' }
  },

  /* otros nombres del mismo creativo (versiones b, copias…) */
  ALIAS: { 'NAV-I-GELb':'NAV-I-GEL', 'NAV-I-DEDICATORIAb':'NAV-I-DEDICATORIA', 'NAV-F572':'NAV-F572b', 'NAV-V11':'NAV-V11b', 'NAV-V7v5':'NAV-V7v6',
           'ENE-NIETO':'NAV-I-NIETO', 'ENE-DEDICATORIA':'NAV-I-DEDICATORIA', 'ENE-V11':'NAV-V11b' },

  /* anuncio que no está en la tabla: ángulo por palabras de su nombre (de arriba abajo, gana la primera).
     El tercer valor, si lo hay, es la foto de la ficha que sale primero (si no, la de PORTADA de su ángulo). */
  PALABRAS: [
    [/hij[oa]|padres|madre|mam[aá]|pap[aá]/, 'regalo', 'fotos/pdp/gen-te-lo-han-dado-todo'],
    [/abuel|niet|lejos|distancia|echan de menos/, 'distancia'],
    [/im[aá]n|taladro|agujer|colgad|manitas|inquilin|alquiler|fianza/, 'sin-agujeros'],
    [/metal|alumin|calidad|esc[eé]ptic/, 'aluminio'],
    [/indecis|m[ií]ralo|pru[eé]balo|perfeccionist|antes de/, 'verlo-antes'],
    [/pareja|novi[oa]|aniversario|dedicatoria|regalo/, 'regalo'],
    [/familia|ni[nñ]os|beb[eé]|crecen|primerizo/, 'emocion'],
    [/m[oó]vil|galer[ií]a|carrete/, 'movil'],
    [/navidad|nochebuena|reyes/, 'navidad'],
    [/mudad|casa vac|pared/, 'casa-vacia']
  ],

  /* foto de la ficha que sale primero cuando el anuncio no tiene creativo propio (ruta sin .webp) */
  PORTADA: {
    'regalo':'fotos/pdp/gen-dedicatoria-delante-detras', 'navidad':'fotos/pdp/gen-dedicatoria-delante-detras',
    'distancia':'fotos/pdp/gen-regalo', 'emocion':'fotos/pdp/gen-pared-en-familia',
    'sin-agujeros':'fotos/pdp/gen-colgado-segundos-v2', 'aluminio':'fotos/pdp/gen-metal-para-siempre',
    'verlo-antes':'fotos/pdp/gen-elige-combinacion', 'lugares':'fotos/pdp/gen-elige-donde-colgarlo',
    'movil':'fotos/pdp/gen-momento-movil-pared-v2', 'casa-vacia':'fotos/pdp/gen-casita-con-historia'
  },

  /* después de las de su ángulo, en este orden */
  CERCANOS: {
    'distancia':['emocion','regalo'], 'navidad':['regalo','emocion'], 'regalo':['emocion','navidad'],
    'emocion':['regalo','casa-vacia'], 'movil':['emocion','verlo-antes'], 'casa-vacia':['lugares','emocion'],
    'sin-agujeros':['lugares','aluminio'], 'aluminio':['sin-agujeros'], 'verlo-antes':['lugares','movil'],
    'lugares':['verlo-antes','casa-vacia']
  },

  /* las dudas de cualquier comprador: una foto de cada una entra pronto aunque el ángulo sea otro */
  DUDAS: ['sin-agujeros', 'aluminio', 'verlo-antes']
};
