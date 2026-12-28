#!/usr/bin/env python3
"""Fotos rápidas: genera los AVIF de assets/fotos/avif/ y pone en cada página el <picture> que los usa.

  python3 herramientas/fotos.py          crea lo que falte y actualiza el HTML
  python3 herramientas/fotos.py --todo   vuelve a crear todos los AVIF

Necesita Pillow 11.3 o superior. Se ejecuta después de agregar una foto o de cambiar un <img> de /assets/fotos/.
Cada navegador baja solo el tamaño que muestra. En el celular en vertical, las fotos a pantalla completa
usan un recorte 2:3 ("-v"): lo que se quita es lo que la pantalla ya dejaba fuera. El WebP queda como respaldo.
"""
import pathlib, re, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
FOTOS = RAIZ / 'assets/fotos'
CALIDAD = 46  # comparada al 100 % con el original: no se distingue
TEXTURA = {'nazca': 38, 'islas-ballestas': 40}  # piedra y roca: el grano esconde la compresión
ANCHOS = {2400: (900, 1200, 1600, 2400), 1800: (900, 1500, 1800), 1500: (600, 900, 1200, 1500), 1400: (800, 1100, 1400), 1080: (600, 800, 1080), 1000: (600, 800, 1000)}
# Recorte vertical: el mismo object-position horizontal (en %) que la foto tiene en el CSS del celular
VERTICAL = {'portada': 22, 'lima-catedral': 50, 'islas-ballestas': 48, 'paracas': 50, 'ica': 50, 'nazca': 50, 'caral': 50, 'arequipa': 50, 'huaraz': 50}
MEDIO = '(max-width: 820px) and (max-aspect-ratio: 2/3)'


def variantes(nombre):
    ancho, alto = Image.open(FOTOS / f'{nombre}.webp').size
    v = round(alto * 2 / 3)
    return ANCHOS[ancho], ((640, v) if v <= 800 else (640, 800, v)) if nombre in VERTICAL else ()


def crear(t):
    nombre, w, vertical, destino = t
    im = Image.open(FOTOS / f'{nombre}.webp').convert('RGB')
    if vertical:
        c = round(im.height * 2 / 3)
        x = round((im.width - c) * VERTICAL[nombre] / 100)
        im = im.crop((x, 0, x + c, im.height))
    if w < im.width:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(destino, 'AVIF', quality=TEXTURA.get(nombre, CALIDAD), speed=4)


def srcset(nombre, anchos, v=''):
    return ', '.join(f'/assets/fotos/avif/{nombre}{v}-{w}.avif {w}w' for w in anchos)


def envolver(m):
    img = m[0]
    nombre = re.search(r' src="/assets/fotos/([\w-]+)\.webp"', img)[1]
    if nombre == 'souma-logo':
        return img
    if ' loading="lazy"' in img and ' decoding=' not in img:
        img = img.replace(' loading="lazy"', ' loading="lazy" decoding="async"')
    sizes = re.search(r' sizes="([^"]*)"', img)[1]
    anchos, vert = variantes(nombre)
    completa = '150vh' in sizes or '190vw' in sizes
    s = ''
    if completa:
        s = f'<source type="image/avif" media="{MEDIO}" srcset="{srcset(nombre, vert, "-v")}" sizes="67vh">'
        sizes = sizes if '150vh' in sizes else '(max-width: 820px) 190vw, 100vw'  # movimiento.js las lleva a todo el ancho
    return f'<picture>{s}<source type="image/avif" srcset="{srcset(nombre, anchos)}" sizes="{sizes}">{img}</picture>'


if __name__ == '__main__':
    (FOTOS / 'avif').mkdir(exist_ok=True)
    paginas = [p for p in RAIZ.rglob('*.html') if '/assets/fotos/' in p.read_text()]
    usadas = set()
    for p in paginas:
        t = p.read_text()
        n = re.sub(r'<picture>(?:<source[^>]*>)*(<img[^>]*>)</picture>', r'\1', t)
        n = re.sub(r'<img[^>]* src="/assets/fotos/[^>]*>', envolver, n)
        usadas |= set(re.findall(r'avif/([\w-]+?)(?:-v)?-\d+\.avif', n))
        if n != t:
            p.write_text(n)
            print('actualizada', p.relative_to(RAIZ))
    faltan = []
    for nombre in sorted(usadas):
        for vertical, anchos in enumerate(variantes(nombre)):
            for w in anchos:
                d = FOTOS / 'avif' / f'{nombre}{"-v" if vertical else ""}-{w}.avif'
                if '--todo' in sys.argv or not d.exists():
                    faltan.append((nombre, w, vertical, d))
    with ProcessPoolExecutor(6) as ex:
        list(ex.map(crear, faltan))
    print(f'{len(faltan)} AVIF creados')
