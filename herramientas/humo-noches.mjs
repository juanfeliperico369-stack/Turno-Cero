/* Turno Cero · abre las cien noches una por una en el navegador, corre unos segundos cada una y falla si alguna tiene un error.
   Uso: node herramientas/humo-noches.mjs [desde] [hasta] */
import { abrir } from './servir.mjs';
const [desde = 1, hasta = 100] = process.argv.slice(2).map(Number), visto = { prologo: 1, epilogo: 1 }, mal = []; for (let i = 0; i < 10; i++) visto['t' + i] = 1;
const { p, errores, url, cierra } = await abrir({ width: 412, height: 860 }), est = () => p.evaluate(() => window.TURNO_CERO.estado()); let tope = 0, cual = 0;
await p.addInitScript(visto => localStorage.setItem('turnocero.carrera.v1', JSON.stringify({ v: 1, paso: 101, visto, ajustes: { calidad: 0, idioma: 'es' } })), visto);
await p.goto(url); await p.waitForFunction(() => window.TURNO_CERO?.estado().pantalla === 'portada', null, { timeout: 60000 });
for (let n = desde; n <= hasta; n++) {
  try {
    await p.click('[data-a=noches]'); await p.click(`[data-a=ir][data-v="${n}"]`); await p.click('[data-a=correr]'); await p.waitForFunction(() => { const e = window.TURNO_CERO.estado(); return e.fallo || (e.modo === 'carrera' && e.carrera.t > -2.4); }, null, { timeout: 40000 });
    const e = await est(); if (e.fallo) throw new Error(e.fallo); if (e.triangulos > tope) { tope = e.triangulos; cual = n; } await p.click('[data-a=pausa]'); await p.click('[data-a=salir]'); await p.waitForFunction(() => window.TURNO_CERO.estado().pantalla === 'portada');
  } catch (e) { mal.push(`noche ${n}: ${e.message.split('\n')[0]}`); break; }
  errores.splice(0).forEach(x => mal.push(`noche ${n}: ${x}`));
}
await cierra(); console.log(`${mal.length ? '✗' : '✓'} noches ${desde}–${hasta}; la más cargada, la ${cual}: ${tope} triángulos`); mal.forEach(x => console.log('  ' + x)); process.exit(mal.length ? 1 : 0);
