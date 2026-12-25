/* Turno Cero · src/carrera/pista.js — las pistas de la campaña, sin Three.js (también las corre la simulación en Node).
   Una pista es un eje de puntos cada PASO metros con altura, dirección, curvatura y medio ancho. Salen de tres fuentes:
   las vías reales de Medellín (datos/pistas-reales.js), los trazados hechos a mano y los generados con semilla.
   Convención: el rumbo h mira hacia (sen h, cos h); la derecha es (−cos h, sen h); d > 0 es a la derecha del eje. */
import { PISTAS_REALES } from '../datos/pistas-reales.js';

export const PASO = 4;
export const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mezcla = (a, b, t) => a + (b - a) * t;
export const angulo = a => Math.atan2(Math.sin(a), Math.cos(a));
/** Un azar con semilla (mulberry32): la misma pista siempre es la misma. */
export function azar(semilla) {
  let a = 0; for (const c of String(semilla)) a = Math.imul(a ^ c.charCodeAt(0), 0x9e3779b1) >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---- de una lista de puntos [x, y, z] a una pista ---- */
function remuestrear(P, cerrada) {
  const Q = cerrada ? [...P, P[0]] : P, ac = [0];
  for (let i = 1; i < Q.length; i++) ac.push(ac[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][2] - Q[i - 1][2]));
  const L = ac[ac.length - 1], n = Math.max(8, Math.round(L / PASO)), R = [], m = cerrada ? n : n + 1; let k = 1;
  for (let i = 0; i < m; i++) {
    const s = i / n * L; while (k < Q.length - 1 && ac[k] < s) k++;
    const u = (s - ac[k - 1]) / Math.max(1e-6, ac[k] - ac[k - 1]);
    R.push([0, 1, 2].map(c => mezcla(Q[k - 1][c], Q[k][c], u)));
  }
  return R;
}
/* Catmull-Rom por puntos de control */
function curva(P, cerrada, por = 14) {
  const n = P.length, R = [], g = i => (cerrada ? P[(i + n) % n] : P[limitar(i, 0, n - 1)]);
  for (let i = 0; i < (cerrada ? n : n - 1); i++) for (let k = 0; k < por; k++) {
    const t = k / por, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    R.push([0, 1, 2].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)));
  }
  if (!cerrada) R.push(P[n - 1]);
  return R;
}
function armar(P, { cerrada = false, medio = 6 }) {
  P = remuestrear(P, cerrada);
  for (let v = 0; v < 3; v++) P = P.map((p, i) => { if (!cerrada && (i < 1 || i > P.length - 2)) return p; const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length]; return p.map((c, e) => c * 0.5 + (a[e] + b[e]) * 0.25); });
  const n = P.length, x = new Float32Array(n), y = new Float32Array(n), z = new Float32Array(n), h = new Float32Array(n), k = new Float32Array(n), w = new Float32Array(n).fill(medio);
  P.forEach((p, i) => { x[i] = p[0]; y[i] = p[1]; z[i] = p[2]; });
  const sig = i => (cerrada ? (i + n) % n : limitar(i, 0, n - 1));
  let largo = 0;
  for (let i = 0; i < n; i++) { const a = sig(i - 1), b = sig(i + 1); h[i] = Math.atan2(x[b] - x[a], z[b] - z[a]); }
  for (let i = 0; i < (cerrada ? n : n - 1); i++) largo += Math.hypot(x[sig(i + 1)] - x[i], z[sig(i + 1)] - z[i]);
  const paso = largo / (cerrada ? n : n - 1);
  for (let i = 0; i < n; i++) k[i] = angulo(h[sig(i + 2)] - h[sig(i - 2)]) / (4 * paso);
  return { cerrada, n, paso, largo, medio, x, y, z, h, k, w };
}

/* ---- los generadores ---- */
/** Un circuito cerrado: un óvalo deformado por ondas (nunca se cruza). */
function circuito({ semilla, radio = 300, ondas = 4, fuerza = 0.28, alto = 1.25, desnivel = 8, medio = 6.5 }) {
  const r = azar(semilla), F = Array.from({ length: 3 }, (_, i) => [2 + i + Math.floor(r() * ondas), r() * 6.283, fuerza * (0.35 + r() * 0.65) / (1 + i * 0.7)]), P = [];
  const G = [r() * 6.283, r() * 6.283];
  for (let i = 0; i < 160; i++) {
    const a = -i / 160 * Math.PI * 2; let q = 1; for (const [m, f, e] of F) q += Math.sin(a * m + f) * e;
    q = Math.max(0.42, q);
    P.push([Math.cos(a) * radio * q * alto, (Math.sin(a + G[0]) + Math.sin(2 * a + G[1]) * 0.5) * desnivel / 3, Math.sin(a) * radio * q]);
  }
  return armar(P, { cerrada: true, medio });
}
/** Un camino abierto: curvas que se encadenan alrededor de un rumbo (no se devuelve sobre sí mismo). */
function camino({ semilla, largo = 2400, curvas = 1, desnivel = 0, ondas = 6, medio = 6 }) {
  const r = azar(semilla), P = []; let x = 0, z = 0, h = 0, s = 0, meta = 0, falta = 60, k = 0;
  const f1 = r() * 6.283, f2 = r() * 6.283;
  while (s <= largo) {
    P.push([x, desnivel * s / largo + Math.sin(s / 170 + f1) * ondas + Math.sin(s / 71 + f2) * ondas * 0.3, z]);
    if (falta <= 0) { falta = 40 + r() * 120; meta = r() < 0.25 ? 0 : (r() < 0.5 ? -1 : 1) * (0.004 + r() * 0.016) * curvas; if (Math.abs(h) > 0.9) meta = -Math.sign(h) * Math.abs(meta || 0.008); }
    k += (meta - k) * 0.12; h = limitar(h + k * 4, -1.35, 1.35); if (Math.abs(h) >= 1.35) falta = 0;
    x += Math.sin(h) * 4; z += Math.cos(h) * 4; s += 4; falta -= 4;
  }
  return armar(P, { medio });
}
const trazado = (pts, { escala = 1, cerrada = true, medio = 7 }) => armar(curva(pts.map(([x, z, y = 0]) => [x * escala, y, z * escala]), cerrada), { cerrada, medio });

/* ---- el catálogo de pistas ----
   bioma: cómo se viste (decorado.js) · nombre: la clave de textos (pista.<id>) */
const DEF = {
  /* La loma y la ciudad */
  loma: { real: 'loma', medio: 5.5, bioma: 'ladera' },
  escalas: { gen: camino, semilla: 'escalas', largo: 1700, curvas: 1.1, desnivel: -90, medio: 5.5, bioma: 'ladera' },
  manzana: { gen: circuito, semilla: 'manzana-7', radio: 150, ondas: 3, fuerza: 0.2, desnivel: 14, medio: 6, bioma: 'ladera' },
  recta_loma: { gen: camino, semilla: 'recta', largo: 700, curvas: 0, ondas: 1, medio: 7, bioma: 'ladera' },
  avenida: { real: 'avenida', medio: 7.5, bioma: 'ciudad' },
  transversal: { real: 'transversal', medio: 6, bioma: 'ciudad' },
  centro: { gen: circuito, semilla: 'centro-3', radio: 230, ondas: 3, fuerza: 0.24, desnivel: 5, medio: 7, bioma: 'ciudad' },
  viaducto: { gen: circuito, semilla: 'viaducto-2', radio: 300, ondas: 4, fuerza: 0.2, desnivel: 4, medio: 7.5, bioma: 'viaducto' },
  autopista: { gen: camino, semilla: 'autopista', largo: 4200, curvas: 0.35, ondas: 2, medio: 10, bioma: 'viaducto' },
  recta_rio: { gen: camino, semilla: 'rio', largo: 800, curvas: 0, ondas: 0.5, medio: 8, bioma: 'viaducto' },
  parqueadero: { gen: circuito, semilla: 'parque-5', radio: 120, ondas: 3, fuerza: 0.3, desnivel: 0, medio: 8.5, bioma: 'ciudad' },
  /* La montaña */
  palmas_alto: { real: 'palmas_alto', medio: 6.5, bioma: 'monte' },
  palmas_mirador: { real: 'palmas_mirador', medio: 6.5, bioma: 'monte' },
  palmas_curvas: { real: 'palmas_curvas', medio: 6.5, bioma: 'monte' },
  palmas_poblado: { real: 'palmas_poblado', medio: 7, bioma: 'ciudad' },
  santa_elena: { gen: camino, semilla: 'silleta', largo: 2600, curvas: 1.35, desnivel: 130, medio: 5.5, bioma: 'flores' },
  oriente: { gen: camino, semilla: 'oriente', largo: 3000, curvas: 0.7, desnivel: -30, medio: 6.5, bioma: 'flores' },
  /* El calor */
  tunel: { gen: camino, semilla: 'tunel', largo: 3000, curvas: 0.5, desnivel: -120, medio: 7, bioma: 'tunel' },
  canon: { gen: camino, semilla: 'canon', largo: 2800, curvas: 1.25, desnivel: -60, ondas: 10, medio: 6.5, tierra: true, bioma: 'canon' },
  trocha: { gen: circuito, semilla: 'trocha-1', radio: 220, ondas: 4, fuerza: 0.3, desnivel: 26, medio: 7, tierra: true, bioma: 'canon' },
  plaza_calor: { gen: circuito, semilla: 'plaza-9', radio: 160, ondas: 3, fuerza: 0.24, desnivel: 3, medio: 7, bioma: 'festival' },
  /* Las ligas */
  ovalo: { mano: [[-330, -150], [0, -165], [330, -150], [470, 0], [330, 150], [0, 165], [-330, 150], [-470, 0]], medio: 10, bioma: 'estadio' },
  triovalo: { mano: [[-420, -120], [0, -250], [420, -120], [500, 60], [340, 190], [0, 200], [-340, 190], [-500, 60]], medio: 10, bioma: 'estadio' },
  autodromo: { mano: [[-420, -180], [-60, -200], [260, -190], [380, -70], [250, 10], [330, 130], [180, 230], [20, 120], [-120, 210], [-300, 190], [-240, 40], [-460, 0]], medio: 8, bioma: 'estadio' },
  autodromo_corto: { mano: [[-300, -140], [60, -160], [290, -110], [230, 30], [60, 40], [120, 170], [-90, 190], [-190, 60], [-360, 40]], medio: 8, bioma: 'estadio' },
  urbano: { gen: circuito, semilla: 'urbano-4', radio: 280, ondas: 5, fuerza: 0.3, desnivel: 10, medio: 7, bioma: 'ciudad' },
  /* El cielo: el eje es el corredor de vuelo */
  valle_aire: { gen: camino, semilla: 'valle-aire', largo: 4200, curvas: 0.55, ondas: 14, medio: 34, bioma: 'aire' },
  canon_aire: { gen: camino, semilla: 'canon-aire', largo: 4200, curvas: 0.8, ondas: 10, medio: 28, bioma: 'airecanon' },
  nubes: { gen: camino, semilla: 'nubes', largo: 4600, curvas: 0.45, ondas: 24, medio: 40, bioma: 'nubes' },
  /* El desierto */
  dunas: { gen: camino, semilla: 'dunas', largo: 3400, curvas: 0.75, ondas: 9, medio: 9, tierra: true, bioma: 'desierto' },
  salinas: { gen: circuito, semilla: 'salinas-2', radio: 340, ondas: 3, fuerza: 0.22, desnivel: 0, medio: 10, tierra: true, bioma: 'desierto' },
  recta_salina: { gen: camino, semilla: 'salina', largo: 900, curvas: 0, ondas: 0, medio: 10, bioma: 'desierto' },
  gran_festival: { gen: circuito, semilla: 'gran-6', radio: 260, ondas: 4, fuerza: 0.27, desnivel: 6, medio: 8, bioma: 'granfestival' },
  turno_cero: { gen: camino, semilla: 'turno-cero', largo: 5200, curvas: 0.85, ondas: 8, medio: 8, bioma: 'granfestival' },
};
export const IDS_PISTA = Object.freeze(Object.keys(DEF));
const hechas = new Map();
/** La pista por su id, ya armada (se arma una sola vez). reves: la misma, al revés. */
export function pista(id, { reves = false } = {}) {
  const clave = id + (reves ? '|r' : ''); if (hechas.has(clave)) return hechas.get(clave);
  const d = DEF[id]; if (!d) throw new RangeError('Pista desconocida: ' + id);
  let p;
  if (d.real) { const r = PISTAS_REALES[d.real], P = []; for (let i = 0; i < r.puntos.length; i += 3) P.push(r.puntos.slice(i, i + 3)); if (reves) P.reverse(); p = armar(P, { cerrada: r.cerrada, medio: d.medio }); }
  else if (d.mano) p = trazado(reves ? [...d.mano].reverse() : d.mano, d);
  else { p = d.gen(d); if (reves) { const P = Array.from({ length: p.n }, (_, i) => [p.x[i], p.y[i], p.z[i]]).reverse(); p = armar(P, { cerrada: p.cerrada, medio: d.medio }); } }
  p.id = id; p.bioma = d.bioma; p.tierra = !!d.tierra; p.real = !!d.real;
  hechas.set(clave, p); return p;
}

/* ---- consultas ---- */
export const indice = (p, i) => (p.cerrada ? ((i % p.n) + p.n) % p.n : limitar(i, 0, p.n - 1));
/** El punto del eje en s metros: { x, y, z, h, k, medio, pendiente }, con d metros a la derecha. */
export function enPista(p, s, d = 0, sal = {}) {
  let u = s / p.paso; if (p.cerrada) u = ((u % p.n) + p.n) % p.n; else u = limitar(u, 0, p.n - 1);
  const i = Math.min(Math.floor(u), p.n - 1), f = u - i, j = indice(p, i + 1), h = p.h[i] + angulo(p.h[j] - p.h[i]) * f;
  sal.h = h; sal.k = mezcla(p.k[i], p.k[j], f); sal.medio = p.medio; sal.y = mezcla(p.y[i], p.y[j], f);
  sal.x = mezcla(p.x[i], p.x[j], f) - Math.cos(h) * d; sal.z = mezcla(p.z[i], p.z[j], f) + Math.sin(h) * d;
  sal.pendiente = (p.y[j] - p.y[i]) / p.paso;
  return sal;
}
/** Dónde está (x, z) en la pista: busca cerca del índice previo. Devuelve { i, s, d, y, h, k, pendiente }. */
export function ubicar(p, x, z, previo = 0, sal = {}, alcance = 8) {
  let mejor = previo, dm = Infinity;
  for (let q = -alcance; q <= alcance; q++) { const i = indice(p, previo + q), e = (p.x[i] - x) ** 2 + (p.z[i] - z) ** 2; if (e < dm) { dm = e; mejor = i; } }
  const h0 = p.h[mejor], ax = x - p.x[mejor], az = z - p.z[mejor], a = ax * Math.sin(h0) + az * Math.cos(h0);
  let s = mejor * p.paso + a; if (!p.cerrada) s = limitar(s, 0, p.largo);
  enPista(p, s, 0, sal);
  sal.d = -(x - sal.x) * Math.cos(sal.h) + (z - sal.z) * Math.sin(sal.h); sal.i = mejor; sal.s = p.cerrada ? ((s % p.largo) + p.largo) % p.largo : s;
  return sal;
}
