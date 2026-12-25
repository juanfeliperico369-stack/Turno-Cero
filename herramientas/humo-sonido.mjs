/* Turno Cero · graba en el navegador lo que suena (las 6 emisoras, los motores, los golpes y los pitos) y lo mide: que nada
   quede mudo, que nada se sature y que las emisoras no suenen igual. No reemplaza oírlo. Uso: node herramientas/humo-sonido.mjs */
import { abrir } from './servir.mjs';
const { p: base, url, cierra } = await abrir({ width: 412, height: 860 }), src = await (await fetch(url + 'src/sonido/sonido.js')).text(), corte = src.slice(src.indexOf('const FX = {'), src.indexOf('const PITO')), FX = [...new Set([...corte.matchAll(/(\w+): (?:t|\(\)) =>/g)].map(m => m[1]))];
const graba = async (nombre, seg, que) => {
  const p = await base.context().newPage(), mal = []; p.on('pageerror', e => mal.push(e.message)); await p.goto(url + 'privacidad.html'); await p.mouse.click(5, 5);
  const r = await p.evaluate(async ({ seg, que }) => {
    const A = AudioContext; let ctx, cap; window.AudioContext = class extends A { constructor() { super(); ctx = this; cap = super.createScriptProcessor(4096, 2, 1); cap.connect(super.destination); } get destination() { return cap || super.destination; } };
    const S = (await import('/src/sonido/sonido.js')).crearSonido(); S.prender(); const b = []; cap.onaudioprocess = e => b.push(e.inputBuffer.getChannelData(0).slice());
    S.volumen(0.8, 0.6); if (que.emisora !== undefined) S.sintonizar(que.emisora); if (que.motor) { S.arrancar(que.motor); let v = 0; setInterval(() => S.rodar({ v: Math.min(60, v += 0.6), vmax: 60 }), 40); } (que.fx || []).forEach((k, i) => setTimeout(() => S.efecto(k), i * 450)); (que.pitos || []).forEach((k, i) => setTimeout(() => S.pito(k), i * 700));
    await new Promise(q => setTimeout(q, seg * 1000)); let pico = 0, suma = 0, n = 0, cruces = 0, a = 0; const tr = []; for (const f of b) { let e = 0; for (const x of f) { pico = Math.max(pico, Math.abs(x)); e += x * x; if ((x > 0) !== (a > 0)) cruces++; a = x; } suma += e; n += f.length; tr.push(Math.sqrt(e / f.length)); }
    return { rms: +(20 * Math.log10(Math.sqrt(suma / n) || 1e-9)).toFixed(1), pico: +pico.toFixed(2), mudo: +(tr.filter(x => x < 0.001).length / tr.length).toFixed(2), brillo: Math.round(cruces / 2 / (n / ctx.sampleRate)), raro: b.some(f => f.some(x => !Number.isFinite(x))) };
  }, { seg, que }); await p.close(); return { nombre, ...r, mal };
};
const { EMISORAS } = await import('../src/sonido/sonido.js');
const R = await Promise.all([...EMISORAS.map(e => graba('emisora ' + e, 12, { emisora: e })), ...['carro', 'moto', 'avion'].map(m => graba('motor ' + m, 5, { motor: m })), graba('golpes ' + FX.length, FX.length * 0.45 + 1, { fx: FX }), graba('pitos', 5.5, { pitos: [0, 1, 2, 3, 4, 5, 6] })]);
await cierra(); console.table(R.map(({ mal, ...r }) => r)); const mal = R.flatMap(r => [...r.mal, ...(r.rms < -50 ? ['mudo'] : []), ...(r.pico >= 1 ? ['satura'] : []), ...(r.raro ? ['no es número'] : [])].map(x => r.nombre + ': ' + x)); console.log(mal.length ? '✗ sonido\n  ' + mal.join('\n  ') : '✓ sonido'); process.exit(mal.length ? 1 : 0);
