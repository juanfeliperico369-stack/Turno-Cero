/* Turno Cero · abre las pantallas de la campaña en cada lengua, a 412 × 860 y a 360 × 640, y mide que todo quepa.
   Uso: node herramientas/humo-lenguas.mjs [lenguas separadas por coma] [carpeta de capturas] */
import { join } from 'node:path';
import { abrir, medir } from './servir.mjs';
import { IDIOMAS } from '../src/idiomas/indice.js';
const lenguas = process.argv[2] ? process.argv[2].split(',') : Object.keys(IDIOMAS), dir = process.argv[3], mal = [], visto = { prologo: 1, epilogo: 1 }; for (let i = 0; i < 10; i++) visto['t' + i] = 1;
for (const id of lenguas) {
  const { p, errores, url, cierra } = await abrir({ width: 412, height: 860 }), pantalla = q => p.waitForFunction(x => window.TURNO_CERO?.estado().pantalla === x, q, { timeout: 40000 }), toca = q => p.click(`[data-a="${q}"]:visible`);
  const mide = async n => { for (const [w, h] of [[360, 640], [412, 860]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(120); (await medir(p)).forEach(x => mal.push(`${id} ${n} ${w}: ${x}`)); } if (dir) await p.screenshot({ path: join(dir, `${id}-${n}.png`) }); };
  try {
    await p.addInitScript(([visto, idioma]) => localStorage.setItem('turnocero.carrera.v1', JSON.stringify({ v: 1, paso: 101, lucas: 99999, xp: 9000, visto, ajustes: { idioma, calidad: 0 } })), [visto, id]);
    await p.goto(url); await pantalla('portada'); await mide('portada');
    for (const [k, q] of [['noches', 'noches'], ['garaje', 'garaje'], ['tienda', 'tienda'], ['ajustes', 'ajustes']]) { await toca(k); await pantalla(q); await mide(q); await toca('volver'); await pantalla('portada'); }
    await toca('noches'); await p.click('[data-a=ir][data-v="71"]'); await pantalla('previa'); await mide('previa'); await toca('correr'); await p.waitForFunction(() => window.TURNO_CERO.estado().modo === 'carrera', null, { timeout: 40000 }); await mide('vuelo'); await toca('pausa'); await pantalla('pausa'); await mide('pausa');
  } catch (e) { mal.push(id + ': ' + e.message.split('\n')[0]); }
  errores.forEach(x => mal.push(id + ': ' + x)); await cierra();
}
console.log(mal.length ? '✗ lenguas ' + lenguas : '✓ lenguas ' + lenguas); [...new Set(mal)].forEach(x => console.log('  ' + x)); process.exit(mal.length ? 1 : 0);
