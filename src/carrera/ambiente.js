/* Turno Cero · src/carrera/ambiente.js — la hora y el clima: cada temporada tiene su paleta de tintas. */
import { U, color as C } from './comic.js';
/* sol [x,y,z] · pluma (la plumilla: 0 puntos, 1 rayas, 2 cruzada) · fuerza de la sombra · noche 0..1 · alto/medio/bajo del cielo · niebla y alcance · montes · astro [x,y,z,tamaño] */
const H = {
  noche: { sol: [0.35, 0.7, 0.45], luz: '#e4ecff', sombra: '#173463', fuerza: 0.84, noche: 1, alto: '#071521', medio: '#14505c', bajo: '#ff8a9c', niebla: '#1d4a58', lejos: 430, monte: '#081c26', astro: [0.5, 0.42, 0.9, 0.07], astroC: '#fff2c9', nubes: 0.35, acento: '#ff8fb8', pluma: 1 },
  madrugada: { sol: [-0.5, 0.55, 0.6], luz: '#d6f0ff', sombra: '#1f4a6b', fuerza: 0.72, noche: 0.8, alto: '#0d2238', medio: '#1f5a70', bajo: '#b9d9b8', niebla: '#4d8590', lejos: 330, monte: '#12303a', astro: [-0.7, 0.3, 0.8, 0.05], astroC: '#ffffff', nubes: 0.85, acento: '#9ff0d0', pluma: 1 },
  lluvia: { sol: [0.1, 0.9, 0.2], luz: '#bfe9f0', sombra: '#1d2f5c', fuerza: 0.86, noche: 1, alto: '#0b1426', medio: '#1c3350', bajo: '#3f7f8f', niebla: '#22435a', lejos: 290, monte: '#0f1d30', astro: [0, -1, 0, 0.01], astroC: '#9fd8e0', nubes: 1, acento: '#ff3f7f', pluma: 2 },
  tarde: { sol: [-0.75, 0.42, 0.35], luz: '#ffe2ab', sombra: '#8a2f5b', fuerza: 0.62, noche: 0.1, alto: '#2f8f9d', medio: '#f7b45a', bajo: '#ff6a3d', niebla: '#f59a55', lejos: 520, monte: '#7a2f4f', astro: [-0.8, 0.2, 0.6, 0.15], astroC: '#fff6cf', nubes: 0.35, acento: '#ff3d54', pluma: 1 },
  dia: { sol: [0.45, 0.85, 0.3], luz: '#fffbe9', sombra: '#5a66b8', fuerza: 0.52, noche: 0, alto: '#2f77c9', medio: '#79c4e8', bajo: '#fbf0c9', niebla: '#b9dbe0', lejos: 620, monte: '#3f7f6d', astro: [0.45, 0.7, 0.6, 0.08], astroC: '#fffbe0', nubes: 0.6, acento: '#f7d046', pluma: 0 },
  manana: { sol: [0.65, 0.5, -0.4], luz: '#fff0d6', sombra: '#6a5bb0', fuerza: 0.5, noche: 0, alto: '#4a6fd0', medio: '#f0a8b8', bajo: '#ffe6b3', niebla: '#f3c9b8', lejos: 760, monte: '#5a6aa0', astro: [0.7, 0.25, 0.7, 0.12], astroC: '#fff8e0', nubes: 0.9, acento: '#ff7ac0', pluma: 0 },
  ocaso: { sol: [0.8, 0.3, 0.4], luz: '#ffd08a', sombra: '#5c2a86', fuerza: 0.7, noche: 0.45, alto: '#2a1a5e', medio: '#e0457b', bajo: '#ffc14d', niebla: '#d9647a', lejos: 640, monte: '#4a1f5a', astro: [0.2, 0.13, 0.97, 0.2], astroC: '#fff1b0', nubes: 0.45, acento: '#28e0ff', pluma: 2 },
  amanecer: { sol: [0.1, 0.4, 0.9], luz: '#ffeccf', sombra: '#3f4fa0', fuerza: 0.6, noche: 0.3, alto: '#1d2f6f', medio: '#ff9a6b', bajo: '#fff3a8', niebla: '#ffb98a', lejos: 700, monte: '#3a2f6a', astro: [0.02, 0.09, 1, 0.24], astroC: '#ffffff', nubes: 0.55, acento: '#ffe14a', pluma: 1 },
};
export const HORAS = Object.keys(H);
export function vestir(hora, cielo, { lluvia = false, bioma = 'ciudad', estilo = 0, trama = 5 } = {}) {
  const a = H[lluvia ? 'lluvia' : hora] || H.noche;
  U.uSol.value.set(...a.sol).normalize(); U.uLuz.value.copy(C(a.luz)); U.uSombra.value.copy(C(a.sombra)); U.uFuerza.value = a.fuerza; U.uNoche.value = a.noche; U.uAcento.value.copy(C(a.acento));
  U.uNiebla.value.copy(C(a.niebla)); U.uLejos.value = ['nubes', 'aire', 'airecanon'].includes(bioma) ? Math.max(900, a.lejos * 1.5) : bioma === 'desierto' || bioma === 'granfestival' ? a.lejos * 1.15 : a.lejos; U.uMojado.value = lluvia ? 1 : 0; U.uEstilo.value = estilo; U.uPluma.value = a.pluma; U.uTrama.value = trama;
  const u = cielo.u; u.uAlto.value.copy(C(a.alto)); u.uMedio.value.copy(C(a.medio)); u.uBajo.value.copy(C(a.bajo)); u.uMonte.value.copy(C(a.monte)); u.uAstro.value.set(...a.astro); u.uAstroC.value.copy(C(a.astroC)); u.uNubes.value = a.nubes;
  const des = ['desierto', 'granfestival'].includes(bioma), can = ['canon', 'airecanon', 'tunel', 'festival'].includes(bioma);
  u.uForma.value = can ? 2 : des ? 1 : 0; u.uAlturaM.value = bioma === 'nubes' ? 0.04 : des ? 0.13 : can ? 0.24 : bioma === 'estadio' ? 0.13 : 0.3; u.uLuces.value = des || can || bioma === 'nubes' ? 0 : a.noche;
  return a;
}
