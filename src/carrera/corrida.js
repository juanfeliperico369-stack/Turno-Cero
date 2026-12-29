/* Turno Cero · src/carrera/corrida.js — una carrera completa, sin dibujo ni navegador (la usan el juego y la simulación).
   El manejo sale del motor (manejo-carrera.js: derrape, nitro, rebufo, llantas); aquí se arma el movimiento arcade, los
   rivales, el tráfico, los agentes de tránsito, el pique con cambios, el vuelo, las metas de cada modo y el grabado.
   Modos: carrera · duelo · eliminacion · crono · derrape · huida · trafico · pique · aros · esquivar. */
import { crearManejo, pasoManejo, rebufo } from '../../motor/src/fisica/manejo-carrera.js';
import { pista as armarPista, enPista, ubicar, indice, limitar, mezcla, angulo, azar } from './pista.js';

const KMH = 1 / 3.6, G = 9.81;
/* el muro queda pegado a la calle en la ciudad y hay berma en el monte y el desierto */
const BERMA = { ladera: 1.2, ciudad: 1.4, viaducto: 1.4, monte: 2.2, flores: 3, tunel: 0.8, canon: 5, festival: 2, estadio: 4, desierto: 9, granfestival: 3, aire: 0, airecanon: 0, nubes: 0 };
export const GRABA_HZ = 20;
/* campos por vehículo en cada muestra del grabado: x y z h v inclina visible */
export const CAMPOS = 7;

/** La velocidad que se puede llevar en cada punto (agarre y frenada), y el tiempo ideal de una vuelta. */
export function perfilVelocidad(p, vmax, agarre, freno = 16, acel = 9) {
  const v = new Float32Array(p.n);
  for (let i = 0; i < p.n; i++) v[i] = Math.min(vmax, Math.sqrt(agarre / Math.max(1e-5, Math.abs(p.k[i]))));
  const vueltas = p.cerrada ? 2 : 1;
  for (let r = 0; r < vueltas; r++) for (let q = p.n - 1; q >= 0; q--) { const j = indice(p, q + 1); v[q] = Math.min(v[q], Math.sqrt(v[j] ** 2 + 2 * freno * p.paso)); }
  let t = 0, u = 0;
  for (let i = 0; i < p.n; i++) { u = Math.min(v[i], Math.sqrt(u * u + 2 * acel * (1 - (u / vmax) ** 2) * p.paso)); t += p.paso / Math.max(4, u); }
  return { v, tiempo: t };
}

export function crearCorrida({ nivel, auto, mejoras = {}, ayuda = 1, semilla = null }) {
  const p = armarPista(nivel.pista, { reves: !!nivel.reves }), r = azar(semilla ?? 'corrida-' + nivel.n);
  const vuela = auto.clase === 'avion', modo = nivel.modo, perfil = auto.clase === 'pista' ? 'pista' : auto.clase === 'ovalo' ? 'ovalo' : 'calle';
  const M = { motor: 0, llantas: 0, turbo: 0, ...mejoras };
  const A = {
    vmax: auto.vmax * KMH * (1 + 0.024 * M.motor), acel: auto.acel * (1 + 0.06 * M.motor), giro: auto.giro * (1 + 0.012 * M.llantas), agarre: auto.agarre * (1 + 0.045 * M.llantas),
    freno: (auto.freno || 17) * (1 + 0.05 * M.llantas), tierra: Math.min(1, (auto.tierra ?? 0.5) + 0.05 * M.llantas), nitro: 1 + 0.06 * M.turbo, dura: 0.22 * M.turbo,
  };
  const lluvia = nivel.clima === 'lluvia' ? 0.88 : 1;
  const suelo = (p.tierra ? mezcla(0.62, 1, A.tierra) : mezcla(1, 0.94, Math.max(0, A.tierra - 0.7))) * lluvia;
  const limite = p.medio + (BERMA[p.bioma] ?? 1.5) - (auto.clase === 'moto' ? 0.5 : 1);
  const vueltas = p.cerrada ? nivel.vueltas || 2 : 1, total = p.cerrada ? p.largo * vueltas : p.largo - 40;
  const eventos = [], ev = (tipo, dato) => eventos.push({ tipo, dato });

  /* ---- los vehículos ---- */
  const nRiv = modo === 'pique' || modo === 'duelo' ? 1 : modo === 'huida' ? nivel.agentes || 2 : ['crono', 'derrape', 'trafico', 'aros', 'esquivar'].includes(modo) ? 0 : nivel.rivales || 4;
  const vr = (nivel.vel || auto.vmax) * KMH, agIA = (nivel.agarreIA || 17) * suelo * (vuela ? 9 : p.tierra ? 0.84 : 1);
  const velIA = perfilVelocidad(p, vr, agIA), ideal = perfilVelocidad(p, vr, agIA * 1.15, 18, 11);
  const filas = Math.ceil((nRiv + 1) / 2), salida = p.cerrada ? 0 : 14 + filas * 9;
  const fila = i => ({ s: salida - Math.floor(i / 2) * 9 - 5, d: (i % 2 ? 1 : -1) * Math.min(2.6, p.medio * 0.42) });
  const lugar = modo === 'huida' ? 0 : modo === 'pique' ? 1 : nRiv;   /* el jugador sale atrás */
  const g0 = fila(lugar), loc = enPista(p, g0.s, g0.d);
  const j = {
    jugador: true, x: loc.x, y: loc.y, z: loc.z, h: loc.h, c: loc.h, v: 0, w: 0, giro: 0, s: g0.s, d: g0.d, i: Math.max(0, Math.round(g0.s / p.paso)), vuelta: g0.s < 0 ? -1 : 0, prog: g0.s, alt: vuela ? 14 : 0, vy: 0, inclina: 0, cabeceo: 0,
    golpes: 0, puntos: 0, combo: 0, comboT: 0, casis: 0, nitros: 0, fin: null, vida: 3, inmune: 0, pits: 0, box: 0, marcha: 1, rpm: 0, k: 0,
  };
  if (p.cerrada) { j.i = indice(p, Math.round(g0.s / p.paso)); j.s = (g0.s + p.largo) % p.largo; j.vuelta = g0.s < 0 ? -1 : 0; }
  const man = crearManejo(perfil, { ayudas: true }); if (auto.clase === 'calle' || auto.clase === 'moto' || vuela) man.nitro = 0.45;
  const rivales = [];
  for (let q = 0; q < nRiv; q++) {
    const g = modo === 'huida' ? { s: g0.s - 26 - q * 10, d: q % 2 ? 2.4 : -2.4 } : fila(modo === 'pique' ? 0 : q);
    /* el primero de la lista es el rival con nombre: el más rápido */
    const ritmo = (nivel.ritmo || 0.9) * (modo === 'eliminacion' ? 0.965 : 1) * (q === 0 ? 1 : 1 - 0.022 * q - r() * 0.012);
    rivales.push({ s: p.cerrada ? (g.s + p.largo) % p.largo : g.s, vuelta: p.cerrada && g.s < 0 ? -1 : 0, d: g.d, v: 0, ritmo, lado: (r() * 2 - 1) * p.medio * 0.45, onda: r() * 6.28, nitro: 0.5, nitroT: 0, fin: null, eliminado: false, prog: g.s, x: 0, y: 0, z: 0, h: 0, alt: vuela ? 12 + q * 3 : 0, agente: modo === 'huida', marcha: 1, rpm: 0, sacude: 0, pits: 0, box: 0, inclina: 0 });
  }
  /* ---- el tráfico, los aros y los obstáculos del aire ---- */
  const trafico = [], cosas = [];
  if (nivel.trafico && !vuela) {
    const n = Math.round(p.largo / 1000 * nivel.trafico), carriles = p.medio > 8 ? [-7.2, -2.6, 2.6, 7.2] : [-p.medio / 2, p.medio / 2];
    for (let q = 0; q < n; q++) {
      const d = carriles[Math.floor(r() * carriles.length)], contra = d < 0 && nivel.contravia !== false;
      trafico.push({ s: 150 + (p.largo - 170) * (q + r() * 0.7) / n, d, sentido: contra ? -1 : 1, v: (contra ? 9 : 13) + r() * 5, forma: Math.floor(r() * 4), color: Math.floor(r() * 6), cerca: false, golpe: 0, x: 0, y: 0, z: 0, h: 0 });
    }
  }
  if (modo === 'aros') for (let s = 260, q = 0; s < p.largo - 120; s += 150 + r() * 60, q++) cosas.push({ tipo: 'aro', s, d: (r() * 2 - 1) * p.medio * 0.55, alt: 8 + r() * 24, hecho: 0 });
  /* los obstáculos se riegan por todo el corredor, y uno de cada dos cae donde se acomodaría quien no quiera manejar: al centro,
     contra un borde o arriba del todo */
  const rincon = q => [[0, 14], [0.97, 14], [-0.97, 14], [0, 36.5]][q % 4], obst = (s, q, tipos) => { const [a, b] = q % 2 ? rincon(q >> 1) : [(r() * 2 - 1) * 0.95, 5 + r() * 31]; cosas.push({ tipo: tipos(r()), s, d: a * p.medio + (r() - 0.5) * 2, alt: b + (r() - 0.5) * 2, hecho: 0, fase: r() * 6.28 }); };
  if (modo === 'esquivar') for (let s = 220, q = 0; s < p.largo - 60; s += (nivel.cada || 42) * 0.8, q++) obst(s, q, u => (u < 0.5 ? 'cometa' : u < 0.78 ? 'dron' : 'fuego'));
  /* las carreras del aire también tienen qué esquivar, y aros que cargan el nitro: volar derecho no gana */
  if (vuela && modo !== 'aros' && modo !== 'esquivar') for (let s = 240, q = 0; s < p.largo - 80; s += 62 + r() * 24, q++) { if (q % 4 === 3) cosas.push({ tipo: 'aro', s, d: (r() * 2 - 1) * p.medio * 0.5, alt: 8 + r() * 22, hecho: 0 }); else obst(s, q % 4 === 1 ? 1 : q * 2 + 1, u => (u < 0.7 ? 'cometa' : 'dron')); }
  const aros = cosas.filter(q => q.tipo === 'aro').length;

  /* ---- las metas (1, 2 y 3 estrellas) ---- */
  let giroTotal = 0; for (let i = 0; i < p.n; i++) giroTotal += Math.abs(p.k[i]) * p.paso;   /* cuánto se dobla la pista, en radianes */
  const metas = nivel.metas || (() => {
    const t = ideal.tiempo * vueltas;
    if (modo === 'crono') return (vuela ? [0.92, 0.87, 0.83] : [1.3, 1.19, 1.1]).map(f => Math.round(t * f));
    if (modo === 'derrape') return [26, 75, 160].map(f => Math.max(1, Math.round(giroTotal * vueltas * f * (nivel.exige || 1) / 100)) * 100);
    if (modo === 'aros') return [0.5, 0.72, 0.92].map(f => Math.max(1, Math.round(aros * f)));
    if (modo === 'trafico') return [0, 4, 9];
    return null;
  })();

  /* lo verde cambia con cada marcha y cada carro, y se angosta a lo largo de la campaña: la aguja se mira, no se cuenta */
  const verde = [0, 1, 2, 3, 4, 5, 6].map(g => { const q = azar('verde-' + auto.id + '-' + g + '-' + (nivel.n % 3))(), an = 0.125 - 0.045 * Math.min(1, nivel.n / 90), z = 0.985 - q * 0.13; return [z - an, z]; });
  const C = { get ayuda() { return ayuda; }, set ayuda(q) { ayuda = q; },
    p, nivel, auto, jugador: j, rivales, trafico, cosas, manejo: man, eventos, metas, vueltas, total, aros, limite,
    t: -3.2, tMax: modo === 'crono' ? metas[0] : null, fase: 'cuenta', estrellas: 0, gano: false, motivo: null, elim: modo === 'eliminacion' ? nivel.cadaElim || 18 : 0, captura: 0, posicion: nRiv + 1, casi: false,
    grabado: { hz: GRABA_HZ, n: 1 + nRiv, datos: [], eventos: [] }, paso, resultado: null, ideal: ideal.tiempo * vueltas, verde, A,
  };
  let casiYa = false, grabaT = 0, cuentaAntes = 4;

  function terminar(gano, motivo) {
    if (C.fase === 'fin') return;
    C.fase = 'fin'; C.gano = gano; C.motivo = motivo;
    let e = 0;
    if (gano) {
      e = 1;
      if (modo === 'crono') e = C.t <= metas[2] && j.golpes <= 2 ? 3 : C.t <= metas[1] ? 2 : 1;
      else if (modo === 'derrape') e = j.puntos >= metas[2] ? 3 : j.puntos >= metas[1] ? 2 : 1;
      else if (modo === 'aros') e = j.aros >= metas[2] ? 3 : j.aros >= metas[1] ? 2 : 1;
      else if (modo === 'trafico') e = j.casis >= metas[2] && j.vida === 3 ? 3 : j.casis >= metas[1] ? 2 : 1;
      else if (modo === 'huida') e = j.golpes === 0 ? 3 : j.golpes <= 3 ? 2 : 1;
      else if (modo === 'esquivar') e = j.vida;
      else if (modo === 'pique') e = j.perfectos >= 4 ? 3 : j.perfectos >= 2 ? 2 : 1;
      else if (modo === 'duelo' || modo === 'eliminacion') e = 1 + (j.golpes <= 4 ? 1 : 0) + (j.golpes <= 1 ? 1 : 0);
      else e = C.posicion === 1 ? (j.golpes <= 3 ? 3 : 2) : 1;
    }
    C.estrellas = e; C.resultado = { gano, motivo, estrellas: e, posicion: C.posicion, t: C.t, puntos: Math.round(j.puntos), golpes: j.golpes, casis: j.casis, aros: j.aros || 0, perfectos: j.perfectos || 0 };
    ev(gano ? 'gana' : 'pierde', motivo);
  }

  /* ---- el jugador en tierra ---- */
  function moverTierra(dt, c) {
    const L = ubicar(p, j.x, j.z, j.i, j.loc || (j.loc = {})), cerca = [];
    for (const o of rivales) if (!o.eliminado && Math.abs(o.x - j.x) < 50 && Math.abs(o.z - j.z) < 50) cerca.push({ x: o.x, z: o.z, rumbo: o.h, v: o.v });
    if (j.pits) return enPits(j, dt, A.vmax, L);
    const fuera = Math.abs(L.d) > p.medio, agarre = A.agarre * suelo * (fuera ? 0.72 : 1), v = j.v;
    const giro = limitar(c.giro || 0, -1, 1);
    /* la ayuda acompaña a quien maneja: si se suelta el volante, a los dos segundos el carro sigue derecho */
    j.mano = Math.abs(giro) > 0.06 ? Math.min(1, (j.mano ?? 1) + dt * 7) : Math.max(0, (j.mano ?? 1) - dt * 0.55); if (j.mano > 0.5) j.solo = false; j.giro += (giro - j.giro) * Math.min(1, dt * (Math.abs(giro) > Math.abs(j.giro) ? 7 : 11));
    /* la moto en recta, con el derrape sostenido, se levanta: carga nitro y suma, pero si se pasa del punto se cae */
    const alza = auto.clase === 'moto' && c.derrape && v > 11 && Math.abs(giro) < 0.35 && Math.abs(L.k) < 0.012 && !fuera && !(j.cae > 0);
    j.caballo = limitar((j.caballo || 0) + (alza ? 0.62 : -2.4) * dt, 0, 1); if (j.cae > 0) j.cae -= dt;
    if (j.caballo > 0.22) { man.nitro = Math.min(1, man.nitro + 0.17 * dt); j.combo += 95 * dt; j.comboT = 1.1; if (!j.alzada) { j.alzada = true; ev('caballito'); } if (j.caballo >= 0.97) { j.caballo = 0; j.cae = 1.2; j.golpes++; j.v *= 0.55; perderCombo(); ev('caida', 12); } } else j.alzada = false;
    const m = pasoManejo(man, { v, w: j.w, lat: v * j.w, agarreMax: agarre * 1.6 }, { giro: j.giro, frenoMano: !!c.derrape && !alza && !j.alzada, nitro: !!c.nitro, adelantar: !!c.nitro }, dt,
      { rebufo: rebufo({ x: j.x, z: j.z, rumbo: j.c, v }, cerca, perfil), casi: casiYa, vuelta: j.vuelta + 1, deteccion: perfil === 'pista' && j.i === 0, brecha_s: brecha(), zona: Math.abs(L.k) < 0.003 });
    casiYa = false; C.rebufa = m.aire < 0.93;
    for (const e of m.eventos) if (e === 'nitro') { j.nitros++; man.nitroT += A.dura; ev('nitro'); } else if (e !== 'casi') ev(e);
    const nitro = man.nitroT > 0 ? A.nitro : 1, tope = A.vmax * m.vmax * (fuera ? 0.68 : 1) * (man.nitroT > 0 ? nitro : 1);
    let a = c.freno ? -A.freno * suelo : (c.acel ?? 1) * (j.solo ? 0.5 : 1) * A.acel * m.potencia * nitro * (1 - (v / tope) ** 2);
    if (!c.freno && v > tope) a = -7 * Math.min(1.6, v / tope - 0.8);
    const desl = angulo(j.h - j.c);
    a -= m.pierde * 1.6 + Math.abs(Math.sin(desl)) * v * 0.13 + G * L.pendiente * 0.55;
    j.v = Math.max(0, v + a * dt);
    /* el giro: lo que da el volante, sin pasar del agarre; más la ayuda, que toma parte de la curva por el jugador */
    const wmax = Math.min(A.giro * v / (v + 7), agarre * Math.max(0.6, m.agarre) / Math.max(v, 7)) * m.giro;
    let w = -j.giro * wmax;
    const err = angulo(enPista(p, L.s + v * 0.35, 0, mira).h - j.h), libre = man.derrapando ? 0.25 : 1;
    w += ayuda * Math.min(1, j.mano * 1.5) * libre * (limitar(L.k * v, -wmax, wmax) * 0.55 + err * (1 - Math.abs(j.giro)) * 1.5);
    j.w = w; j.h = angulo(j.h + w * dt);
    const cede = (man.derrapando ? 2.1 : mezcla(5, 11, limitar(suelo * agarre / 20 - 0.2, 0, 1))) * (fuera ? 0.7 : 1);
    j.c = angulo(j.c + limitar(angulo(j.h - j.c), -1, 1) * Math.min(1, cede * dt));
    const d2 = angulo(j.h - j.c); if (Math.abs(d2) > 0.85) j.h = j.c + Math.sign(d2) * 0.85;
    j.x += Math.sin(j.c) * j.v * dt; j.z += Math.cos(j.c) * j.v * dt;
    /* el muro: se vuelve a la calle y se pierde velocidad según el ángulo */
    ubicar(p, j.x, j.z, j.i, L);
    if (Math.abs(L.d) > limite) {
      const sg = Math.sign(L.d), rel = angulo(j.c - L.h), vn = Math.abs(Math.sin(rel)) * j.v;
      const q = enPista(p, L.s, sg * limite, mira); j.x = q.x; j.z = q.z; L.d = sg * limite;
      if (-Math.sin(rel) * sg > 0) {   /* iba hacia el muro (la derecha es rumbo que baja) */
        if (vn > 5 && j.mano < 0.2) j.solo = true;   /* se estrelló sin nadie al volante: el carro afloja hasta que lo tomen */
        if (vn > 5 && j.inmune <= 0) { j.golpes++; j.inmune = 0.7; j.roza = (j.roza || 0) + 0.3; ev('choque', vn); perderCombo(); j.v *= 0.74; }
        /* ir recostado al muro frena, y al segundo cuenta como golpe: el muro no maneja */
        if (j.v > 7) j.v -= (9 + j.v * 0.35) * dt; j.roza = (j.roza || 0) + dt; if (j.roza > 0.9) { j.roza = 0; j.golpes++; ev('toque', 6); perderCombo(); if (modo === 'trafico' && --j.vida <= 0) terminar(false, 'vidas'); }
        j.v *= 1 - Math.min(0.5, vn / 30); const al = L.h - sg * -0.03; j.c = al; j.h = al + angulo(j.h - al) * 0.3;
      }
    }
    else if (j.roza > 0) j.roza = Math.max(0, j.roza - dt * (modo === 'huida' ? 0.3 : 0.12));
    j.i = L.i; j.d = L.d; j.k = L.k; j.y = L.y; j.pend = L.pendiente; avanzar(j, L.s);
    j.inclina += (limitar(j.w * v * (auto.clase === 'moto' ? 0.045 : 0.006), -0.8, 0.8) - j.inclina) * Math.min(1, dt * 8);
    j.desliza = angulo(j.h - j.c);
    /* los puntos por derrapar: ángulo × velocidad × cercanía al borde, con multiplicador */
    if (Math.abs(j.desliza) > 0.12 && j.v > 10) {
      const borde = 1 + 0.8 * limitar(Math.abs(L.d) / p.medio - 0.4, 0, 0.6);
      j.combo += Math.abs(j.desliza) * j.v * dt * 13 * borde; j.comboT = 1.1; j.mult = Math.min(5, 1 + Math.floor(j.combo / 260));
    } else if (j.comboT > 0 && (j.comboT -= dt) <= 0) { const g = j.combo * (j.mult || 1); if (g > 60) { j.puntos += g; ev('combo', Math.round(g)); } j.combo = 0; j.mult = 1; }
  }
  const mira = {};
  function perderCombo() { if (j.combo > 80) ev('comboPerdido'); j.combo = 0; j.comboT = 0; j.mult = 1; }
  function brecha() { let b = 9; for (const o of rivales) { const g = o.prog - j.prog; if (!o.eliminado && g > 0) b = Math.min(b, g / Math.max(10, j.v)); } return b; }
  function avanzar(o, s) {
    if (p.cerrada) { const antes = o.s; if (antes !== undefined) { if (antes > p.largo * 0.7 && s < p.largo * 0.3) { o.vuelta++; if (o === j && o.vuelta > 0 && o.vuelta < vueltas) ev('vuelta', o.vuelta); } else if (antes < p.largo * 0.3 && s > p.largo * 0.7) o.vuelta--; } o.s = s; o.prog = o.vuelta * p.largo + s; }
    else { o.s = s; o.prog = s; }
  }
  /* los pits de la fórmula: por el carril de afuera, a 80 km/h, y 2,4 s quieto */
  function enPits(o, dt, vmax, L) {
    o.pitT += dt; const falta = o.pits === 1 ? (p.largo - o.s) % p.largo : 0;
    const dMeta = p.medio + 5.5; o.d += limitar((o.pits === 3 ? p.medio - 2 : dMeta) - o.d, -7 * dt, 7 * dt);
    let vm = 22; if (o.pits === 1 && falta < 6) { o.pits = 2; o.box = 2.4; if (o === j) ev('box'); }
    if (o.pits === 2) { vm = 0; o.v = 0; o.box -= dt; if (o.box <= 0) { o.pits = 3; o.usado = true; if (o === j) { man.desgaste = 0; ev('llantas'); } o.salioT = 0; } }
    if (o.pits === 3) { o.salioT += dt; vm = o.salioT < 2 ? 22 : vmax; if (o.salioT > 3.2) o.pits = 0; }
    o.v += limitar(vm - o.v, -22 * dt, 9 * dt);
    const s = (o.s + o.v * dt + p.largo) % p.largo; avanzar(o, s);
    const q = enPista(p, s, o.d, mira); o.x = q.x; o.y = q.y; o.z = q.z; o.h = q.h; o.c = q.h; o.i = Math.round(s / p.paso) % p.n; if (o === j) { j.desliza = 0; j.inclina = 0; j.k = q.k; }
  }

  /* ---- el jugador en el aire: vuela por el corredor, sube, baja y se ladea ---- */
  function moverAire(dt, c) {
    const m = pasoManejo(man, { v: j.v, w: 0, agarreMax: 99 }, { nitro: !!c.nitro }, dt, { casi: casiYa }); casiYa = false;
    if (m.eventos.includes('nitro')) { j.nitros++; man.nitroT += A.dura; ev('nitro'); }
    const g = limitar(c.giro || 0, -1, 1), sube = limitar(c.sube || 0, -1, 1);
    j.giro += (g - j.giro) * Math.min(1, dt * 4.5); j.vy += (sube * 15 * (A.giro / 2) - j.vy) * Math.min(1, dt * 4);
    const tope = A.vmax * m.vmax * (c.freno ? 0.62 : 1) - j.vy * 0.7; j.v += limitar(tope - j.v, -14 * dt, A.acel * m.potencia * dt);
    j.d += j.giro * (12 + 7 * A.giro) * dt; j.alt += j.vy * dt;
    if (Math.abs(j.d) > p.medio) { j.d = Math.sign(j.d) * p.medio; j.giro *= 0.6; }
    /* pegado al borde del corredor, al techo o al suelo hay turbulencia: el avión se frena */
    if (Math.abs(j.d) > p.medio * 0.96 || j.alt > 37 || j.alt < 4) j.v = Math.max(A.vmax * 0.35, j.v - 34 * dt);
    if (j.alt < 3.5) { j.alt = 3.5; j.vy = Math.max(0, j.vy); } if (j.alt > 38) { j.alt = 38; j.vy = Math.min(0, j.vy); }
    const s = limitar(j.s + j.v * dt, 0, p.largo), q = enPista(p, s, j.d, mira);
    j.x = q.x; j.z = q.z; j.y = q.y + j.alt; j.h = q.h - j.giro * 0.35; j.c = q.h; j.k = q.k; j.i = Math.round(s / p.paso); avanzar(j, s);
    j.inclina += (-j.giro * 0.95 - j.inclina) * Math.min(1, dt * 6); j.cabeceo += (-j.vy * 0.03 - j.cabeceo) * Math.min(1, dt * 6); j.desliza = 0;
    for (const o of cosas) {
      if (o.hecho || Math.abs(o.s - s) > 14) continue;
      const dx = o.d - j.d, da = o.alt + (o.mov || 0) - j.alt;
      if (o.tipo === 'aro') { if (o.s <= s) { const ok = Math.hypot(dx, da) < 7.5; o.hecho = ok ? 1 : -1; if (ok) { j.aros = (j.aros || 0) + 1; man.nitro = Math.min(1, man.nitro + 0.12); ev('aro', j.aros); } else ev('aroPerdido'); } }
      else if (Math.abs(o.s - s) < 4) { const e = Math.hypot(dx, da); if (e < 3.6 && j.inmune <= 0) { o.hecho = -1; j.golpes++; j.vida--; j.inmune = 1.6; j.v *= 0.55; man.nitro = man.nitroT = 0; ev('choque', 14); if (j.vida <= 0 && modo === 'esquivar') terminar(false, 'vidas'); } else if (e < 7 && !o.rozo) { o.rozo = 1; j.casis++; casiYa = true; ev('casi'); } }
    }
  }

  /* ---- los rivales: siguen la línea de carrera, se esquivan y se acomodan al jugador (poco) ---- */
  function moverRival(o, dt) {
    if (o.eliminado) return;
    if (o.pits) return enPits(o, dt, vr, null);
    const i = indice(p, Math.round(o.s / p.paso)), dif = j.prog - o.prog;
    const goma = o.agente ? limitar(1 + dif / 160, 0.86, 1.32) : limitar(1 + dif / 2600, 0.955, 1.055);
    let vm = velIA.v[i] * o.ritmo * goma; if (o.agente) vm = dif < 2 ? Math.max(9, j.v + dif * 0.6) : Math.min(vm, Math.max(vr * 0.9, j.v * 1.12 + 4));   /* nunca lo dejan atrás: si se adelantan, frenan y lo cierran */
    if (o.nitroT > 0) { o.nitroT -= dt; vm *= 1.12; } else if ((o.nitro += dt * 0.05) > 1 && Math.abs(p.k[i]) < 0.004 && C.t > 4 && perfil === 'calle') { o.nitro = 0; o.nitroT = 2; }
    if (o.sacude > 0) { o.sacude -= dt; vm *= 0.8; }
    if (o.fin !== null) vm *= 0.6;
    o.v += limitar(vm - o.v, -20 * dt, 10.5 * o.ritmo * (1 - 0.6 * o.v / vr) * dt);
    /* la línea: al interior de la curva que viene */
    const kk = p.k[indice(p, i + Math.round(o.v * 0.5 / p.paso) + 2)], dentro = limitar(-kk * 60, -1, 1) * p.medio * 0.55;
    let meta = mezcla(o.lado, dentro, Math.min(1, Math.abs(kk) * 90));
    if (o.agente) meta = Math.abs(dif) < 40 ? j.d + (o.onda > 3 ? 1.6 : -1.6) : meta;
    for (const q of [j, ...rivales]) if (q !== o && !q.eliminado) { const ds = q.prog - o.prog; if (ds > 0 && ds < 14 && Math.abs(q.d - o.d) < 2.2 && !o.agente) meta = q.d + (q.d > 0 ? -2.8 : 2.8); }
    for (const q of trafico) { const ds = q.s - o.s; if (ds > 0 && ds < 10 + o.v * 1.1 && Math.abs(q.d - o.d) < 2.4) meta = q.d + (q.d > 0 ? -3.4 : 3.4); }
    meta = limitar(meta, -p.medio + 1.2, p.medio - 1.2); const da = o.d; o.d += limitar(meta - o.d, -4.6 * dt, 4.6 * dt) * Math.min(1, o.v / 12);
    let s = o.s + o.v * dt; if (p.cerrada) s = (s + p.largo) % p.largo; else s = Math.min(s, p.largo);
    avanzar(o, s); poner(o, vuela ? 12 + Math.sin(C.t * 0.6 + o.onda) * 7 : 0);
    o.h -= Math.atan2((o.d - da) / dt, Math.max(8, o.v)) * 0.8; const wk = p.k[i] * o.v; o.inclina = (vuela ? 0.6 : auto.clase === 'moto' ? 0.05 * o.v : 0.006 * o.v) * wk;
    if (nivel.pits && !o.usado && o.vuelta === Math.floor(vueltas / 2) && p.largo - o.s < 240) { o.pits = 1; o.pitT = 0; }
  }
  function poner(o, alt = 0) { const q = enPista(p, o.s, o.d, mira); o.x = q.x; o.z = q.z; o.y = q.y + alt; o.alt = alt; o.h = q.h; o.pend = q.pendiente; }

  function chocar() {
    for (const o of [...rivales, ...trafico]) {
      if (o.eliminado || o.pits || j.pits) continue;
      const ds = angDist(o.s - j.s), dd = o.d - j.d, al = vuela ? (o.alt || 0) - j.alt : 0, an = o.sentido ? 2 : auto.clase === 'moto' ? 1.2 : 1.9;
      if (Math.abs(ds) < 4.5 && Math.abs(dd) < an && Math.abs(al) < 2) {
        const rel = o.sentido ? j.v - o.v * o.sentido : j.v - o.v, fuerte = Math.abs(rel) > 9;
        if (o.sentido) {
          if (o.golpe <= 0 && j.inmune <= 0) { o.golpe = 3; j.golpes++; j.inmune = 1.1; ev('choque', Math.abs(rel)); perderCombo(); j.v *= fuerte ? 0.42 : 0.8; if (modo === 'trafico' && --j.vida <= 0) terminar(false, 'vidas'); }
          o.d += Math.sign(dd || 1) * 0.12; o.s += o.sentido * 0.1;
        } else {
          if (j.inmune <= 0) { ev('toque', Math.abs(rel)); j.inmune = 0.45; if (fuerte && !o.agente) j.golpes++; }
          if (ds > 0 && rel > 0) { j.v -= rel * 0.55; o.v += rel * 0.4; } else if (rel < 0) { o.v += rel * 0.5; j.v -= rel * 0.15; }
          if (!vuela) { const e = Math.sign(dd || 1) * (an - Math.abs(dd)) * 0.5; o.d = limitar(o.d + e, -limite, limite); const q = enPista(p, j.s, limitar(j.d - e, -limite, limite), mira); j.x = q.x; j.z = q.z; }
          o.sacude = fuerte ? 0.5 : 0;
        }
      } else if (Math.abs(ds) < 3.5 && Math.abs(dd) < an + 1.5 && j.v > 20 && !o.cerca && !o.agente && Math.abs(j.v - (o.sentido || 1) * o.v) > 7) { o.cerca = true; j.casis++; casiYa = true; ev('casi'); }
      else if (Math.abs(ds) > 12) o.cerca = false;
    }
  }
  const angDist = ds => (p.cerrada ? (ds > p.largo / 2 ? ds - p.largo : ds < -p.largo / 2 ? ds + p.largo : ds) : ds);

  /* ---- el pique: la salida y los cambios en su punto ---- */
  const vMarcha = (g, vm) => vm * [0, 0.26, 0.42, 0.58, 0.73, 0.87, 1.02][g], par = q => limitar(1.05 - ((q - 0.78) / 0.62) ** 2, 0.12, 1.05);
  function piqueUno(o, dt, vm, ac, cambia, nitro) {
    o.rpm = o.v / vMarcha(o.marcha, vm);
    if (cambia && o.marcha < 6) {
      const q = o.rpm; o.marcha++; o.corte = 0.12;
      if (o === j) { const [a, b] = verde[o.marcha - 1]; if (q >= a && q <= b) { j.perfectos = (j.perfectos || 0) + 1; j.v += 1.5; j.fresco = 0.7; ev('perfecto', j.perfectos); } else if (q > a - 0.07) { j.v -= 0.4; ev('bueno'); } else { j.v -= 1.6; ev('temprano'); } } else if (q >= 0.88) o.v += 0.9;
      o.rpm = o.v / vMarcha(o.marcha, vm);
    }
    if ((o.corte = (o.corte || 0) - dt) > 0) return;
    const tope = o.rpm >= 1; if (tope && o === j) { j.tope = (j.tope || 0) + dt; if (j.tope > 0.3 && !j.avisoTope) { j.avisoTope = 1; ev('tope'); } } else if (o === j) { j.tope = 0; j.avisoTope = 0; }
    o.v = tope ? o.v - 1.5 * dt : o.v + ac * 1.75 * par(o.rpm) / Math.pow(o.marcha, 0.55) * (nitro ? 1.7 : 1) * dt;
  }
  let cambiaAntes = false;
  function pasoPique(dt, c) {
    const cambia = !!c.cambio && !cambiaAntes; cambiaAntes = !!c.cambio;
    if (C.t < 0) { /* con el acelerador se sube la aguja: en lo verde al «¡ya!», salida perfecta */ j.previa = limitar((j.previa || 0) + (c.gas ? 0.75 : -0.9) * dt, 0, 1); j.rpm = j.previa; return; }
    if (!j.salio) { j.salio = true; const q = j.previa || 0; if (q > 0.62 && q < 0.86) { j.v = 7; j.perfectos = (j.perfectos || 0) + 1; ev('salida'); } else { j.v = q >= 0.86 ? 1 : 3; ev(q >= 0.86 ? 'patina' : 'temprano'); } rivales[0].v = 4 + 3 * nivel.ritmo; }
    /* el nitro tiene su momento: justo después de un cambio perfecto dura más; en primera o segunda solo patina */
    if (j.fresco > 0) j.fresco -= dt; if (c.nitro && !j.usoNitro && man.nitro >= 0.3) { j.usoNitro = (j.marcha < 3 ? 1.1 : j.fresco > 0 ? 2.9 : 2) + A.dura; j.nitros++; man.nitro = 0; ev(j.marcha < 3 ? 'patina' : 'nitro'); }
    if (j.usoNitro > 0) { j.usoNitro = Math.max(0.0001, j.usoNitro - dt); man.nitroT = j.usoNitro > 0.01 ? j.usoNitro : 0; }
    piqueUno(j, dt, A.vmax, A.acel, cambia, man.nitroT > 0);
    /* el rival guarda su nitro para cuando lo van dejando */
    const o = rivales[0]; if (!o.gasto && C.t > 2.5 && (j.prog - o.prog > 3 || C.t > 6)) o.gasto = C.t; o.nitroT = o.gasto && C.t - o.gasto < 2 ? 1 : 0;
    piqueUno(o, dt, vr * (0.93 + 0.07 * nivel.ritmo), 10.5 * nivel.ritmo, o.v / vMarcha(o.marcha, vr) > 0.9 + 0.05 * Math.sin(o.marcha * 5), o.nitroT > 0);
    for (const q of [j, o]) { q.s = Math.min(p.largo, q.s + q.v * dt); q.prog = q.s; poner(q); q.c = q.h; q.i = Math.round(q.s / p.paso); q.desliza = 0; q.cabecea = q.corte > 0 ? 0.02 : -0.03; }
  }

  function moverTrafico(dt) {
    for (const o of trafico) {
      if (o.golpe > 0) o.golpe -= dt; const v = o.golpe > 0 ? o.v * 0.25 : o.v;
      o.s += v * o.sentido * dt; if (p.cerrada) o.s = (o.s + p.largo) % p.largo; else if (o.s < 4) o.s = p.largo - 4; else if (o.s > p.largo - 4) o.s = 4;
      poner(o); if (o.sentido < 0) o.h += Math.PI;
    }
  }

  /* ---- un paso de la carrera ---- */
  function paso(dt, c = {}) {
    C.t += dt;
    if (j.inmune > 0) j.inmune -= dt;
    for (const o of cosas) if (o.tipo === 'dron') o.mov = Math.sin(C.t * 2 + o.fase) * 5;
    if (C.fase === 'cuenta') {
      const n = Math.ceil(-C.t); if (n < cuentaAntes && n > 0 && n <= 3) ev('cuenta', n); cuentaAntes = n;
      if (modo === 'pique') pasoPique(dt, c);
      for (const o of rivales) poner(o, o.alt); if (vuela) { enPista(p, j.s, j.d, mira); j.y = mira.y + j.alt; }
      if (C.t >= 0) { C.fase = 'carrera'; ev('ya'); if (vuela) { j.v = A.vmax * 0.6; for (const o of rivales) o.v = vr * 0.6; } else if (modo === 'huida') { j.v = 16; } }
    } else {
      const fin = C.fase === 'fin', ctl = fin ? { giro: limitar(j.d * 0.08 - angulo(j.h - enPista(p, j.s + 12, 0, mira).h) * -1.6, -1, 1), acel: 0.45, freno: j.v > 26 } : c;
      if (modo === 'pique') { if (!fin) pasoPique(dt, c); else for (const o of [j, rivales[0]]) { o.v = Math.max(0, o.v - 12 * dt); o.s = Math.min(p.largo, o.s + o.v * dt); poner(o); } }
      else { if (vuela) moverAire(dt, ctl); else moverTierra(dt, ctl); for (const o of rivales) moverRival(o, dt); }
      moverTrafico(dt);
      if (!fin) {
        if (modo !== 'pique') chocar();
        if (c.pits && nivel.pits && !j.pits && p.largo - j.s < 260 && j.vuelta < vueltas - 1) { j.pits = 1; j.pitT = 0; ev('pits'); }
        metasDelModo(dt);
      }
    }
    grabaT += dt; if (grabaT >= 1 / GRABA_HZ && C.t > -0.2 && C.grabado.datos.length < 200000) { grabaT -= 1 / GRABA_HZ; for (const o of [j, ...rivales]) C.grabado.datos.push(o.x, o.y, o.z, o.h, o.v, o.inclina || 0, o.eliminado ? 0 : man.nitroT > 0 && o === j ? 2 : 1); }
    return C;
  }
  function metasDelModo(dt) {
    for (const o of rivales) if (o.fin === null && !o.eliminado && o.prog >= total) o.fin = C.t;
    C.posicion = 1 + rivales.filter(o => !o.eliminado && !o.agente && (o.fin !== null || o.prog > j.prog)).length;
    const llego = j.prog >= total;
    if (modo === 'eliminacion') {
      C.elim -= dt; const vivos = rivales.filter(o => !o.eliminado);
      if (C.elim <= 0 && vivos.length) {
        const ult = vivos.reduce((a, b) => (b.prog < a.prog ? b : a));
        if (j.prog < ult.prog) return terminar(false, 'eliminado');
        ult.eliminado = true; ev('eliminado'); C.elim = nivel.cadaElim || 18; if (vivos.length === 1) { C.posicion = 1; return terminar(true, 'meta'); }
      }
      return;
    }
    if (modo === 'huida') {
      let d = 99; for (const o of rivales) d = Math.min(d, Math.hypot(o.x - j.x, o.z - j.z));
      /* de cerca, cada totazo y cada metro raspando el muro les regala la captura */
      const cae = j.golpes - (C.golpesVistos || 0); C.golpesVistos = j.golpes;
      C.captura = limitar(C.captura + (d < 14 ? cae * 0.1 : 0) + (d < 30 && (j.solo || j.roza > 0.3) ? 0.32 : d < 8 && j.v < velIA.v[j.i] * 0.62 ? (j.inmune > 0 ? 0.08 : 0.3) : d < 8 ? 0.032 : -0.12) * dt, 0, 1); C.cerca = d;
      if (C.captura >= 1) return terminar(false, 'multa');
    }
    if (modo === 'crono' && C.t > metas[0]) return terminar(false, 'tiempo');
    if (modo === 'trafico' && C.t > C.ideal * 1.7 + 8) return terminar(false, 'tarde');
    if (!llego) { if (rivales.length && !['huida', 'eliminacion'].includes(modo) && rivales.every(o => o.fin !== null) && C.t > Math.max(...rivales.map(o => o.fin)) + 25) terminar(false, 'tarde'); return; }
    j.fin = C.t;
    if (j.combo > 60) { j.puntos += j.combo * (j.mult || 1); j.combo = 0; }
    if (modo === 'derrape') return terminar(j.puntos >= metas[0], j.puntos >= metas[0] ? 'meta' : 'puntos');
    if (modo === 'aros') return terminar((j.aros || 0) >= metas[0], (j.aros || 0) >= metas[0] ? 'meta' : 'aros');
    if (['crono', 'huida', 'trafico', 'esquivar'].includes(modo)) return terminar(true, 'meta');
    const necesita = modo === 'pique' || modo === 'duelo' ? 1 : nivel.puesto || 3;
    terminar(C.posicion <= necesita, C.posicion <= necesita ? 'meta' : 'puesto');
  }
  for (const o of [...rivales, ...trafico]) poner(o, o.alt || 0);
  return C;
}
