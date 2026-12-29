/* Turno Cero · src/carrera/decorado.js — viste una pista: la calle, el terreno y todo lo que la rodea según su bioma. Sale de
   la pista y una semilla, así que no pesa nada en el archivo y siempre queda igual. Se parte en trozos de pista para dibujar
   solo lo que está cerca. Ningún lugar, marca o persona real: los avisos son del mundo del juego. */
import { THREE, U, GLSL, Pieza, contorno, material, materialSuelo, materialEdificio, materialAgua, jubilar, color as C } from './comic.js';
import { enPista, indice, limitar, mezcla, azar } from './pista.js';

import { vestirValle, FONDO, PLANO } from './valle.js';

const TROZO = 40, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const fbm = (x, z) => { const s = Math.sin; return (s(x * 0.021 + 1.3) * s(z * 0.019 + 4.1) + s(x * 0.047 + z * 0.031) * 0.5 + s(x * 0.11 - z * 0.093 + 2) * 0.22) / 1.72; };
/* las quebradas y filos de la montaña: el mismo ruido, torcido por otro ruido (como hacen los generadores de terreno) */
const filos = (x, z) => { const a = fbm(x * 0.55 + 31, z * 0.55), b = fbm(x * 0.5, z * 0.5 + 77); return 1 - Math.abs(fbm(x * 0.6 + a * 60, z * 0.6 + b * 60)) * 1.7; };

/* paletas: suelo [cerca, lejos, otro], calle, casas */
const PAL = {
  ladera: { suelo: ['#7a5b52', '#5d7a4a', '#8d6a55'], calle: '#787478', casas: ['#c4512d', '#d98a4b', '#e2b04a', '#7aa8a0', '#c96f7d', '#a85a3c', '#d7c7a5', '#6d8fc0', '#b8734f'] },
  ciudad: { suelo: ['#8b8494', '#6d7568', '#7d7687'], calle: '#716f76', casas: ['#a9533a', '#c97b4a', '#d8c3a0', '#7c8aa8', '#94606e', '#5f8f8f', '#c7a24f', '#8a8396'] },
  viaducto: { suelo: ['#5f6b52', '#6f7a5a', '#776f6a'], calle: '#75737c', casas: ['#7c8aa8', '#a9533a', '#8a8396', '#b98b6a', '#5f8f8f'] },
  monte: { suelo: ['#5a7a45', '#3f6a40', '#7a8a4a'], calle: '#57555f', casas: ['#efe5cf', '#c4512d', '#d7c7a5'] },
  flores: { suelo: ['#7da04f', '#5a8a48', '#a8b85a'], calle: '#66606a', casas: ['#efe5cf', '#f0c96a', '#c4512d', '#7fb0c0'] },
  tunel: { suelo: ['#8a7a4f', '#a08a55', '#6f7a48'], calle: '#55535e', casas: ['#efe5cf', '#e2b04a'] },
  canon: { suelo: ['#c98a4f', '#b5683c', '#dba964'], calle: '#c9965c', casas: ['#efe5cf', '#e2703a', '#6fb0a8'] },
  festival: { suelo: ['#c9a06a', '#a8925a', '#b88a5a'], calle: '#6a5f66', casas: ['#ff6a3d', '#f7d046', '#28b0a8', '#ff5fa2', '#efe5cf'] },
  estadio: { suelo: ['#6f9a52', '#5f8a4a', '#83a85a'], calle: '#625f66', casas: ['#efe5cf', '#8a8396'] },
  desierto: { suelo: ['#e8c078', '#d99f5c', '#f3d696'], calle: '#d8ad6c', casas: ['#efe5cf', '#e2703a'] },
  granfestival: { suelo: ['#e0b070', '#cf9058', '#efcb88'], calle: '#5e556b', casas: ['#ff3d7f', '#28e0ff', '#f7d046', '#8f4bff', '#ff8a1f'] },
  aire: { suelo: ['#6d8a58', '#4f7a4a', '#8a9a62'], calle: '#5a5766', casas: ['#c4512d', '#d98a4b', '#d7c7a5', '#7c8aa8', '#b8734f', '#efe5cf'] },
  airecanon: { suelo: ['#c07a48', '#a85a3a', '#d89a5a'], calle: '#5a5766', casas: ['#efe5cf'] },
  nubes: { suelo: ['#fff6ea', '#f3d9e0', '#ffffff'], calle: '#ffffff', casas: ['#efe5cf'] },
};
/* ---- los barrios: qué tipologías reales de Medellín se ven en cada pista ----
   [tipo de fachada, peso, pisos mín, pisos máx, colores, remate] (colores y pisos: tipologias-medellin.json de Run City) */
const T = {
  ladrillo: [0, 1, 4, ['#a84f32', '#b55a38', '#9c4a2f', '#c0653f', '#8f452c'], 'varillas'], pintada: [3, 1, 4, ['#e76f51', '#f4a261', '#2a9d8f', '#8ab17d', '#e9c46a', '#6c8ebf', '#d26a9f'], 'terraza'],
  torre: [1, 10, 26, ['#a3543a', '#b2603f', '#94492f', '#9d5637', '#ab5a3b'], 'azotea'], blanca: [5, 10, 24, ['#e6ded0', '#eef0ee', '#d9d4c8'], 'azotea'], vidrio: [6, 8, 24, ['#3f6a7d', '#4f7f8c', '#5d6f78', '#6b7f73', '#2f5566'], 'azotea'],
  aptos: [7, 4, 9, ['#a3543a', '#b2603f', '#94492f', '#c27049'], 'azotea'], comercio: [4, 3, 9, ['#e8dfcf', '#d6cbb6', '#b4573a', '#cfc6b4', '#c9bda5'], 'azotea'], tienda: [4, 2, 3, ['#c0653f', '#e9c46a', '#e8dfcf', '#2d8a8a', '#6c8ebf'], 'terraza'],
  bodega: [8, 2, 3, ['#cfcac0', '#b9b4aa', '#a8a49b', '#7d8a96'], null], casona: [9, 1, 2, ['#f2e9dc', '#e6d5b8', '#e9c9a1', '#d9e2d0', '#efd8c8'], 'teja'], mural: [10, 2, 4, ['#ffffff'], 'terraza'],
};
const LOMA = [['ladrillo', 6], ['pintada', 4], ['tienda', 2], ['mural', 0.8], ['casona', 0.3]], POBLADO = [['torre', 6], ['blanca', 3], ['vidrio', 2.4], ['aptos', 3], ['casona', 0.8], ['tienda', 0.5]], CENTRO = [['comercio', 6], ['casona', 2], ['vidrio', 1.4], ['aptos', 1.5], ['tienda', 2], ['mural', 0.6]], RIO = [['bodega', 1.2], ['vidrio', 2.4], ['aptos', 2.6], ['torre', 3.4], ['comercio', 2], ['blanca', 1.4]];
const BARRIO = { avenida: POBLADO, transversal: POBLADO, palmas_poblado: POBLADO, centro: CENTRO, parqueadero: CENTRO, urbano: [...CENTRO, ...POBLADO] };
const barrioDe = p => BARRIO[p.id] || { ladera: LOMA, viaducto: RIO, aire: [...LOMA, ...RIO, ...POBLADO], monte: [['casona', 3], ['blanca', 0.6]], flores: [['casona', 4], ['tienda', 1]], festival: [['pintada', 4], ['casona', 3], ['tienda', 3]] }[p.bioma] || RIO;
const AIRE = new Set(['aire', 'airecanon', 'nubes']);

/* ---- piezas repetidas (se arman una vez) ---- */
const P = f => () => { const q = new Pieza(); f(q); return q.geometria(); }, W = C('#ffffff'), N = '#17151c';
const bola = (q, r, x, y, z, col, zona = 0) => { q.cilindro(r * 0.62, r * 0.7, x, y - r * 0.35, z, 'y', col, zona, 7, r); q.cilindro(r, r * 0.75, x, y + r * 0.36, z, 'y', col, zona, 7, r * 0.45); };
const PIEZAS = {
  poste: P(q => { q.cilindro(0.09, 7, 0, 3.5, 0, 'y', '#4a4658', 0, 6, 0.06).caja(1.9, 0.08, 0.1, -0.9, 6.95, 0, '#4a4658').caja(0.7, 0.12, 0.28, -1.75, 6.88, 0, '#ffd98a'); }),
  luz: P(q => q.cilindro(2.6, 6.4, -1.75, 3.45, 0, 'y', '#ffd98a', 0, 10, 0.2)),
  energia: P(q => { q.cilindro(0.15, 8.4, 0, 4.2, 0, 'y', '#6b5a55', 0, 6, 0.1).caja(2.2, 0.12, 0.12, 0, 7.6, 0, '#4a3f3f').caja(1.7, 0.12, 0.12, 0, 6.9, 0, '#4a3f3f').cilindro(0.3, 0.9, 0.35, 6.1, 0, 'y', '#8a8f98', 0, 7); }),
  arbol: P(q => { q.cilindro(0.2, 2.4, 0, 1.2, 0, 'y', '#5b4636', 0, 6); bola(q, 1.9, 0, 3.6, 0, '#4f8a4a'); bola(q, 1.3, 1.1, 2.9, 0.5, '#437a45'); bola(q, 1.2, -1, 3.1, -0.4, '#5c9a50'); }),
  yarumo: P(q => { q.cilindro(0.14, 5, 0, 2.5, 0, 'y', '#c9c4b0', 0, 6); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; q.caja(1.5, 0.1, 0.8, Math.cos(a) * 0.9, 5.1 + (i % 2) * 0.35, Math.sin(a) * 0.9, i % 2 ? '#a8c4a0' : '#8ab08a', 0, { tx: 0.6 }); } }),
  palma: P(q => { q.cilindro(0.17, 9, 0, 4.5, 0, 'y', '#d6cbb0', 0, 6, 0.12); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, c = Math.cos(a), s = Math.sin(a), k = C(i % 2 ? '#4f8a4a' : '#3f7a45'); q.tri([0, 9.1, 0], [c * 2.7 - s * 0.4, 8.2, s * 2.7 + c * 0.4], [c * 1.4 + s * 0.4, 9.4, s * 1.4 - c * 0.4], k).tri([c * 1.4 + s * 0.4, 9.4, s * 1.4 - c * 0.4], [c * 2.7 - s * 0.4, 8.2, s * 2.7 + c * 0.4], [0, 9.1, 0], k); } }),
  mata: P(q => { bola(q, 0.75, 0, 0.5, 0, '#5c8a48'); bola(q, 0.5, 0.7, 0.35, 0.2, '#4a7a40'); }),
  flor: P(q => { q.caja(3.4, 0.35, 1.1, 0, 0.18, 0, '#4a7a40'); for (let i = 0; i < 9; i++) q.caja(0.32, 0.3, 0.32, -1.5 + i * 0.37, 0.5 + (i % 3) * 0.08, (i % 2 - 0.5) * 0.5, W); }),
  cactus: P(q => { q.cilindro(0.32, 3.4, 0, 1.7, 0, 'y', '#5a8a55', 0, 7, 0.24).cilindro(0.2, 0.9, 0.55, 1.6, 0, 'x', '#5a8a55', 0, 6).cilindro(0.2, 1.2, 0.95, 2.2, 0, 'y', '#5a8a55', 0, 6, 0.14).cilindro(0.18, 0.7, -0.45, 1.1, 0, 'x', '#4a7a48', 0, 6).cilindro(0.18, 0.9, -0.75, 1.5, 0, 'y', '#4a7a48', 0, 6, 0.12); }),
  roca: P(q => { q.cilindro(1.2, 1.1, 0, 0.45, 0, 'y', W, 0, 6, 0.7).cilindro(0.7, 0.7, 1.1, 0.25, 0.4, 'y', W, 0, 5, 0.35); }),
  persona: P(q => { q.caja(0.34, 0.75, 0.24, 0, 0.42, 0, '#2f2d3a').caja(0.46, 0.62, 0.28, 0, 1.08, 0, W).cilindro(0.15, 0.26, 0, 1.54, 0, 'y', '#a8714f', 0, 7).caja(0.33, 0.12, 0.33, 0, 1.68, 0, '#241c22').caja(0.12, 0.55, 0.14, 0.3, 1.32, 0, W).caja(0.12, 0.55, 0.14, -0.3, 1.02, 0, W); }),
  grada: P(q => { for (let i = 0; i < 6; i++) q.caja(12, 0.9, 1.3, 0, 0.45 + i * 0.9, i * 1.3, i % 2 ? '#8a8396' : '#a49db0'); q.caja(12.4, 0.2, 7, 0, 9.2, 4, W, 0).caja(0.3, 9, 0.3, -5.8, 4.5, 7, N).caja(0.3, 9, 0.3, 5.8, 4.5, 7, N); }),
  hincha: P(q => { for (let f = 0; f < 6; f++) for (let i = 0; i < 9; i++) { const k = (i * 7 + f * 5) % 6; const x = -5.2 + i * 1.3 + ((i * 3 + f) % 3 - 1) * 0.16, y = f * 0.9 + (k % 3) * 0.07, z = f * 1.3 - 0.1, c = ['#d7263d', '#f7d046', '#efe5cf', '#2f8f9d', '#ff8a1f', '#6b5bb0'][k], s = k % 2 ? '#a8714f' : '#7a4a35'; if ((i * 5 + f * 3) % 11 === 0) continue; q.caja(0.52, 0.72, 0.3, x, 1.28 + y, z, c, 0, { tx: 1.14 }).cilindro(0.17, 0.3, x, 1.84 + y, z, 'y', s, 0, 6).caja(0.37, 0.13, 0.37, x, 2.0 + y, z, k === 4 ? c : '#241c22'); if (k < 3) for (const b of k ? [1] : [-1, 1]) q.caja(0.12, 0.6, 0.12, x + b * 0.36, 1.85 + y, z, s); } }),
  carpa: P(q => { q.cilindro(3.2, 2.6, 0, 3.6, 0, 'y', W, 0, 8, 0.1); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + 0.78; q.cilindro(0.08, 2.4, Math.cos(a) * 2.8, 1.2, Math.sin(a) * 2.8, 'y', N, 0, 5); } q.caja(3.4, 1, 1.2, 0, 0.5, 0.8, '#e2b04a'); }),
  tarima: P(q => { q.caja(16, 1.6, 8, 0, 0.8, 0, '#2a2538').caja(0.8, 11, 0.8, -7.6, 6, -3, '#3a3450').caja(0.8, 11, 0.8, 7.6, 6, -3, '#3a3450').caja(16, 0.9, 0.9, 0, 11.4, -3, '#3a3450').caja(13.5, 7.5, 0.3, 0, 6.4, -3.4, W, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.caja(1.9, 1.4, 1.4, s * 6.2, 2.4 + i * 1.45, 2.4, '#1b1826').cilindro(0.5, 0.1, s * 6.2, 2.4 + i * 1.45, 3.15, 'z', '#5a5470', 0, 9); }),
  rueda: P(q => { q.cilindro(0.35, 0.8, 0, 13, 0, 'z', '#f7d046', 0, 8); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283, c = Math.cos(a), s = Math.sin(a); q.caja(0.18, 0.18, 0.18, c * 6, 13 + s * 6, 0, '#ff5fa2').tri([0, 13, 0.1], [c * 11, 13 + s * 11, 0.1], [c * 11 + s * 0.4, 13 + s * 11 - c * 0.4, 0.1], C('#efe5cf')).tri([0, 13, -0.1], [c * 11 + s * 0.4, 13 + s * 11 - c * 0.4, -0.1], [c * 11, 13 + s * 11, -0.1], C('#efe5cf')); const x = Math.cos((a + b) / 2) * 11, y = Math.sin((a + b) / 2) * 11; q.caja(1.5, 1.5, 1.4, c * 11, 12 + s * 11, 0, ['#ff3d54', '#f7d046', '#28e0ff', '#a7c833'][i % 4]).caja(0.3, 0.3, 0.3, x, 13 + y, 0, '#fff7df'); } for (const s of [-1, 1]) q.caja(0.5, 14, 0.5, s * 3.2, 6.6, 0.9, '#6b5bb0', 0, { dz: 0 }); }),
  globo: P(q => { q.cilindro(1.1, 2.8, 0, 1.4, 0, 'y', W, 0, 10, 3).cilindro(3, 2, 0, 3.8, 0, 'y', W, 0, 10, 2.6).cilindro(2.6, 1.3, 0, 5.4, 0, 'y', '#efe5cf', 0, 10, 0.6).caja(1.1, 0.9, 1.1, 0, -1.2, 0, '#8a5a30'); }),
  /* nube de verdad: copos redondos sobre una base plana */
  nube: P(q => { const copo = (x, z, R, h) => { const n = 9, A = [[R * 0.86, 0], [R, h * 0.3], [R * 0.8, h * 0.68], [R * 0.42, h * 0.92]], V = (i, k) => { const a = (i + x) / n * 6.283; return [x + Math.cos(a) * A[k][0], A[k][1], z + Math.sin(a) * A[k][0]]; }; for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) q.cuad(V(i, k), V(i, k + 1), V(i + 1, k + 1), V(i + 1, k), W); q.tri(V(i, 3), [x, h, z], V(i + 1, 3), W).tri(V(i + 1, 0), [x, 0, z], V(i, 0), C('#d9cfe6')); } }; copo(0, 0, 5, 6.6); copo(5.4, 0.8, 3.7, 4.2); copo(-5.2, -0.6, 4, 4.8); copo(9.2, 0, 2.3, 2.4); copo(-9, 0.4, 2.2, 2.2); copo(1.6, 3.4, 3.2, 3.6); }),
  flechaA: P(q => { q.caja(0.12, 1.5, 0.12, 0, 0.7, 0, N).caja(1.7, 1.25, 0.1, 0, 1.9, 0, '#f7d046'); const k = C(N), z = 0.08; for (const a of [-0.5, 0.12]) q.cuad([a, 1.45, z], [a + 0.22, 1.45, z], [a + 0.52, 1.9, z], [a + 0.3, 1.9, z], k).cuad([a + 0.3, 1.9, z], [a + 0.52, 1.9, z], [a + 0.22, 2.35, z], [a, 2.35, z], k); }),
  flechaB: P(q => { q.caja(0.12, 1.5, 0.12, 0, 0.7, 0, N).caja(1.7, 1.25, 0.1, 0, 1.9, 0, '#f7d046'); const k = C(N), z = 0.08; for (const a of [-0.5, 0.12]) q.cuad([-a - 0.22, 1.45, z], [-a, 1.45, z], [-a - 0.3, 1.9, z], [-a - 0.52, 1.9, z], k).cuad([-a - 0.52, 1.9, z], [-a - 0.3, 1.9, z], [-a, 2.35, z], [-a - 0.22, 2.35, z], k); }),
  cono: P(q => { q.caja(0.5, 0.06, 0.5, 0, 0.03, 0, N).cilindro(0.2, 0.65, 0, 0.36, 0, 'y', '#ff6a1f', 0, 7, 0.04); }),
  bandera: P(q => { q.cilindro(0.06, 5.5, 0, 2.75, 0, 'y', '#efe5cf', 0, 5).caja(0.05, 1.1, 1.8, 0, 4.8, 0.95, W, 0, { tz: 0.85 }); }),
  valla: P(q => { q.cilindro(0.22, 5, -2.6, 2.5, 0, 'y', '#4a4658', 0, 6).cilindro(0.22, 5, 2.6, 2.5, 0, 'y', '#4a4658', 0, 6).caja(8.3, 4.3, 0.3, 0, 7, 0, N); }),
  tanque: P(q => { q.cilindro(0.8, 1.2, 0, 0.6, 0, 'y', '#2f3a52', 0, 9, 0.7); }),
  cabina: P(q => { q.caja(2.1, 2, 1.9, 0, -2.4, 0, W, 0, { tx: 0.82, tz: 0.82 }).caja(2.02, 0.9, 1.5, 0, -2.2, 0, '#1b2740').caja(1.5, 0.9, 1.84, 0, -2.2, 0, '#1b2740').caja(0.12, 1.5, 0.12, 0, -0.7, 0, N); }),
  llantas: P(q => { for (let i = 0; i < 3; i++) q.cilindro(0.42, 0.3, 0, 0.17 + i * 0.31, 0, 'y', i % 2 ? '#efe5cf' : '#2a2733', 0, 9); }),
  pilar: P(q => { q.caja(1.6, 9, 1.6, 0, -4.6, 0, '#8d8798').caja(9, 1.1, 2, 0, -0.75, 0, '#9d97a8', 0, { tx: 1.25 }); }),
  balcon: P(q => { q.caja(2.7, 0.14, 0.95, 0, 0.07, 0.46, '#cfc6b4'); for (let i = 0; i <= 6; i++) q.caja(0.06, 0.85, 0.06, -1.3 + i * 0.433, 0.56, 0.88, W); q.caja(2.7, 0.08, 0.08, 0, 1, 0.88, W).caja(0.07, 0.08, 0.86, -1.3, 1, 0.45, W).caja(0.07, 0.08, 0.86, 1.3, 1, 0.45, W); }),
  toldo: P(q => { for (let i = 0; i < 6; i++) { const a = -2 + i * 0.667, b = a + 0.667, k = i % 2 ? C('#f4f1e8') : W; q.cuad([a, 0, 1.25], [b, 0, 1.25], [b, 0.55, 0], [a, 0.55, 0], k).cuad([a, -0.25, 1.25], [b, -0.25, 1.25], [b, 0, 1.25], [a, 0, 1.25], k).cuad([a, 0.5, 0], [b, 0.5, 0], [b, -0.04, 1.24], [a, -0.04, 1.24], C('#5a5470')); } }),
  /* un árbol visto de lejos: una copa de ocho gajos, sin nada que sobre */
  copa: P(q => { const n = 5, R = [[0.9, 0.5], [2, 2.2], [1.5, 3.7]], P0 = (i, k) => { const a = (i + k * 0.5) / n * 6.283; return [Math.cos(a) * R[k][0], R[k][1], Math.sin(a) * R[k][0]]; }; for (let i = 0; i < n; i++) { for (let k = 0; k < 2; k++) { q.tri(P0(i, k), P0(i, k + 1), P0(i + 1, k), W).tri(P0(i + 1, k), P0(i, k + 1), P0(i + 1, k + 1), W); } q.tri(P0(i, 2), [0, 4.3, 0], P0(i + 1, 2), W); } }),
  conito: P(q => { q.caja(0.55, 0.06, 0.55, 0, -0.3, 0, N).cilindro(0.21, 0.6, 0, 0.02, 0, 'y', W, 0, 8, 0.05).cilindro(0.165, 0.13, 0, 0.06, 0, 'y', '#f4f1e8', 0, 8, 0.135); }),
  caneca: P(q => { q.cilindro(0.3, 0.8, 0, -0.05, 0, 'y', W, 0, 9, 0.36).cilindro(0.4, 0.1, 0, 0.4, 0, 'y', N, 0, 9, 0.34); }),
  guacal: P(q => { for (let k = 0; k < 3; k++) for (const e of [-1, 1]) q.caja(0.8, 0.12, 0.04, 0, -0.2 + k * 0.18, e * 0.27, W).caja(0.04, 0.12, 0.54, e * 0.4, -0.2 + k * 0.18, 0, W); q.caja(0.8, 0.04, 0.54, 0, -0.26, 0, W); for (let i = 0; i < 6; i++) q.caja(0.2, 0.18, 0.2, -0.25 + (i % 3) * 0.25, 0.1, -0.12 + Math.floor(i / 3) * 0.24, i % 2 ? '#ff8a1f' : '#e9c33a'); }),
  silla: P(q => { q.caja(0.5, 0.05, 0.48, 0, 0, 0, W).caja(0.48, 0.5, 0.05, 0, 0.3, -0.25, W, 0, { tx: 0.86, dz: -0.08 }); for (const x of [-1, 1]) { q.caja(0.05, 0.04, 0.46, x * 0.26, 0.2, 0, W).caja(0.05, 0.2, 0.05, x * 0.26, 0.1, 0.2, W); for (const z of [-1, 1]) q.caja(0.055, 0.45, 0.055, x * 0.21, -0.23, z * 0.2, W); } }),
  carrito: P(q => { q.caja(1.8, 0.7, 4.2, 0, 0.6, 0, W, 0, { tx: 0.94, tz: 0.96 }).caja(1.6, 0.62, 2.1, 0, 1.24, -0.2, '#1b2740', 0, { tx: 0.8, tz: 0.7 }).caja(1.86, 0.4, 0.8, 0, 0.3, 1.3, N).caja(1.86, 0.4, 0.8, 0, 0.3, -1.3, N).caja(1.5, 0.2, 0.06, 0, 0.66, 2.1, '#fff3c0').caja(1.5, 0.2, 0.06, 0, 0.66, -2.1, '#ff3b2e'); }),
  cancha: P(q => { const z = C('#f4f1e8'), y = 0.16; q.caja(30, 0.3, 19, 0, 0, 0, '#5c9a50').caja(27, 0.02, 0.35, 0, y, 8, z).caja(27, 0.02, 0.35, 0, y, -8, z).caja(0.35, 0.02, 16, 13.4, y, 0, z).caja(0.35, 0.02, 16, -13.4, y, 0, z).caja(0.35, 0.02, 16, 0, y, 0, z); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; q.caja(1.5, 0.02, 0.3, Math.cos(a) * 2.8, y, Math.sin(a) * 2.8, z); } for (const s of [-1, 1]) { q.caja(0.35, 0.02, 8, s * 9.6, y, 0, z).caja(3.8, 0.02, 0.35, s * 11.5, y, 4, z).caja(3.8, 0.02, 0.35, s * 11.5, y, -4, z).caja(0.2, 2.2, 0.2, s * 13.4, 1.2, 2, z).caja(0.2, 2.2, 0.2, s * 13.4, 1.2, -2, z).caja(0.2, 0.2, 4.2, s * 13.4, 2.3, 0, z); for (const w of [-1, 1]) q.caja(0.25, 9, 0.25, s * 14.6, 4.5, w * 9.2, '#8d949c').caja(1.8, 0.7, 0.3, s * 14.6, 9, w * 9.2, '#fff7df'); } }),
  /* lo que hace que esto sea Medellín */
  guayacan: P(q => { q.cilindro(0.17, 2.8, 0, 1.4, 0, 'y', '#6b5446', 0, 6); bola(q, 1.8, 0, 3.9, 0, '#f7c531'); bola(q, 1.25, 1.1, 3.2, 0.4, '#ffd84a'); bola(q, 1.15, -1.05, 3.4, -0.3, '#eab020'); }),
  ceiba: P(q => { q.cilindro(0.55, 4.6, 0, 2.3, 0, 'y', '#8a7a68', 0, 8, 0.32); for (const [x, y, z, k, c] of [[0, 6.6, 0, 3.3, '#3f7a45'], [2.8, 5.6, 0.8, 2.2, '#4f8a4a'], [-2.7, 5.8, -0.6, 2.3, '#377040'], [0.4, 5.4, -2.6, 2, '#4a8246']]) bola(q, k, x, y, z, c); }),
  tejado: P(q => { const c = C('#b4532a'), d = C('#9a4524'); q.cuad([-0.56, 0, 0.58], [0.56, 0, 0.58], [0.5, 1, 0], [-0.5, 1, 0], c).cuad([0.56, 0, -0.58], [-0.56, 0, -0.58], [-0.5, 1, 0], [0.5, 1, 0], d).tri([0.56, 0, 0.58], [0.56, 0, -0.58], [0.5, 1, 0], C('#efe5cf')).tri([-0.56, 0, -0.58], [-0.56, 0, 0.58], [-0.5, 1, 0], C('#efe5cf')); }),
  varillas: P(q => { for (const x of [-0.42, 0.42]) for (const z of [-0.42, 0.42]) { q.caja(0.06, 0.7, 0.06, x, 0.35, z, '#9d9890'); for (const o of [-0.02, 0.02]) q.caja(0.006, 0.7, 0.006, x + o, 1, z + o, '#6b4a3a'); } }),
  terraza: P(q => { q.cilindro(0.75, 1.1, -0.9, 0.62, 0.4, 'y', '#23262e', 0, 9, 0.66).caja(1.5, 0.06, 0.05, 0.9, 1.5, -0.4, '#d8d2c4'); [['#d7263d', 0.4], ['#efe5cf', 0.85], ['#2f8f9d', 1.3]].forEach(([c, x]) => q.caja(0.34, 0.5, 0.04, x, 1.22, -0.4, c)); q.cilindro(0.03, 1.6, 0.15, 0.8, -0.4, 'y', N, 0, 4).cilindro(0.03, 1.6, 1.65, 0.8, -0.4, 'y', N, 0, 4); }),
  azotea: P(q => { q.caja(3.4, 2.2, 2.8, 0, 1.1, 0, '#cfc6b4').caja(3.8, 0.2, 3.2, 0, 2.3, 0, '#8f8b84').cilindro(0.04, 3, 1.2, 3.8, 0.8, 'y', N, 0, 4).caja(1.1, 0.8, 0.9, 2.9, 0.4, 0.4, '#b9bec2'); }),
  aguja: P(q => { q.caja(26, 8, 22, 0, 4, 0, '#cfc6b4').caja(13, 78, 17, 0, 47, 0, '#d9d2c2'); for (let i = 0; i < 22; i++) q.caja(13.3, 1.3, 15.6, 0, 12 + i * 3.3, 0, i % 5 === 2 ? '#ffd98a' : '#47525f'); q.caja(13, 26, 17, 0, 99, 0, '#d9d2c2', 0, { tx: 0.09, tz: 0.7 }).caja(0.6, 12, 0.6, 0, 116, 0, '#efe5cf'); }),
  templo: P(q => { q.caja(9, 8, 16, 0, 4, -4, '#f4f1e8').tri([-5, 8, 4.1], [5, 8, 4.1], [0, 12, 4.1], C('#f4f1e8')).cuad([-5, 8, 4.1], [0, 12, 4.1], [0, 12, -12], [-5, 8, -12], C('#b4532a')).cuad([0, 12, 4.1], [5, 8, 4.1], [5, 8, -12], [0, 12, -12], C('#a34a26')); for (const s of [-1, 1]) q.caja(3, 13, 3, s * 4.6, 6.5, 4.6, '#efe7d6').cilindro(2.2, 4, s * 4.6, 15, 4.6, 'y', '#b4532a', 0, 4, 0.05).caja(1.2, 2.2, 0.2, s * 4.6, 10.6, 6.15, N); q.caja(2.2, 4, 0.2, 0, 2, 4.1, '#6b3a24').cilindro(1.1, 0.2, 0, 7.2, 4.1, 'z', '#2f8f9d', 0, 12); }),
  biblioteca: P(q => { [['#2c2a33', -9, 11, 0, 9, 10], ['#35323d', 2, 14, -2, 10, 11], ['#27252e', 13, 9, 1, 8, 9]].forEach(([c, x, h, z, w, l]) => { q.caja(w, h, l, x, h / 2, z, c, 0, { tx: 0.72, tz: 0.8, dz: 1.2 }); for (let i = 0; i < 6; i++) q.caja(0.8, 0.8, 0.3, x - w * 0.24 + (i % 3) * w * 0.22, h * (0.25 + 0.25 * Math.floor(i / 3)), z + l * 0.5 - 0.1, '#ffd98a'); }); }),
  escalera: P(q => { for (let i = 0; i < 5; i++) { const y = i * 3.2, z = -i * 5.4; q.cuad([-1.7, y, z], [1.7, y, z], [1.7, y + 3.2, z - 5.4], [-1.7, y + 3.2, z - 5.4], C('#8f8b84')).cuad([-2.1, y + 3.1, z + 0.4], [2.1, y + 3.1, z + 0.4], [2.1, y + 6.4, z - 5.6], [-2.1, y + 6.4, z - 5.6], C('#ff7a1f')).cuad([2.1, y + 2.95, z + 0.4], [-2.1, y + 2.95, z + 0.4], [-2.1, y + 6.25, z - 5.6], [2.1, y + 6.25, z - 5.6], C('#d9601a')); for (const s of [-1, 1]) q.caja(0.14, 3.2, 0.14, s * 1.9, y + 1.6, z, '#efe5cf').cuad([s * 1.7, y, z], [s * 1.7, y + 3.2, z - 5.4], [s * 1.7, y + 4.2, z - 5.4], [s * 1.7, y + 1, z], C('#9fc4c8')); } }),
  atirantado: P(q => { for (const s of [-1, 1]) q.caja(2, 46, 2.4, s * 9, 14, 0, '#efe5cf', 0, { tx: 0.8, tz: 0.8 }); q.caja(18, 2, 2, 0, 27, 0, '#efe5cf').caja(18, 1.5, 150, 0, 0, 0, '#9d97a8'); for (const s of [-1, 1]) for (const d of [-1, 1]) for (let i = 1; i < 9; i++) { const y = 36 - i * 1.3, z = d * i * 8.6; q.tri([s * 9, y, 0], [s * 9, y - 0.35, 0], [s * 8.6, 0.8, z], C('#f7d046')).tri([s * 9, y - 0.35, 0], [s * 9, y, 0], [s * 8.6, 0.8, z], C('#f7d046')); } }),
  estacion: P(q => { for (const s of [-1, 1]) q.caja(4, 0.6, 46, s * 5, 0.4, 0, '#cfc6b4').caja(5.2, 0.3, 48, s * 4.6, 5.2, 0, '#efe5cf', 0, { tx: 0.8 }); for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) q.caja(0.3, 5, 0.3, s * 6.4, 2.7, i * 5, '#8d8798'); q.caja(3, 0.1, 40, 0, 5.8, 0, '#9fc4c8'); }),
  torreCable: P(q => { q.cilindro(0.75, 24, 0, 6, 0, 'y', '#b9bec2', 0, 8, 0.5).caja(7.6, 0.5, 0.8, 0, 18, 0, '#8d949c').caja(1.4, 0.4, 2.6, 3.4, 17.6, 0, N).caja(1.4, 0.4, 2.6, -3.4, 17.6, 0, N); }),
  tren: P(q => { q.loft([[-10.6, 1.35, 0.5, 3.5, 1.2], [10.6, 1.35, 0.5, 3.5, 1.2]], '#efe5cf').caja(2.74, 0.9, 19.6, 0, 2.35, 0, '#1b2740').caja(2.76, 0.3, 21, 0, 1.2, 0, '#ff8a1f'); for (let i = -2; i <= 2; i++) q.caja(2.8, 2.2, 1.5, 0, 1.75, i * 4.1, '#d8d2c4').caja(2.82, 1.1, 1.1, 0, 2.2, i * 4.1, '#ffd98a'); }),
  silo: P(q => { q.cilindro(0.5, 0.5, 0, 0.25, 0, 'y', '#c9c4b0', 0, 8); }),
};
const geo = {}, pieza = k => (geo[k] ||= PIEZAS[k]());

/* los avisos: ocho carteles del mundo del juego, dibujados en un lienzo */
let laminaAvisos = null;
function avisos() {
  if (laminaAvisos) return laminaAvisos;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const g = c.getContext('2d');
  const A = [['TALLER\nTURNO CERO', '#e2703a', '#fff3d6', 0], ['NONPLUS', '#0f1422', '#e9f4ff', 1], ['RADIO TURNO\n00.0 FM', '#28304f', '#ffd24a', 2], ['TINTO\nDOÑA FLOR', '#7b3f24', '#ffe9c4', 3], ['EL RELEVO', '#f7d046', '#17151c', 4], ['PANDEQUESO\nEXPRESS', '#2f8f9d', '#fff3d6', 5], ['DESPACIO,\nQUE AQUÍ\nVIVIMOS', '#efe5cf', '#b23a2e', 6], ['VUELVE,\nABRIL', '#b23a2e', '#efe5cf', 7]];
  const pinta = () => A.forEach(([t, f, l, i]) => {
    const x = (i % 2) * 512, y = Math.floor(i / 2) * 256; g.save(); g.beginPath(); g.rect(x, y, 512, 256); g.clip(); g.fillStyle = f; g.fillRect(x, y, 512, 256); g.fillStyle = l; g.globalAlpha = 0.16;
    g.globalAlpha = 0.5; for (let a = 0; a < 13; a++) { g.beginPath(); g.moveTo(x + a * 42 - 8, y + 250); g.lineTo(x + a * 42 + 13, y + 218); g.lineTo(x + a * 42 + 34, y + 250); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = l; g.lineWidth = 9; if (i === 1) { g.beginPath(); g.arc(x + 256, y + 70, 34, 0, 7); g.moveTo(x + 232, y + 94); g.lineTo(x + 280, y + 46); g.stroke(); } if (i === 0) { g.beginPath(); g.arc(x + 440, y + 190, 40, 0, 7); g.moveTo(x + 440, y + 190); g.lineTo(x + 440, y + 162); g.moveTo(x + 440, y + 190); g.lineTo(x + 422, y + 178); g.stroke(); } if (i === 4) { g.beginPath(); g.moveTo(x + 20, y + 214); g.lineTo(x + 492, y + 194); g.stroke(); }
    const R = t.split('\n'), tam = Math.min(R.length > 2 ? 62 : 82, 880 / Math.max(...R.map(q => q.length))); g.font = `${tam * 1.3}px Titulo,Impact,"Arial Black",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const y0 = y + (i === 1 ? 172 : 128) - (R.length - 1) * tam * 0.52;
    R.forEach((q, k) => { g.save(); g.translate(x + 256, y0 + k * tam * 1.05); g.transform(1, i % 2 ? 0 : -0.05, i === 1 ? 0 : -0.12, 1, 0, 0); g.fillText(q, 0, 0, 470); g.restore(); }); g.strokeStyle = '#17151c'; g.lineWidth = 12; g.strokeRect(x + 5, y + 5, 502, 246); g.restore();
  });
  pinta(); laminaAvisos = new THREE.CanvasTexture(c); laminaAvisos.anisotropy = 4; document.fonts?.load('60px Titulo').then(() => { pinta(); laminaAvisos.needsUpdate = true; }).catch(() => {}); return laminaAvisos;
}
const matAviso = () => new THREE.ShaderMaterial({ uniforms: { ...U, uT2: { value: avisos() } }, vertexShader: 'varying vec2 vU; varying float vD; void main(){ vU=uv; vec4 v=modelViewMatrix*vec4(position,1.); vD=-v.z; gl_Position=projectionMatrix*v; }', fragmentShader: GLSL + 'uniform sampler2D uT2; varying vec2 vU; varying float vD; void main(){ vec3 c=texture2D(uT2,vU).rgb; gl_FragColor=vec4(tinta(aire(c*mix(1.,.88,uNoche),vD)),1.); }' });

/* la calle se dibuja en el fragmento: s metros a lo largo, d metros del centro */
const matCalle = (p, col) => material({ side: THREE.DoubleSide, uniforms: { uCol: { value: C(col) }, uMedio: { value: p.medio }, uLargo: { value: p.largo }, uTipo: { value: p.tierra ? 1 : ['granfestival', 'festival'].includes(p.bioma) ? 2 : p.bioma === 'estadio' ? 3 : 0 }, uFarol: { value: ['ciudad', 'ladera', 'viaducto'].includes(p.bioma) ? 1 : 0 }, uDos: { value: ['autopista', 'recta_rio', 'recta_loma', 'recta_salina'].includes(p.id) ? 1 : 0 } },
  vert: 'attribute vec2 aSD; varying vec2 vS; varying vec3 vN,vW; varying float vD; void main(){ vS=aSD; vN=normal; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }',
  frag: GLSL + `uniform vec3 uCol; uniform float uMedio,uLargo; uniform int uTipo,uDos; uniform float uFarol; varying vec2 vS; varying vec3 vN,vW; varying float vD;
void main(){ aqui(vW); float s=vS.x,d=vS.y,a=abs(d),fino=smoothstep(170.,40.,vD); vec3 b=uCol; float brillo=0.;
 float g=ruido(vec2(d*1.3,s*.16)); b*=.94+.13*g; 
 if(uTipo==1){ float h=ruido(vec2(d*1.7,s*.42)); b=mix(b,b*.86,smoothstep(.56,.66,h)*fino); b=mix(b,b*.86,smoothstep(1.1,.7,abs(a-uMedio*.42))*.8); b=mix(b,b*1.12,step(.8,ruido(vW.xz*1.7))*fino); }
 else { b=mix(b,b*.86,smoothstep(1.,.5,abs(a-uMedio*.45))*.55); float gr=abs(ruido(vec2(d*.9+7.,s*.13))-.5); b=mix(b,uTinta,step(gr,.006)*step(.6,ruido(vW.xz*.21+5.))*fino*.5); b=mix(b,b*.8,step(.8,ruido(vec2(d*.4,s*.05)+3.))*.6);
  vec3 lin=vec3(.96,.92,.82); float w=.09+.0012*vD; if(uTipo==0) lin=mix(lin,vec3(1.,.78,.25),step(a,1.));
  float centro=uDos==1?step(abs(a-uMedio/3.),w)*step(fract(s/9.),.5):(uTipo==3?0.:step(abs(a-.18),w*.8)*(uTipo==2?step(fract(s/8.),.55):1.));
  b=mix(b,lin,centro*.92*step(.16,ruido(vW.xz*2.1))); b=mix(b,vec3(.96,.92,.82),step(abs(a-uMedio+.45),w)*step(.14,ruido(vW.xz*1.9)));
  if(uTipo>=2&&a>uMedio-.1){ b=mix(vec3(.95,.92,.85),uAcento,step(.5,fract(s/5.))); }
  if(uTipo==2){ float pul=smoothstep(.12,.0,abs(a-uMedio+.45)); brillo=pul*(.6+.4*sin(s*.09-uT*7.+uPulso*3.)); }
 }
 if(uFarol>0.){ float ls=(fract(s/15.)-.5)*15.; float po=1.-length(vec2(ls,(a-uMedio)*1.15))/8.5; b=mix(b,b*1.5+vec3(.34,.2,.06),step(.5,trama(clamp(po*1.1,0.,1.),uTrama*1.3))*uNoche*.6*fino); }
 float m=min(s,uLargo-s); if(uTipo!=1||true){ if(a<uMedio&&(s<1.6||(uLargo-s)<41.6&&(uLargo-s)>40.)) { vec2 q=floor(vec2(d,s*1.25)*1.25); b=mix(vec3(.08),vec3(.97),mod(q.x+q.y,2.)); } }
 vec3 c=iluminarPiso(b,normalize(vN),.36); if(uMojado>0.){ float ch=smoothstep(.46,.56,ruido(vW.xz*vec2(.13,.09)+2.)); vec3 V=normalize(cameraPosition-vW); vec3 lz=uLujo>.5?entorno(reflect(-V,vec3(0.,1.,0.)),.18)*1.15:uNiebla*1.4; vec2 on=(mapa(vec3(0.,1.,0.),.25).xy-.5)*.035; c=mix(c,mix(lz,espejo(on,lz),.72*uEspejo),mix(.24*uEspejo,.66,ch)); c=mix(c,vec3(.85,1.,1.),step(.985,azar2(floor(vW.xz*3.)+floor(uT*9.)))*.6*fino); }
 c=mix(c,uAcento*1.25,brillo*.9); gl_FragColor=vec4(tinta(aire(c,vD)),1.-brillo*.7); }` });
const matLuz = () => new THREE.ShaderMaterial({ uniforms: { ...U }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, vertexShader: 'varying float vY,vD; varying vec3 vW; void main(){ vY=position.y; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }', fragmentShader: GLSL + 'varying float vY,vD; varying vec3 vW; void main(){ if(uEstilo!=0&&uEstilo!=5&&uEstilo!=8) discard; float a=uNoche*.13*smoothstep(0.,6.,vY)*smoothstep(260.,60.,vD); a*=.6+.8*trama(.4,uTrama); a*=.55+.9*ruido(vec2(vW.x+vW.z,vW.y)*.55+vec2(uT*.35,-uT*.12)); gl_FragColor=vec4(vec3(1.,.72,.36)*a,1.); }' });

/** El decorado de una pista. alcance: metros que se dibujan. calidad: 0 bajo · 1 normal · 2 alto. */
export function crearDecorado(p, { limite, calidad = 1, reves = false } = {}) {
  const grupo = new THREE.Group(), r = azar('deco-' + p.id), B = p.bioma, pal = PAL[B], aire = AIRE.has(B), trozo = B === 'aire' ? 72 : TROZO, col = q => q[Math.floor(r() * q.length)];
  const trozos = Array.from({ length: Math.ceil(p.n / trozo) }, () => ({ g: new THREE.Group(), cosas: {}, c: v3(0, 0, 0) })), mats = [], vivos = [];
  trozos.forEach((t, i) => { const m = indice(p, i * trozo + trozo / 2); t.c.set(p.x[m], p.y[m], p.z[m]); grupo.add(t.g); });
  const M = m => (mats.push(m), m), suelo = M(materialSuelo()), solido = M(material()), linea = M(contorno()), edif = M(materialEdificio()), dobles = M(material({ side: THREE.DoubleSide })), agua = M(materialAgua());

  /* qué punto de la pista está más cerca */
  const Q = 40, hash = new Map(), kk = (a, b) => a * 73856 + b;
  for (let i = 0; i < p.n; i++) { const k = kk(Math.floor(p.x[i] / Q), Math.floor(p.z[i] / Q)); (hash.get(k) || hash.set(k, []).get(k)).push(i); }
  function cerca(x, z, max = 5) {
    const cx = Math.floor(x / Q), cz = Math.floor(z / Q); let mejor = -1, d = Infinity;
    for (let e = 0; e <= max; e++) { for (let a = -e; a <= e; a++) for (let b = -e; b <= e; b++) { if (Math.max(Math.abs(a), Math.abs(b)) !== e) continue; const l = hash.get(kk(cx + a, cz + b)); if (l) for (const i of l) { const q = (p.x[i] - x) ** 2 + (p.z[i] - z) ** 2; if (q < d) { d = q; mejor = i; } } } if (mejor >= 0 && Math.sqrt(d) < e * Q) break; }
    return mejor < 0 ? null : { i: mejor, dist: Math.sqrt(d), lado: Math.sign(-(x - p.x[mejor]) * Math.cos(p.h[mejor]) + (z - p.z[mejor]) * Math.sin(p.h[mejor])) || 1 };
  }
  const tunel0 = p.largo * 0.28, tunel1 = p.largo * 0.72, enTunel = i => B === 'tunel' && i * p.paso > tunel0 && i * p.paso < tunel1;
  /* la altura del terreno */
  const borde = limite + 2.5;
  function natural(q, x, z) {
    const y = p.y[q.i], e = Math.max(0, q.dist - borde), n = fbm(x, z);
    if (e <= 0 && !aire) return y - (B === 'viaducto' ? 9.5 : 0.55);
    const dentro = q.lado * (p.cerrada ? 1 : p.real ? 1 : -1);
    if (B === 'ladera') return y - 0.55 + (dentro > 0 ? 1 : -0.85) * Math.floor(Math.min(e, 95) * 0.4 / 3 + 0.5) * 3 + n * 2;
    if (B === 'ciudad') return y - 0.3 + n * Math.min(1.5, e * 0.05);
    if (B === 'viaducto') return y - 9.5 - (dentro < 0 && e > 14 && e < 60 ? 3 : 0) + n * 0.8;
    if (B === 'monte') return y - 0.55 + (dentro > 0 ? Math.min(e * 0.75, 70) : -Math.min(e * 0.6, 60)) + n * Math.min(9, e * 0.3);
    if (B === 'flores') return y - 0.5 + (n * 9 + 3) * Math.min(1, e / 45);
    if (B === 'tunel') return y - 0.5 + (enTunel(q.i) ? (e < 13 ? 0 : 9 + Math.min((e - 13) * 1.1, 60)) : Math.min(e * 0.35, 30)) + n * 5 * Math.min(1, e / 20);
    if (B === 'canon') return y - 0.5 + Math.max(0, Math.min((e - 5) * 1.5, 40 + n * 22)) * (0.45 + 0.55 * limitar(n * 3 + 0.9, 0, 1)) + n * 2 * Math.min(1, e / 10);
    if (B === 'desierto' || B === 'granfestival') return y - 0.5 + (n * 15 + 5) * limitar((e - (B === 'granfestival' ? 45 : 8)) / 55, 0, 1);
    if (B === 'aire') { const sube = Math.max(0, q.dist - PLANO); return y - FONDO - (q.dist < 31 ? 9 : 0) + sube * 0.36 + Math.max(0, sube - 130) * 0.45 + limitar(sube / 90, 0, 1) * (filos(x, z) * 13 - 6 + n * 2); }
    if (B === 'airecanon') return y - 26 + Math.max(0, q.dist - 30) * 1.7 * (0.7 + n * 0.3) + n * 8;
    return y - 0.45 + n * Math.min(2, e * 0.03);
  }
  const alturaEn = (x, z) => { const q = cerca(x, z); return q ? natural(q, x, z) : p.y[0]; };

  /* ---- el terreno: una rejilla solo cerca de la pista ---- */
  const c = B === 'aire' ? 15 : aire ? 26 : 11, pts = new Map(), k = (a, b) => a * 100003 + b;
  const S = pal.suelo.map(C), punto = (a, b) => { const q = k(a, b); let o = pts.get(q); if (o) return o; const x = a * c, z = b * c, e = cerca(x, z, B === 'aire' ? 10 : 7) || { i: 0, dist: 200, lado: 1 }, y = natural(e, x, z), n = fbm(x * 2.3 + 9, z * 2.3), kl = limitar((e.dist - borde) / 70, 0, 1), cl = S[0].clone().lerp(S[1], kl).lerp(S[2], n > 0.28 ? 0.85 : 0);
    if (B === 'aire') cl.copy(C(e.dist > 252 ? '#4f7a4a' : e.dist > PLANO ? (n > 0.25 ? '#8a7a5c' : '#7d8a62') : '#8d8a86')); if (B === 'viaducto' && y < p.y[e.i] - 11) cl.copy(C('#3f6f7a')); if ((B === 'canon' || B === 'airecanon') && Math.floor(y / 7) % 2) cl.multiplyScalar(0.86); o = [x, y, z, cl]; pts.set(q, o); return o; };
  /** La altura del suelo tal como quedó dibujado (la del triángulo, no la de la fórmula): con esto nada flota ni se entierra. */
  const piso = (x, z) => { if (B === 'nubes') return alturaEn(x, z); const a = Math.floor(x / c), b = Math.floor(z / c), u = x / c - a, v = z / c - b, A = punto(a, b)[1], D = punto(a, b + 1)[1], E = punto(a + 1, b)[1], F = punto(a + 1, b + 1)[1]; return (a + b) % 2 ? (u + v < 1 ? A + u * (E - A) + v * (D - A) : F + (1 - u) * (D - F) + (1 - v) * (E - F)) : v > u ? A + v * (D - A) + u * (F - D) : A + u * (E - A) + v * (F - E); };
  if (B !== 'nubes') {
    const R = B === 'aire' ? 320 : aire ? 230 : 165, celdas = new Map();
    for (let i = 0; i < p.n; i += 3) { const cx = Math.floor(p.x[i] / c), cz = Math.floor(p.z[i] / c), q = Math.ceil(R / c); for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) { if (a * a + b * b > q * q) continue; const kc = k(cx + a, cz + b), d = a * a + b * b, o = celdas.get(kc); if (!o || o.d > d) celdas.set(kc, { a: cx + a, b: cz + b, d, t: Math.floor(i / trozo) }); } }
    const por = new Map(); for (const o of celdas.values()) (por.get(o.t) || por.set(o.t, []).get(o.t)).push(o);
    for (const [t, l] of por) {
      const g = new THREE.BufferGeometry(), pos = new Float32Array(l.length * 18), cc = new Float32Array(l.length * 18); let w = 0; const pon = q => { pos.set([q[0], q[1], q[2]], w); cc.set([q[3].r, q[3].g, q[3].b], w); w += 3; };
      for (const { a, b } of l) { const A = punto(a, b), D = punto(a, b + 1), E = punto(a + 1, b), F = punto(a + 1, b + 1); (a + b) % 2 ? [A, D, E, E, D, F].forEach(pon) : [A, D, F, A, F, E].forEach(pon); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.computeVertexNormals(); trozos[t].g.add(new THREE.Mesh(g, suelo));
    }
  }

  /* ---- cintas a lo largo de la pista: calle, andén, muro… perfil: [[d, y, color]…] ---- */
  const loc = {}, sitio = (i, d, dy = 0) => { const q = indice(p, i), h = p.h[q]; return [p.x[q] - Math.cos(h) * d, p.y[q] + dy, p.z[q] + Math.sin(h) * d]; };
  function cinta(perfil, mat, { sd = false, si = null, centro = 0 } = {}) {
    for (let t = 0; t < trozos.length; t++) {
      const i0 = t * trozo, i1 = Math.min(p.cerrada ? p.n : p.n - 1, i0 + trozo), pos = [], cc = [], s = [];
      for (let i = i0; i < i1; i++) { if (si && !si(i)) continue; for (let k = 0; k + 1 < perfil.length; k++) { const [a, ya, ca] = perfil[k], [b, yb] = perfil[k + 1]; const A = sitio(i, a, ya), D = sitio(i, b, yb), E = sitio(i + 1, a, ya), F = sitio(i + 1, b, yb); pos.push(...A, ...E, ...D, ...D, ...E, ...F); const S0 = i * p.paso, S1 = S0 + p.paso; if (sd) { const u = a - centro, w = b - centro; s.push(S0, u, S1, u, S0, w, S0, w, S1, u, S1, w); } else { const q = typeof ca === 'function' ? ca(i) : ca; for (let e = 0; e < 6; e++) cc.push(q.r, q.g, q.b); } } }
      if (!pos.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (sd) g.setAttribute('aSD', new THREE.Float32BufferAttribute(s, 2)); else g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.computeVertexNormals(); trozos[t].g.add(new THREE.Mesh(g, mat));
    }
  }
  const cg = C('#a49db0'), cs = C('#7f7a8c'), tn = C('#17151c'), m0 = p.medio, L = limite + 0.7;
  if (!aire) {
    cinta([[-m0 - (p.tierra ? 1.5 : 0.35), 0.02], [-m0 * 0.4, 0.05], [m0 * 0.4, 0.05], [m0 + (p.tierra ? 1.5 : 0.35), 0.02]], M(matCalle(p, pal.calle)), { sd: true });
    const lado = (f, si) => { for (const s of [-1, 1]) cinta(f(s), dobles, { si: si && (i => si(i, s)) }); };
    const S0 = C(pal.suelo[0]);
    if (B === 'ciudad' || B === 'ladera') lado(s => [[s * m0, 0, cs], [s * (m0 + 0.36), 0.16, cg], [s * (L + 1.6), 0.18, tn], [s * (L + 1.7), -4, tn]]);
    else if (B === 'viaducto') lado(s => [[s * m0, 0, cs], [s * (L - 0.2), 0, cg], [s * (L - 0.1), 0.95, tn], [s * (L + 0.02), 0.95, C('#b7b0c0')], [s * (L + 0.35), 0.95, tn], [s * (L + 0.36), 0.8, cs], [s * (L + 0.36), -1.3, C('#6a6577')], [0, -1.6, cs]]);
    else if (B === 'estadio') lado(s => [[s * m0, 0, C('#8a9a6a')], [s * L, 0.02, C('#efe5cf')], [s * (L + 0.02), 1.1, i => (Math.floor(i / 3) % 2 ? C('#d7263d') : C('#f4efe2'))], [s * (L + 0.4), 1.1, cs], [s * (L + 0.42), -2, cs]]);
    else if (B === 'granfestival' || B === 'festival') lado(s => [[s * m0, 0, S0], [s * L, 0, S0], [s * (L + 0.02), 0.9, i => C(['#ff3d7f', '#28e0ff', '#f7d046', '#8f4bff'][Math.floor(i / 4) % 4])], [s * (L + 0.3), 0.9, tn], [s * (L + 0.32), -2, tn]]);
    else if (B === 'monte' || B === 'flores' || B === 'tunel') { lado(s => [[s * m0, 0, S0], [s * (L + 1.8), -0.05, S0], [s * (L + 2.6), -5, S0]]); const afuera = i => (p.cerrada ? 1 : p.real ? 1 : -1); lado(s => [[s * (L + 0.1), 0.42, C('#c9ccd6')], [s * L, 0.62, C('#9a9fae')], [s * (L + 0.1), 0.84, tn], [s * (L + 0.14), 0.84, tn]], (i, s) => B === 'tunel' ? !enTunel(i) : s * afuera(i) < 0 || Math.abs(p.k[indice(p, i)]) > 0.012); }
    else lado(s => [[s * (m0 + 1), 0, S0], [s * (L + 2), -0.05, S0], [s * (L + 3), -4, S0]]);
    if (B === 'tunel') {   /* solo se ve por dentro: desde arriba queda abierto */
      const A = [], w = limite + 1.4; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; A.push([Math.cos(a) * w, Math.sin(a) * 7.2 + 0.2, i === 2 || i === 7 ? C('#ffd98a') : i < 2 || i > 7 ? C('#8a8396') : C('#5f5a70')]); }
      const den = M(material({ side: THREE.BackSide })); cinta([...A], den, { si: enTunel });
    }
  }

  /* ---- cosas repetidas por trozo ---- */
  const mat4 = new THREE.Matrix4(), qu = new THREE.Quaternion(), ejeY = v3(0, 1, 0);
  function pon(tipo, i, x, y, z, giro = 0, esc = 1, color = '#ffffff') { const t = trozos[Math.floor(indice(p, i) / trozo)], e = Array.isArray(esc) ? esc : [esc, esc, esc]; qu.setFromAxisAngle(ejeY, giro); (t.cosas[tipo] ||= []).push([mat4.compose(v3(x, y, z), qu, v3(...e)).clone(), C(color)]); }
  /* al lado de la calle: s en metros, d desde el centro; mira a la calle. Devuelve false si estorba a otro tramo */
  function lado(tipo, s, d, { gira = 0, esc = 1, color, libre = 3, dy = 0, enSuelo = true } = {}) {
    const q = enPista(p, s, d, loc), c = cerca(q.x, q.z); if (!c || c.dist < Math.min(Math.abs(d) - 1.5, limite + libre)) return false; const i = Math.round(s / p.paso);
    pon(tipo, i, q.x, (enSuelo ? (Math.abs(d) < L + 1.8 ? p.y[indice(p, i)] + (B === 'ciudad' || B === 'ladera' ? 0.17 : 0) : piso(q.x, q.z)) : p.y[indice(p, i)]) + dy, q.z, q.h + (d > 0 ? -Math.PI / 2 : Math.PI / 2) + gira, esc, color); return true;
  }
  const alLargo = (paso, f, a = 12, b = p.largo - 8) => { for (let s = a; s < b; s += paso * (0.7 + r() * 0.6)) f(s); };
  /* los lotes: cada edificio aparta el suyo y ninguno se monta sobre otro ni sobre la vía */
  const lotes = new Map(), kl = (a, b) => a * 7919 + b, esquinas = o => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [o.x + o.ux * u * o.a + o.uz * v * o.b, o.z + o.uz * u * o.a - o.ux * v * o.b]);
  const lote = (x, z, h, an, fo) => ({ x, z, ux: -Math.sin(h), uz: -Math.cos(h), a: an / 2, b: fo / 2, r: Math.hypot(an, fo) / 2 });
  const chocan = (A, D) => { if ((A.x - D.x) ** 2 + (A.z - D.z) ** 2 > (A.r + D.r) ** 2) return false; const dx = D.x - A.x, dz = D.z - A.z; for (const [o, q] of [[A, D], [D, A]]) for (const [ex, ez, m] of [[o.ux, o.uz, o.a], [o.uz, -o.ux, o.b]]) if (Math.abs(dx * ex + dz * ez) > m + Math.abs(q.ux * ex + q.uz * ez) * q.a + Math.abs(q.uz * ex - q.ux * ez) * q.b - 0.12) return false; return true; };
  const vecinos = (o, f) => { const a = Math.floor(o.x / 30), b = Math.floor(o.z / 30); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of lotes.get(kl(a + i, b + j)) || []) if (f(q)) return true; return false; };
  const libre = o => !vecinos(o, q => chocan(o, q)), reservar = o => { const q = kl(Math.floor(o.x / 30), Math.floor(o.z / 30)); (lotes.get(q) || lotes.set(q, []).get(q)).push(o); };
  const trozoDe = i => trozos[Math.floor(indice(p, i) / trozo)];
  /* un volumen: base = metros de cimiento debajo del primer piso; dl, dh lo corren a lo largo y hacia la calle */
  const volumen = (i, o, h, y0, an, al, fo, color, tipo, base = 0, dl = 0, dh = 0) => { const x = o.x + o.ux * dl + o.uz * dh, z = o.z + o.uz * dl - o.ux * dh; pon('casa', i, x, y0 + (al + base) / 2 - base, z, h + Math.PI / 2, [an, al + base, fo], color); const q = trozoDe(i).cosas.casa.at(-1); q.push(tipo, base); return q; };
  /* tipo: 0 casa · 1 torre · 2 roca. Se apoya en sus cuatro esquinas. frente: da a la calle, así que la puerta va a ras del andén */
  const casa = (s, d, an, fo, al, tipo, color, { frente = false, holgura = 0.6 } = {}) => {
    const q = enPista(p, s, d, loc), h = q.h, o = lote(q.x, q.z, h, an, fo), i = Math.round(s / p.paso), E = esquinas(o); if (tipo !== 2) { for (const [x, z] of E) { const c0 = cerca(x, z); if (c0 && c0.dist < (aire ? 50 : limite + holgura)) return null; } const cc = cerca(q.x, q.z, 9); if (!cc || cc.dist < Math.abs(d) - 3 || !libre(o)) return null; reservar(o); }
    const Y = E.map(([x, z]) => piso(x, z)), lo = Math.min(...Y), hi = Math.max(...Y); if (tipo === 2) { const c2 = color || col(pal.casas); if (al < 20) volumen(i, o, h, lo, an, al, fo, c2, 2, 3); else { let y0 = lo, k = 1.25; for (const [parte, mengua] of [[0.18, 0.84], [0.34, 0.8], [0.3, 1.12], [0.18, 0.6]]) { volumen(i, o, h + (r() - 0.5) * 0.7, y0, an * k, al * parte, fo * k, c2, 2, y0 === lo ? 4 : 0.4, (r() - 0.5) * an * 0.16, (r() - 0.5) * fo * 0.16); y0 += al * parte; k *= mengua; } } return { i, o, h, y: lo, x: q.x, z: q.z }; }
    if (hi - lo > 9) return null; const y = frente ? p.y[indice(p, i)] + (B === 'viaducto' ? -9 : 0.17) : Math.max(lo + (hi - lo) * 0.4, hi - 1.1); return { i, o, h, y, base: Math.max(0.6, y - lo + (aire ? 1.6 : 0.6)), x: q.x, z: q.z, cara: d > 0 ? 1 : -1 };
  };
  const densidad = [0.6, 1, 1.25][calidad];
  const mezclaB = barrioDe(p), pesoB = mezclaB.reduce((q, o) => q + o[1], 0), sacar = () => { let q = r() * pesoB; for (const [t, w] of mezclaB) if ((q -= w) <= 0) return T[t]; return T[mezclaB[0][0]]; };
  /* un edificio de la tipología: su alto en pisos, su color y lo que tiene en el techo */
  const edificio = (s, d, an, fo, { t = sacar(), frente = false, lejos = false, tope = 99, minimo = 0 } = {}) => {
    const alto = t[1] >= 8, tipo = t[0], pisos = Math.max(minimo, Math.min(tope, t[1] + Math.floor(r() * r() * (t[2] - t[1] + 1)))), hp = alto ? 3 : 2.8; if (alto) { an = Math.max(an, 11); fo = Math.max(fo, 12); } const al = pisos * hp + 0.6;
    const q = casa(s, d, an, fo, al, tipo, null, { frente }); if (!q) return null; const { i, o, h, y, base, cara } = q, c1 = col(t[3]), giro = h + Math.PI / 2 * -cara, gc = h + Math.PI / 2, V = (y0, a, l, f, tp, b = 0, dl = 0, dh = 0, c0 = c1) => volumen(i, o, h, y0, a, l, f, c0, tp, b, dl, dh * cara), en = (dl, dh) => [q.x + o.ux * dl + o.uz * dh * cara, q.z + o.uz * dl - o.ux * dh * cara];
    let yt = y + al, ta = an, tf = fo, tl = 0, th = 0;
    if (alto) {   /* torre: zócalo comercial, cuerpo partido en dos alturas y remate más angosto */
      const zo = 2 * hp + 0.6; if (pisos > 7 && r() < 0.6) { V(y, an, zo, fo, frente ? 4 : tipo, base, 0, 0, frente ? '#cfc6b4' : c1); ta = an - 2.6; tf = fo - 2.4; const k = 0.5 + r() * 0.14; if (pisos > 9 && r() < 0.6) { V(y + zo, ta * k, al - zo, tf, tipo, 0, -ta * (1 - k) / 2); V(y + zo, ta * (1 - k) - 0.02, al - zo - hp * (1 + Math.floor(r() * 3)), tf * 0.86, tipo, 0, ta * k / 2); tl = -ta * (1 - k) / 2; ta *= k; } else V(y + zo, ta, al - zo, tf, tipo); } else V(y, an, al, fo, tipo, base);
    } else if (tipo === 7 && an > 9 && r() < 0.5) { V(y, an * 0.58, al, fo, 7, base, -an * 0.21); V(y, an * 0.42 - 0.02, al - 2.8, fo * 0.72, 7, base, an * 0.29, -fo * 0.14); tl = -an * 0.21; ta = an * 0.58; }
    else if ((tipo === 0 || tipo === 3 || tipo === 10) && pisos > 1) {   /* la casa que crece: el segundo piso sale sobre el andén y arriba hay otro a medio hacer */
      const vuela = frente || r() < 0.5 ? 0.9 : 0; V(y, an, 2.9, fo, tipo, base); V(y + 2.9, an - 0.04, al - 2.9, fo + vuela * 0.5, tipo, 0, 0, vuela * 0.25 + 0.01); if (r() < 0.4) { const k = 0.5 + r() * 0.15; V(yt, an * k, 2.7, fo * 0.66, 0, 0, an * (1 - k) / 2 * (r() < 0.5 ? 1 : -1), -fo * 0.15, col(T.ladrillo[3])); ta = 0; }
    } else V(y, an, al, fo, tipo, base);
    if (frente && calidad && !lejos) {   /* de cerca: balcones de verdad y toldos */
      if ((tipo === 0 || tipo === 3 || tipo === 9) && pisos > 1) { const [x, z] = en((r() - 0.5) * an * 0.4, -fo / 2 - (tipo === 9 ? 0 : 0.42)); pon('balcon', i, x, y + 2.95, z, giro, [Math.min(1.5, an / 4.4), 1, 1], col(['#efe5cf', '#2a2538', '#2f8f9d', '#c4512d', '#e9c46a'])); }
      if (tipo === 4 || (tipo === 0 && r() < 0.3)) { const [x, z] = en(0, -fo / 2); pon('toldo', i, x, y + 2.5, z, giro, [an / 4 * 0.86, 1, 1], col(['#c4512d', '#2f8f9d', '#e2b04a', '#7a5bb0', '#5c8a48'])); }
    }
    if (ta && !(lejos && r() < 0.6 && t[4] !== 'teja')) { const [x, z] = en(tl, th), rem = t[4]; if (rem === 'teja') pon('tejado', i, x, yt - 0.1, z, gc, [an, 1.9, fo]); else if (rem === 'varillas') { if (r() < 0.45) pon('varillas', i, x, yt, z, gc, [ta, 1.5, tf]); else if (r() < 0.7) pon('terraza', i, x, yt, z, giro); } else if (rem === 'terraza' && r() < 0.75) pon('terraza', i, x, yt, z, giro); else if (rem === 'azotea') pon('azotea', i, x, yt, z, giro); }
    return [q.x, yt, q.z, i];
  };
  /* una calle que sigue el suelo dibujado: f(k) da [d, i] de cada punto; cruza = sube la ladera */
  function franja(f, a, b, ancho, color, cruza = false) {
    const por = new Map(); let A = null; for (let k0 = a; k0 <= b; k0++) { const [d, i] = f(k0), h = p.h[indice(p, i)], [x, , z] = sitio(i, d), q = cerca(x, z, 9), ux = cruza ? Math.sin(h) : -Math.cos(h), uz = cruza ? Math.cos(h) : Math.sin(h), w = ancho / 2; if (!q || q.dist < Math.abs(d) - 2) { A = null; continue; }
      const D = [-w, w].map(e => { const X = x + ux * e, Z = z + uz * e; return [X, piso(X, Z) + (cruza ? 0.42 : 0.5), Z]; }); if (A) { const t = Math.floor(indice(p, i) / trozo); (por.get(t) || por.set(t, []).get(t)).push(...A[0], ...D[0], ...A[1], ...A[1], ...D[0], ...D[1]); } A = D; }
    for (const [t, l] of por) { const cc = new Float32Array(l.length); for (let e = 0; e < l.length; e += 3) cc.set([color.r, color.g, color.b], e); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.computeVertexNormals(); trozos[t].g.add(new THREE.Mesh(g, suelo)); }
  }
  /* quita lo que haya en un círculo, para poner ahí una cancha o una iglesia */
  const quitar = (x, z, radio) => { for (const t of trozos) { if ((t.c.x - x) ** 2 + (t.c.z - z) ** 2 > 500 ** 2) continue; for (const q of ['casa', 'tejado', 'varillas', 'terraza', 'azotea', 'copa']) if (t.cosas[q]) t.cosas[q] = t.cosas[q].filter(([m]) => (m.elements[12] - x) ** 2 + (m.elements[14] - z) ** 2 > (radio + 4) ** 2); } };
  if (!aire && ['ladera', 'ciudad', 'viaducto', 'flores', 'monte', 'festival'].includes(B)) {
    const urb = B === 'ciudad' || B === 'ladera', loma = B === 'ladera', d00 = L + (urb ? 1.8 : B === 'viaducto' ? 22 : 26);
    for (const l of [-1, 1]) for (let s = 6; s < p.largo - 6;) {
      const t = sacar(), an = t[1] >= 8 ? 13 + r() * 6 : t[0] === 8 ? 16 + r() * 10 : loma ? 5 + r() * 3.6 : 7 + r() * 6, fo = t[1] >= 8 ? 13 + r() * 5 : loma ? 6 + r() * 3 : 9 + r() * 5, ante = t[1] >= 8 && urb ? 4 + r() * 3 : 0;   /* las torres llevan antejardín */
      if (r() < (urb ? 0.94 : B === 'viaducto' ? 0.88 : B === 'festival' ? 0.45 : 0.12)) { edificio(s + an / 2, l * (d00 + ante + fo / 2), an - 0.12, fo, { t, frente: urb, minimo: B === 'viaducto' && t[0] !== 8 ? 5 : 0 }); if (ante && r() < 0.8) lado(r() < 0.4 ? 'guayacan' : 'arbol', s + an / 2, l * (L + 2.6 + r() * 1.5), { gira: r() * 6, libre: 0, esc: 0.8 + r() * 0.3 }); }
      if (r() < (urb ? 0.85 : B === 'viaducto' ? 0.6 : 0.1) * densidad) edificio(s + an / 2, l * (d00 + fo * 1.5 + 5 + ante + r() * 5), an * 1.02, 8 + r() * 6, { minimo: B === 'viaducto' ? 7 : 0 });
      if (loma) for (let q = 1; q < 3; q++) if (r() < 0.75 * densidad) edificio(s + an / 2, l * (d00 + fo + 14 + q * 13 + r() * 6), an * 1.1, 7 + r() * 2);
      s += an + (urb ? r() * 1.1 : r() * 14);
    }
  }
  /* la luz de la calle, los cables y la gente */
  if (['ciudad', 'ladera', 'viaducto'].includes(B)) {
    let l = 1; alLargo(30, s => { l = -l; if (lado('poste', s, l * (L + 0.5), { gira: l > 0 ? Math.PI : Math.PI, dy: B === 'viaducto' ? 0.6 : 0, enSuelo: B !== 'viaducto' })) lado('luz', s, l * (L + 0.5), { gira: Math.PI, enSuelo: B !== 'viaducto' }); });
    if (B !== 'viaducto') alLargo(9 / densidad, s => { const a = r() < 0.5 ? -1 : 1; lado('persona', s, a * (L + 0.4 + r()), { gira: Math.PI / 2 + (r() - 0.5) * 2, color: col(['#d7263d', '#f7d046', '#2f8f9d', '#efe5cf', '#ff8a1f', '#7a5bb0']), libre: 0, esc: 0.95 + r() * 0.15 }); });
  }
  if (B === 'ladera') {   /* la telaraña de cables, y las cabinas que pasan por encima */
    const ps = []; for (let s = 14; s < p.largo - 10; s += 34) { const d = (Math.round(s / 34) % 2 ? 1 : -1) * (L + 1.1); if (lado('energia', s, d, { gira: Math.PI / 2 })) { const q = enPista(p, s, d, {}); ps.push([q.x, q.y + 7.7, q.z, Math.round(s / p.paso)]); } }
    const g = {}, hilo = (a, b, t) => { const N0 = 6; for (let i = 0; i < N0; i++) { const f = q => [mezcla(a[0], b[0], q), mezcla(a[1], b[1], q) - Math.sin(q * 3.1416) * 1.5, mezcla(a[2], b[2], q)]; (g[t] ||= []).push(...f(i / N0), ...f((i + 1) / N0)); } };
    ps.forEach((a, i) => { const b = ps[i + 1]; if (b && Math.hypot(a[0] - b[0], a[2] - b[2]) < 60) for (const o of [-0.8, 0, 0.8]) hilo([a[0] + o, a[1], a[2]], [b[0] + o, b[1] - Math.abs(o) * 0.3, b[2]], Math.floor(a[3] / trozo)); });
    const ml = new THREE.LineBasicMaterial({ color: U.uTinta.value }); mats.push(ml); for (const t in g) { const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(g[t], 3)); trozos[t].g.add(new THREE.LineSegments(q, ml)); }
  }
  const sembrar = (tipos, paso, a, b, extra = {}) => { for (const l of [-1, 1]) alLargo(paso / densidad, s => { if (B === 'tunel' && enTunel(Math.round(s / p.paso))) return; const t = col(tipos); lado(t, s, l * (L + a + r() * (b - a)), { gira: r() * 6, esc: 0.75 + r() * 0.7, dy: -0.3, ...extra, color: extra.color ? col(extra.color) : '#ffffff' }); }); };
  const avisar = (paso, d0, h = 0) => { let n = Math.floor(r() * 8); alLargo(paso, s => { const l = r() < 0.5 ? -1 : 1, d = l * (L + d0), q = enPista(p, s, d, {}), c = cerca(q.x, q.z); if (!c || c.dist < limite + 4) return; const y = piso(q.x, q.z) + h, giro = q.h + (d > 0 ? -1 : 1) * 1.1 + Math.PI * (d > 0 ? 0 : 0), t = trozos[Math.floor(indice(p, c.i) / trozo)];
    const g = new THREE.PlaneGeometry(8, 4), k = n++ % 8, u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, (k % 2 + u.getX(i)) / 2, 1 - (Math.floor(k / 2) + 1 - u.getY(i)) / 4); const m = new THREE.Mesh(g, avisoM ||= M(matAviso())); const cara = Math.PI + q.h + (d > 0 ? 0.35 : -0.35); m.position.set(q.x - Math.sin(q.h) * 0.2, y + 7, q.z - Math.cos(q.h) * 0.2); m.rotation.y = cara; m.position.addScaledVector(v3(Math.sin(cara), 0, Math.cos(cara)), 0.18); t.g.add(m); pon('valla', c.i, q.x - Math.sin(q.h) * 0.2, y, q.z - Math.cos(q.h) * 0.2, cara); }, 90, p.largo - 90); }; let avisoM = null;
  if (B === 'ciudad') { sembrar(['guayacan', 'arbol', 'arbol', 'yarumo'], 21, 0.7, 1.2, { gira: 0, libre: 0 }); sembrar(['ceiba'], 170, 6, 9, { libre: 3 }); avisar(330, 1.5, 0); alLargo(900, s => lado('templo', s, (r() < 0.5 ? -1 : 1) * (L + 46), { gira: 0, libre: 16 }), 200); if (barrioDe(p) === CENTRO || p.id === 'urbano') lado('aguja', p.largo * 0.3, L + 60, { libre: 26 }); }
  if (B === 'ladera') { sembrar(['mata', 'yarumo', 'arbol', 'guayacan'], 26, 14, 60); avisar(420, 1.6, 0); for (let i = 0, s = 90; s < p.largo - 60; s += 260 + r() * 120, i++) { const ar = p.cerrada || p.real ? 1 : -1; lado(i % 3 === 2 ? 'biblioteca' : 'escalera', s, ar * (L + (i % 3 === 2 ? 34 : 3.2)), { gira: 0, libre: i % 3 === 2 ? 14 : 1, dy: 0.2 }); } }
  if (B === 'viaducto') { for (let i = 4; i < p.n; i += 9) { const q = sitio(i, 0, -0.7); pon('pilar', i, ...q, p.h[indice(p, i)]); } sembrar(['arbol', 'palma', 'guayacan', 'ceiba'], 12, 4, 19); avisar(260, 5, 6); if (!p.cerrada) alLargo(1300, s => { const q = enPista(p, s, 0, loc); pon('atirantado', Math.round(s / p.paso), q.x, q.y + 9.5, q.z, q.h + Math.PI / 2, [1, 1, 1]); }, 520); }
  if (B === 'monte') { sembrar(['arbol', 'arbol', 'yarumo', 'mata'], 6, 3.5, 60); avisar(700, 4); }
  if (B === 'flores') { sembrar(['flor'], 7, 3, 26, { gira: 0, color: ['#ff5fa2', '#f7d046', '#efe5cf', '#b04fc4', '#ff6a3d'] }); sembrar(['arbol', 'yarumo', 'mata'], 11, 10, 60); avisar(600, 4); }
  if (B === 'tunel') { sembrar(['mata', 'arbol', 'palma'], 9, 4, 50); for (const s of [tunel0, tunel1]) for (const l of [-1, 1]) { casa(s, l * (limite + 6.4), 4, 9, 13, 2, '#8d8798'); } const q = [tunel0, tunel1]; for (const s of q) { const a = enPista(p, s, 0, loc); pon('casa', Math.round(s / p.paso), a.x, a.y + 10.4, a.z, a.h, [limite * 2 + 22, 6.4, 3], '#9d97a8'); trozos[Math.floor(indice(p, Math.round(s / p.paso)) / trozo)].cosas.casa.at(-1).push(2, 0); } avisar(620, 4); }
  if (B === 'canon') { sembrar(['cactus', 'roca', 'mata'], 9, 2.5, 30, { color: ['#c98a4f', '#b5683c'] }); for (const l of [-1, 1]) alLargo(70, s => casa(s, l * (L + 24 + r() * 26), 12 + r() * 14, 12 + r() * 10, 24 + r() * 34, 2, col(['#c4713f', '#d08a4a', '#a85a35']))); }
  if (B === 'desierto') { sembrar(['cactus', 'roca', 'mata'], 16, 4, 70, { color: ['#d99f5c', '#c98a4f'] }); sembrar(['bandera'], 40, 0.6, 1.2, { gira: 0, color: ['#ff3d54', '#28b0a8', '#f7d046'] }); for (const l of [-1, 1]) alLargo(230, s => casa(s, l * (L + 60 + r() * 60), 16 + r() * 18, 14 + r() * 12, 26 + r() * 40, 2, col(['#d08a4a', '#c4713f']))); avisar(800, 6); }
  if (B === 'estadio') {
    sembrar(['bandera'], 36, 1.5, 2.2, { gira: 0, color: ['#d7263d', '#f7d046', '#2f8f9d', '#efe5cf'] }); for (const l of [-1, 1]) alLargo(16, s => { if (Math.abs(p.k[indice(p, Math.round(s / p.paso))]) > 0.004 && r() < 0.6) return; if (lado('grada', s, l * (L + 9), { gira: Math.PI, color: col(['#d7263d', '#2f8f9d', '#efe5cf']), libre: 7 })) lado('hincha', s, l * (L + 9), { gira: Math.PI, libre: 7 }); });
    sembrar(['arbol'], 18, 40, 90); sembrar(['llantas'], 12, 0.7, 1, { gira: 0, esc: 1, libre: 0, dy: 0 }); avisar(300, 3.5);
  }
  if (B === 'festival' || B === 'granfestival') {
    const c1 = ['#ff3d7f', '#28e0ff', '#f7d046', '#8f4bff', '#ff8a1f']; sembrar(['carpa'], 26, 5, 24, { color: c1, gira: 0 }); sembrar(['bandera'], 22, 0.6, 1.4, { gira: 0, color: c1 });
    alLargo(3.4 / densidad, s => { const l = r() < 0.5 ? -1 : 1; lado('persona', s, l * (L + 0.8 + r() * 3.2), { gira: Math.PI, color: col(c1), libre: 0 }); }); alLargo(420, s => { const l = r() < 0.5 ? -1 : 1; lado('tarima', s, l * (L + 24), { gira: Math.PI, color: col(c1), libre: 14 }); }, 60); alLargo(700, s => lado('rueda', s, (r() < 0.5 ? -1 : 1) * (L + 40), { gira: 0.5, libre: 20 }), 140);
    sembrar(B === 'festival' ? ['palma', 'mata'] : ['cactus', 'roca', 'palma'], 18, 14, 70, { color: ['#d99f5c'] }); avisar(300, 4); alLargo(150, s => { const q = enPista(p, s, (r() * 2 - 1) * 90, {}); pon('globo', Math.round(s / p.paso), q.x, q.y + 42 + r() * 40, q.z, r() * 6, 1.3 + r(), col(c1)); });
  }
  if (aire) {
    const nubes = (n, f) => { for (let i = 0; i < n; i++) { const s = r() * p.largo, d = f(), q = enPista(p, s, d, {}); pon('nube', Math.round(s / p.paso), q.x, q.y + (B === 'nubes' ? -14 - r() * 26 : 46 + r() * 40), q.z, r() * 6, 1.2 + r() * 3, col(['#ffffff', '#fff0e2', '#ffe2ea'])); } };
    if (B === 'nubes') { nubes(420 * densidad, () => (r() * 2 - 1) * 260); for (let i = 0; i < 90; i++) { const s = r() * p.largo, l = r() < 0.5 ? -1 : 1, q = enPista(p, s, l * (60 + r() * 80), {}); pon('nube', Math.round(s / p.paso), q.x, q.y + r() * 60, q.z, r() * 6, 2 + r() * 3, '#ffffff'); } }
    else { nubes(60, () => (r() * 2 - 1) * 200); if (B === 'aire') vestirValle({ p, r, T, pon, edificio, cinta, franja, sitio, piso, cerca, libre, reservar, col, densidad, lado, trozoDe, matCalle, M, dobles, matAgua: agua, solido, linea, grupo, vivos, calidad, loc, pieza, quitar }); else for (const l of [-1, 1]) alLargo(60, s => casa(s, l * (44 + r() * 30), 14 + r() * 16, 14 + r() * 12, 50 + r() * 50, 2, col(['#c4713f', '#d08a4a', '#a85a35']))); if (B === 'airecanon') sembrar(['arbol', 'roca'], 26, 10, 120, { esc: 2, color: ['#a85a35'] }); }
  }

  /* el río canalizado: placas de concreto y el agua en el fondo */
  if (B === 'viaducto') { const ri = p.cerrada ? -1 : 1, c = C('#a9a49c'), ag = C('#5f7f74'); cinta([[ri * (L + 30), -9.2, c], [ri * (L + 37), -13.4, c], [ri * (L + 38), -13.5, c]], dobles); cinta([[ri * (L + 38), -13.4, ag], [ri * (L + 50), -13.4, ag]], agua); cinta([[ri * (L + 50), -13.5, c], [ri * (L + 51), -13.4, c], [ri * (L + 58), -9.2, c]], dobles); }
  /* el tren elevado, al lado de la vía; el cable, por encima de la loma */
  const via = { ciudad: ['avenida', 'centro', 'urbano'].includes(p.id) ? L + 13 : 0, viaducto: L + 12, aire: 50 }[B] || 0, rl = p.cerrada ? 1 : -1;
  if (via) {
    const h0 = B === 'viaducto' ? 0 : aire ? -FONDO + 8 : 8, c = C('#b7b0c0'), q0 = C('#8d8798'); for (const s of [1]) cinta([[rl * (via - 4.4), h0 - 1.2, q0], [rl * (via - 4.6), h0 + 0.7, c], [rl * (via - 4.3), h0 + 0.7, c], [rl * (via - 4.2), h0 - 0.2, q0], [rl * (via + 4.2), h0 - 0.2, q0], [rl * (via + 4.3), h0 + 0.7, c], [rl * (via + 4.6), h0 + 0.7, c], [rl * (via + 4.4), h0 - 1.2, q0], [rl * (via - 4.4), h0 - 1.2, q0]], dobles);
    for (let i = 3; i < p.n; i += 7) pon('pilar', i, ...sitio(i, rl * via, h0 - 1.1), p.h[indice(p, i)], [0.75, 1.05, 1]); for (let i = 60; i < p.n - 20; i += 170) pon('estacion', i, ...sitio(i, rl * via, h0), p.h[indice(p, i)]);
    const n = calidad ? 6 : 3, mt = new THREE.InstancedMesh(pieza('tren'), solido, n), kt = new THREE.InstancedMesh(pieza('tren'), linea, n), a = {}; kt.instanceMatrix = mt.instanceMatrix; mt.frustumCulled = kt.frustumCulled = false; for (let i = 0; i < n; i++) mt.setColorAt(i, C('#ffffff')); grupo.add(mt, kt);
    vivos.push((t, s0) => { for (let i = 0; i < n; i++) { const tren = i < 3 ? 0 : 1, sen = tren ? -1 : 1; let s = s0 + ((t * 22 * sen + tren * 190) % 620 + 620) % 620 - 310 + (i % 3) * 21.6; if (p.cerrada) s = (s + p.largo * 2) % p.largo; enPista(p, s, rl * (via + sen * 2), a); const f = !p.cerrada && (s < 5 || s > p.largo - 5) ? 0.0001 : 1; qu.setFromAxisAngle(ejeY, a.h); mt.setMatrixAt(i, mat4.compose(v3(a.x, a.y + h0 - 0.3, a.z), qu, v3(f, f, f))); } mt.instanceMatrix.needsUpdate = true; });
  }
  if (B === 'ladera' || B === 'aire') {
    const tramos = Math.max(1, Math.round(p.largo / 700)), lineas = []; for (let k = 0; k < tramos; k++) { const s = p.largo * (k + 0.5) / tramos, a = enPista(p, s, 0, {}), h = a.h + 1.15, dx = Math.sin(h), dz = Math.cos(h), T0 = []; for (let e = -3; e <= 3; e++) { const x = a.x + dx * e * 62, z = a.z + dz * e * 62, c = cerca(x, z); if (!c || c.dist < limite + 4) continue; const y = piso(x, z); pon('torreCable', c.i, x, y, z, h); T0.push([x, y + 17.8, z]); } if (T0.length > 1) lineas.push({ T0, h, px: Math.cos(h) * 3.4, pz: -Math.sin(h) * 3.4 }); }
    const pt = []; for (const l of lineas) for (let i = 0; i + 1 < l.T0.length; i++) for (const s of [-1, 1]) for (let k = 0; k < 8; k++) for (const f of [k / 8, (k + 1) / 8]) { const [A, D] = [l.T0[i], l.T0[i + 1]]; pt.push(mezcla(A[0], D[0], f) + s * l.px, mezcla(A[1], D[1], f) - Math.sin(f * 3.1416) * 2.4, mezcla(A[2], D[2], f) + s * l.pz); }
    if (pt.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pt, 3)); const m = new THREE.LineBasicMaterial({ color: U.uTinta.value }); mats.push(m); grupo.add(new THREE.LineSegments(g, m)); }
    const por = 14, n = lineas.length * por; if (n) { const mc = new THREE.InstancedMesh(pieza('cabina'), solido, n), kc = new THREE.InstancedMesh(pieza('cabina'), linea, n); kc.instanceMatrix = mc.instanceMatrix; mc.frustumCulled = kc.frustumCulled = false; for (let i = 0; i < n; i++) mc.setColorAt(i, C(i % 2 ? '#efe5cf' : '#ff8a1f')); grupo.add(mc, kc);
      vivos.push(t => { lineas.forEach((l, k) => { const tr = l.T0.length - 1; qu.setFromAxisAngle(ejeY, l.h); for (let i = 0; i < por; i++) { const s = i % 2 ? 1 : -1, u = (((i / por + t * 0.013 * s) % 1) + 1) % 1 * tr, j = Math.min(tr - 1, Math.floor(u)), f = u - j, A = l.T0[j], D = l.T0[j + 1]; mc.setMatrixAt(k * por + i, mat4.compose(v3(mezcla(A[0], D[0], f) + s * l.px, mezcla(A[1], D[1], f) - Math.sin(f * 3.1416) * 2.4, mezcla(A[2], D[2], f) + s * l.pz), qu, v3(1, 1, 1))); } }); mc.instanceMatrix.needsUpdate = true; }); }
  }
  /* las flechas de las curvas: por fuera, para leer el camino a toda velocidad */
  if (!aire) for (let i = 4; i < p.n - 4; i += 3) { const k = p.k[i]; if (Math.abs(k) < 0.013) continue; const af = Math.sign(k), q = sitio(i, af * (L + 0.25), B === 'viaducto' ? 0.7 : 0.1); pon(af > 0 ? 'flechaB' : 'flechaA', i, ...q, p.h[i] + Math.PI); }

  /* todo a mallas repetidas, por trozo */
  const caja = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), sua = new Float32Array(caja.attributes.position.count * 3); for (let i = 0; i < sua.length; i++) sua[i] = Math.sign(caja.attributes.position.array[i]) * 0.577; caja.setAttribute('aSuave', new THREE.BufferAttribute(sua, 3)); caja.deleteAttribute('uv');
  const luzM = M(matLuz()), sinLinea = new Set(['luz', 'hincha', 'tanque', 'persona', 'cono', 'varillas', 'terraza']); if (calidad === 0) ['mata', 'flor', 'bandera', 'grada', 'llantas'].forEach(q => sinLinea.add(q));
  for (const t of trozos) for (const [tipo, l] of Object.entries(t.cosas)) {
    let g = tipo === 'casa' ? caja.clone() : pieza(tipo); if (tipo === 'casa') { g.setAttribute('aTipo', new THREE.InstancedBufferAttribute(new Float32Array(l.map(q => q[2])), 1)); g.setAttribute('aBase', new THREE.InstancedBufferAttribute(new Float32Array(l.map(q => q[3] || 0)), 1)); }
    const m = new THREE.InstancedMesh(g, tipo === 'casa' ? edif : tipo === 'luz' ? luzM : ['palma', 'rueda', 'escalera', 'atirantado', 'templo'].includes(tipo) ? dobles : solido, l.length); l.forEach(([mm, c], i) => { m.setMatrixAt(i, mm); m.setColorAt(i, c); }); m.computeBoundingSphere(); if (tipo === 'luz') m.renderOrder = 3; t.g.add(m);
    if (!sinLinea.has(tipo)) { const k = new THREE.InstancedMesh(g, linea, l.length); k.instanceMatrix = m.instanceMatrix; k.boundingSphere = m.boundingSphere; t.g.add(k); (t.lineas ||= []).push(k); }
  }
  /* el arco de salida y el de llegada */
  if (!aire) for (const s of p.cerrada ? [0] : [30, p.largo - 40]) {
    const q = new Pieza(), w = limite + 1.4; for (const l of [-1, 1]) q.caja(0.8, 7, 0.8, l * w, 3.5, 0, '#efe5cf').caja(1.4, 0.5, 1.4, l * w, 0.25, 0, '#2a2538'); q.caja(w * 2 + 1.4, 1.7, 0.7, 0, 7.4, 0, '#17151c'); const n = Math.floor(w * 2 / 0.8); for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) if ((i + k) % 2) q.caja(0.8, 0.8, 0.76, -w + 0.4 + i * 0.8, 7 + k * 0.8, 0, '#f7f1e0');
    const g = q.geometria(), a = enPista(p, s, 0, loc), o = new THREE.Group(); o.add(new THREE.Mesh(g, solido), new THREE.Mesh(g, linea)); o.position.set(a.x, a.y, a.z); o.rotation.y = a.h; grupo.add(o);
  }

  return {
    grupo, trozos, piso, lotes: () => [...lotes.values()].flat(), chocan, solido, linea, agua, suelos: [suelo, agua], nivelAgua: { viaducto: -13.4, aire: -FONDO - 4.3 }[B], alturaEn, cerca, natural, enTunel,
    mueve(t, s) { for (const f of vivos) f(t, s); },
    actualiza(x, z, alcance) { const a = alcance + trozo * p.paso * 0.62; const b = a * 0.74; for (const t of trozos) { const d = (t.c.x - x) ** 2 + (t.c.z - z) ** 2; t.g.visible = d < a * a; /* de lejos la bruma ya se tragó el contorno: no se dibuja */ if (t.lineas) { const v = d < b * b; if (t.conLinea !== v) { t.conLinea = v; for (const k of t.lineas) k.visible = v; } } } },
    libera() { const piezas = new Set(Object.values(geo)); grupo.traverse(o => { if (o.geometry && !piezas.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); mats.forEach(jubilar); },
  };
}
export { pieza };
