/* Turno Cero · cuánto procesador gasta cada cuadro (sin contar la tarjeta gráfica, que aquí no existe), con el equipo frenado
   varias veces para acercarse a un celular. No reemplaza medir en un teléfono. Para 30 cuadros por segundo hay 33 ms.
   Uso: node herramientas/medir-cuadro.mjs <freno> <noche>… */
import { abrir } from './servir.mjs';
const [freno, ...noches] = process.argv.slice(2).map(Number), visto = { prologo: 1, epilogo: 1 }; for (let i = 0; i < 10; i++) visto['t' + i] = 1;
const { p, errores, url, cierra } = await abrir({ width: 412, height: 860 }), cdp = await p.context().newCDPSession(p), mide = async () => { const m = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); return { js: m.ScriptDuration, pinta: m.LayoutDuration + m.RecalcStyleDuration, cuadros: await p.evaluate(() => window.__c), mb: m.JSHeapUsedSize / 1048576 }; };
await cdp.send('Performance.enable'); await p.addInitScript(visto => { window.__c = 0; const f = () => { window.__c++; requestAnimationFrame(f); }; requestAnimationFrame(f); localStorage.setItem('turnocero.carrera.v1', JSON.stringify({ v: 1, paso: 101, visto, ajustes: { calidad: 1, idioma: 'es' } })); }, visto);
await p.goto(url); await p.waitForFunction(() => window.TURNO_CERO?.estado().pantalla === 'portada', null, { timeout: 60000 });
for (const n of noches) {
  await p.click('[data-a=noches]'); await p.click(`[data-a=ir][data-v="${n}"]`); await p.click('[data-a=correr]'); await p.waitForFunction(() => { const e = window.TURNO_CERO.estado(); return e.modo === 'carrera' && e.carrera.t > 1; }, null, { timeout: 60000 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: freno }); const a = await mide(); await p.waitForTimeout(7000); const b = await mide(), e = await p.evaluate(() => window.TURNO_CERO.estado()); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  const q = b.cuadros - a.cuadros; console.log(`noche ${n}: ${((b.js - a.js) / q * 1000).toFixed(1)} ms de código y ${((b.pinta - a.pinta) / q * 1000).toFixed(1)} ms de interfaz por cuadro (${q} cuadros) · ${e.dibujos} dibujos · ${Math.round(e.triangulos / 1000)} mil triángulos · ${Math.round(b.mb)} MB`);
  await p.click('[data-a=pausa]'); await p.click('[data-a=salir]'); await p.waitForFunction(() => window.TURNO_CERO.estado().pantalla === 'portada');
}
await cierra(); errores.forEach(x => console.log('  ' + x));
