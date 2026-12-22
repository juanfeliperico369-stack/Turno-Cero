#!/usr/bin/env python3
"""Turno Cero · el ícono y la pantalla de inicio del APK, dibujados aquí (diseño propio, sin arte ajeno).
Un «0» de pista: el anillo ámbar con la raya blanca discontinua del carril, sobre el asfalto de noche, y una franja de
cuadros de meta. Rehace todos los tamaños de res/: python3 herramientas/android/icono.py"""
from pathlib import Path
from PIL import Image, ImageDraw
import math

RES = Path(__file__).resolve().parent / 'android/app/src/main/res'
ASFALTO, AMBAR, BLANCO, NOCHE = (29, 32, 36), (242, 165, 26), (240, 238, 230), (18, 20, 24)

def anillo(d, cx, cy, r, grosor):
    d.ellipse([cx - r, cy - r * 1.18, cx + r, cy + r * 1.18], outline=AMBAR, width=grosor)
    rr, n = r - grosor / 2, 14
    for i in range(n):
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 0.45) / n
        pts = [(cx + rr * math.cos(a0 + (a1 - a0) * k / 6), cy + rr * 1.18 * math.sin(a0 + (a1 - a0) * k / 6)) for k in range(7)]
        d.line(pts, fill=BLANCO, width=max(1, grosor // 7))

def meta(d, x0, y0, ancho, alto, filas=2):
    lado = alto / filas
    for f in range(filas):
        for c in range(int(ancho / lado) + 1):
            if (f + c) % 2 == 0 and x0 + c * lado < x0 + ancho - 1:
                d.rectangle([x0 + c * lado, y0 + f * lado, min(x0 + ancho, x0 + (c + 1) * lado) - 1, y0 + (f + 1) * lado - 1], fill=BLANCO)

def figura(tam, fondo=True, escala=1.0):
    im = Image.new('RGBA', (tam, tam), ASFALTO + (255,) if fondo else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    s = tam * escala
    anillo(d, tam / 2, tam / 2 - s * 0.03, s * 0.27, max(2, int(s * 0.09)))
    meta(d, tam / 2 - s * 0.3, tam / 2 + s * 0.36, s * 0.6, s * 0.08)
    return im

def guardar(im, ruta):
    ruta.parent.mkdir(parents=True, exist_ok=True); im.save(ruta)

for carpeta, base in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    guardar(figura(base), RES / f'mipmap-{carpeta}/ic_launcher.png')
    redondo = figura(base); mascara = Image.new('L', (base, base), 0); ImageDraw.Draw(mascara).ellipse([0, 0, base - 1, base - 1], fill=255)
    redondo.putalpha(mascara); guardar(redondo, RES / f'mipmap-{carpeta}/ic_launcher_round.png')
    guardar(figura(base * 9 // 4, fondo=False, escala=0.62), RES / f'mipmap-{carpeta}/ic_launcher_foreground.png')
for ruta in RES.glob('drawable*/splash.png'):
    w, h = Image.open(ruta).size
    im = Image.new('RGB', (w, h), NOCHE); d = ImageDraw.Draw(im); m = min(w, h)
    anillo(d, w / 2, h / 2, m * 0.16, max(3, int(m * 0.05))); meta(d, w / 2 - m * 0.18, h / 2 + m * 0.24, m * 0.36, m * 0.05)
    im.save(ruta)
colores = RES / 'values/ic_launcher_background.xml'
if colores.exists():
    t = colores.read_text()
    import re
    colores.write_text(re.sub(r'#[0-9A-Fa-f]{6}', '#1D2024', t))
print('ícono y pantallas de inicio listos')
