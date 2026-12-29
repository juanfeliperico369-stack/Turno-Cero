#!/usr/bin/env node
/* Turno Cero · herramientas/simular-negocio.mjs — la simulación del primer año con el modelo del autor (gratis con anuncios y compras
   en el celular, web libre, y de pago en computador). Es una hipótesis: se cambian los supuestos de aquí y se vuelve a correr.
   Uso: node herramientas/simular-negocio.mjs   (20 000 corridas por escenario, semilla fija; imprime tablas para docs/NEGOCIO.md) */
const N = 20000; let s = 20261225; const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tri = ([a, m, b]) => { const u = r(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
const cola = ([med, p90]) => med * Math.exp(Math.log(p90 / med) / 1.2816 * Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()));
export const BASE = {
  descargas: [30000, 400000],        // instalaciones en Google Play y App Store, primer año (mediana, P90). SIN FUENTE: es una meta, no una medida. Cambiarla por datos propios apenas los haya
  noches: [3, 7, 15],                // noches ganadas por instalación en promedio: es lo mismo que anuncios vistos (tope 100)
  relleno: [0.6, 0.8, 0.95],         // anuncios que sí llegan (hay quien juega sin internet)
  ecpm: [0.8, 2, 5],                 // US$ por mil intersticiales, no personalizados y con mayoría de América Latina
  compran: [0.003, 0.01, 0.025],     // instalaciones que compran algo
  gasto: [1.2, 2.8, 4.5],            // US$ por comprador: el tope útil es «Todo» a 2,99 más un apoyo
  comision: 0.15,                    // Google Play y App Store para ingresos pequeños
  deseos: [2000, 20000], ventaPorDeseo: [0.1, 0.3, 0.6], precio: 4.99, neto: 0.62, steam: 0.30, otras: [0.05, 0.12, 0.25],   // Steam; «neto» = precios regionales, descuentos y devoluciones; otras = Epic y Microsoft frente a Steam
  donan: [0.0001, 0.0005, 0.002], donacion: [2, 4, 8], web: [10000, 120000],
  fijos: 25 + 99 + 100 + 100, gastos: [200, 900, 3500],   // cuentas de Google, Apple, Steam y Epic; celulares de prueba, revisión de traducciones y difusión
};
const corrida = (q, x) => {
  const d = cola(q.descargas) * x, anuncios = d * tri(q.noches) * tri(q.relleno) * tri(q.ecpm) / 1000, compras = d * tri(q.compran) * tri(q.gasto) * (1 - q.comision), v = cola(q.deseos) * x * tri(q.ventaPorDeseo) * q.precio * q.neto, pc = v * (1 - q.steam) * (1 + tri(q.otras)), dona = cola(q.web) * x * tri(q.donan) * tri(q.donacion) * 0.93;
  const total = anuncios + compras + pc + dona; return { d, anuncios, compras, pc, dona, total, queda: total - q.fijos - tri(q.gastos) };
};
const us = n => (n < 0 ? '−' : '') + 'US$ ' + Math.abs(Math.round(n)).toLocaleString('es-CO').replace(/\u00a0/g, '.'), pct = (l, k, p) => l.map(q => q[k]).sort((a, b) => a - b)[Math.floor(l.length * p)];
const FILAS = [['Instalaciones en el celular', 'd'], ['Anuncios', 'anuncios'], ['Compras en el celular', 'compras'], ['Computador (Steam, Epic, Microsoft)', 'pc'], ['Donaciones en la web', 'dona'], ['**Ingresos**', 'total'], ['**Lo que queda**', 'queda']];
for (const [nombre, x] of [['Sin comunidad', 1], ['Con comunidad armada antes (3 veces el alcance)', 3], ['Un video se vuelve viral (10 veces el alcance)', 10]]) {
  const l = Array.from({ length: N }, () => corrida(BASE, x)); console.log(`\n### ${nombre}\n| | Pesimista (P10) | Probable (P50) | Optimista (P90) |\n|---|---|---|---|`);
  for (const [t, k] of FILAS) { const f = k === 'd' ? n => Math.round(n).toLocaleString('es-CO') : us; console.log(`| ${t} | ${[0.1, 0.5, 0.9].map(p => f(pct(l, k, p))).join(' | ')} |`); }
  console.log(`\nProbabilidad de recuperar los gastos: **${Math.round(l.filter(q => q.queda > 0).length / N * 100)} %**.`);
}
console.log('\n### Cuánto deja cada tamaño de público en el celular\n| Instalaciones | Anuncios | Compras | Total |\n|---|---|---|---|');
const med = a => a[1]; for (const d of [10000, 100000, 1000000]) { const a = d * med(BASE.noches) * med(BASE.relleno) * med(BASE.ecpm) / 1000, c = d * med(BASE.compran) * med(BASE.gasto) * (1 - BASE.comision); console.log(`| ${d.toLocaleString('es-CO')} | ${us(a)} | ${us(c)} | ${us(a + c)} |`); }
console.log('\n### Qué mueve más el resultado (el caso probable, cambiando una sola cosa)\n| Cambio | Lo que queda (P50) |\n|---|---|');
for (const [t, c] of [['Como está', {}], ['Se juegan el doble de noches por persona', { noches: [6, 14, 30] }], ['Compra el doble de gente', { compran: [0.006, 0.02, 0.05] }], ['El doble de listas de deseos en Steam', { deseos: [4000, 40000] }], ['Steam a US$ 7,99', { precio: 7.99 }], ['El doble de instalaciones', { descargas: [60000, 800000] }]]) { s = 7; const l = Array.from({ length: N }, () => corrida({ ...BASE, ...c }, 1)); console.log(`| ${t} | ${us(pct(l, 'queda', 0.5))} |`); }
