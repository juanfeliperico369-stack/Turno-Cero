/* Turno Cero · src/juego/niveles.js — la campaña: 10 temporadas de 10 niveles. Aquí va lo que se corre; lo que se lee (los
   títulos, las viñetas y el desenlace) está en idiomas/<lengua>.js, en el mismo orden.
   [pista, modo, vehículo que prestan, premio, extras] · extras: rivales, vueltas, puesto, trafico, clima, hora, reves… */
import { CATALOGO, COSMETICOS, claveDe, vehiculo, CADA_ESTRELLAS } from './catalogo.js';

export const TEMPORADAS = Object.freeze([
  { id: 'loma', pieza: 'volante', jefe: 'ivana', hora: 'noche', emisora: 'pirata' }, { id: 'ciudad', pieza: 'caja', jefe: 'gemelos', hora: 'noche', emisora: 'latino' },
  { id: 'montana', pieza: 'frenos', jefe: 'beto', hora: 'madrugada', emisora: 'instrumental' }, { id: 'aguacero', pieza: 'farolas', jefe: 'pulgarin', hora: 'lluvia', emisora: 'alternativo' },
  { id: 'calor', pieza: 'suspension', jefe: 'fausto', hora: 'tarde', emisora: 'electronica' }, { id: 'ovalo', pieza: 'motor', jefe: 'graciela', hora: 'dia', emisora: 'pop' },
  { id: 'formula', pieza: 'turbo', jefe: 'maximo', hora: 'dia', emisora: 'electronica' }, { id: 'cielo', pieza: 'reloj', jefe: 'nubia', hora: 'manana', emisora: 'instrumental' },
  { id: 'nochelarga', pieza: 'placa', jefe: 'lemus', hora: 'noche', emisora: 'pirata' }, { id: 'desierto', pieza: 'llave', jefe: 'abril', hora: 'ocaso', emisora: 'electronica' },
]);

const N = [
  /* 1 · La loma */
  ['escalas', 'duelo', 'nocturno', 'vehiculo.tinto', { ritmo: 0.72, vel: 190 }], ['loma', 'crono', 'tinto', 'color.ladrillo', { reves: true }], ['recta_loma', 'pique', 'tinto', 'patron.franja', {}],
  ['escalas', 'carrera', 'tinto', 'rin.tapas', { rivales: 3 }], ['manzana', 'carrera', 'tinto', 'traje.overol', { rivales: 3, vueltas: 2 }], ['parqueadero', 'derrape', 'tinto', 'estela.humo', { vueltas: 1, exige: 0.7 }],
  ['loma', 'huida', 'tinto', 'vehiculo.panela', { agentes: 1 }], ['recta_loma', 'pique', 'tinto', 'placa.loma', {}], ['manzana', 'eliminacion', 'panela', 'color.sodio', { rivales: 4 }], ['loma', 'duelo', 'tinto', 'vehiculo.arepa', {}],
  /* 2 · La ciudad */
  ['avenida', 'carrera', 'arepa', 'patron.ladrillos', { rivales: 4 }], ['centro', 'carrera', 'arepa', 'pito.clasico', { rivales: 4, vueltas: 2 }], ['transversal', 'crono', 'arepa', 'color.neblina', { trafico: 7 }],
  ['recta_rio', 'pique', 'arepa', 'vehiculo.relampago', {}], ['parqueadero', 'derrape', 'arepa', 'neon.ambar', { vueltas: 1 }], ['autopista', 'trafico', 'relampago', 'marco.taxista', { trafico: 9 }],
  ['viaducto', 'carrera', 'relampago', 'patron.radio', { rivales: 5, vueltas: 2 }], ['avenida', 'huida', 'relampago', 'voz.barrio', { agentes: 2, trafico: 5 }], ['centro', 'eliminacion', 'relampago', 'rin.cincoaspas', { rivales: 5 }],
  ['viaducto', 'carrera', 'relampago', 'vehiculo.guayacan', { rivales: 2, vueltas: 2, puesto: 1 }],
  /* 3 · La montaña */
  ['palmas_alto', 'duelo', 'guayacan', 'traje.ruana', {}], ['santa_elena', 'crono', 'mensajera', 'vehiculo.mensajera', { reves: true }], ['palmas_mirador', 'derrape', 'guayacan', 'acabado.mate', {}], ['oriente', 'carrera', 'mensajera', 'patron.silletas', { rivales: 4 }],
  ['palmas_curvas', 'duelo', 'guayacan', 'placa.palmas', {}], ['oriente', 'crono', 'tabano', 'vehiculo.tabano', { trafico: 6 }], ['palmas_mirador', 'carrera', 'guayacan', 'color.cafetal', { rivales: 5 }], ['santa_elena', 'carrera', 'mensajera', 'estela.petalos', { rivales: 5 }],
  ['palmas_curvas', 'derrape', 'guayacan', 'rin.malacate', { exige: 1.1 }], ['palmas_alto', 'duelo', 'guayacan', 'vehiculo.condor', {}],
  /* 4 · El aguacero */
  ['transversal', 'carrera', 'condor', 'traje.impermeable', { rivales: 5 }], ['avenida', 'huida', 'condor', 'neon.cian', { agentes: 2, trafico: 5 }], ['centro', 'carrera', 'condor', 'placa.lluvia', { rivales: 5, vueltas: 2 }], ['autopista', 'trafico', 'mensajera', 'color.petroleo', { trafico: 9 }],
  ['viaducto', 'crono', 'nocturno', 'vehiculo.nocturno', { vueltas: 2 }], ['recta_rio', 'pique', 'nocturno', 'patron.rayo', {}], ['parqueadero', 'derrape', 'guayacan', 'tinta.noir', { vueltas: 1 }], ['palmas_poblado', 'huida', 'nocturno', 'pito.pato', { agentes: 3 }],
  ['centro', 'eliminacion', 'nocturno', 'acabado.metalico', { rivales: 5 }], ['avenida', 'duelo', 'nocturno', 'vehiculo.luciernaga', { trafico: 5 }],
  /* 5 · El calor */
  ['tunel', 'carrera', 'nocturno', 'color.mango', { rivales: 5 }], ['canon', 'crono', 'campero', 'vehiculo.campero', {}], ['trocha', 'carrera', 'campero', 'patron.salpicon', { rivales: 4, vueltas: 2 }], ['canon', 'duelo', 'campero', 'acabado.oxido', { reves: true }],
  ['trocha', 'crono', 'cabra', 'vehiculo.cabra', { vueltas: 2 }], ['canon', 'carrera', 'cabra', 'placa.calor', { rivales: 5 }], ['plaza_calor', 'derrape', 'guayacan', 'neon.fucsia', { vueltas: 2 }], ['tunel', 'trafico', 'luciernaga', 'estela.candela', { trafico: 6.5, reves: true }],
  ['trocha', 'eliminacion', 'campero', 'traje.festivalero', { rivales: 5, ritmo: 0.82 }], ['plaza_calor', 'duelo', 'chiva', 'vehiculo.chiva', { vueltas: 3 }],
  /* 6 · El óvalo */
  ['ovalo', 'crono', 'ovalo88', 'rin.disco', { vueltas: 2 }], ['ovalo', 'carrera', 'ovalo88', 'vehiculo.ovalo88', { rivales: 6, vueltas: 3 }], ['triovalo', 'carrera', 'ovalo88', 'color.berraco', { rivales: 6, vueltas: 3 }], ['autodromo_corto', 'carrera', 'condor', 'patron.cuadros', { rivales: 5, vueltas: 2 }],
  ['ovalo', 'eliminacion', 'ovalo88', 'marco.cartel', { rivales: 6, cadaElim: 16 }], ['recta_rio', 'pique', 'condor', 'pito.tren', {}], ['triovalo', 'duelo', 'ovalo88', 'traje.liga', { vueltas: 3 }], ['autodromo_corto', 'derrape', 'colibri', 'acabado.brillante', { vueltas: 1, exige: 1.1 }],
  ['triovalo', 'carrera', 'ovalo88', 'patron.doblefranja', { rivales: 7, vueltas: 3, puesto: 2 }], ['ovalo', 'carrera', 'ovalo88', 'vehiculo.colibri', { rivales: 7, vueltas: 4, puesto: 1 }],
  /* 7 · La fórmula */
  ['autodromo_corto', 'crono', 'andina', 'marco.cabina', { vueltas: 2 }], ['autodromo_corto', 'carrera', 'andina', 'vehiculo.andina', { rivales: 5, vueltas: 3 }], ['autodromo', 'carrera', 'andina', 'color.cal', { rivales: 6, vueltas: 3, pits: true }], ['urbano', 'crono', 'colibri', 'rin.turbina', { vueltas: 2 }],
  ['urbano', 'carrera', 'andina', 'patron.mitades', { rivales: 6, vueltas: 3, pits: true }], ['recta_rio', 'pique', 'colibri', 'estela.azulgas', {}], ['autodromo', 'eliminacion', 'andina', 'traje.formulero', { rivales: 6 }], ['autodromo', 'carrera', 'andina', 'acabado.perlado', { rivales: 6, vueltas: 3, clima: 'lluvia', pits: true }],
  ['urbano', 'huida', 'colibri', 'tinta.fanzine', { agentes: 3, reves: true, vueltas: 2 }], ['autodromo', 'duelo', 'andina', 'placa.campeon', { vueltas: 4, pits: true }],
  /* 8 · El cielo */
  ['valle_aire', 'aros', 'gallinazo', 'color.cielito', {}], ['nubes', 'aros', 'gallinazo', 'vehiculo.gallinazo', {}], ['valle_aire', 'esquivar', 'gallinazo', 'marco.hangar', {}], ['oriente', 'duelo', 'colibri', 'patron.curvasnivel', { avionRival: true }],
  ['canon_aire', 'carrera', 'gallinazo', 'traje.aviadora', { rivales: 4 }], ['canon_aire', 'aros', 'gallinazo', 'neon.verdelimon', {}], ['nubes', 'esquivar', 'gallinazo', 'estela.fantasma', { cada: 42 }], ['canon_aire', 'crono', 'barranquero', 'vehiculo.barranquero', {}],
  ['valle_aire', 'carrera', 'barranquero', 'placa.cielo', { rivales: 5 }], ['nubes', 'duelo', 'barranquero', 'tinta.plano', {}],
  /* 9 · La noche larga */
  ['autopista', 'trafico', 'colibri', 'neon.violeta', { trafico: 10 }], ['loma', 'huida', 'colibri', 'patron.zarpazo', { agentes: 3 }], ['recta_loma', 'pique', 'colibri', 'color.noche', {}], ['centro', 'carrera', 'luciernaga', 'voz.radiopirata', { rivales: 5, vueltas: 3 }],
  ['palmas_poblado', 'duelo', 'colibri', 'traje.nocturna', { reves: true, trafico: 4 }], ['viaducto', 'eliminacion', 'colibri', 'acabado.cromado', { rivales: 6 }], ['parqueadero', 'derrape', 'colibri', 'rin.sierra', { vueltas: 2, exige: 1.1 }], ['transversal', 'huida', 'colibri', 'patron.cicatriz', { agentes: 4, trafico: 3, clima: 'lluvia' }],
  ['autopista', 'carrera', 'orquidea', 'tinta.neonoir', { rivales: 6, trafico: 6 }], ['urbano', 'duelo', 'orquidea', 'vehiculo.orquidea', { vueltas: 3 }],
  /* 10 · El desierto */
  ['dunas', 'carrera', 'campero', 'color.salina', { rivales: 5 }], ['salinas', 'carrera', 'cabra', 'patron.ondas', { rivales: 6, vueltas: 2 }], ['recta_salina', 'pique', 'orquidea', 'neon.blanco', {}], ['gran_festival', 'derrape', 'orquidea', 'estela.amanecer', { vueltas: 1, exige: 1.2 }],
  ['canon_aire', 'esquivar', 'barranquero', 'pito.serenata', { cada: 38, hora: 'ocaso' }], ['salinas', 'eliminacion', 'campero', 'acabado.tornasol', { rivales: 6 }], ['gran_festival', 'carrera', 'orquidea', 'marco.festivalero_m', { rivales: 7, vueltas: 3 }], ['dunas', 'duelo', 'lacero', 'traje.mama', { reves: true }],
  ['gran_festival', 'duelo', 'lacero', 'placa.tc000', { vueltas: 3 }], ['turno_cero', 'duelo', 'lacero', 'vehiculo.lacero', { hora: 'amanecer', ritmo: 0.985 }],
];
/* el ritmo de los rivales sube en la campaña y dentro de cada temporada; el último nivel de cada una es el del jefe */
export const NIVELES = Object.freeze(N.map(([pista, modo, presta, premio, x], i) => {
  const n = i + 1, t = Math.floor(i / 10), q = i % 10, T = TEMPORADAS[t], v = vehiculo(presta);
  const ritmo = x.ritmo ?? 0.83 + t * 0.0095 + q * 0.004 + (q === 9 ? 0.012 : 0);
  return Object.freeze({ n, temporada: t, q, pista, modo, presta, clase: v.clase, premio, vel: v.vmax, agarreIA: v.agarre * 1.18, ritmo, hora: T.hora === 'lluvia' ? 'noche' : T.hora, clima: T.id === 'aguacero' ? 'lluvia' : 'seco', jefe: q === 9 ? T.jefe : null,
    lucas: 260 + n * 14 + (q === 9 ? 500 : 0), xp: 100 + n * 6, ...x });
}));
export const nivel = n => NIVELES[n - 1] || null;
/* los 50 premios de estrellas: lo que no se gana en un nivel, en el orden del catálogo repartido por tipos */
const enNiveles = new Set(NIVELES.map(n => n.premio));
export const PREMIOS_ESTRELLAS = Object.freeze((() => {
  const resto = COSMETICOS.filter(o => !enNiveles.has(claveDe(o))), porTipo = {}, sal = [];
  for (const o of resto) (porTipo[o.tipo] ||= []).push(claveDe(o));
  while (Object.values(porTipo).some(a => a.length)) for (const a of Object.values(porTipo)) if (a.length) sal.push(a.shift());
  return sal.map((clave, i) => ({ estrellas: (i + 1) * CADA_ESTRELLAS, clave }));
})());
export const TOTAL_COSAS = CATALOGO.length;
