#!/usr/bin/env node
/* Turno Cero · que cada lengua quepa: abre las pantallas a 360 y a 412 px, y acostado, y falla si un letrero se corta o se sale.
   Uso: node herramientas/humo-lenguas.mjs [es,en,…] [carpeta de capturas]   (necesita Playwright; de a cinco lenguas tarda menos de un minuto) */
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, resolve } from 'node:path'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
const raiz = resolve(import.meta.dirname, '..'), [, , cuales = 'es,en,pt,fr,de,it,ru,zh,ja,ko', carpeta] = process.argv, T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };
const srv = createServer(async (q, r) => { const u = new URL(q.url, 'http://x').pathname; try { const d = await readFile(join(raiz, u === '/' ? 'index.html' : u)); r.writeHead(200, { 'content-type': T[extname(u)] || 'text/html' }).end(d); } catch { r.writeHead(404).end(); } }).listen(0);
const { chromium } = createRequire(join(execSync('npm root -g').toString().trim(), 'x'))('playwright'), nav = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await nav.newPage({ hasTouch: true }), mal = [];
p.on('pageerror', e => mal.push('error: ' + e.message)); await p.setViewportSize({ width: 412, height: 860 }); await p.goto(`http://localhost:${srv.address().port}/`); await p.waitForFunction(() => window.TURNO_CERO); await p.evaluate(() => document.fonts.ready);
/* un letrero se corta si su texto es más ancho que su caja, y se sale si pasa del borde de la pantalla */
const mira = () => p.evaluate(() => { const o = [], W = innerWidth; for (const e of document.querySelectorAll('#pantalla :is(button,h1,h2,h3,b,small,label,p,span),#hud :is(button,b,span,small)')) { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue; const r = e.getBoundingClientRect(); if (!r.width || !e.textContent.trim() || e.closest('.fichas,.grita,.vin:not(.ver)')) continue; if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth || r.right > W + 2 || r.left < -2) o.push(`${e.tagName.toLowerCase()}${e.dataset.x ? '[' + e.dataset.x + ']' : ''} «${e.textContent.trim().slice(0, 40)}»`); } return [...new Set(o)]; });
const PASOS = {
  portada: () => TURNO_CERO.P.portada(), noches: () => document.querySelector('[data-x=noches]').click(), previa: () => TURNO_CERO.P.previa(43), previa2: () => TURNO_CERO.P.previa(9),
  garaje: () => { TURNO_CERO.P.portada(); document.querySelector('[data-x=garaje]').click(); }, tienda: () => { TURNO_CERO.P.portada(); document.querySelector('[data-x=tienda]').click(); }, ajustes: () => { TURNO_CERO.P.portada(); document.querySelector('[data-x=ajustes]').click(); },
  carrera: () => TURNO_CERO.J.correr(19), pausa: () => TURNO_CERO.J.parar(), pique: () => { TURNO_CERO.J.dejar(); TURNO_CERO.J.correr(14); }, vuelo: () => { TURNO_CERO.J.dejar(); TURNO_CERO.J.correr(71); }, anuncio: () => { TURNO_CERO.J.dejar(); TURNO_CERO.P.anuncioCasa(1); },
};
let n = 0;
for (const k of cuales.split(',')) {
  await p.evaluate(k => { const T = TURNO_CERO; T.J.lengua(k); T.S.e.paso = 100; T.S.e.ajustes.calidad = 0; }, k);
  for (const [paso, f] of Object.entries(PASOS)) { await p.evaluate(f); for (const [w, h] of [[360, 740], [412, 860], [800, 380]]) { await p.setViewportSize({ width: w, height: h }); const v = await mira(); n++; if (v.length) mal.push(`${k} · ${paso} · ${w}: ${v.join(' · ')}`); if (carpeta) await p.screenshot({ path: join(carpeta, `${k}-${paso}-${w}.png`) }); } }
}
console.log(mal.length ? `✗ ${mal.length} cosas:\n  ` + mal.join('\n  ') : `✓ ${cuales}: ${n} pantallas, todo cabe`); await nav.close(); srv.close(); process.exit(mal.length ? 1 : 0);
