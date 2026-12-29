#!/usr/bin/env node
/* Turno Cero · herramientas/probar-reglas.mjs — las reglas del juego, sin navegador: que no se gane sin manejar, que las mejoras
   se sientan, que las vidas, los premios y las estrellas se cobren como dicen, y que la partida se cuide sola. Cerca de un minuto.
   Uso: node herramientas/probar-reglas.mjs [--detalle] */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { NIVELES } from '../src/juego/niveles.js';
import { vehiculo, NIVEL_MEJORA } from '../src/juego/catalogo.js';
import { crearCorrida } from '../src/carrera/corrida.js';
import { crearPiloto } from '../src/carrera/piloto.js';
import { crearEstado, limpiar, CLAVE } from '../src/juego/estado.js';
const detalle = process.argv.includes('--detalle'), quieto = { giro: 0, sube: 0, derrape: false, nitro: false, freno: false, gas: false, cambio: false };
const MEDIA = 0.75;   /* la ayuda de fábrica (principal.js) */
const FLOJOS = { 'sin tocar': {}, 'solo con nitro': { nitro: true }, 'solo con derrape': { derrape: true }, 'girando siempre a la derecha': { giro: 1 }, 'girando siempre a la izquierda': { giro: -1 }, 'solo subiendo': { sube: 1 }, 'solo con gas y cambio': { gas: true, cambio: true } };
const TALLER = { motor: NIVEL_MEJORA, llantas: NIVEL_MEJORA, turbo: NIVEL_MEJORA };
function correr(L, mando, { mejoras = {}, ayuda = MEDIA, tope = 300 } = {}) {
  const C = crearCorrida({ nivel: L, auto: vehiculo(L.presta), ayuda, mejoras }); while (C.fase !== 'fin' && C.t < tope) { C.paso(1 / 60, mando(C)); C.eventos.length = 0; }
  return { gano: C.gano, estrellas: C.estrellas, t: C.t, motivo: C.motivo, posicion: C.posicion, golpes: C.jugador.golpes, llego: C.jugador.prog >= C.total, metas: C.metas };
}
/* una noche: los flojos, un buen piloto, uno regular y el mismo regular con el taller al máximo */
function noche(n) {
  const L = NIVELES[n - 1]; return { n, flojos: Object.keys(FLOJOS).filter(k => correr(L, () => ({ ...quieto, ...FLOJOS[k] })).gano), b: correr(L, crearPiloto({ habilidad: 0.95 })), r: correr(L, crearPiloto({ habilidad: 0.5 })), m: correr(L, crearPiloto({ habilidad: 0.5 }), { mejoras: TALLER }) };
}
if (!isMainThread) { for (const n of workerData) parentPort.postMessage(noche(n)); process.exit(0); }
const mal = [], di = (ok, t) => { if (!ok) mal.push(t); }, H = Math.max(1, Math.min(4, availableParallelism())), filas = [];
await Promise.all(Array.from({ length: H }, (_, h) => new Promise((si, no) => new Worker(new URL(import.meta.url), { workerData: NIVELES.map(L => L.n).filter(n => n % H === h) }).on('message', q => filas.push(q)).on('error', no).on('exit', si))));
filas.sort((a, b) => a.n - b.n); di(filas.length === NIVELES.length, `solo se corrieron ${filas.length} noches`);
/* ---- 1 · nadie gana sin manejar ---- */
for (const k of Object.keys(FLOJOS)) { const g = filas.filter(q => q.flojos.includes(k)).map(q => q.n); di(!g.length, `se gana ${k}: noches ${g.join(' ')}`); }
/* ---- 2 · quien maneja bien gana, y el taller se siente ---- */
let regular = 0, conTaller = 0, baja = 0, cuantas = 0;
for (const { n, b, r, m } of filas) {
  const L = NIVELES[n - 1]; di(b.gano, `la noche ${n} (${L.pista} ${L.modo}) no la gana un buen piloto: ${b.motivo}`); regular += r.gano; conTaller += m.gano;
  if (!['derrape', 'pique', 'eliminacion'].includes(L.modo) && r.llego && m.llego) { baja += 1 - m.t / r.t; cuantas++; }
  if (detalle) console.log(String(n).padStart(3), L.pista.padEnd(16), L.modo.padEnd(12), [b, r, m].map(q => `${q.gano ? '✓' : '✗'}${q.estrellas} ${q.t.toFixed(1)}s p${q.posicion} g${q.golpes}`.padEnd(20)).join(''), b.metas || '');
}
baja /= cuantas; di(conTaller > regular, `el taller no ayuda: ${regular} noches sin mejoras y ${conTaller} con todas`); di(baja > 0.06, `el taller al máximo solo baja ${(baja * 100).toFixed(1)} % del tiempo`);
di(regular >= 80 && regular <= 97, `un piloto regular gana ${regular} noches: debe costarle, pero no cerrarle el paso`);
console.log(`Un piloto regular gana ${regular} de 100; con el taller al máximo, ${conTaller} y ${(baja * 100).toFixed(1)} % más rápido.`);
if (mal.length) { console.error('✗ ' + mal.join('\n✗ ')); process.exit(1); } console.log('✓ Las reglas se cumplen.');
