/* Turno Cero · src/carrera/ambiente.js — la hora y el clima: cada temporada tiene su paleta de tintas. */
import { THREE, U, color as C } from './comic.js';
/* sol [x,y,z] · fuerza de la sombra · noche 0..1 · alto/medio/bajo del cielo · niebla y alcance · montes · astro [x,y,z,tamaño] */
const H = {
  noche: { sol: [0.35, 0.7, 0.45], luz: '#cfd6ff', sombra: '#2b2a6b', fuerza: 0.82, noche: 1, alto: '#0c0d2b', medio: '#3a2260', bajo: '#c8553d', niebla: '#2e2250', lejos: 430, monte: '#15132f', astro: [0.5, 0.42, 0.9, 0.07], astroC: '#fff2c9', nubes: 0.35, acento: '#ff8a3d' },
  madrugada: { sol: [-0.5, 0.55, 0.6], luz: '#d6f0ff', sombra: '#1f4a6b', fuerza: 0.72, noche: 0.8, alto: '#0d2238', medio: '#1f5a70', bajo: '#b9d9b8', niebla: '#4d8590', lejos: 330, monte: '#12303a', astro: [-0.7, 0.3, 0.8, 0.05], astroC: '#ffffff', nubes: 0.85, acento: '#9ff0d0' },
  lluvia: { sol: [0.1, 0.9, 0.2], luz: '#bfe9f0', sombra: '#1d2f5c', fuerza: 0.86, noche: 1, alto: '#0b1426', medio: '#1c3350', bajo: '#3f7f8f', niebla: '#22435a', lejos: 290, monte: '#0f1d30', astro: [0, -1, 0, 0.01], astroC: '#9fd8e0', nubes: 1, acento: '#ff3f7f' },
  tarde: { sol: [-0.75, 0.42, 0.35], luz: '#ffe2ab', sombra: '#8a2f5b', fuerza: 0.62, noche: 0.1, alto: '#2f8f9d', medio: '#f7b45a', bajo: '#ff6a3d', niebla: '#f59a55', lejos: 520, monte: '#7a2f4f', astro: [-0.8, 0.2, 0.6, 0.15], astroC: '#fff6cf', nubes: 0.35, acento: '#ff3d54' },
  dia: { sol: [0.45, 0.85, 0.3], luz: '#fffbe9', sombra: '#5a66b8', fuerza: 0.52, noche: 0, alto: '#2f77c9', medio: '#79c4e8', bajo: '#fbf0c9', niebla: '#b9dbe0', lejos: 620, monte: '#3f7f6d', astro: [0.45, 0.7, 0.6, 0.08], astroC: '#fffbe0', nubes: 0.6, acento: '#f7d046' },
  manana: { sol: [0.65, 0.5, -0.4], luz: '#fff0d6', sombra: '#6a5bb0', fuerza: 0.5, noche: 0, alto: '#4a6fd0', medio: '#f0a8b8', bajo: '#ffe6b3', niebla: '#f3c9b8', lejos: 760, monte: '#5a6aa0', astro: [0.7, 0.25, 0.7, 0.12], astroC: '#fff8e0', nubes: 0.9, acento: '#ff7ac0' },
  ocaso: { sol: [0.8, 0.3, 0.4], luz: '#ffd08a', sombra: '#5c2a86', fuerza: 0.7, noche: 0.45, alto: '#2a1a5e', medio: '#e0457b', bajo: '#ffc14d', niebla: '#d9647a', lejos: 640, monte: '#4a1f5a', astro: [0.2, 0.13, 0.97, 0.2], astroC: '#fff1b0', nubes: 0.45, acento: '#28e0ff' },
  amanecer: { sol: [0.1, 0.4, 0.9], luz: '#ffeccf', sombra: '#3f4fa0', fuerza: 0.6, noche: 0.3, alto: '#1d2f6f', medio: '#ff9a6b', bajo: '#fff3a8', niebla: '#ffb98a', lejos: 700, monte: '#3a2f6a', astro: [0.02, 0.09, 1, 0.24], astroC: '#ffffff', nubes: 0.55, acento: '#ffe14a' },
};
export const HORAS = Object.keys(H);
/* el reloj no se para: mientras se corre, la hora avanza hacia la que sigue (hasta dónde, de 0 a 1). Lloviendo, el cielo cerrado no deja ver el cambio */
const SIGUE = { noche: ['madrugada', 0.72], madrugada: ['amanecer', 0.62], amanecer: ['manana', 0.9], manana: ['dia', 0.85], dia: ['tarde', 0.8], tarde: ['ocaso', 0.92], ocaso: ['noche', 0.7] };
/* el etalonaje de cada hora: a qué tiran las sombras y las luces de la copia final, el contraste y el color */
const COPIA = { noche: ['#c9c2ff', '#fff0d2', 0.24, 1.07], madrugada: ['#bfe3f0', '#f6fff0', 0.16, 0.98], lluvia: ['#b4d8ee', '#e9fbff', 0.28, 0.94], tarde: ['#ffc7c4', '#fff0c9', 0.2, 1.1], dia: ['#d3dcff', '#fffbe8', 0.18, 1.08], manana: ['#e3d3ff', '#fff3dc', 0.12, 1.05], ocaso: ['#d9bcff', '#ffe6bd', 0.24, 1.12], amanecer: ['#cdd2ff', '#fff2d0', 0.16, 1.08] };
const V = q => new THREE.Vector3(...q), hora = k => { const a = H[k], c = COPIA[k]; return { ...a, copia: { sombras: C(c[0]), luces: C(c[1]), contraste: c[2], color: c[3] }, sol: V(a.sol).normalize(), astro: new THREE.Vector4(...V(a.astro).normalize().toArray(), a.astro[3]), ...Object.fromEntries(['luz', 'sombra', 'niebla', 'alto', 'medio', 'bajo', 'monte', 'astroC', 'acento'].map(q => [q, C(a[q])])) }; }, LISTAS = {};
const de = k => (LISTAS[k] ||= hora(k)), mz = (a, b, k) => a + (b - a) * k;
export const copia = { sombras: C('#ffffff'), luces: C('#ffffff'), contraste: 0.2, color: 1 };
/** Viste el mundo con la mezcla de dos horas: k = 0 es la primera y 1 la segunda. */
export function mezclarHoras(ha, hb, k, cielo, bioma = 'ciudad') {
  const a = de(ha), b = de(hb), u = cielo.u, des = bioma === 'desierto' || bioma === 'granfestival', can = ['canon', 'airecanon', 'tunel', 'festival'].includes(bioma);
  U.uSol.value.lerpVectors(a.sol, b.sol, k).normalize(); for (const [q, n] of [['uLuz', 'luz'], ['uSombra', 'sombra'], ['uNiebla', 'niebla'], ['uAcento', 'acento']]) U[q].value.lerpColors(a[n], b[n], k); U.uFuerza.value = mz(a.fuerza, b.fuerza, k); U.uNoche.value = mz(a.noche, b.noche, k);
  const lejos = mz(a.lejos, b.lejos, k); U.uLejos.value = ['nubes', 'aire', 'airecanon'].includes(bioma) ? Math.max(900, lejos * 1.5) : des ? lejos * 1.15 : lejos;
  for (const [q, n] of [['uAlto', 'alto'], ['uMedio', 'medio'], ['uBajo', 'bajo'], ['uMonte', 'monte'], ['uAstroC', 'astroC']]) u[q].value.lerpColors(a[n], b[n], k); u.uAstro.value.lerpVectors(a.astro, b.astro, k); u.uNubes.value = mz(a.nubes, b.nubes, k); u.uLuces.value = des || can || bioma === 'nubes' ? 0 : U.uNoche.value;
  copia.sombras.lerpColors(a.copia.sombras, b.copia.sombras, k); copia.luces.lerpColors(a.copia.luces, b.copia.luces, k); copia.contraste = mz(a.copia.contraste, b.copia.contraste, k); copia.color = mz(a.copia.color, b.copia.color, k);
}
export function vestir(hora, cielo, { lluvia = false, bioma = 'ciudad', estilo = 0, trama = 5 } = {}) {
  const ha = lluvia ? 'lluvia' : H[hora] ? hora : 'noche', [hb, tope] = SIGUE[ha] || [ha, 0], u = cielo.u, des = ['desierto', 'granfestival'].includes(bioma), can = ['canon', 'airecanon', 'tunel', 'festival'].includes(bioma);
  U.uMojado.value = lluvia ? 1 : 0; U.uEstilo.value = estilo; U.uTrama.value = trama; u.uForma.value = can ? 2 : des ? 1 : 0; u.uAlturaM.value = bioma === 'nubes' ? 0.04 : des ? 0.13 : can ? 0.24 : bioma === 'estadio' ? 0.13 : 0.3; mezclarHoras(ha, hb, 0, cielo, bioma);
  /* avanza(q): q de 0 (la salida) a 1 (la meta) */
  return { hora: ha, avanza: q => mezclarHoras(ha, hb, Math.max(0, Math.min(1, q)) * tope, cielo, bioma) };
}
