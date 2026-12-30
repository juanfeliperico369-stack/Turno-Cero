/* Turno Cero · src/carrera/autos.js — los 20 vehículos, dibujados por secciones (nunca copian un modelo real), y su pintura:
   color, segundo color, acabado, patrón, rines y neón. Todo miran hacia +z con el origen en el suelo. */
import { THREE, U, GLSL, Pieza, contorno, material, jubilar, color as C } from './comic.js';
import { vehiculo, cosa } from '../juego/catalogo.js';

const NEGRO = '#17151c', CAUCHO = '#1d1b22', METAL = '#9aa0ab', CREMA = '#efe5cf', LUZ = '#ffeeb8', STOP = '#ff3b2e', VID = '#1b2740';
const faros = (P, w, y, z, zs, aw = 0.34, ah = 0.13) => { for (const s of [-1, 1]) { P.caja(aw, ah, 0.08, s * w, y, z, LUZ, 3); P.caja(aw, ah * 0.8, 0.08, s * w, y + 0.03, zs, STOP, 3); } };
const alero = (P, w, y, z, h = 0.28) => { P.caja(w, 0.06, 0.32, 0, y + h, z, C('#ffffff'), 2); for (const s of [-1, 1]) P.caja(0.06, h, 0.2, s * w * 0.36, y + h / 2, z, NEGRO); };
const B = C('#ffffff'), PUERTA = { platon: 1.0, campero: 1.12, cuna: 0.84, hiper: 0.8, descapotado: 0.78 };   /* a qué altura llega la lata de la puerta */
/* cada forma: { pinta(P), ruedas: [[x, z, radio, ancho]…] } · S: [z, medio ancho, y0, y1, medio ancho arriba] */
const FORMAS = {
  cajon(P) {
    P.loft([[-2.15, 0.78, 0.36, 0.88], [-2.05, 0.85, 0.28, 0.94], [-0.95, 0.86, 0.26, 0.98], [0.75, 0.86, 0.26, 0.96], [2.05, 0.83, 0.28, 0.88], [2.15, 0.76, 0.36, 0.8]], B);
    P.loft([[-1.35, 0.72, 0.92, 0.96, 0.7], [-0.95, 0.75, 0.92, 1.4, 0.62], [0.35, 0.75, 0.92, 1.42, 0.62], [0.9, 0.74, 0.92, 0.97, 0.7]], B, 1, (i, k) => i !== 1 ? k === 3 : k === 2 || k === 4);
    P.caja(1.5, 0.12, 0.12, 0, 0.42, 2.18, METAL); P.caja(1.5, 0.12, 0.12, 0, 0.42, -2.18, METAL); P.caja(0.9, 0.2, 0.05, 0, 0.68, 2.14, NEGRO); faros(P, 0.6, 0.7, 2.13, -2.13, 0.24, 0.2);
    P.caja(1.0, 0.07, 0.9, 0, 1.5, -0.3, NEGRO); P.caja(0.5, 0.18, 0.4, 0.15, 1.6, -0.25, '#a9713f'); return [[0.8, 1.35, 0.31, 0.2], [0.8, -1.35, 0.31, 0.2]];
  },
  platon(P) {
    P.loft([[-2.35, 0.84, 0.42, 0.92], [-0.4, 0.9, 0.4, 0.98], [0.7, 0.9, 0.38, 1.02], [2.25, 0.86, 0.38, 0.98], [2.38, 0.78, 0.46, 0.9]], B);
    P.loft([[-0.35, 0.78, 0.98, 1.6, 0.66], [0.6, 0.78, 0.98, 1.62, 0.66], [1.05, 0.78, 0.98, 1.04, 0.74]], B, 1, (i, k) => (i === 0 ? k === 2 || k === 4 : k === 3));
    P.caja(1.5, 0.06, 1.75, 0, 0.99, -1.35, NEGRO); for (const s of [-1, 1]) P.caja(0.08, 0.24, 1.95, s * 0.83, 1.06, -1.35, B, 2); P.caja(1.66, 0.24, 0.08, 0, 1.06, -2.32, B, 2);
    P.caja(0.6, 0.42, 0.7, -0.3, 1.2, -1.1, '#b88746'); P.caja(0.5, 0.34, 0.5, 0.35, 1.16, -1.75, '#8c5f33'); P.caja(1.1, 0.26, 0.06, 0, 0.72, 2.37, METAL); faros(P, 0.66, 0.76, 2.35, -2.36, 0.24, 0.22); return [[0.84, 1.45, 0.38, 0.24], [0.84, -1.45, 0.38, 0.24]];
  },
  compacto(P) {
    P.loft([[-1.8, 0.74, 0.34, 0.98], [-1.62, 0.83, 0.26, 1.02], [0.5, 0.85, 0.24, 1.0], [1.6, 0.82, 0.26, 0.86], [1.85, 0.7, 0.34, 0.7]], B);
    P.loft([[-1.72, 0.74, 0.98, 1.06, 0.7], [-1.4, 0.76, 0.98, 1.46, 0.6], [0.1, 0.76, 0.98, 1.47, 0.6], [0.95, 0.74, 0.96, 1.0, 0.68]], B, 1, (i, k) => i !== 1 ? k === 3 : k === 2 || k === 4);
    P.caja(1.3, 0.16, 0.1, 0, 0.42, 1.86, NEGRO); faros(P, 0.58, 0.74, 1.76, -1.78, 0.28, 0.2); alero(P, 1.2, 1.42, -1.55, 0.1); return [[0.8, 1.2, 0.31, 0.2], [0.8, -1.2, 0.31, 0.2]];
  },
  cuna(P) {
    P.loft([[-2.15, 0.84, 0.36, 0.86], [-1.9, 0.93, 0.24, 0.92], [-0.4, 0.93, 0.2, 0.84], [1.0, 0.92, 0.2, 0.66], [2.15, 0.84, 0.26, 0.44]], B);
    P.loft([[-1.75, 0.7, 0.88, 0.92, 0.62], [-0.75, 0.76, 0.84, 1.13, 0.52], [0.05, 0.76, 0.8, 1.13, 0.52], [1.25, 0.74, 0.6, 0.66, 0.66]], B, 1, (i, k) => (i === 1 ? k === 2 || k === 4 : i === 2 && k === 3));
    for (let i = 0; i < 4; i++) P.caja(1.15, 0.05, 0.12, 0, 0.99 - i * 0.015, -1.05 - i * 0.2, NEGRO); P.caja(1.6, 0.14, 0.06, 0, 0.66, -2.16, STOP, 3); for (const s of [-1, 1]) P.caja(0.4, 0.08, 0.3, s * 0.55, 0.56, 1.75, LUZ, 3); alero(P, 1.7, 0.88, -1.95, 0.24); return [[0.86, 1.35, 0.32, 0.24], [0.86, -1.3, 0.34, 0.3]];
  },
  cupe(P) {
    P.loft([[-2.2, 0.76, 0.36, 0.86], [-2.0, 0.88, 0.24, 0.92], [-0.6, 0.89, 0.2, 0.9], [0.9, 0.89, 0.2, 0.84], [2.05, 0.84, 0.24, 0.7], [2.24, 0.68, 0.32, 0.56]], B);
    P.loft([[-1.75, 0.68, 0.88, 0.92, 0.64], [-0.75, 0.75, 0.88, 1.25, 0.56], [0.1, 0.75, 0.86, 1.27, 0.56], [0.95, 0.74, 0.82, 0.88, 0.68]], B, 1, (i, k) => i !== 1 ? k === 3 : k === 2 || k === 4);
    P.caja(1.2, 0.18, 0.08, 0, 0.4, 2.22, NEGRO); faros(P, 0.6, 0.62, 2.13, -2.19, 0.34, 0.14); alero(P, 1.55, 0.9, -1.95, 0.32); P.caja(0.5, 0.08, 0.5, 0, 0.87, 1.35, NEGRO); for (const s of [-1, 1]) P.caja(0.08, 0.1, 2.3, s * 0.88, 0.24, 0, NEGRO); return [[0.82, 1.35, 0.32, 0.23], [0.82, -1.35, 0.33, 0.27]];
  },
  musculo(P) {
    P.loft([[-2.4, 0.84, 0.4, 0.9], [-2.2, 0.94, 0.28, 0.98], [-0.9, 0.97, 0.24, 0.98], [0.7, 0.95, 0.24, 0.92], [2.2, 0.93, 0.28, 0.9], [2.44, 0.84, 0.36, 0.78]], B);
    P.loft([[-2.0, 0.72, 0.96, 0.99, 0.68], [-1.0, 0.8, 0.95, 1.3, 0.6], [-0.1, 0.8, 0.92, 1.31, 0.6], [0.65, 0.8, 0.9, 0.95, 0.74]], B, 1, (i, k) => i === 2 ? k === 3 : i === 1 && (k === 2 || k === 4));
    P.caja(0.62, 0.2, 0.9, 0, 1.0, 1.45, NEGRO, 0, { tx: 0.8, tz: 0.7 }); P.caja(1.5, 0.24, 0.06, 0, 0.62, 2.43, NEGRO); faros(P, 0.62, 0.64, 2.46, -2.39, 0.22, 0.22); for (const s of [-1, 1]) for (const k of [0, 1]) P.cilindro(0.06, 0.5, s * (0.45 + k * 0.14), 0.32, -2.4, 'z', METAL, 0, 8); return [[0.88, 1.5, 0.35, 0.26], [0.88, -1.4, 0.38, 0.34]];
  },
  lujo(P) {
    P.loft([[-2.45, 0.78, 0.4, 0.9], [-2.2, 0.9, 0.26, 0.98], [-0.6, 0.93, 0.24, 0.98], [1.0, 0.92, 0.24, 0.94], [2.3, 0.86, 0.26, 0.82], [2.5, 0.74, 0.34, 0.7]], B);
    P.loft([[-1.95, 0.7, 0.95, 0.99, 0.66], [-1.0, 0.79, 0.95, 1.38, 0.58], [0.25, 0.79, 0.94, 1.4, 0.58], [1.15, 0.78, 0.92, 0.97, 0.7]], B, 1, (i, k) => i !== 1 ? k === 3 : k === 2 || k === 4);
    P.caja(0.7, 0.34, 0.08, 0, 0.62, 2.5, METAL); for (let i = -2; i <= 2; i++) P.caja(0.05, 0.3, 0.1, i * 0.13, 0.62, 2.51, NEGRO); faros(P, 0.62, 0.66, 2.44, -2.44, 0.3, 0.12); for (const s of [-1, 1]) P.caja(0.05, 0.05, 3.6, s * 0.93, 0.6, 0, METAL); return [[0.85, 1.55, 0.35, 0.24], [0.85, -1.5, 0.35, 0.26]];
  },
  campero(P) {
    P.loft([[-2.0, 0.82, 0.55, 1.1], [-1.85, 0.88, 0.5, 1.14], [0.6, 0.88, 0.5, 1.12], [1.9, 0.82, 0.52, 1.08], [2.02, 0.74, 0.58, 1.0]], B);
    P.loft([[-1.85, 0.82, 1.12, 1.84, 0.74], [0.15, 0.82, 1.12, 1.86, 0.74], [0.75, 0.82, 1.1, 1.18, 0.78]], B, 1, (i, k) => (i === 0 ? k === 2 || k === 4 : k === 3));
    P.caja(1.5, 0.08, 1.7, 0, 1.92, -0.85, NEGRO); for (let i = -1; i < 3; i++) P.caja(0.22, 0.18, 0.1, i * 0.34 - 0.16, 1.98, 0.02, LUZ, 3); P.cilindro(0.36, 0.22, 0, 1.12, -2.12, 'z', CAUCHO); P.caja(1.75, 0.16, 0.16, 0, 0.58, 2.1, METAL); faros(P, 0.6, 0.86, 2.0, -2.0, 0.26, 0.24);
    for (const s of [-1, 1]) { P.caja(0.2, 0.1, 1.0, s * 0.92, 0.94, 1.35, NEGRO); P.caja(0.2, 0.1, 1.0, s * 0.92, 0.94, -1.3, NEGRO); } return [[0.86, 1.32, 0.46, 0.32], [0.86, -1.3, 0.46, 0.32]];
  },
  chiva(P) {
    P.loft([[1.9, 0.86, 0.55, 1.45], [3.3, 0.78, 0.55, 1.35], [3.55, 0.7, 0.6, 1.2]], B); P.caja(2.16, 0.5, 5.4, 0, 0.8, -0.85, B, 1);
    const cs = ['#f7d046', '#d7263d', '#2f8f9d', '#a7c833', '#ff8a1f']; for (let i = 0; i < 6; i++) { const z = 1.5 - i * 0.95; for (const s of [-1, 1]) { P.caja(0.12, 1.3, 0.14, s * 1.02, 1.68, z, cs[i % 5]); P.caja(0.08, 0.34, 0.8, s * 1.07, 1.12, z - 0.47, cs[(i + 2) % 5]); } P.caja(1.9, 0.42, 0.12, 0, 1.25, z - 0.2, '#8a5a30'); }
    P.caja(2.3, 0.14, 5.8, 0, 2.36, -0.95, B, 2); P.caja(2.0, 0.7, 0.08, 0, 1.72, 1.92, VID, 4); for (let i = 0; i < 7; i++) P.caja(0.6 + (i % 3) * 0.2, 0.4, 0.55, (i % 2 ? 0.45 : -0.45), 2.6, 0.9 - i * 0.6, ['#8b6b3f', '#c9973f', '#5f7d3a'][i % 3]); P.caja(0.9, 0.5, 0.08, 0, 0.95, 3.56, METAL); faros(P, 0.55, 0.95, 3.52, -3.56, 0.26, 0.26); P.caja(1.7, 0.1, 0.12, 0, 0.55, 3.62, METAL);
    return [[0.95, 2.6, 0.46, 0.3], [0.95, -2.2, 0.46, 0.4]];
  },
  descapotado(P) {
    P.loft([[-1.85, 0.72, 0.34, 0.76], [-1.55, 0.85, 0.22, 0.84], [-0.5, 0.86, 0.18, 0.78], [0.8, 0.86, 0.18, 0.74], [1.65, 0.8, 0.22, 0.62], [1.88, 0.62, 0.3, 0.48]], B);
    P.caja(1.1, 0.1, 0.9, 0, 0.78, -0.35, NEGRO); P.caja(1.2, 0.26, 0.08, 0, 0.9, 0.42, VID, 4, { tx: 0.86, dz: -0.14 }); for (const s of [-1, 1]) P.caja(0.42, 0.34, 0.5, s * 0.3, 0.92, -0.95, B, 2, { tx: 0.7, tz: 0.3, dz: 0.18 }); P.cilindro(0.17, 0.28, -0.3, 1.02, -0.5, 'y', '#e8e2d2', 0, 10, 0.12);
    faros(P, 0.56, 0.58, 1.68, -1.83, 0.24, 0.16); return [[0.8, 1.2, 0.3, 0.22], [0.8, -1.15, 0.32, 0.26]];
  },
  hiper(P) {
    P.loft([[-2.25, 0.86, 0.42, 0.82], [-2.0, 0.98, 0.24, 0.92], [-0.9, 1.0, 0.16, 0.9], [0.4, 0.94, 0.16, 0.72], [1.7, 0.98, 0.16, 0.66], [2.3, 0.8, 0.2, 0.42]], B);
    P.loft([[-1.9, 0.4, 0.88, 0.92, 0.3], [-0.7, 0.7, 0.86, 1.11, 0.44], [0.2, 0.72, 0.74, 1.11, 0.44], [1.25, 0.72, 0.62, 0.68, 0.62]], B, 1, (i, k) => (i === 1 ? k === 2 || k === 4 : i === 2 && k === 3));
    for (const s of [-1, 1]) { P.caja(0.14, 0.4, 1.0, s * 0.98, 0.55, -0.75, NEGRO, 0, { tz: 0.5 }); P.caja(0.5, 0.06, 0.12, s * 0.55, 0.58, 1.95, LUZ, 3); P.caja(0.08, 0.3, 0.7, s * 0.6, 0.3, -2.2, NEGRO); } P.caja(1.7, 0.05, 0.06, 0, 0.72, -2.26, STOP, 3); alero(P, 1.8, 0.88, -2.05, 0.26); P.caja(1.7, 0.05, 0.35, 0, 0.16, 2.2, NEGRO); return [[0.88, 1.45, 0.34, 0.28], [0.88, -1.35, 0.36, 0.34]];
  },
  cero(P) {   /* La Cero: el carro de la historia, armado con las diez piezas; remaches y dos tonos */
    P.loft([[-2.15, 0.76, 0.4, 0.9], [-1.95, 0.9, 0.26, 0.96], [-0.7, 0.93, 0.22, 0.94], [0.8, 0.92, 0.22, 0.86], [2.0, 0.88, 0.24, 0.74], [2.24, 0.7, 0.32, 0.56]], B);
    P.loft([[-1.85, 0.6, 0.92, 0.96, 0.5], [-0.8, 0.76, 0.9, 1.22, 0.54], [0.0, 0.76, 0.88, 1.24, 0.54], [0.85, 0.75, 0.84, 0.9, 0.68]], B, 1, (i, k) => (i === 2 ? k === 3 : i === 1 && (k === 2 || k === 4)));
    P.caja(0.5, 0.05, 4.1, 0, 0.94, 0.0, B, 2, { tx: 0.8 }); P.cilindro(0.3, 0.05, 0.95, 0.62, 0.0, 'x', CREMA, 0, 18); P.cilindro(0.3, 0.05, -0.95, 0.62, 0.0, 'x', CREMA, 0, 18); P.cilindro(0.17, 0.07, 0.95, 0.62, 0, 'x', NEGRO, 0, 14); P.cilindro(0.17, 0.07, -0.95, 0.62, 0, 'x', NEGRO, 0, 14);
    for (const s of [-1, 1]) { P.cilindro(0.17, 0.08, s * 0.6, 0.62, 2.18, 'z', LUZ, 3, 12); P.cilindro(0.1, 0.06, s * 0.6, 0.72, -2.14, 'z', STOP, 3, 10); P.cilindro(0.06, 1.7, s * 0.96, 0.28, -0.4, 'z', METAL, 0, 8); } P.cilindro(0.1, 0.06, 0.28, 0.6, 2.24, 'z', '#ffb02e', 3, 10); P.cilindro(0.1, 0.06, -0.28, 0.6, 2.24, 'z', '#ffb02e', 3, 10); alero(P, 1.5, 0.94, -1.9, 0.26); P.caja(0.56, 0.18, 0.6, 0, 0.95, 1.35, NEGRO, 0, { tz: 0.7 }); return [[0.86, 1.4, 0.35, 0.26], [0.86, -1.35, 0.37, 0.32]];
  },
  ovalo(P) {
    P.loft([[-2.45, 0.9, 0.3, 0.98], [-2.2, 0.98, 0.16, 1.02], [-0.6, 0.99, 0.14, 0.94], [1.0, 0.98, 0.14, 0.88], [2.3, 0.94, 0.14, 0.7], [2.5, 0.84, 0.16, 0.5]], B);
    P.loft([[-1.9, 0.78, 0.98, 1.02, 0.72], [-0.95, 0.8, 0.95, 1.29, 0.6], [0.15, 0.8, 0.92, 1.3, 0.6], [0.95, 0.8, 0.88, 0.93, 0.74]], B, 1, (i, k) => i !== 1 ? k === 3 : k === 2 || k === 4);
    P.caja(1.8, 0.22, 0.06, 0, 1.12, -2.35, B, 2); P.caja(1.9, 0.05, 0.4, 0, 0.13, 2.4, NEGRO); P.caja(1.1, 0.16, 0.05, 0, 0.34, 2.48, NEGRO); for (const s of [-1, 1]) { P.caja(0.4, 0.14, 0.05, s * 0.6, 0.55, 2.44, LUZ, 3); P.cilindro(0.06, 0.3, s * 1.0, 0.24, -0.4, 'x', METAL, 0, 8); } return [[0.9, 1.45, 0.36, 0.3], [0.9, -1.45, 0.36, 0.32]];
  },
  formula(P) {
    P.loft([[-2.0, 0.22, 0.22, 0.62, 0.12], [-1.0, 0.42, 0.14, 0.86, 0.12], [-0.3, 0.6, 0.12, 0.74, 0.2], [0.35, 0.5, 0.12, 0.56, 0.3], [1.1, 0.3, 0.16, 0.5, 0.2], [2.55, 0.13, 0.2, 0.34, 0.08]], B);
    for (const s of [-1, 1]) { P.loft([[-1.3, 0.2, 0.12, 0.42], [-0.2, 0.34, 0.12, 0.52], [0.35, 0.3, 0.14, 0.46]].map(q => q), B, 1); P.caja(0.44, 0.36, 1.5, s * 0.62, 0.32, -0.5, B, 2, { tx: 0.7, tz: 0.8 }); for (const z of [1.5, 1.7, -1.5]) P.caja(0.9, 0.04, 0.06, s * 0.6, 0.36, z, NEGRO); P.caja(0.06, 0.28, 0.5, s * 0.95, 0.24, 2.5, B, 2); P.caja(0.06, 0.62, 0.5, s * 0.5, 0.72, -2.25, B, 2); }
    P.caja(1.95, 0.05, 0.42, 0, 0.16, 2.5, B, 1); P.caja(1.05, 0.05, 0.36, 0, 0.98, -2.25, B, 1); P.caja(0.44, 0.08, 0.6, 0, 0.66, 0.1, NEGRO); P.cilindro(0.17, 0.26, 0, 0.82, -0.12, 'y', '#e8e2d2', 0, 10, 0.12); P.caja(0.1, 0.1, 0.05, 0, 0.42, -2.1, STOP, 3); return [[0.82, 1.6, 0.34, 0.34], [0.78, -1.5, 0.36, 0.42]];
  },
  moto: P => moto(P, 0), motodeportiva: P => moto(P, 1), motocross: P => moto(P, 2), electrica: P => moto(P, 3),
  avioneta: P => avion(P, 0), acrobata: P => avion(P, 1),
};
function moto(P, t) {
  const alto = t === 2 ? 0.12 : 0, r = t === 2 ? 0.36 : 0.32;
  P.loft(t === 1 ? [[-0.95, 0.08, 0.84, 0.98], [-0.35, 0.17, 0.6, 0.86], [0.2, 0.2, 0.42, 0.98], [0.75, 0.2, 0.5, 1.0], [0.95, 0.08, 0.66, 0.84]] : t === 3 ? [[-0.9, 0.09, 0.72, 0.84], [-0.3, 0.2, 0.36, 0.8], [0.35, 0.2, 0.34, 0.9], [0.8, 0.1, 0.62, 0.88]] : [[-0.9, 0.1, 0.74 + alto, 0.86 + alto], [-0.2, 0.15, 0.66 + alto, 0.82 + alto], [0.3, 0.18, 0.62 + alto, 0.96 + alto], [0.6, 0.1, 0.72 + alto, 0.92 + alto]], B);
  P.caja(0.3, 0.3, 0.5, 0, 0.45 + alto, 0.05, t === 3 ? '#28e0ff' : METAL, t === 3 ? 3 : 0); P.caja(0.24, 0.08, 0.7, 0, 0.86 + alto, -0.45, NEGRO); P.caja(0.07, 0.62, 0.1, 0, 0.66 + alto, 0.72, METAL, 0, { dz: -0.16 }); P.caja(0.7, 0.05, 0.05, 0, 1.04 + alto, 0.5, NEGRO); P.caja(0.09, 0.1, 0.66, 0, 0.36, -0.4, NEGRO); P.cilindro(0.06, 0.7, 0.18, 0.42, -0.5, 'z', METAL, 0, 8);
  P.caja(0.18, 0.13, 0.06, 0, 0.88 + alto, 0.8, LUZ, 3); P.caja(0.14, 0.07, 0.05, 0, 0.86 + alto, -0.95, STOP, 3); P.caja(0.2, 0.05, 0.46, 0, r * 2 + 0.04 + alto, 0.72, B, 2);
  if (t === 0) { P.caja(0.5, 0.46, 0.46, 0, 1.18, -0.86, B, 2); }
  /* quien maneja: la chaqueta es la zona 5 y el casco la 6 */
  const y = 0.86 + alto, inc = t === 1 ? 0.34 : 0.14; P.caja(0.42, 0.56, 0.28, 0, y + 0.34, -0.25 + inc * 0.4, B, 5, { dz: inc }); P.cilindro(0.15, 0.3, 0, y + 0.78, -0.14 + inc * 1.35, 'y', B, 6, 10, 0.1); P.caja(0.24, 0.1, 0.06, 0, y + 0.77, 0.0 + inc * 1.35, NEGRO);
  for (const s of [-1, 1]) { P.caja(0.12, 0.12, 0.62, s * 0.25, y + 0.32, 0.18 + inc * 0.5, B, 5, { dz: 0 }); P.caja(0.15, 0.15, 0.5, s * 0.2, y + 0.0, -0.05, '#2b2a33'); P.caja(0.13, 0.5, 0.14, s * 0.22, y - 0.28, 0.14, '#2b2a33'); }
  return [[0, 0.72, r, 0.13], [0, -0.72, r, 0.16]];
}
function avion(P, t) {
  const L = t ? 1 : 0; P.loft([[-3.2, 0.12, 0.1, 0.42], [-1.4, 0.36, -0.22, 0.6], [0.2, 0.52, -0.4, 0.74], [1.6, 0.5, -0.38, 0.52], [2.3, 0.4, -0.26, 0.34]], B); P.loft([[-0.95, 0.3, 0.6, 0.66, 0.24], [-0.4, 0.4, 0.62, 1.1, 0.24], [0.4, 0.4, 0.68, 1.08, 0.24], [0.95, 0.36, 0.6, 0.64, 0.28]], B, 4);
  const e = t ? 7.4 : 9.6, ya = t ? 0.0 : 1.12; P.caja(e, 0.12, 1.25, 0, ya, 0.35, B, 1, { tz: 0.9 }); for (const s of [-1, 1]) { P.caja(1.1, 0.13, 1.27, s * (e / 2 - 0.9), ya, 0.35, B, 2); if (!t) P.caja(0.07, 1.5, 0.12, s * 1.3, 0.5, 0.4, NEGRO); P.caja(0.1, 0.6, 0.12, s * 0.7, -0.6, 0.7, NEGRO); P.cilindro(0.22, 0.14, s * 0.78, -0.86, 0.7, 'x', CAUCHO, 0, 12); }
  P.caja(2.9, 0.08, 0.7, 0, 0.34, -2.95, B, 1); P.caja(0.08, 1.2, 0.8, 0, 0.86, -3.0, B, 2, { tz: 0.6, dz: -0.2 }); P.cilindro(0.2, 0.4, 0, 0.04, 2.45, 'z', NEGRO, 0, 12, 0.06); if (L) for (const s of [-1, 1]) P.caja(0.5, 0.05, 0.05, s * 3.6, 0.0, 0.9, LUZ, 3); return [];
}

/* ---- la pintura: color, patrón y acabado sobre las zonas pintables ---- */
const VERT = `attribute vec3 color; attribute float aZona; varying vec3 vC,vN,vW,vL,vNL; varying float vD,vZ;
void main(){ vC=color; vZ=aZona; vL=position; vNL=normal; vec4 w=modelMatrix*vec4(position,1.); vN=normalize(mat3(modelMatrix)*normal); vW=w.xyz; vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`;
const FRAG = GLSL + `uniform vec3 uC1,uC2,uNeon,uChaqueta,uCasco; uniform int uAcabado,uPatron; uniform float uLargo,uNitro,uFantasma,uFreno,uPuerta; varying vec3 vC,vN,vW,vL,vNL; varying float vD,vZ;
float patron(vec3 p){ float x=p.x,y=p.y,z=p.z,u=z/uLargo+.5; bool lado=abs(vNL.x)>.6; float a=abs(x);
 if(uPatron==1) return step(a,.16); if(uPatron==2) return step(abs(a-.24),.1); if(uPatron==3) return step(.5,fract((floor(z*2.6)+floor((lado?y:x)*2.6))*.5))*step(u,.55);
 if(uPatron==4){ float f=ruido(vec2(z*2.4,(lado?y:a)*5.))*.5; return step(.62-(lado?y*.12:0.),u+f*.55-.12); }
 if(uPatron==5){ float s=lado?y-.55:x; return step(abs(s-abs(fract(z*.9)-.5)*.5+.1),.09); }
 if(uPatron==6) return step(length(fract(vec2(z,lado?y:x)*4.2)-.5),.12+.42*u); if(uPatron==7){ vec2 q=vec2(z,lado?y:x)*2.1; q.x+=step(1.,mod(floor(q.y),2.))*.5; vec2 f=fract(q)-.5; float an=atan(f.y,f.x); return step(length(f),.24+.13*cos(an*6.)); }
 if(uPatron==8) return step(.78,fract(ruido(vec2(z*.7+4.,(lado?y:x)*1.1))*6.)); if(uPatron==9) return step(fract(z*1.2),fract((lado?y:x)*2.4+floor(z*1.2)*.34)); if(uPatron==10) return step(0.,x); 
 if(uPatron==11){ float s=(lado?y:x)*1.4+z*.9; return step(.7,fract(s*1.3))*step(ruido(vec2(z*3.,y*3.)),.74)*step(abs(z),1.2); }
 if(uPatron==12){ vec2 q=vec2(z*2.6,(lado?y:x)*5.); q.x+=mod(floor(q.y),2.)*.5; vec2 f=fract(q); return 1.-step(.07,f.x)*step(.12,f.y); }
 if(uPatron==13) return step(.5,fract(length(vec2(z-.6,(lado?y-.6:x)))*2.4)); if(uPatron==14) return step(.68,ruido(vec2(z,lado?y:x)*6.)); if(uPatron==15){ vec2 q=abs(fract(vec2(z+(lado?y:x),z-(lado?y:x))*2.6)-.5); return step(.42,max(q.x,q.y)); }
 if(uPatron==16){ float b=floor((lado?y*7.:a*7.)); return mod(b,2.)*step(.2,fract(z*2.+b*.3)); } if(uPatron==17) return step(.0,sin(z*3.+sin((lado?y:x)*5.)*1.2)); 
 if(uPatron==18){ vec2 q=fract(vec2(z,lado?y:x)*2.2)-.5; float an=atan(q.y,q.x); return step(length(q),.16+.12*abs(cos(an*2.5))); } if(uPatron==19) return mod(floor(z*3.4)+floor((lado?y:x)*3.4+9.),2.); 
 if(uPatron==20){ float s=(lado?y-.6:x)+sin(z*2.)*.12; return max(step(abs(s),.035),step(abs(s),.16)*step(.72,fract(z*3.2))*step(abs(z),1.7)); } return 0.; }
/* cada acabado, en números: lo áspero y lo metálico */
vec2 acabado(int a){ return a==1?vec2(.07,.08):a==2?vec2(.88,0.):a==3?vec2(.3,.5):a==4?vec2(.2,.22):a==5?vec2(.95,0.):a==6?vec2(.05,.95):a==7?vec2(.16,.35):a==8?vec2(.4,0.):vec2(.3,.04); }
void main(){ aqui(vW); gLata=1.; gAsp=.6; vec3 n=normalize(vN); vec3 b=vC; float lz=0.,ex=0.; vec3 ojo=normalize(cameraPosition-vW);
 if(vZ>.5&&vZ<2.5){ vec2 pb=acabado(uAcabado); gAsp=pb.x; gMetal=pb.y; b=vZ<1.5?mix(uC1,uC2,patron(vL)):uC2; vec3 r=reflect(-ojo,n); float br=max(0.,dot(r,uSol)), fr=1.-max(0.,dot(n,ojo));
  if(uAcabado==0||uAcabado==1) ex=step(uAcabado==1?.86:.95,br)*(uAcabado==1?1.:.5); else if(uAcabado==3){ ex=step(.9,br)*.8+step(.9,azar2(floor(vL.zx*38.)+floor(vL.y*38.)))*.35; } else if(uAcabado==4) b=mix(b,b.gbr*1.1+.08,smoothstep(.25,.75,fr)*.7),ex=step(.93,br)*.6;
  else if(uAcabado==5){ float o=ruido(vL.zy*4.+vL.x*3.); b=mix(b,mix(vec3(.45,.2,.09),vec3(.72,.38,.16),ruido(vL.zx*11.)),smoothstep(.46,.54,o)); } else if(uAcabado==6){ float h=r.y*2.2+ruido(vW.xz*.05)*.6; b=mix(b*.5,vec3(.95,.97,1.),uLujo>.5?.62:smoothstep(-.1,.0,h)*(1.-smoothstep(.5,.55,h)*.45)); }
  else if(uAcabado==7) b=mix(b,.55+.45*cos(6.28*(fr*1.4+vL.z*.12+vec3(0.,.33,.67))),.75); else if(uAcabado==8){ float o=ruido(vL.zy*2.6+vec2(uT*.5,vL.x*2.-uT*.3)); b=mix(b,uTinta,smoothstep(.5,.53,o)); }
 } else if(vZ>4.5) b=vZ<5.5?uChaqueta:uCasco; else if(vZ>3.5){ gAsp=.04; gMetal=.12; vec3 r=reflect(-ojo,n); b=mix(vC,uNiebla*1.7,step(.35,r.y)*.32)+step(.95,dot(r,uSol))*.4; } else if(vZ>2.5){ lz=1.; b=vC.g<.5?vC*(.55+uFreno*.6):vC; }
 /* las puertas, la manija y el filete: lo que a mano se dibuja en la lata */
 if(uPuerta>0.&&vZ>.5&&vZ<2.5&&abs(vNL.x)>.55){ float z=vL.z/uLargo, y=vL.y/uPuerta, ce=smoothstep(34.,12.,vD), g=.0032+.00012*vD; float cu=z-.02*sin(y*3.); float r=step(.3,y)*step(y,.98)*(step(abs(cu-.175),g)+step(abs(cu+.05),g)+step(abs(cu+.2),g)*step(3.9,uLargo)); r+=step(abs(y-.3),.012)*step(abs(z+.012),.19); r+=step(abs(y-.8),.022)*(step(abs(z+.012),.024)+step(abs(z+.165),.02)); b=mix(b,uTinta,min(1.,r)*ce); }
 vec3 c=mix(iluminar(b,n,.05),b,lz)+ex*uLuz*.7; float abajo=smoothstep(.55,.1,vL.y)*step(vZ,2.5); c=mix(c,uNeon,abajo*step(.01,dot(uNeon,uNeon))*.55);
 if(uFantasma>0.){ if(fract((gl_FragCoord.x+gl_FragCoord.y)*.25)<uFantasma) discard; c=mix(c,vec3(.75,.95,1.),.45); }
 gl_FragColor=vec4(tinta(aire(c,vD)),1.-clamp(lz*.6+abajo*step(.01,dot(uNeon,uNeon))*.5,0.,.8)); }`;

/* las ruedas de todos: una sola malla repetida; el rin se dibuja en la cara */
export function crearRuedas(max) {
  const g = new Pieza().cilindro(1, 1, 0, 0, 0, 'x', '#ffffff', 0, 16).geometria(), n = max; g.setAttribute('aRin', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); g.setAttribute('aColor', new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(0.7), 3));
  const m = material({ vert: `attribute vec3 aColor; attribute float aRin; varying vec3 vC,vN,vL,vNL,vW; varying float vD,vR; void main(){ vC=aColor; vR=aRin; vL=position; vNL=normal; vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(instanceMatrix)*normal); vec4 v=viewMatrix*w; vD=-v.z; gl_Position=projectionMatrix*v; }`,
    frag: GLSL + `varying vec3 vC,vN,vL,vNL,vW; varying float vD,vR; void main(){ aqui(vW); gLata=1.; gAsp=.8; vec3 b=vec3(.1,.095,.12); if(abs(vNL.x)>.5){ float r=length(vL.yz),a=atan(vL.y,vL.z)/6.28318+.5; float k=0.; int R=int(vR+.5);
 if(R==0) k=step(.2,r); else if(R==1) k=1.; else if(R==2) k=step(abs(fract(a*5.)-.5),.2); else if(R==3) k=step(abs(fract(a*5.)-.5),.42-r*.45); else if(R==4) k=step(.45,fract(a*12.+r*1.2)); else if(R==5) k=step(.42,r); else if(R==6) k=step(abs(fract(a*8.)-.5),.28)*step(.25,r)+step(r,.25); else if(R==7) k=step(r,.44+.2*cos(a*37.7)); else if(R==8) k=step(r,.55+.1*fract(a*14.)); else if(R==9) k=step(abs(fract(a*16.)-.5),.13)+step(r,.18); else k=step(.5,fract(a*3.-r*1.6));
 float lata=step(r,.68)*clamp(k,0.,1.); gAsp=mix(.8,.22,lata); gMetal=lata*.6; b=mix(b,vC,lata); b=mix(b,uTinta,step(abs(r-.7),.035)); b=mix(b,vC*.5,step(r,.12)); } gl_FragColor=vec4(tinta(aire(iluminar(b,normalize(vN),.1),vD)),1.); }` });
  const M = new THREE.InstancedMesh(g, m, n), K = new THREE.InstancedMesh(g, contorno(), n); M.frustumCulled = K.frustumCulled = false; K.instanceMatrix = M.instanceMatrix; return { malla: M, linea: K, rin: g.attributes.aRin, color: g.attributes.aColor };
}

const geos = new Map();
function forma(tipo) {
  if (!geos.has(tipo)) { const P = new Pieza(), ruedas = FORMAS[tipo](P); const g = P.geometria(); g.computeBoundingBox(); geos.set(tipo, { g, luneta: P.luneta, caja: g.boundingBox, ruedas: ruedas.flatMap(([x, z, r, a]) => (x ? [[x, z, r, a], [-x, z, r, a]] : [[x, z, r, a]])) }); }
  return geos.get(tipo);
}
/** La misma forma, ya pintada y con sus ruedas, en una sola geometría: para el mundo abierto y su tráfico. */
export function formaPintada(tipo, color, color2 = color) {
  const F = forma(tipo), g = F.g, c = g.attributes.color, z = g.attributes.aZona, P = new Pieza(), u = C(color), v = C(color2), k = new THREE.Color();
  const pos = g.attributes.position; for (let i = 0; i < pos.count; i += 3) { k.fromBufferAttribute(c, i); if (z.getX(i) === 1 || z.getX(i) === 2) k.multiply(z.getX(i) === 2 ? v : u); P.tri(...[0, 1, 2].map(e => [pos.getX(i + e), pos.getY(i + e), pos.getZ(i + e)]), k.clone()); }
  for (const [x, zz, r, a] of F.ruedas) { P.cilindro(r, a, x, r, zz, 'x', CAUCHO, 0, 14).cilindro(r * 0.6, a + 0.04, x, r, zz, 'x', '#cfc6b4', 0, 8).cilindro(r * 0.2, a + 0.07, x, r, zz, 'x', '#5a5470', 0, 6); }
  const s = P.geometria(); s.deleteAttribute('aZona'); s.deleteAttribute('aSuave'); s.computeBoundingBox(); return s;
}
export const APARIENCIA = Object.freeze({ color: '#8f8a80', color2: '#efe5cf', acabado: 0, patron: 0, rin: 0, neon: null, chaqueta: '#4a4658', casco: '#d8d2c4', placa: null });
/** La apariencia que llega del garaje (claves del catálogo) a valores. */
export function apariencia(eq = {}) {
  const d = t => (eq[t] ? cosa(t + '.' + eq[t])?.dato : null), traje = d('traje') || {};
  return { color: d('color') || APARIENCIA.color, color2: eq.color2 ? cosa('color.' + eq.color2)?.dato : APARIENCIA.color2, acabado: d('acabado') || 0, patron: d('patron') || 0, rin: d('rin') || 0, neon: d('neon'), placa: d('placa'), chaqueta: traje.chaqueta || APARIENCIA.chaqueta, casco: traje.casco || APARIENCIA.casco };
}
/* ---- los letreros de cada carro: la placa (la que se gana en el garaje) y la frase del vidrio de atrás, como en las busetas ---- */
const FRASES = { cero: 'SOBRAN NOVENTA', nocturno: 'SIN AFÁN', tinto: 'VOY SI VOY', panela: 'DULCE PERO DURA', arepa: 'CON TODO', guayacan: 'YA VOLVÍ A FLORECER', condor: 'DESDE ARRIBA' }, OTRAS = ['NO ME PITE', 'AHÍ NOS VEMOS', 'DE LA LOMA', 'CON PERMISO', 'EL ÚLTIMO TINTO', 'PREGÚNTELE A MARA', 'MADRUGUÉ', 'SIN REVERSA'];
const lote = [...'abcdefgh'].reduce((h, c) => h, 0), suma = t => [...t].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7 + lote);
const letreros = new Map(); let letraLista = null;
function letrero(texto, placa) {
  const k = (placa ? 'p' : 'f') + texto; if (letreros.has(k)) return letreros.get(k);
  const c = document.createElement('canvas'); c.width = 256; c.height = placa ? 128 : 64; const g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  const pinta = () => { g.clearRect(0, 0, 256, c.height); g.textAlign = 'center'; g.textBaseline = 'middle'; if (placa) { g.fillStyle = '#17131c'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffc81f'; g.fillRect(8, 8, 240, 112); g.fillStyle = '#17131c'; g.font = '84px Titulo,Impact,sans-serif'; g.fillText(texto, 128, 60, 214); g.font = '20px Titulo,Impact,sans-serif'; g.fillText('MEDELLÍN', 128, 108, 120); for (const x of [26, 230]) { g.beginPath(); g.arc(x, 24, 5, 0, 7); g.fill(); } } else { g.font = '50px Titulo,Impact,sans-serif'; g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = '#17131c'; g.strokeText(texto, 128, 33, 236); g.fillStyle = '#ffe9a8'; g.fillText(texto, 128, 33, 236); } t.needsUpdate = true; };
  pinta(); (letraLista ||= document.fonts?.load('50px Titulo') || Promise.resolve()).then(pinta).catch(() => {}); letreros.set(k, t); return t;
}
const VLET = 'varying vec2 vU; varying float vD; void main(){ vU=uv; vec4 v=modelViewMatrix*vec4(position,1.); vD=-v.z; gl_Position=projectionMatrix*v; }', FLET = GLSL + 'uniform sampler2D uL; varying vec2 vU; varying float vD; void main(){ vec4 c=texture2D(uL,vU); if(c.a<.5) discard; gl_FragColor=vec4(tinta(aire(c.rgb,vD)),1.); }';
const matLetra = t => new THREE.ShaderMaterial({ uniforms: { ...U, uL: { value: t } }, vertexShader: VLET, fragmentShader: FLET, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
/* una lámina entre cuatro esquinas: abajo izquierda, abajo derecha, arriba derecha y arriba izquierda, vistas desde afuera */
function lamina(...E) { const g = new THREE.BufferGeometry(), p = E.map(q => [0, 1, 2, 0, 2, 3].map(i => q[i])).flat(2), u = E.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; }
function ponerLetreros(cuerpo, id, v, F, placa) {
  const mallas = [], pon = (g, t) => { const m = new THREE.Mesh(g, matLetra(t)); cuerpo.add(m); mallas.push(m); };
  if (v.clase === 'avion') return mallas; const moto = v.clase === 'moto', w = moto ? 0.12 : 0.27, h = w / 2, y = moto ? 0.68 : id === 'ovalo' ? 0.4 : 0.5, z0 = F.caja.min.z - 0.03, z1 = F.caja.max.z + 0.03, lado = (z, s) => [[-s * w, y - h, z], [s * w, y - h, z], [s * w, y + h, z], [-s * w, y + h, z]];
  if (v.forma.tipo !== 'formula') pon(moto ? lamina(lado(z0 + 0.02, -1)) : lamina(lado(z0, -1), lado(z1, 1)), letrero(placa, true));
  if (F.luneta) { const [a, b, c, d] = F.luneta.map(q => new THREE.Vector3(...q)), n = b.clone().sub(a).cross(d.clone().sub(a)).normalize().multiplyScalar(0.02), m = (p, q, k) => p.clone().lerp(q, k), fila = k => [m(a, d, k), m(b, c, k)], alto = d.distanceTo(a), ancho = a.distanceTo(b) * 0.9, k = Math.min(0.42, ancho / 4 / alto / 2), [i0, i1] = fila(0.5 - k), [s0, s1] = fila(0.5 + k), en = (p, q) => [m(p, q, 0.06), m(p, q, 0.94)], [p0, p1] = en(i0, i1), [p3, p2] = en(s0, s1); pon(lamina([p0, p1, p2, p3].map(q => q.add(n).toArray())), letrero(FRASES[id] || OTRAS[suma(id) % OTRAS.length], false)); }
  return mallas;
}
/** Un vehículo listo para la escena: { grupo, cuerpo, uniformes, ruedas }. */
export function crearAuto(id, ap = APARIENCIA) {
  const v = vehiculo(id), F = forma(v.forma.tipo), neon = ap.neon && ap.neon !== 'arcoiris' ? C(ap.neon) : new THREE.Color(0, 0, 0);
  const u = { uC1: { value: C(ap.color) }, uC2: { value: C(ap.color2 || APARIENCIA.color2) }, uNeon: { value: neon }, uAcabado: { value: ap.acabado | 0 }, uPatron: { value: ap.patron | 0 }, uLargo: { value: v.forma.largo }, uNitro: { value: 0 }, uFantasma: { value: 0 }, uFreno: { value: 0 }, uPuerta: { value: v.clase === 'moto' || v.clase === 'avion' || ['formula', 'chiva', 'ovalo'].includes(v.forma.tipo) ? 0 : PUERTA[v.forma.tipo] || 0.92 }, uChaqueta: { value: C(ap.chaqueta || APARIENCIA.chaqueta) }, uCasco: { value: C(ap.casco || APARIENCIA.casco) } };
  const cuerpo = new THREE.Group(), grupo = new THREE.Group(), m = new THREE.Mesh(F.g, material({ uniforms: u, vert: VERT, frag: FRAG })), l = new THREE.Mesh(F.g, contorno(1.15));
  cuerpo.add(m, l); grupo.add(cuerpo); const letras = ponerLetreros(cuerpo, id, v, F, ap.placa || 'TC ' + String(suma(id + ap.color + ap.color2 + ap.patron) % 900 + 100)); let helice = null;
  if (v.clase === 'avion') { helice = new THREE.Mesh(new Pieza().caja(2.5, 0.16, 0.05, 0, 0, 0, '#2a2733').caja(0.16, 2.5, 0.05, 0, 0, 0, '#2a2733').geometria(), material()); helice.position.set(0, 0.04, 2.62); cuerpo.add(helice); }
  return { id, v, grupo, cuerpo, u, ruedas: F.ruedas, helice, rin: ap.rin | 0, rinC: C(ap.rin ? '#d9dbe0' : '#a39c92'), gira: 0, arcoiris: ap.neon === 'arcoiris', letras, libera() { jubilar(m.material); jubilar(l.material); for (const q of letras) { q.geometry.dispose(); q.material.dispose(); } } };
}
/* el tráfico: cuatro formas baratas, repetidas */
export function formasTrafico() {
  const A = new Pieza(); A.loft([[-2.2, 0.8, 0.34, 0.9], [2.2, 0.8, 0.34, 0.84]], B).loft([[-1.5, 0.72, 0.88, 0.94], [-0.8, 0.74, 0.88, 1.44, 0.6], [0.4, 0.74, 0.88, 1.44, 0.6], [1.0, 0.72, 0.86, 0.9]], VID, 4); A.caja(0.7, 0.2, 0.25, 0, 1.52, -0.2, LUZ); 
  const Bu = new Pieza(); Bu.caja(2.3, 2.3, 8, 0, 1.6, 0, B, 1).caja(2.34, 0.8, 7.2, 0, 2.0, 0, VID, 4).caja(1.9, 0.9, 0.06, 0, 1.95, 4.02, VID, 4);
  const Ca = new Pieza(); Ca.caja(2.1, 2.1, 4.2, 0, 1.6, -0.9, CREMA).caja(2.0, 1.5, 1.4, 0, 1.2, 2.0, B, 1, { tz: 0.8 }).caja(1.8, 0.6, 0.06, 0, 1.55, 2.68, VID, 4);
  const Va = new Pieza(); Va.loft([[-2.2, 0.85, 0.36, 1.7, 0.74], [0.8, 0.85, 0.36, 1.7, 0.74], [1.7, 0.85, 0.36, 1.0], [2.2, 0.78, 0.4, 0.8]], B).caja(1.74, 0.45, 2.4, 0, 1.3, -0.7, VID, 4);
  return [[A, 4.4], [Bu, 8], [Ca, 5.6], [Va, 4.4]].map(([P, l]) => { for (const s of [-1, 1]) { P.caja(0.3, 0.16, 0.08, s * 0.6, 0.7, l / 2 + 0.02, LUZ).caja(0.3, 0.14, 0.08, s * 0.6, 0.75, -l / 2 - 0.02, STOP); for (const z of [l * 0.3, -l * 0.3]) P.cilindro(0.36, 0.26, s * 0.85, 0.36, z, 'x', CAUCHO, 0, 10); } return P.geometria(); });
}
