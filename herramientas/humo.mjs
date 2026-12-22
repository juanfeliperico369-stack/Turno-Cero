/* Turno Cero · la prueba de humo (corta, ~30 s): sirve la página, la abre a 412 × 860, toca Jugar, espera por estado a que
   El Poblado quede jugable y maneja 2 s con la tecla W. Falla si no carga, si no avanza o si hay errores en la consola.
   Uso: node herramientas/humo.mjs   (necesita Playwright con Chromium; no corre en la CI) */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const raiz = normalize(join(import.meta.dirname, '..'));
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream' };
const srv = createServer(async (q, r) => {
  const ruta = normalize(join(raiz, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!ruta.startsWith(raiz)) { r.writeHead(403).end(); return; }
  try { const f = ruta.endsWith('/') ? join(ruta, 'index.html') : ruta; r.writeHead(200, { 'content-type': tipos[extname(f)] || 'application/octet-stream' }).end(await readFile(f)); }
  catch { r.writeHead(404).end(); }
}).listen(0);
const puerto = srv.address().port;
let pw; try { pw = createRequire(import.meta.url)('playwright'); } catch { pw = createRequire(join(execSync('npm root -g').toString().trim(), 'x'))('playwright'); }
const nav = await pw.chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await nav.newPage({ viewport: { width: 412, height: 860 } });
const errores = []; p.on('pageerror', e => errores.push(e.message)); p.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
let ok = false, info = {};
try {
  await p.goto(`http://localhost:${puerto}/`); await p.click('#jugar', { timeout: 15000 });
  await p.waitForFunction(() => window.TURNO_CERO?.estado().listo, null, { timeout: 90000 });
  const antes = await p.evaluate(() => window.TURNO_CERO.estado().recorrido);
  await p.keyboard.down('KeyW'); await p.waitForFunction(a => window.TURNO_CERO.estado().recorrido > a + 5, antes, { timeout: 10000 }); await p.keyboard.up('KeyW');
  info = await p.evaluate(() => { const e = window.TURNO_CERO.estado(); return { vehiculo: e.vehiculo, barrio: e.barrio, recorrido: Math.round(e.recorrido), omitidos: e.carga.errores?.length + e.carga.omisiones?.length }; });
  ok = !errores.length;
} catch (e) { errores.push(e.message); }
await nav.close(); srv.close();
console.log(ok ? '✓ humo: jugable a 412 × 860' : '✗ humo', JSON.stringify(info), errores.length ? errores.slice(0, 5) : '');
process.exit(ok ? 0 : 1);
