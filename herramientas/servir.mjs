/* Turno Cero · herramientas/servir.mjs — sirve la carpeta del juego y abre Chromium: lo comparten las pruebas de humo. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const RAIZ = normalize(join(import.meta.dirname, '..'));
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.bin': 'application/octet-stream' };
export async function abrir(viewport, { raiz = RAIZ, pagina = '', ...mas } = {}) {
  raiz = normalize(join(raiz, sep));
  const srv = createServer(async (q, r) => {
    const ruta = normalize(join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!ruta.startsWith(raiz)) { r.writeHead(403).end(); return; }
    try { const f = ruta.endsWith(sep) ? join(ruta, 'index.html') : ruta; r.writeHead(200, { 'content-type': TIPOS[extname(f)] || 'application/octet-stream' }).end(await readFile(f)); } catch { r.writeHead(404).end(); }
  }).listen(0);
  let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(join(execSync('npm root -g').toString().trim(), 'x'))('playwright'); }
  const nav = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }), p = await (await nav.newContext({ viewport, hasTouch: true, ...mas })).newPage(), errores = [];
  p.on('pageerror', e => errores.push(e.message)); p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
  return { p, errores, url: `http://localhost:${srv.address().port}/${pagina}`, cierra: async () => { await nav.close(); srv.close(); } };
}
/** Lo que se mide en cada pantalla: nada se sale por los lados, ningún texto se corta y todo botón se deja tocar (44 px). */
export async function medir(p) {
  return p.evaluate(() => { const o = []; for (const b of document.querySelectorAll('#pantalla button,#pantalla a,#pantalla select,#pantalla input:not([type=file]),#hud:not([hidden]) button')) { const c = b.getBoundingClientRect(); if (!c.width) continue; if (c.height < 43.5 || c.width < 43.5) o.push('chico ' + Math.round(c.width) + '×' + Math.round(c.height) + ' ' + b.textContent.trim().slice(0, 24)); if (!b.closest('.fichas') && (c.left < -1 || c.right > innerWidth + 1)) o.push('fuera ' + b.textContent.trim().slice(0, 24)); if (!b.classList.contains('pu') && b.scrollWidth > b.clientWidth + 2) o.push('texto cortado ' + b.textContent.trim().slice(0, 24)); } if (document.documentElement.scrollWidth > innerWidth) o.push('la página se desborda'); return o; });
}
