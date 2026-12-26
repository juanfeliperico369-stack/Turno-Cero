/* Turno Cero · src/principal.js — une las piezas: la partida, la lengua, la escena, el tablero, el sonido y las pantallas.
   Un solo ciclo: portada (con un piloto corriendo detrás) → viñetas → antes de correr → carrera → resultado → siguiente noche. */
import { crearVista } from './carrera/vista.js';
import { crearCorrida } from './carrera/corrida.js';
import { crearPiloto } from './carrera/piloto.js';
import { crearEstado } from './juego/estado.js';
import { crearNegocio, edicion } from './juego/negocio.js';
import { crearTablero } from './juego/tablero.js';
import { crearPantallas } from './juego/pantallas.js';
import { JEFES } from './juego/jefes.js';
import { VEHICULOS, vehiculo, cosa } from './juego/catalogo.js';
import { NIVELES, TEMPORADAS, nivel } from './juego/niveles.js';
import { crearLengua, elegir } from './idiomas/indice.js';
import { crearSonido } from './sonido/sonido.js';

const $ = id => document.getElementById(id), AYUDA = [0.15, 0.35, 0.55], PASO = 1 / 60;
const ed = edicion(), S = crearEstado({ edicion: ed }), sonido = crearSonido(); let L = crearLengua(S.e.ajustes.idioma || elegir());
let V = null, P = null, T = null, N = null;
/* que: 'demo' (portada), 'garaje', 'carrera', 'rep' (repetición) o 'nada' (la pantalla tapa todo) */
let que = 'nada', C = null, bot = null, sobra = 0, pausa = false, finT = 0, tocaFin = false, fantasma = [], fantT = 0, derrT = 0, intento = 0, antes = 0;
const rep = { t: 0, vel: 1, corre: true, fin: 0 };

const dato = (tipo, q = S.e.equipo) => (q[tipo] ? cosa(tipo + '.' + q[tipo])?.dato : null), estilo = q => dato('tinta', q) || 0;
const vibra = p => { if (S.e.ajustes.vibra) try { navigator.vibrate?.(p); } catch { /* sin vibración */ } };
const deTemporada = i => JEFES[TEMPORADAS[i].jefe];
function volumen() { sonido.volumen(S.e.ajustes.sonido, S.e.ajustes.musica); }
function lengua(id) { S.e.ajustes.idioma = id; S.guardar(); L = crearLengua(id); document.documentElement.lang = id; }

/* ---- detrás de la portada: un piloto corre la noche que sigue ---- */
function demo() {
  sonido.apagar(); T.ocultar(); const paso = Math.min(100, S.e.paso), n = [paso, 4, 11, 17, 47][intento++ % 5], q = NIVELES[n - 1].modo === 'pique' ? nivel(4) : nivel(n), a = S.vehiculoPara(q);
  C = crearCorrida({ nivel: q, auto: a, ayuda: 1 }); bot = crearPiloto({ habilidad: 0.8 }); V.montar(C, { equipo: S.e.equipo, estilo: estilo(), jefe: q.jefe ? JEFES[q.jefe] : null }); V.camara = 0; que = 'demo'; sobra = 0;
}
/* ---- correr una noche ---- */
function correr(n) {
  const q = nivel(n), a = S.vehiculoPara(q), jefe = q.jefe || q.modo === 'duelo' ? deTemporada(q.temporada) : null, g = q.modo === 'crono' ? S.e.fantasmas[n] : null;
  C = crearCorrida({ nivel: q, auto: a, mejoras: S.mejorasDe(a.id), ayuda: AYUDA[S.e.ajustes.ayuda] }); C.modoPique = q.modo === 'pique'; bot = null; sobra = 0; pausa = false; finT = 0; tocaFin = false; fantasma = []; fantT = 0;
  V.fijarCalidad(S.e.ajustes.calidad); V.montar(C, { equipo: S.e.equipo, estilo: estilo(), jefe, fantasma: g || null }); V.fijarEstela(S.e.equipo.estela || null, dato('estela')); V.camara = S.e.ajustes.camara; T.armar(L, C, { voz: dato('voz') || 0, marco: dato('marco') || 0 }); P.limpiar(); que = 'carrera';
  sonido.sintonizar(S.e.ajustes.emisora || TEMPORADAS[q.temporada].emisora); sonido.arrancar(a.clase); sonido.tension(false); consejos(0);
}
function consejos(t) {
  const q = C.nivel, av = C.auto.clase === 'avion', k = T.teclas ? 'k' : ''; let s = '';
  if (q.modo === 'pique') { if (q.n <= 14 && C.t < 0.5) s = L.t('tp'); } else if (av) { if (q.n <= 72 && t < 7) s = L.t('tv'); }
  else if (q.n <= 2 && t < 22) s = t < 6 ? L.t('t1' + k) : t < 12 ? L.t('t2' + k) : t < 18 ? L.t('t3' + k) : L.t('t4'); else if (t < 3) s = L.t('o_' + clave(q), { n: meta(q) });
  if (s !== consejos.s) { consejos.s = s; T.consejo(s); }
}
const puestoPide = q => q.puesto || 3;
const clave = q => (q.modo === 'carrera' && puestoPide(q) === 1 ? 'gana' : q.modo);
/** El número que va en el objetivo de cada modo. */
function meta(q, K = C) { return q.modo === 'carrera' ? puestoPide(q) : q.modo === 'eliminacion' ? q.cadaElim || 18 : q.modo === 'crono' ? T.reloj(K.metas[0]) : K.metas ? K.metas[0] : ''; }
function eventos() {
  for (const { tipo, dato: d } of C.eventos.splice(0)) {
    if (que === 'demo') { V.evento(tipo, d); continue; }
    V.evento(tipo, d); sonido.efecto({ salida: 'perfecto', bueno: 'toque', caballito: 'casi', caida: 'choque', patina: 'temprano', tope: 'temprano', llantas: 'premio', box: 'abre', pits: 'abre' }[tipo] || tipo);
    if (tipo === 'cuenta') T.gritar(String(d)); else if (tipo === 'ya') T.gritar(L.t('ya')); else if (tipo === 'vuelta') T.gritar(L.t('vuelta') + ' ' + (d + 1), true); else if (tipo === 'combo') T.gritar('+' + d, true); else if (tipo === 'perfecto' || tipo === 'salida') T.gritar('✓✓', true); else if (tipo === 'eliminado') T.gritar('✗', true);
    else T.gritar(T.onoma(tipo === 'caida' ? 'choque' : tipo), tipo === 'toque');
    if (tipo === 'choque' || tipo === 'caida') vibra(70); else if (tipo === 'toque') vibra(20); else if (tipo === 'nitro') vibra([15, 30, 40]);
  }
}
function avanzar(dt) {
  const c = que === 'demo' ? bot(C) : T.leer(dt); C.frena = !!(c.freno || c.derrape); sobra = Math.min(0.1, sobra + dt); const antesT = C.t;
  while (sobra >= PASO) { C.paso(PASO, c); sobra -= PASO; } eventos(); V.cuadro(dt, { giro: c.giro || 0, demo: que === 'demo' ? 'panoramica' : false }); return antesT;
}
function cuadroCarrera(dt) {
  avanzar(dt); const j = C.jugador, q = C.nivel; T.pintar(dt); consejos(Math.max(0, C.t));
  if (C.t > 0 && C.fase === 'carrera' && q.modo === 'crono' && (fantT -= dt) <= 0) { fantT += 0.2; if (fantasma.length < 5600) fantasma.push(Math.round(j.x * 10), Math.round(j.y * 10), Math.round(j.z * 10), Math.round(j.h * 1000)); }
  const der = Math.abs(j.desliza || 0); derrT = der > 0.2 && j.v > 12 ? derrT + dt : 0; if (derrT > 0.35 && derrT - dt <= 0.35) T.gritar(T.onoma('derrape'));
  sonido.rodar({ v: j.v, vmax: C.auto.vmax / 3.6, gas: C.frena ? 0.3 : 1, derrapa: C.auto.clase === 'avion' ? 0 : der, nitro: C.manejo.nitroT > 0, rpm: q.modo === 'pique' ? 0.3 + 0.7 * (j.rpm || 0) : null, tierra: !!C.p.tierra }); sonido.tension((j.prog || 0) / C.total > 0.8);
  if (C.fase === 'fin') { finT += dt; if (finT > 0.4) T.mostrar(false); if (finT > (C.gano ? 2.4 : 1.5) && !tocaFin) { tocaFin = true; terminar(); } }
}
function terminar() {
  const n = C.nivel.n, r = C.resultado, aj = S.e.ajustes; sonido.apagar(); T.ocultar();
  if (V.apurada && aj.calidad > 0) { aj.calidad--; V.fijarCalidad(aj.calidad); }   /* ya bajó la nitidez y aun así no llega a 30 cuadros: la que sigue va con menos detalle */
  if (r.gano) { const a = S.e.niveles[n]?.t; if (C.nivel.modo === 'crono' && (!a || r.t < a)) S.e.fantasmas[n] = fantasma; P.resultado(C, S.ganar(n, r)); } else P.resultado(C, null, S.perder(n));
}
function parar() { if (que !== 'carrera' || C.fase === 'fin' || pausa) return; pausa = true; T.mostrar(false); sonido.apagar(); sonido.bajar(true); P.pausa(); }
/* ---- la repetición: la carrera entera, desde donde se quiera ---- */
function repetir() { que = 'rep'; const D = C.grabado; Object.assign(rep, { t: 0, vel: 1, corre: true, fin: Math.max(0.1, D.datos.length / (D.n * 7) / D.hz - 0.1) }); V.abrirGrabado(); P.repeticion(rep); }
const G = new Map(); const lz = $('lienzo');
lz.addEventListener('pointerdown', e => { if (que === 'rep' || que === 'garaje') { G.set(e.pointerId, { x: e.clientX, y: e.clientY }); lz.setPointerCapture(e.pointerId); } });
lz.addEventListener('pointermove', e => { const a = G.get(e.pointerId); if (!a) return; const dx = e.clientX - a.x, dy = e.clientY - a.y; if (que === 'garaje') V.girarGaraje(dx); else if (que === 'rep') { if (G.size > 1) { const o = [...G].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(a.x - o.x, a.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y); V.moverGrabado.zoom(d0 / Math.max(20, d1)); V.moverGrabado.mueve(-dx / 2, dy / 2); } else V.moverGrabado.orbita(dx, dy); } a.x = e.clientX; a.y = e.clientY; });
for (const k of ['pointerup', 'pointercancel']) lz.addEventListener(k, e => G.delete(e.pointerId)); lz.addEventListener('wheel', e => { if (que === 'rep') V.moverGrabado.zoom(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: true });

function cuadro(ahora) {
  requestAnimationFrame(cuadro); const dt = Math.min(0.1, Math.max(0.001, (ahora - antes) / 1000)); antes = ahora; if (document.hidden || que === 'nada') return;
  if (que === 'garaje') V.cuadroGaraje(dt, P.fondoGaraje()); else if (que === 'demo') { avanzar(dt); if (C.fase === 'fin' && (finT += dt) > 5) { finT = 0; demo(); } } else if (que === 'rep') { if (rep.corre) rep.t = (rep.t + dt * rep.vel) % rep.fin; V.cuadroGrabado(rep.corre ? dt * rep.vel : 0.0001, rep.t); P.pintarRep(rep); } else if (!pausa) cuadroCarrera(dt);
}

const J = {
  S, ed, sonido, get L() { return L; }, get N() { return N; }, get C() { return C; }, lengua, volumen, correr, clave, meta, dato, estilo, deTemporada, repetir, vibra, parar,
  portada() { if (que !== 'demo') { finT = 0; demo(); } sonido.sintonizar(S.e.ajustes.emisora || 'pirata'); sonido.bajar(false); }, tapar() { que = 'nada'; sonido.apagar(); },
  garaje(id, eq) { que = 'garaje'; V.garaje(id, eq, estilo(eq)); }, metasDe: q => crearCorrida({ nivel: q, auto: S.vehiculoPara(q) }).metas,
  seguir() { pausa = false; sobra = 0; T.mostrar(true); sonido.bajar(false); sonido.arrancar(C.auto.clase); P.limpiar(); }, dejar() { pausa = false; que = 'nada'; T.ocultar(); sonido.bajar(false); }, volverAlFin() { que = 'carrera'; }, vista: () => V,
};
function arrancar() {
  try { V = crearVista(lz); } catch (e) { console.error(e); $('carga').textContent = L.t('sinMotor'); return; }
  V.fijarClases(VEHICULOS); V.fijarCalidad(S.e.ajustes.calidad); document.documentElement.lang = L.id;
  T = crearTablero($('hud'), { alPausar: parar, alCamara() { V.camara = (V.camara + 1) % 4; S.e.ajustes.camara = V.camara; S.guardar(); T.gritar(L.t('c_' + V.CAMARAS[V.camara]), true); }, alPitar() { sonido.pito(dato('pito') || 1); }, ajustes: () => S.e.ajustes });
  P = crearPantallas($('pantalla'), J); N = crearNegocio(S, ed, { pintarCasa: P.anuncioCasa });
  for (const k of ['pointerdown', 'keydown']) addEventListener(k, () => { sonido.prender(); volumen(); }, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) parar(); });
  $('carga').hidden = true; P.portada(); requestAnimationFrame(t => { antes = t; cuadro(t); });
  globalThis.TURNO_CERO = { S, J, P, get que() { return que; }, get C() { return C; }, get V() { return V; }, vehiculo };   /* para las pruebas */
}
arrancar();
