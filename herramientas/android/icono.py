#!/usr/bin/env python3
"""Turno Cero · el ícono y la pantalla de inicio del APK. Salen del mismo ícono de la web y el escritorio (src/web/icono-512.png): uno
solo en todas partes. Rehace todos los tamaños de res/: python3 herramientas/android/icono.py   (necesita Pillow)"""
from pathlib import Path
from PIL import Image, ImageDraw
import re

RAIZ = Path(__file__).resolve().parents[2]
RES, ICONO = RAIZ / 'herramientas/android/android/app/src/main/res', Image.open(RAIZ / 'src/web/icono-512.png').convert('RGB')
NOCHE, FRANJA = ICONO.getpixel((4, 4)), ICONO.getpixel((4, 450))

def tela(w, h, lado):
    """El ícono centrado en una hoja más grande, con la franja naranja prolongada hasta los bordes."""
    im = Image.new('RGB', (w * 2, h * 2), NOCHE); k = lado * 2 / 512; x0, y0 = w - lado, h - lado
    y = lambda x, b: y0 + (b - 0.2822 * ((x - x0) / k)) * k
    ImageDraw.Draw(im).polygon([(0, y(0, 397)), (w * 2, y(w * 2, 397)), (w * 2, y(w * 2, 537.5)), (0, y(0, 537.5))], fill=FRANJA)
    im.paste(ICONO.resize((lado * 2, lado * 2), Image.LANCZOS), (x0, y0)); return im.resize((w, h), Image.LANCZOS)

def guardar(im, ruta):
    ruta.parent.mkdir(parents=True, exist_ok=True); im.save(ruta, optimize=True)

for carpeta, base in {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
    d = RES / f'mipmap-{carpeta}'; plano = ICONO.resize((base, base), Image.LANCZOS); guardar(plano, d / 'ic_launcher.png')
    m = Image.new('L', (base * 4, base * 4), 0); ImageDraw.Draw(m).ellipse([0, 0, base * 4 - 1, base * 4 - 1], fill=255); r = plano.convert('RGBA'); r.putalpha(m.resize((base, base), Image.LANCZOS)); guardar(r, d / 'ic_launcher_round.png')
    t = base * 9 // 4; guardar(tela(t, t, round(t * 0.72)), d / 'ic_launcher_foreground.png')
for ruta in RES.glob('drawable*/splash.png'):
    w, h = Image.open(ruta).size; guardar(tela(w, h, round(min(w, h) * 0.42)), ruta)
for f in RES.glob('values/ic_launcher_background.xml'):
    f.write_text(re.sub(r'#[0-9A-Fa-f]{6}', '#%02X%02X%02X' % NOCHE, f.read_text()))
print('ícono y pantallas de inicio listos')
