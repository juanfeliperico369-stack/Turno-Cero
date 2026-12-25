/* Turno Cero · herramientas/ver-noches.mjs — corre un rato las noches que se le pidan y guarda una captura de cada una, para
   mirar cómo se ven los modos, los vehículos y las cámaras. Entra con una partida ya avanzada, por el guardado normal del juego.
   La tecla (Space, ShiftLeft) se hunde el último segundo y medio, para ver el derrape, el caballito o el nitro.
   Uso: node herramientas/ver-noches.mjs <carpeta> <noche[:cámara 0-3[:segundos[:tecla]]]>… [--ancho 412 --alto 860] [--lujo 0-3: deja fijo el nivel de luz] */
import { join } from 'node:path';
import { abrir } from './servir.mjs';
const [dir, ...resto] = process.argv.slice(2), op = k => { const i = resto.indexOf(k); return i < 0 ? null : +resto.splice(i, 2)[1]; };
const lujo = op('--lujo'), { p, errores, url, cierra } = await abrir({ width: op('--ancho') || 412, height: op('--alto') || 860 });
const visto = { prologo: 1, epilogo: 1 }; for (let i = 0; i < 10; i++) visto['t' + i] = 1;
for (const q of resto) {
  const [n, camara = 0, seg = 9] = q.split(':').slice(0, 3).map(Number), tecla = q.split(':')[3]; let honda = false;
  await p.addInitScript(([visto, camara]) => localStorage.setItem('turnocero.carrera.v1', JSON.stringify({ v: 1, paso: 101, lucas: 50000, xp: 9000, visto, ajustes: { camara, calidad: 1 } })), [visto, camara]);
  await p.goto(url + (lujo === null ? '' : '?lujo=' + lujo)); await p.waitForFunction(() => window.TURNO_CERO?.estado().pantalla === 'portada', null, { timeout: 60000 }); await p.click('[data-a=noches]'); await p.click(`[data-a=ir][data-v="${n}"]`); await p.click('[data-a=correr]');
  let abajo = null; const pon = async k => { if (k === abajo) return; if (abajo) await p.keyboard.up(abajo); if (k) await p.keyboard.down(k); abajo = k; }; const tope = Date.now() + (lujo === null ? 50000 : 90000); let e;
  while (Date.now() < tope) { e = await p.evaluate(() => window.TURNO_CERO.estado()); if (e.fallo || (e.modo === 'carrera' && (e.carrera.t > seg || e.carrera.fase === 'fin'))) break; if (e.modo === 'carrera') { const c = e.carrera; if (tecla && !honda && c.t > seg - 1.5) { honda = true; await p.keyboard.down(tecla); } if (c.rpm !== undefined && [3, 8, 14, 36, 56, 66, 83, 93].includes(n)) { if (c.t > 0 && c.rpm > 0.9) await p.keyboard.press('ArrowUp'); } else await pon(c.desvio < -0.035 ? 'ArrowRight' : c.desvio > 0.035 ? 'ArrowLeft' : null); } await p.waitForTimeout(20); }
  await p.screenshot({ path: join(dir, `noche-${n}-${camara}.png`) }); await pon(null); if (honda) await p.keyboard.up(tecla); console.log(n, camara, 'v', Math.round(e.carrera?.v * 3.6), 's', Math.round(e.carrera?.s), 'golpes', e.carrera?.golpes, 'tri', e.triangulos, 'dib', e.dibujos, e.fallo || '', errores.splice(0).join(' | '));
}
await cierra();
