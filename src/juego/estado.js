/* Turno Cero · src/juego/estado.js — la partida de la campaña. Vive solo en el aparato de quien juega (turnocero.carrera.v1):
   no hay cuentas ni servidor. Se puede sacar en un archivo y traer a otro aparato. No guarda datos personales. */
import { NIVELES, PREMIOS_ESTRELLAS, nivel } from './niveles.js';
import { CATALOGO, cosa, claveDe, vehiculo, costoMejora, MEJORAS, NIVEL_MEJORA, TIPOS } from './catalogo.js';
export const CLAVE = 'turnocero.carrera.v1', COPIA = 'turnocero.carrera.copia';
const DEL_MUNDO = ['turnocero.v1', 'turnocero.persecucion', 'turnocero.lenguaje', 'turno-cero.calidad', 'turno-cero.controles'];   /* lo que guarda el mundo abierto */
const NUEVA = () => ({ v: 1, paso: 1, niveles: {}, lucas: 0, xp: 0, cosas: [], comprado: [], todo: false, libre: false, vehiculo: null, equipo: {}, mejoras: {}, anuncios: [], fallos: {}, fantasmas: {}, apodo: 'Cero', visto: {},
  ajustes: { idioma: null, camara: 0, control: 'botones', ayuda: 1, calma: null, letra: false, sonido: 0.8, musica: 0.6, vibra: true, calidad: 1, emisora: null } });
const num = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
const almacen = () => { try { const s = globalThis.localStorage; s.setItem('turnocero.prueba', '1'); s.removeItem('turnocero.prueba'); return s; } catch { return null; } };

/** Limpia lo que venga de afuera: solo queda lo que el juego conoce. */
export function limpiar(d) {
  if (!d || typeof d !== 'object' || d.v !== 1) return null;
  const e = NUEVA(), claves = l => [...new Set((Array.isArray(l) ? l : []).filter(k => typeof k === 'string' && cosa(k)))];
  e.paso = Math.round(num(d.paso, 1, 101, 1)); e.lucas = Math.round(num(d.lucas, 0, 1e7, 0)); e.xp = Math.round(num(d.xp, 0, 1e7, 0)); e.cosas = claves(d.cosas); e.comprado = claves(d.comprado); e.todo = d.todo === true; e.libre = d.libre === true;
  for (const n of NIVELES) { const q = d.niveles?.[n.n]; if (q) e.niveles[n.n] = { e: Math.round(num(q.e, 0, 3, 0)), t: num(q.t, 1, 9999, null), p: num(q.p, 0, 1e7, 0) }; const f = d.fallos?.[n.n]; if (f) e.fallos[n.n] = Math.round(num(f, 0, 99, 0)); const g = d.fantasmas?.[n.n]; if (Array.isArray(g) && g.length < 6000 && g.every(Number.isFinite)) e.fantasmas[n.n] = g; }
  if (vehiculo(d.vehiculo)) e.vehiculo = d.vehiculo; for (const t of [...TIPOS, 'color2']) { const id = d.equipo?.[t]; if (typeof id === 'string' && cosa((t === 'color2' ? 'color' : t) + '.' + id)) e.equipo[t] = id; }
  for (const id in d.mejoras || {}) if (vehiculo(id)) { e.mejoras[id] = {}; for (const m of MEJORAS) e.mejoras[id][m] = Math.round(num(d.mejoras[id]?.[m], 0, NIVEL_MEJORA, 0)); }
  e.anuncios = (Array.isArray(d.anuncios) ? d.anuncios : []).filter(n => Number.isInteger(n) && n > 0 && n <= 100); if (typeof d.apodo === 'string') e.apodo = d.apodo.replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Cero';
  for (const k in d.visto || {}) if (/^[\w-]{1,20}$/.test(k)) e.visto[k] = 1; const a = d.ajustes || {}, A = e.ajustes;
  if (typeof a.idioma === 'string' && a.idioma.length < 6) A.idioma = a.idioma; A.camara = Math.round(num(a.camara, 0, 3, 0)); if (['botones', 'deslizar', 'inclinar'].includes(a.control)) A.control = a.control; A.ayuda = Math.round(num(a.ayuda, 0, 2, 1)); A.calma = typeof a.calma === 'boolean' ? a.calma : null; A.letra = a.letra === true; A.sonido = num(a.sonido, 0, 1, 0.8); A.musica = num(a.musica, 0, 1, 0.6); A.vibra = a.vibra !== false; A.calidad = Math.round(num(a.calidad, 0, 2, 1)); if (typeof a.emisora === 'string') A.emisora = a.emisora.slice(0, 16);
  return e;
}
/* el nivel de piloto: del 1 al 50, cada uno pide un poco más */
export const nivelPiloto = xp => Math.min(50, 1 + Math.floor(Math.sqrt(xp / 26)));
export const xpDe = n => 26 * (n - 1) ** 2;

export function crearEstado({ edicion = {}, memoria = almacen() } = {}) {
  let e = null, crudo = null, danada = false, falla = !memoria; try { crudo = memoria?.getItem(CLAVE); e = crudo ? limpiar(JSON.parse(crudo)) : null; } catch { /* no se entiende: se aparta abajo */ }
  /* una partida que no se entiende (dañada, o de una versión más nueva) se aparta tal cual antes de empezar otra */
  if (crudo && !e) { danada = true; try { memoria.setItem(COPIA, crudo); } catch { falla = true; } }
  const nueva = !e; e ||= NUEVA(); const oyen = new Set(), tengo = () => new Set([...e.cosas, ...e.comprado]);
  let mios = tengo(); const guardar = () => { mios = tengo(); try { memoria?.setItem(CLAVE, JSON.stringify(e)); falla = !memoria; } catch { falla = true; /* sin espacio: se sigue jugando, pero se avisa */ } oyen.forEach(f => f()); };
  const abierto = () => e.todo || e.libre || !!edicion.todo;
  const S = {
    get e() { return e; }, nueva, danada, get falla() { return falla; }, guardar, abierto, alCambiar(f) { oyen.add(f); },
    tiene: k => abierto() || mios.has(k), puede: n => n <= e.paso || abierto(), estrellas: () => Object.values(e.niveles).reduce((a, q) => a + q.e, 0),
    /** El vehículo para un nivel: el tuyo si es de la clase que pide; si no, el que prestan. */
    vehiculoPara(L) { const v = e.vehiculo && S.tiene('vehiculo.' + e.vehiculo) ? vehiculo(e.vehiculo) : null; return v && v.clase === L.clase && L.n > 1 ? v : vehiculo(L.presta); },
    mejorasDe: id => ({ motor: 0, llantas: 0, turbo: 0, ...e.mejoras[id] }),
    /** Cobra un nivel ganado. Devuelve lo que se ganó, para mostrarlo. */
    ganar(n, r) {
      const L = nivel(n), antes = e.niveles[n], primera = !antes, est0 = S.estrellas(), p0 = nivelPiloto(e.xp), sal = { primera, premios: [], lucas: 0, xp: 0, sube: 0, marca: false, estrellas: r.estrellas };
      const t = Math.round(r.t * 100) / 100; sal.marca = !primera && L.modo === 'crono' && (!antes.t || t < antes.t);
      e.niveles[n] = { e: Math.max(antes?.e || 0, r.estrellas), t: antes?.t ? Math.min(antes.t, t) : t, p: Math.max(antes?.p || 0, r.puntos || 0) }; delete e.fallos[n];
      if (n === e.paso) e.paso = n + 1;
      sal.lucas = Math.round(L.lucas * (primera ? 1 : 0.3) * (0.7 + 0.15 * r.estrellas) / 10) * 10; sal.xp = Math.round(L.xp * (primera ? 1 : 0.35)); e.xp += sal.xp;
      const p1 = nivelPiloto(e.xp); if (p1 > p0) { sal.sube = p1; sal.lucas += 150 * (p1 - p0) + 20 * p1; } e.lucas += sal.lucas;
      const da = k => { if (!e.cosas.includes(k)) { e.cosas.push(k); sal.premios.push(k); const [tipo, id] = k.split('.'); if (tipo === 'vehiculo' && !e.vehiculo) e.vehiculo = id; } };
      if (primera) da(L.premio); const est1 = S.estrellas(); for (const q of PREMIOS_ESTRELLAS) if (q.estrellas > est0 && q.estrellas <= est1) da(q.clave); guardar(); return sal;
    },
    perder(n) { e.fallos[n] = (e.fallos[n] || 0) + 1; guardar(); return e.fallos[n]; },
    saltar(n) { if (n === e.paso) e.paso = n + 1; delete e.fallos[n]; guardar(); },
    comprarLucas(k) { const o = cosa(k); if (!o || S.tiene(k) || e.lucas < o.lucas) return false; e.lucas -= o.lucas; e.cosas.push(k); guardar(); return true; },
    darCompra(k) { if (k === 'todo') e.todo = true; else if (cosa(k) && !e.comprado.includes(k)) e.comprado.push(k); guardar(); },
    mejorar(id, m) { const v = vehiculo(id), q = S.mejorasDe(id), c = costoMejora(v, q[m]); if (!S.tiene('vehiculo.' + id) || q[m] >= NIVEL_MEJORA || e.lucas < c) return false; e.lucas -= c; e.mejoras[id] = { ...q, [m]: q[m] + 1 }; guardar(); return true; },
    poner(tipo, id) { if (tipo === 'vehiculo') { if (S.tiene('vehiculo.' + id)) e.vehiculo = id; } else if (id === null) delete e.equipo[tipo]; else if (S.tiene((tipo === 'color2' ? 'color' : tipo) + '.' + id)) e.equipo[tipo] = id; guardar(); },
    /** Dónde se gana un objeto: { noche } o { estrellas }. */
    donde(k) { const L = NIVELES.find(q => q.premio === k); return L ? { noche: L.n } : { estrellas: PREMIOS_ESTRELLAS.find(q => q.clave === k)?.estrellas }; },
    faltaAnuncio: n => !e.anuncios.includes(n), vioAnuncio(n) { if (!e.anuncios.includes(n)) { e.anuncios.push(n); guardar(); } },
    exportar: () => JSON.stringify({ juego: 'Turno Cero', ...e }), importar(t) { let d = null; try { d = limpiar(JSON.parse(t)); } catch { /* no era una partida */ } if (!d) return false; /* lo comprado no viaja en el archivo: es de cada aparato y se recupera en la tienda */ d.todo = e.todo; d.libre = e.libre; d.comprado = e.comprado; e = d; guardar(); return true; },
    borrar() { const { todo, comprado, ajustes, apodo } = e; e = { ...NUEVA(), todo, comprado, ajustes, apodo }; for (const k of [COPIA, ...DEL_MUNDO]) try { memoria?.removeItem?.(k); } catch { /* sin almacenamiento */ } guardar(); },
    progreso: () => mios.size / CATALOGO.length,
  };
  return S;
}
export { claveDe };
