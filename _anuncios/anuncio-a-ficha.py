#!/usr/bin/env python3
"""Prepara el creativo de un anuncio para la primera imagen de la ficha del Cuadro (22-dic-2026, Aitor).

Uso (desde la carpeta del repo):
    python3 _anuncios/anuncio-a-ficha.py NAV-I-NIETO https://media.momenturies.com/media/....png
    python3 _anuncios/anuncio-a-ficha.py NAV-F572b  https://media.momenturies.com/media/....mp4

El enlace es la dirección pública del creativo 1:1 en la biblioteca de media del Vestuario (media_buscar).
Necesita ffmpeg. Deja en fotos/anuncios/:
    imagen → <codigo>.webp (1200 px) + sz/<codigo>-560/760/900.webp + mini/<codigo>.webp (240 px)
    vídeo  → <codigo>.mp4 (720 px, ~2-3 MB, arranca mientras baja) + <codigo>-poster.webp + mini/<codigo>.webp
Después solo hay que añadir su línea en anuncios-ficha.js (el script la escribe al final para copiarla).
"""
import os, subprocess, sys, tempfile

def sh(*a):
    subprocess.run(a, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    codigo, url = sys.argv[1], sys.argv[2]
    nombre = codigo.lower()
    base = os.path.join('fotos', 'anuncios')
    for d in ('', 'sz', 'mini'):
        os.makedirs(os.path.join(base, d), exist_ok=True)
    es_video = url.lower().split('?')[0].endswith(('.mp4', '.mov', '.webm'))
    with tempfile.TemporaryDirectory() as tmp:
        orig = os.path.join(tmp, 'orig' + os.path.splitext(url.split('?')[0])[1])
        # con curl: el servidor de media rechaza las descargas hechas desde Python (403)
        sh('curl', '-sSfL', '-o', orig, url)
        cuadrado = 'crop=min(iw\\,ih):min(iw\\,ih)'
        if es_video:
            mp4 = os.path.join(base, nombre + '.mp4')
            # 720 px, H.264 con +faststart: el móvil empieza a reproducir mientras baja (no espera al archivo entero)
            sh('ffmpeg', '-y', '-i', orig, '-vf', cuadrado + ',scale=720:720', '-c:v', 'libx264', '-preset', 'medium',
               '-crf', '30', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', mp4)
            sh('ffmpeg', '-y', '-ss', '0.3', '-i', orig, '-frames:v', '1', '-vf', cuadrado + ',scale=720:720', '-q:v', '78',
               os.path.join(base, nombre + '-poster.webp'))
            sh('ffmpeg', '-y', '-ss', '0.3', '-i', orig, '-frames:v', '1', '-vf', cuadrado + ',scale=240:240', '-q:v', '75',
               os.path.join(base, 'mini', nombre + '.webp'))
            linea = f"  '{codigo}': {{ angulo:'?', video:'fotos/anuncios/{nombre}.mp4', poster:'fotos/anuncios/{nombre}-poster.webp', titular:'?', frase:'?' }},"
        else:
            sh('ffmpeg', '-y', '-i', orig, '-vf', cuadrado + ',scale=1200:1200', '-q:v', '82', os.path.join(base, nombre + '.webp'))
            for w in (560, 760, 900):
                sh('ffmpeg', '-y', '-i', orig, '-vf', f'{cuadrado},scale={w}:{w}', '-q:v', '80', os.path.join(base, 'sz', f'{nombre}-{w}.webp'))
            sh('ffmpeg', '-y', '-i', orig, '-vf', cuadrado + ',scale=240:240', '-q:v', '75', os.path.join(base, 'mini', nombre + '.webp'))
            linea = f"  '{codigo}': {{ angulo:'?', foto:'fotos/anuncios/{nombre}', titular:'?', frase:'?' }},"
    for raiz, _, archivos in os.walk(base):
        for a in sorted(archivos):
            if a.startswith(nombre):
                p = os.path.join(raiz, a)
                print(f'{p:60s} {os.path.getsize(p) / 1024:8.0f} KB')
    print('\nLínea para anuncios-ficha.js (rellena los ?):\n' + linea)

if __name__ == '__main__':
    main()
