/* Turno Cero · src/idiomas/indice.js — la lengua: se escoge sola según el aparato y se cambia en Ajustes. Lo que falte en una
   lengua sale en español. Para sumar otra: copiar es.js, traducirla en el mismo orden y ponerla aquí. */
import { COSMETICOS, VEHICULOS, TIPOS, cosa } from '../juego/catalogo.js';
import es from './es.js'; import en from './en.js'; import pt from './pt.js'; import fr from './fr.js'; import ru from './ru.js'; import zh from './zh.js'; import ja from './ja.js'; import de from './de.js'; import it from './it.js'; import ko from './ko.js';
export const IDIOMAS = { es, en, pt, fr, de, it, ru, zh, ja, ko };
export const elegir = (lista = globalThis.navigator?.languages || []) => { for (const q of lista) { const k = String(q).slice(0, 2).toLowerCase(); if (IDIOMAS[k]) return k; } return IDIOMAS.en ? 'en' : 'es'; };
const POS = {}; for (const [t, l] of [['vehiculo', VEHICULOS], ...TIPOS.map(t => [t, COSMETICOS.filter(o => o.tipo === t)])]) l.forEach((o, i) => (POS[t + '.' + o.id] = i));
export function crearLengua(id) {
  const L = IDIOMAS[id] || es, lineas = k => (L[k] || es[k]).split('\n'), pon = (t, d) => t.replace(/\{(\w+)\}/g, (m, k) => d?.[k] ?? m);
  return {
    id, t: (k, d) => pon(L.ui[k] ?? es.ui[k] ?? k, d), voz: v => L.voces[v] ?? es.voces[v] ?? '', tipo: t => L.tipos[t] ?? es.tipos[t],
    cosa(clave) { const t = cosa(clave)?.tipo; if (!t) return clave; return (L.cosas[t] || es.cosas[t]).split('|')[POS[clave]]; },
    temporada: i => (L.temporadas || es.temporadas).split('|')[i], pieza: i => (L.piezas || es.piezas).split('|')[i], prologo: () => lineas('prologo'), epilogo: () => lineas('epilogo'), apertura: i => lineas('aperturas')[i].split('~'),
    nivel(n) { const [titulo, a, b, gana] = lineas('niveles')[n - 1].split('|'); return { titulo, antes: [a, b], gana }; },
  };
}
