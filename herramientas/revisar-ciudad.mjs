/* Turno Cero · herramientas/revisar-ciudad.mjs — arma el decorado de todas las pistas sin navegador y falla si un edificio flota,
   queda enterrado, se monta sobre otro o invade la vía. Uso: node herramientas/revisar-ciudad.mjs [pista…] */
const nada = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada), apply: () => nada, set: () => true });
globalThis.document = { createElement: () => ({ getContext: () => nada, width: 0, height: 0 }), createElementNS: () => ({}) };
const { crearDecorado, pieza } = await import('../src/carrera/decorado.js'), { IDS_PISTA, pista } = await import('../src/carrera/pista.js'), { crearSueltos } = await import('../src/carrera/sueltos.js');
const pedidas = process.argv.slice(2), mal = []; let total = 0, lento = 0, cual = '';
for (const id of pedidas.length ? pedidas : IDS_PISTA) {
  const p = pista(id), limite = p.medio + 1, t0 = performance.now(), D = crearDecorado(p, { limite, calidad: 1 }), ms = performance.now() - t0; if (ms > lento) { lento = ms; cual = id; }
  let casas = 0, flota = 0, hundida = 0, via = 0, monta = 0;
  for (const t of D.trozos) for (const [m, , tipo, base] of t.cosas.casa || []) {
    casas++; if (tipo === 2 || !base) continue; const e = m.elements, al = Math.hypot(e[4], e[5], e[6]), y0 = e[13] - al / 2, Y = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => { const x = e[12] + e[0] * u + e[8] * v, z = e[14] + e[2] * u + e[10] * v; return D.piso(x, z); });
    if (y0 > Math.min(...Y) + 0.15) flota++; if (y0 + al < Math.min(...Y) + 1.5) hundida++;
  }
  const L = D.lotes(); for (const o of L) { const c = D.cerca(o.x, o.z); if (c && c.dist < limite) via++; } for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) if (Math.abs(L[i].x - L[j].x) < 45 && D.chocan(L[i], L[j])) monta++;
  total += casas; if (flota || hundida || via || monta) mal.push(`${id}: ${flota} flotan, ${hundida} enterradas, ${via} en la vía, ${monta} montadas`);
  /* lo suelto: se le pega a todo a 100 km/h y ninguno puede atravesar el piso ni quedarse sin parar */
  const S = crearSueltos(p, { limite, pieza, piso: D.piso, solido: null, linea: null, calidad: 1, prueba: true }); if (S.probar) { const q = S.probar(); if (q) mal.push(`${id}: ${q}`); } D.libera();
  if (pedidas.length) console.log(id, casas, 'volúmenes', L.length, 'lotes', Math.round(ms) + ' ms');
}
console.log(mal.length ? '✗ ciudad:\n  ' + mal.join('\n  ') : `✓ ciudad: ${total} volúmenes bien puestos en ${pedidas.length || IDS_PISTA.length} pistas; la más lenta, ${cual}: ${Math.round(lento)} ms`); process.exit(mal.length ? 1 : 0);
