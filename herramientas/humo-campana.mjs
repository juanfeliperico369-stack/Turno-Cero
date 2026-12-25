/* Turno Cero · la prueba de humo de la campaña (uno o dos minutos, a 412 × 860): empieza una partida nueva, lee el prólogo,
   corre una noche entera con las flechas del teclado, y abre cada pantalla. Espera por estado y no mueve nada por dentro:
   `TURNO_CERO.estado()` solo se lee. Falla con errores en la consola, algo que se sale de la pantalla o un botón menor de 44 px.
   Uso: node herramientas/humo-campana.mjs [carpeta de capturas] [carpeta armada por construir-web.mjs]   (necesita Playwright con Chromium; no corre en la CI) */
import { join } from 'node:path';
import { abrir } from './servir.mjs';
const [dir, raiz] = process.argv.slice(2), { p, errores, cierra, url } = await abrir({ width: 412, height: 860 }, raiz ? { raiz } : {});
const est = () => p.evaluate(() => window.TURNO_CERO?.estado()), foto = n => dir && p.screenshot({ path: join(dir, n + '.png') }), mal = [];
const toca = q => p.click(`[data-a="${q}"]:visible`, { timeout: 8000 }), pantalla = q => p.waitForFunction(x => window.TURNO_CERO?.estado().pantalla === x, q, { timeout: 60000 });
/* lo que se mide en cada pantalla: nada se sale por los lados y todo botón se deja tocar */
async function mide(n) {
  const r = await p.evaluate(() => { const o = []; for (const b of document.querySelectorAll('#pantalla button,#pantalla a,#pantalla select,#pantalla input:not([type=file]),#hud:not([hidden]) button')) { const c = b.getBoundingClientRect(); if (!c.width) continue; if (c.height < 43.5 || c.width < 43.5) o.push('chico ' + Math.round(c.width) + '×' + Math.round(c.height) + ' ' + b.textContent.trim().slice(0, 24)); if (!b.closest('.fichas') && (c.left < -1 || c.right > innerWidth + 1)) o.push('fuera ' + b.textContent.trim().slice(0, 24)); if (!b.classList.contains('pu') && b.scrollWidth > b.clientWidth + 2) o.push('texto cortado ' + b.textContent.trim().slice(0, 24)); } if (document.documentElement.scrollWidth > innerWidth) o.push('la página se desborda'); return o; });
  r.forEach(x => mal.push(n + ': ' + x)); await foto(n);
}
async function correr(espera = 420000) {
  let abajo = null; const fin = Date.now() + espera, pon = async k => { if (k === abajo) return; if (abajo) await p.keyboard.up(abajo); if (k) await p.keyboard.down(k); abajo = k; }; let medio = false;
  while (Date.now() < fin) { const e = await est(), c = e.carrera; if (e.fallo || e.modo !== 'carrera' || c.fase === 'fin') break; await pon(c.desvio < -0.035 ? 'ArrowRight' : c.desvio > 0.035 ? 'ArrowLeft' : null); if (c.nitro > 0.6 && Math.abs(c.desvio) < 0.05) await p.keyboard.press('ShiftLeft', { delay: 60 }); if (!medio && c.t > 9) { medio = true; await mide('06-carrera'); } await p.waitForTimeout(25); }
  await pon(null); await pantalla('fin'); return est();
}
let info = {};
try {
  await p.goto(url); await pantalla('portada'); await p.waitForTimeout(1500); await mide('01-portada');
  await toca('jugar'); await pantalla('historia'); await p.waitForTimeout(700); await toca('mas'); await p.waitForTimeout(400); await toca('mas'); await p.waitForTimeout(600); await mide('02-prologo'); await toca('salta');
  await p.waitForTimeout(600); await mide('03-apertura'); await toca('salta'); await pantalla('previa'); await p.waitForTimeout(600); await mide('04-previa');
  await toca('correr'); await p.waitForFunction(() => window.TURNO_CERO.estado().modo === 'carrera', null, { timeout: 60000 }); await p.waitForTimeout(700); await mide('05-salida');
  const e = await correr(); await p.waitForTimeout(900); await mide('07-resultado'); info = { gano: e.carrera.resultado?.gano, t: Math.round(e.carrera.t), puesto: e.carrera.posicion, golpes: e.carrera.golpes, triangulos: e.triangulos, dibujos: e.dibujos };
  await toca('grabado'); await pantalla('rep'); await p.waitForTimeout(2500); await mide('08-grabado'); await toca('pixel'); await p.waitForTimeout(300); await mide('09-pixel'); await toca('salir'); await pantalla('fin'); await toca('salir');
  await pantalla('portada');
  for (const [k, q] of [['noches', 'noches'], ['garaje', 'garaje'], ['historia', 'relectura'], ['tienda', 'tienda'], ['ajustes', 'ajustes']]) { await toca(k); await pantalla(q); await p.waitForTimeout(700); await mide('1-' + q); if (q === 'garaje') { await p.click('[data-v=patron]'); await p.click('[data-v="patron.llamas"]'); await p.waitForTimeout(500); await mide('1-garaje-patron'); } await toca('volver'); await pantalla('portada'); }
} catch (e) { mal.push(e.message.split('\n')[0]); await foto('fallo'); }
const f = (await est().catch(() => null))?.fallo; if (f) mal.push('el juego falló: ' + f); mal.push(...errores.slice(0, 5)); await cierra();
console.log(mal.length ? '✗ humo de la campaña' : '✓ humo de la campaña', JSON.stringify(info)); mal.forEach(x => console.log('  ' + x)); process.exit(mal.length ? 1 : 0);
