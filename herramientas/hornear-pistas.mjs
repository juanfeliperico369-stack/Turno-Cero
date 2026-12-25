#!/usr/bin/env node
/* Turno Cero · herramientas/hornear-pistas.mjs — saca del mundo real (mundo/valle, OSM y SRTM) las pistas de la campaña:
   la bajada de Las Palmas en cuatro tramos y rutas por las vías de El Poblado. Cada pista queda como [x, y, z] cada 8 m, en
   el sistema de Three.js (x al oriente, z al sur), suavizada para que se pueda correr (radio mínimo de 24 m).
   Uso: node herramientas/hornear-pistas.mjs  → src/datos/pistas-reales.js */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { crearGPS } from '../src/gps.js';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), V = path.join(RAIZ, 'mundo/valle');
const leer = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8'));
const gps = crearGPS(leer('red-gps.json')), bajada = leer('bajada-palmas.json');
const rejillas = new Map();
function alturaNodo(i, j) {           /* nodo global de la rejilla de 10 m */
  const cx = Math.floor(i / 25), cz = Math.floor(j / 25), id = `V${cx}_${cz}`;
  if (!rejillas.has(id)) {
    let g = null;
    try { const r = leer(id + '.json').relieve; let a = 0; g = { nx: r.nx, h: r.alturas_cm.map(d => (a += d) / 100) }; } catch { /* sin sector */ }
    rejillas.set(id, g);
  }
  const g = rejillas.get(id); return g ? g.h[(j - cz * 25) * g.nx + (i - cx * 25)] : NaN;
}
function altura(x, z) {
  const i = Math.floor(x / 10), j = Math.floor(z / 10), u = x / 10 - i, w = z / 10 - j;
  return (alturaNodo(i, j) * (1 - u) + alturaNodo(i + 1, j) * u) * (1 - w) + (alturaNodo(i, j + 1) * (1 - u) + alturaNodo(i + 1, j + 1) * u) * w;
}
const remuestrear = (P, paso, cerrada) => {
  const Q = cerrada ? [...P, P[0]] : P, ac = [0];
  for (let i = 1; i < Q.length; i++) ac.push(ac[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][2] - Q[i - 1][2]));
  const L = ac.at(-1), n = Math.round(L / paso), R = []; let k = 1;
  for (let i = 0; i < (cerrada ? n : n + 1); i++) {
    const s = i / n * L; while (k < Q.length - 1 && ac[k] < s) k++;
    const u = (s - ac[k - 1]) / Math.max(1e-6, ac[k] - ac[k - 1]); R.push([0, 1, 2].map(c => Q[k - 1][c] + (Q[k][c] - Q[k - 1][c]) * u));
  }
  return R;
};
const suavizar = (P, cerrada, ejes, veces) => {
  for (let v = 0; v < veces; v++) P = P.map((p, i) => {
    if (!cerrada && (i === 0 || i === P.length - 1)) return p;
    const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length];
    return p.map((c, e) => ejes.includes(e) ? c * 0.5 + (a[e] + b[e]) * 0.25 : c);
  });
  return P;
};
const radioMin = (P, cerrada) => { let m = 1e9; for (let i = cerrada ? 0 : 1; i < P.length - (cerrada ? 0 : 1); i++) { const a = P[(i - 1 + P.length) % P.length], b = P[i], c = P[(i + 1) % P.length];
  const h1 = Math.atan2(b[0] - a[0], b[2] - a[2]), h2 = Math.atan2(c[0] - b[0], c[2] - b[2]); const d = Math.abs(Math.atan2(Math.sin(h2 - h1), Math.cos(h2 - h1))); m = Math.min(m, 8 / Math.max(1e-6, d)); } return m; };
function pista(P, cerrada = false) {
  P = remuestrear(P, 8, cerrada); P = suavizar(P, cerrada, [1], 60); P = suavizar(P, cerrada, [0, 2], 6);
  for (let k = 0; k < 60 && radioMin(P, cerrada) < 24; k++) { P = suavizar(P, cerrada, [0, 2], 3); P = remuestrear(P, 8, cerrada); }
  const [ox, oy, oz] = P[0];
  return { cerrada, puntos: P.flatMap(p => [Math.round((p[0] - ox) * 10) / 10, Math.round((p[1] - oy) * 10) / 10, Math.round((p[2] - oz) * 10) / 10]), min: radioMin(P, cerrada) };
}
const deRuta = (...hitos) => {
  const S = [];
  for (let i = 1; i < hitos.length; i++) { const [a, b] = [hitos[i - 1], hitos[i]]; const r = gps.ruta({ x: a[0], z: a[1] }, { x: b[0], z: b[1] }); for (const p of r.puntos.slice(1, -1)) S.push([p[0], altura(p[0], p[1]), -p[1]]); }
  return S.filter(p => Number.isFinite(p[1]));
};
const palmas = (a, b) => bajada.puntos.filter(p => p[3] >= a && p[3] <= b).map(p => [p[0], p[2], -p[1]]);
const PISTAS = {
  palmas_alto: pista(palmas(0, 3081)), palmas_mirador: pista(palmas(3081, 6162)), palmas_curvas: pista(palmas(6162, 8924)), palmas_poblado: pista(palmas(8924, 11685)),
  avenida: pista(deRuta([13872, 20283], [14185, 22200], [14040, 22958])),
  loma: pista(deRuta([15158, 19738], [14528, 19693], [13872, 20283])),
  transversal: pista(deRuta([15292, 18713], [15308, 20113], [14730, 21265])),
};
for (const [id, p] of Object.entries(PISTAS)) { const n = p.puntos.length / 3, y = p.puntos.filter((_, i) => i % 3 === 1); console.log(id, n * 8 + ' m', 'desnivel', Math.round(Math.max(...y) - Math.min(...y)), 'radio mínimo', Math.round(p.min)); delete p.min; }
fs.writeFileSync(path.join(RAIZ, 'src/datos/pistas-reales.js'), `/* Generado por herramientas/hornear-pistas.mjs. Vías: © colaboradores de OpenStreetMap (ODbL) vía Overture; relieve SRTM (NASA). */\nexport const PISTAS_REALES = ${JSON.stringify(PISTAS)};\n`);
