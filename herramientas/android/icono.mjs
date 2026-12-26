#!/usr/bin/env node
/* Turno Cero · el ícono y la pantalla de inicio: el cero del logo (una llanta con la aguja clavada en las doce) sobre papel rosado.
   Rehace todos los tamaños de res/ y el de la web: node herramientas/android/icono.mjs   (necesita Playwright con Chromium) */
import { readdirSync, existsSync, writeFileSync } from 'node:fs'; import { join } from 'node:path'; import { createRequire } from 'node:module'; import { CERO, logo } from '../../src/juego/logo.js';
const { chromium } = createRequire(import.meta.url)('playwright'), aqui = import.meta.dirname, RES = join(aqui, 'android/app/src/main/res'), PAPEL = '#ff8fb8', ROJO = '#c3122f', TINTA = '#15131a';
/* el cero en un cuadro de 512; k: su tamaño */
const cero = (k, papel) => `<svg viewBox="0 0 512 512" width="100%" height="100%" style="display:block">${papel ? `<path d="M0 0H512V512H0Z" fill="${PAPEL}"/><path d="M0 404L160 380 330 398 512 356V512H0Z" fill="${ROJO}"/>` : ''}<g transform="translate(256 256) rotate(-7) scale(${3.15 * k} ${3.9 * k}) translate(-61 -50)" stroke-linejoin="round"><path d="${CERO}" fill="${TINTA}" fill-rule="evenodd"/><path d="${CERO}" fill="none" stroke="${TINTA}" stroke-width="4"/><path d="M16 50Q16 15 61 15" fill="none" stroke="#fffdf6" stroke-width="4.5" stroke-dasharray="15 7"/><path d="M66 24L61.500 50 53 29Z" fill="${ROJO}"/></g></svg>`;
const b = await chromium.launch(), p = await b.newPage();
async function saca(f, w, h, html, claro = false) { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<body style="margin:0;width:${w}px;height:${h}px;overflow:hidden">${html}</body>`); await p.screenshot({ path: f, omitBackground: claro }); }
for (const [d, n] of [['mdpi', 48], ['hdpi', 72], ['xhdpi', 96], ['xxhdpi', 144], ['xxxhdpi', 192]]) {
  const c = join(RES, 'mipmap-' + d), g = n * 108 / 48, caja = (r, x) => `<div style="width:${n}px;height:${n}px;border-radius:${r};overflow:hidden">${x}</div>`;
  await saca(join(c, 'ic_launcher.png'), n, n, caja('18%', cero(1, true)), true); await saca(join(c, 'ic_launcher_round.png'), n, n, caja('50%', cero(0.9, true)), true); await saca(join(c, 'ic_launcher_foreground.png'), g, g, cero(0.6), true);
}
const T = { 'port-mdpi': [320, 480], 'port-hdpi': [480, 800], 'port-xhdpi': [720, 1280], 'port-xxhdpi': [960, 1600], 'port-xxxhdpi': [1280, 1920], 'land-mdpi': [480, 320], 'land-hdpi': [800, 480], 'land-xhdpi': [1280, 720], 'land-xxhdpi': [1600, 960], 'land-xxxhdpi': [1920, 1280] };
const inicio = (w, h) => `<div style="background:${PAPEL};width:${w}px;height:${h}px;display:grid;place-items:center"><div style="width:${Math.min(w * 0.74, h * 0.9)}px">${logo(ROJO, PAPEL, TINTA)}</div></div>`;
for (const d of readdirSync(RES).filter(d => existsSync(join(RES, d, 'splash.png')))) { const [w, h] = T[d.replace('drawable-', '')] || [480, 320]; await saca(join(RES, d, 'splash.png'), w, h, inicio(w, h)); }
await saca(join(aqui, '../../src/web/icono-512.png'), 512, 512, cero(0.94, true));
writeFileSync(join(RES, 'values/ic_launcher_background.xml'), `<resources><color name="ic_launcher_background">${PAPEL.toUpperCase()}</color></resources>\n`);
await b.close(); console.log('✓ íconos y pantallas de inicio');
