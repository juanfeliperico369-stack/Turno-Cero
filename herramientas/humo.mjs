/* Turno Cero · la prueba de humo del mundo abierto (corta, ~30 s): sirve la página, la abre a 412 × 860, toca Jugar, espera por estado a que
   El Poblado quede jugable y maneja 2 s con la tecla W. Falla si no carga, si no avanza o si hay errores en la consola.
   Uso: node herramientas/humo.mjs   (necesita Playwright con Chromium; no corre en la CI) */
import { abrir } from './servir.mjs';
const { p, errores, url, cierra } = await abrir({ width: 412, height: 860 }, { pagina: 'mundo.html' });
let ok = false, info = {};
try {
  await p.goto(url); await p.click('#jugar', { timeout: 15000 });
  await p.waitForFunction(() => window.TURNO_CERO?.estado().listo, null, { timeout: 90000 });
  const antes = await p.evaluate(() => window.TURNO_CERO.estado().recorrido);
  await p.keyboard.down('KeyW'); await p.waitForFunction(a => window.TURNO_CERO.estado().recorrido > a + 5, antes, { timeout: 10000 }); await p.keyboard.up('KeyW');
  info = await p.evaluate(() => { const e = window.TURNO_CERO.estado(); return { vehiculo: e.vehiculo, barrio: e.barrio, recorrido: Math.round(e.recorrido), omitidos: e.carga.errores?.length + e.carga.omisiones?.length }; });
  ok = !errores.length;
} catch (e) { errores.push(e.message); }
await cierra();
console.log(ok ? '✓ humo: jugable a 412 × 860' : '✗ humo', JSON.stringify(info), errores.length ? errores.slice(0, 5) : '');
process.exit(ok ? 0 : 1);
