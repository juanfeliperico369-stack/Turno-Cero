#!/usr/bin/env node
/* Turno Cero · herramientas/simular-campana.mjs — corre los 100 niveles con el piloto automático (los mismos controles del
   jugador, sin trampas) y dice si se pueden ganar, cuánto duran y si el catálogo se completa jugando. Unos segundos.
   Uso: node herramientas/simular-campana.mjs [nivel] [--habilidad 0.85] */
import { NIVELES, PREMIOS_ESTRELLAS } from '../src/juego/niveles.js';
import { CATALOGO, claveDe, vehiculo, cosa } from '../src/juego/catalogo.js';
import { crearCorrida } from '../src/carrera/corrida.js';
import { crearPiloto } from '../src/carrera/piloto.js';
const arg = process.argv.slice(2), uno = Number(arg.find(a => /^\d+$/.test(a))) || 0, hab = arg.includes('--habilidad') ? Number(arg[arg.indexOf('--habilidad') + 1]) : null;
export function correr(L, habilidad, tope = 400) {
  const auto = vehiculo(L.presta), C = crearCorrida({ nivel: L, auto, ayuda: 0.8 }), piloto = crearPiloto({ habilidad }); let nan = false;
  while (C.fase !== 'fin' && C.t < tope) { C.paso(1 / 60, piloto(C)); C.eventos.length = 0; if (!Number.isFinite(C.jugador.x + C.jugador.v)) { nan = true; break; } }
  return { ...(C.resultado || { gano: false, motivo: nan ? 'NaN' : 'no termina' }), t: C.t, C };
}
const mal = [];
const premios = [...NIVELES.map(n => n.premio), ...PREMIOS_ESTRELLAS.map(p => p.clave)], unicos = new Set(premios);
for (const p of premios) if (!cosa(p)) mal.push('premio que no existe: ' + p);
if (unicos.size !== premios.length) mal.push('premios repetidos: ' + premios.filter((p, i) => premios.indexOf(p) !== i));
for (const o of CATALOGO) if (!unicos.has(claveDe(o))) mal.push('no se gana jugando: ' + claveDe(o));
if (NIVELES.length !== 100) mal.push('niveles: ' + NIVELES.length);
if (PREMIOS_ESTRELLAS.length && PREMIOS_ESTRELLAS.at(-1).estrellas > 300) mal.push('piden más de 300 estrellas');
let total = 0;
for (const L of NIVELES) {
  if (uno && L.n !== uno) continue;
  const H = hab ? [hab] : [0.95, 0.6], R = H.map(h => correr(L, h)); total += R[0].t;
  const malo = !R[0].gano || R[0].t < 11 || R[0].t > 230; if (malo) mal.push(`nivel ${L.n} (${L.pista} ${L.modo}): ${R[0].motivo}, ${Math.round(R[0].t)} s`);
  /* pisar el andén o la hierba no esconde el carro: en el grabado, el del jugador se ve en todas las muestras */
  { const m = { giro: 0.6, gas: 1, freno: 0, derrape: 0, nitro: 0 }, C = crearCorrida({ nivel: L, auto: vehiculo(L.presta), ayuda: 0 }); while (C.fase !== 'fin' && C.t < 9) { C.paso(1 / 60, m); C.eventos.length = 0; } const D = C.grabado; for (let i = 6; i < D.datos.length; i += D.n * 7) if (!D.datos[i]) { mal.push(`nivel ${L.n}: el carro desaparece al salirse de la vía`); break; } }
  if (uno || malo || arg.includes('--todo')) console.log(String(L.n).padStart(3), L.pista.padEnd(16), L.modo.padEnd(12), ...R.map(r => `${r.gano ? '✓' : '✗'}${r.estrellas ?? 0}★ ${Math.round(r.t)}s p${r.posicion} g${r.golpes} ${r.motivo}`.padEnd(30)), R[0].C.metas || '', Math.round(R[0].puntos || 0), R.map(r => (r.C.rivales[0] ? Math.round(r.C.jugador.prog - Math.max(...r.C.rivales.map(o => o.prog))) + ' m' : '')).join(' / '));
}
console.log(mal.length ? '✗ ' + mal.length + ' problemas\n  ' + mal.join('\n  ') : `✓ campaña: ${uno ? 1 : 100} niveles que se ganan, ${Math.round(total / 60)} min de carrera, ${unicos.size} de ${CATALOGO.length} objetos jugando`);
process.exit(mal.length ? 1 : 0);
