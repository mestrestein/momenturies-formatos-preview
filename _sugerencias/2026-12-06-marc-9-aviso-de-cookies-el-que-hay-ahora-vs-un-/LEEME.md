# Sugerencia #9: Aviso de cookies: el que hay ahora vs un panel abajo que no bloquea

_Marc · 2026-12-06 · propuesta_

Aitor, como no encontramos tu parche del 3-dic (MOM-47, la barra que no bloquea), hemos preparado otra para que compares lo que hay ahora con lo que se podría poner. NO está publicada.

Por qué: con el aviso actual, que bloquea la web, de 90 visitas de Instagram/Facebook en el móvil (29-nov → 4-dic) 66 se fueron sin elegir en 4-7 segundos, 20 aceptaron y 4 rechazaron. En la ficha del Cuadro sale arriba y tapa el título.

La propuesta (capturas en la comparativa adjunta):
- Panel abajo que no bloquea: sin fondo oscuro y con scroll, así que se ve el producto.
- Una frase: «Usamos cookies propias y de terceros para medir la web y nuestros anuncios.» + Más info · Configurar.
- Rechazar y Aceptar iguales (mismo color y tamaño), Configurar como enlace; al abrirlo salen las opciones de siempre con «Guardar».
- Sigue cumpliendo con la AEPD: nada de Meta, Google ni Klaviyo se carga hasta que se elige.
- Contador anónimo: un valor nuevo, «navega» (usa la web sin elegir = se queda), aparte de «sin_elegir» (se va), para comparar antes/después.
- Va con dos cosas más: el seguimiento deja de contar la revisión de anuncios de Meta (las «visitas» de los anuncios pausados del 1-dic), y en la ficha del Cuadro las 12 miniaturas del móvil dibujado se cargan al acercarse (antes competían con la foto principal).

Archivos: consent.js, seguimiento.js y ficha-cuadro.html. En ficha-cuadro.html he cambiado tu bloque del 30-nov del aviso compacto (quitado lo de .modal y .mmck-fondo, que ya no se usan).

Lo que te pido: si encuentras tu barra, la comparamos con esta y nos quedamos con la mejor; si no, ¿te parece bien publicar esta? Cuando salga, encendemos la ABO por ángulos optimizada a carrito, como quedamos el 4-dic. Marc
