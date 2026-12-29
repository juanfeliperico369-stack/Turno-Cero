#!/usr/bin/env node
/* Turno Cero · simulación de la auditoría (26-dic-2026). Sin dependencias. Semilla fija.
   Uso: node docs/auditoria/2026-12-26/simulacion.mjs
   Es una hipótesis. Cada supuesto dice si tiene FUENTE o si es MÍO (sin dato). */
const N = 40000, SEMILLA = 20261226;
const TRM = 3386.60; // COP por US$, TRM del 25 al 28-dic-2026: https://dolar.wilkinsonpc.com.co/2026-12

const A = {
  /* Instalaciones en celular, 12 meses, sin público propio. MÍO. Mezcla de tres mundos: [probabilidad, mediana, P90].
     «casi nadie» existe porque en Steam 2025 el 47 % de los juegos vendió menos de 100 copias (Gamalytic, abajo). */
  instalaciones: [[0.5, 300, 1500], [0.4, 5000, 30000], [0.1, 50000, 400000]],
  noches: [1.5, 3, 8],          // noches ganadas por instalación = anuncios vistos. MÍO.
  relleno: [0.6, 0.8, 0.95],    // MÍO (igual que docs/NEGOCIO.md)
  ecpm: [0.8, 2, 4],            // US$ por mil. FUENTE: intersticial en América Latina 1,5-4 estático y 3-8 video, https://blog.playio.co/interstitial-ads-mobile-games ; se baja porque el juego pide anuncios no personalizados
  compran: [0.002, 0.007, 0.02],// MÍO
  gasto: [1.2, 2.5, 4.5],       // US$ por comprador. MÍO
  comisionMovil: 0.15,          // FUENTE: la que usa docs/NEGOCIO.md (Google, primer millón)
  /* Steam. FUENTE: en 2025, 47 % vendió < 100 copias y otro 28 % entre 100 y 1.000: https://tech.yahoo.com/gaming/articles/over-5-000-games-released-152604830.html
     Lognormal ajustada a esos dos puntos: mediana 126 copias, sigma 3,07. */
  steamMu: 4.835, steamSigma: 3.07, precio: 4.99, neto: 0.62 /* regional, descuentos, devoluciones: MÍO */, steam: 0.30,
  mas36: [1.1, 1.5, 2.5],       // ingresos de 36 meses / ingresos de 12 meses. MÍO
  /* Becas y patrocinios. Crea Digital 2026 pide persona jurídica: https://mintic.gov.co/portal/inicio/Sala-de-prensa/Noticias/428447 */
  pBeca12: 0.06, pBeca36: 0.18, beca: [30e6, 60e6, 100e6] /* COP; el tope de 100 M lo da docs/MERCADO, no lo verifiqué */, becaParaAutor: [0.2, 0.35, 0.5],
  pPatro12: 0.10, pPatro36: 0.25, patro: [300, 1500, 6000], // MÍO
  /* Portafolio: empleo o encargos que llegan gracias a mostrar el juego. MÍO, sin dato. */
  pTrabajo12: 0.30, pTrabajo36: 0.60, trabajo12: [800, 3000, 12000], trabajo36: [2000, 12000, 50000],
  /* Costos en US$. Cuentas: docs/LANZAMIENTO.md. Marca: COP 1.347.500 en línea, 1 clase: https://colombiamove.com/blog/registrar-marca-colombia-sic-costos-clases-busqueda/ */
  marca: 1347500 / TRM, google: 25, apple: 99 /* al año */, steamAlta: 100, telefono: [100, 180, 300],
  traduccion: [3844 * 9 * 0.04, 3844 * 9 * 0.07, 3844 * 9 * 0.11], // 3.844 palabras en es.js x 9 lenguas. Precio por palabra MÍO
  contador: [90, 150, 300] /* al año */, sas: [150, 300, 600],      // MÍO
  difusion: [0, 150, 1000],     // MÍO
  /* Horas del autor. MÍO. */
  horas: { movil: [200, 350, 600], pc: [150, 300, 500], becas: [80, 150, 300], portafolio: [40, 80, 160] }, horas36: [1.5, 2, 3],
};

let s = SEMILLA;
const r = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tri = ([a, m, b]) => { const u = r(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
const normal = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const mezcla = l => { let u = r(); for (const [p, med, p90] of l) { if ((u -= p) <= 0) return med * Math.exp(Math.log(p90 / med) / 1.2816 * normal()); } return l.at(-1)[1]; };

function corrida(meses) {
  const k = meses === 36 ? tri(A.mas36) : 1, a = meses / 12;
  const horas = c => tri(A.horas[c]) * (meses === 36 ? tri(A.horas36) : 1);
  // 1. Gratis en celular
  const inst = mezcla(A.instalaciones);
  const ingMovil = (inst * tri(A.noches) * tri(A.relleno) * tri(A.ecpm) / 1000 + inst * tri(A.compran) * tri(A.gasto) * (1 - A.comisionMovil)) * k;
  const costoMovil = A.google + A.marca + tri(A.telefono) + tri(A.difusion) + tri(A.contador) * a;
  // 2. De pago en computador
  const copias = Math.min(5e5, Math.exp(A.steamMu + A.steamSigma * normal()));
  const ingPc = copias * A.precio * A.neto * (1 - A.steam) * k;
  const costoPc = A.steamAlta + A.marca + tri(A.traduccion) + tri(A.difusion) + tri(A.contador) * a;
  // 3. Becas y patrocinios
  const beca = r() < (meses === 36 ? A.pBeca36 : A.pBeca12) ? tri(A.beca) / TRM * tri(A.becaParaAutor) : 0;
  const patro = r() < (meses === 36 ? A.pPatro36 : A.pPatro12) ? tri(A.patro) : 0;
  const costoBecas = tri(A.sas) + tri(A.contador) * a * 2;
  // 4. Portafolio
  const trab = r() < (meses === 36 ? A.pTrabajo36 : A.pTrabajo12) ? tri(meses === 36 ? A.trabajo36 : A.trabajo12) : 0;
  return {
    inst, copias,
    movil: { neto: ingMovil - costoMovil, ing: ingMovil, horas: horas('movil') },
    pc: { neto: ingPc - costoPc, ing: ingPc, horas: horas('pc') },
    becas: { neto: beca + patro - costoBecas, ing: beca + patro, horas: horas('becas') },
    portafolio: { neto: trab, ing: trab, horas: horas('portafolio') },
  };
}
const pct = (v, p) => [...v].sort((x, y) => x - y)[Math.floor((v.length - 1) * p)];
const n = x => Math.round(x).toLocaleString('es-CO');
const nombres = { movil: '1. Gratis con anuncios y compras', pc: '2. De pago en computador', becas: '3. Becas y patrocinios', portafolio: '4. Portafolio (empleo o encargos)' };
console.log(`Semilla ${SEMILLA} · ${N} corridas · TRM ${TRM} COP/US$`);
for (const meses of [12, 36]) {
  s = SEMILLA + meses;
  const l = Array.from({ length: N }, () => corrida(meses));
  console.log(`\n## ${meses} meses\nInstalaciones en celular (12 m) P10/P50/P90: ${[0.1, 0.5, 0.9].map(p => n(pct(l.map(q => q.inst), p))).join(' / ')}`);
  console.log(`Copias en Steam (12 m) P10/P50/P90: ${[0.1, 0.5, 0.9].map(p => n(pct(l.map(q => q.copias), p))).join(' / ')}\n`);
  console.log('| Camino | Lo que queda US$ P10 / P50 / P90 | Lo que queda COP P10 / P50 / P90 | P(gana) | US$ por hora del autor P50 / P90 |\n|---|---|---|---|---|');
  for (const k of Object.keys(nombres)) {
    const v = l.map(q => q[k].neto), h = l.map(q => q[k].neto / q[k].horas);
    console.log(`| ${nombres[k]} | ${[0.1, 0.5, 0.9].map(p => n(pct(v, p))).join(' / ')} | ${[0.1, 0.5, 0.9].map(p => n(pct(v, p) * TRM)).join(' / ')} | ${n(v.filter(x => x > 0).length / N * 100)} % | ${pct(h, 0.5).toFixed(1)} / ${pct(h, 0.9).toFixed(1)} |`);
  }
  const nadie = l.filter(q => q.inst < 1000 && q.copias < 100);
  console.log(`\nCasi nadie lo descarga (menos de 1.000 instalaciones y menos de 100 copias): ${n(nadie.length / N * 100)} % de las corridas.`);
  console.log(`En ese caso, P50 de lo que queda: celular US$ ${n(pct(nadie.map(q => q.movil.neto), 0.5))}, computador US$ ${n(pct(nadie.map(q => q.pc.neto), 0.5))}.`);
}
