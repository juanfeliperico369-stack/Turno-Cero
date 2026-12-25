/* Turno Cero · la prueba de humo (corta): sirve la página a 412 × 860 y juega de verdad. Falla si algo no carga, no avanza o
   deja errores en la consola.
   Uso: node herramientas/humo.mjs           la campaña: del prólogo a la carrera, con los botones de la pantalla
        node herramientas/humo.mjs mundo     el mundo abierto: El Poblado carga y el carro avanza
        node herramientas/humo.mjs <un.html> la campaña empaquetada, abierta como archivo y sin internet
    (necesita Playwright con Chromium; no corre en la CI) */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
const raiz = normalize(join(import.meta.dirname, '..'));
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.bin': 'application/octet-stream' };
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
const que = process.argv[2]; let ok = false, info = {};
try {
  if (que === 'mundo') {
    await p.goto(`http://localhost:${puerto}/mundo.html`); await p.click('#jugar', { timeout: 15000 });
    await p.waitForFunction(() => window.TURNO_CERO?.estado().listo, null, { timeout: 90000 });
    const antes = await p.evaluate(() => window.TURNO_CERO.estado().recorrido);
    await p.keyboard.down('KeyW'); await p.waitForFunction(a => window.TURNO_CERO.estado().recorrido > a + 5, antes, { timeout: 10000 }); await p.keyboard.up('KeyW');
    info = await p.evaluate(() => { const e = window.TURNO_CERO.estado(); return { vehiculo: e.vehiculo, barrio: e.barrio, recorrido: Math.round(e.recorrido), omitidos: e.carga.errores?.length + e.carga.omisiones?.length }; });
  } else {
    if (que) { await p.context().setOffline(true); await p.goto(pathToFileURL(resolve(que)).href); } else await p.goto(`http://localhost:${puerto}/`);
    await p.click('[data-x=jugar]', { timeout: 20000 }); await p.click('[data-x=saltar]'); await p.click('.tempo ~ .vin, [data-x=mas]'); await p.click('[data-x=saltar]'); await p.click('[data-x=ya]');
    await p.waitForFunction(() => TURNO_CERO.que === 'carrera' && TURNO_CERO.C.fase === 'carrera', null, { timeout: 25000 });
    const antes = await p.evaluate(() => TURNO_CERO.C.jugador.prog); await p.dispatchEvent('[data-k=nitro]', 'pointerdown', { pointerId: 1 }).catch(() => {});
    await p.waitForFunction(a => TURNO_CERO.C.jugador.prog > a + 60, antes, { timeout: 20000 }); info = await p.evaluate(() => ({ noche: TURNO_CERO.C.nivel.n, km_h: Math.round(TURNO_CERO.C.jugador.v * 3.6), nitros: TURNO_CERO.C.jugador.nitros, ms: Math.round(TURNO_CERO.V.ms) }));
  }
  ok = !errores.length;
} catch (e) { errores.push(e.message); }
await nav.close(); srv.close();
console.log(ok ? '✓ humo: jugable a 412 × 860' : '✗ humo', JSON.stringify(info), errores.length ? errores.slice(0, 5) : '');
process.exit(ok ? 0 : 1);
