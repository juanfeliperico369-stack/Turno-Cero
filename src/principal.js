/* Turno Cero · src/principal.js — une todo: la partida, la vista, el tablero, el sonido y las pantallas. Aquí viven el reloj
   del juego, la carrera, la portada en movimiento, el garaje y la repetición; lo que se lee y se toca está en juego/pantallas.js. */
import { crearEstado } from './juego/estado.js';
import { edicion, crearNegocio } from './juego/negocio.js';
import { crearLengua, elegir } from './idiomas/indice.js';
import { VEHICULOS, cosa } from './juego/catalogo.js';
import { NIVELES, TEMPORADAS, nivel } from './juego/niveles.js';
import { JEFES, TINTES } from './juego/jefes.js';
import { crearTablero } from './juego/tablero.js';
import { crearPantallas } from './juego/pantallas.js';
import { crearCorrida } from './carrera/corrida.js';
import { crearPiloto } from './carrera/piloto.js';
import { enPista, angulo } from './carrera/pista.js';
import { crearVista, CAMARAS } from './carrera/vista.js';
import { crearSonido } from './sonido/sonido.js';

const $ = id => document.getElementById(id);
const lienzo = $('lienzo'), carga = $('carga');
const AYUDA = [0.35, 0.75, 1];
const espera = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));

const ed = edicion(), S = crearEstado({ edicion: ed });
const J = { S, ed, L: crearLengua(S.e.ajustes.idioma || elegir()), modo: 'nada', n: 0, C: null, fallo: null };
document.documentElement.lang = J.L.id;

function sinMotor() { carga.hidden = false; carga.textContent = J.L.t('sinMotor'); carga.style.cssText = 'font:700 18px/1.4 system-ui;padding:32px;text-align:center'; }
let V = null; try { V = crearVista(lienzo); } catch (e) { console.warn(e); sinMotor(); }
if (V) arrancar();

function arrancar() {
  V.fijarClases(VEHICULOS); V.fijarCalidad(S.e.ajustes.calidad); V.camara = S.e.ajustes.camara;
  J.calma = () => S.e.ajustes.calma ?? matchMedia('(prefers-reduced-motion: reduce)').matches; V.quietud = J.calma(); J.ponerLetra = () => document.documentElement.toggleAttribute('data-letra', S.e.ajustes.letra); J.ponerLetra(); J.ponerAyuda = () => { if (J.C && J.modo !== 'demo') J.C.ayuda = AYUDA[S.e.ajustes.ayuda]; };
  const sonido = J.sonido = crearSonido(); sonido.volumen(S.e.ajustes.sonido, S.e.ajustes.musica);
  for (const q of ['pointerup', 'keydown']) addEventListener(q, () => sonido.prender(), { passive: true });
  const T = J.T = crearTablero($('hud'), { alPausar: pausar, alCamara: cambiarCamara, alPitar: pitar, ajustes: () => S.e.ajustes });
  J.V = V; J.negocio = crearNegocio(S, ed, { pintarCasa: n => P.casa(n) });
  let piloto = null, finT = 0, finDatos = 0, gana = null, graba = null, gasto = 0, rep = null, guardaLuz = null;

  const dato = (tipo, id = S.e.equipo[tipo]) => (id ? cosa(tipo + '.' + id)?.dato : null);
  J.tinta = () => dato('tinta') || 0;
  J.temporada = t => { const [a, b] = TINTES[t]; const s = document.documentElement.style; s.setProperty('--a', a); s.setProperty('--b', b); J.tintes = TINTES[t]; };
  J.equipoJefe = L => (L.jefe ? JEFES[L.jefe] : null);
  J.corridaDe = n => { const L = nivel(n), auto = S.vehiculoPara(L); return crearCorrida({ nivel: L, auto, mejoras: S.mejorasDe(auto.id), ayuda: AYUDA[S.e.ajustes.ayuda] }); };

  const vibra = p => { if (S.e.ajustes.vibra) navigator.vibrate?.(p); };
  function pitar() { sonido.pito(dato('pito') || 1); }
  function cambiarCamara() { V.camara = S.e.ajustes.camara = (V.camara + 1) % CAMARAS.length; S.guardar(); P.aviso(J.L.t('c_' + CAMARAS[V.camara])); }
  async function pantallaViva(si) { try { if (si) guardaLuz = await navigator.wakeLock?.request('screen'); else { await guardaLuz?.release(); guardaLuz = null; } } catch { /* no todos los aparatos dejan */ } }

  /* ---- la portada: el piloto corre detrás del título ---- */
  J.portada = () => {
    if (J.modo !== 'demo') {
      const paso = Math.min(100, S.e.paso), lista = NIVELES.filter(q => q.temporada === nivel(paso).temporada && !['aros', 'pique', 'esquivar'].includes(q.modo)), L = lista[Math.floor(Math.random() * lista.length)];
      J.C = crearCorrida({ nivel: L, auto: cosa('vehiculo.' + L.presta), ayuda: 1, semilla: 'portada-' + L.n }); piloto = crearPiloto({ habilidad: 0.8 });
      V.montar(J.C, { equipo: S.e.equipo, estilo: J.tinta(), jefe: J.equipoJefe(L) });
      for (let i = 0; i < 420; i++) J.C.paso(1 / 60, piloto(J.C)); J.C.eventos.length = 0; J.modo = 'demo';
    }
    T.ocultar(); sonido.apagar(); sonido.bajar(false); sonido.sintonizar(TEMPORADAS[nivel(Math.min(100, S.e.paso)).temporada].emisora);
  };
  J.quieto = () => { J.modo = 'nada'; T.ocultar(); sonido.apagar(); };

  /* ---- la carrera ---- */
  J.correr = async n => {
    const L = nivel(n); J.modo = 'nada'; J.n = n; P.limpiar(); carga.textContent = J.L.t('cargando'); carga.hidden = false; await espera();
    const C = J.C = J.corridaDe(n), eq = S.e.equipo;
    const listo = V.montar(C, { equipo: eq, estilo: J.tinta(), jefe: J.equipoJefe(L), fantasma: L.modo === 'crono' ? S.e.fantasmas[n] : null }).compila; V.fijarEstela(eq.estela, dato('estela')); V.camara = S.e.ajustes.camara;
    C.modoPique = L.modo === 'pique'; T.armar(J.L, C, { voz: dato('voz') || 0, marco: dato('marco') || 0 });
    sonido.sintonizar(TEMPORADAS[L.temporada].emisora); sonido.tension(false); sonido.bajar(false); sonido.arrancar(C.auto.clase);
    finT = 0; finDatos = 0; gana = null; graba = L.modo === 'crono' ? [] : null; T.consejo(consejoDe(L)); pantallaViva(true); await listo; J.modo = 'carrera'; await espera(); carga.hidden = true; antes = performance.now();
  };
  function consejoDe(L) {
    const k = T.teclas || matchMedia('(hover:hover) and (pointer:fine)').matches ? 'k' : '', t = J.L.t;
    if (L.modo === 'pique') return t('tp'); if (cosa('vehiculo.' + L.presta).clase === 'avion') return L.n <= 74 ? t('tv') : null;
    if (L.n === 1) return t('t1' + k); if (L.n === 2) return t('t2' + k); if (L.n === 4) return t('t3' + k); if (L.n === 5) return k ? null : t('t4'); if (L.modo === 'derrape' && L.n < 30) return t('t2' + k); return null;
  }
  const GRITO = { choque: 1, toque: 1, nitro: 1, casi: 1, aro: 1, caballito: 1 }, SUENA = { salida: 'perfecto', bueno: 'toca', aroPerdido: 'temprano', caida: 'choque', patina: 'temprano', tope: 'temprano', llantas: 'premio', caballito: 'casi' };
  function eventos(C) {
    for (const { tipo, dato: d } of C.eventos) {
      V.evento(tipo === 'caida' ? 'choque' : tipo === 'salida' ? 'perfecto' : tipo, d); if (tipo !== 'pits' && tipo !== 'box') sonido.efecto(SUENA[tipo] || tipo);
      if (tipo === 'cuenta') T.gritar(String(d)); else if (tipo === 'ya') T.gritar(J.L.t('ya')); else if (tipo === 'combo') T.gritar('+' + d, true); else if (tipo === 'vuelta') T.gritar(J.L.t('vuelta') + ' ' + (d + 1), true); else if (tipo === 'perfecto' || tipo === 'salida') T.gritar('★'); else if (tipo === 'pits') T.gritar(J.L.t('pits'), true); else if (GRITO[tipo]) T.gritar(T.onoma(tipo), tipo !== 'choque' && tipo !== 'nitro');
      if (tipo === 'choque' || tipo === 'caida') vibra(60); else if (tipo === 'toque') vibra(20);
    }
    C.eventos.length = 0;
  }
  function mover(C, dt, c) { const n = Math.max(1, Math.ceil(dt * 60 - 0.05)); for (let i = 0; i < n; i++) C.paso(dt / n, c); }
  function cuadroCarrera(dt) {
    const C = J.C, j = C.jugador, c = T.leer(dt), corre = C.fase !== 'fin';
    if (corre || finT < 5) mover(C, dt, c); C.frena = corre && (c.freno || c.derrape); eventos(C);
    if (graba && C.t > 0 && corre) while (graba.length / 4 <= C.t * 5 && graba.length < 5996) graba.push(Math.round(j.x * 10), Math.round(j.y * 10), Math.round(j.z * 10), Math.round(j.h * 1000));
    if (C.t > 6.5 || !corre) T.consejo(null);
    if (corre) { sonido.tension(j.prog > C.total * 0.75); T.pintar(dt); }
    sonido.rodar({ v: j.v, vmax: C.auto.vmax / 3.6, gas: c.freno ? 0 : 1, derrapa: Math.max(0, Math.abs(j.desliza || 0) - 0.1), nitro: C.manejo.nitroT > 0, rpm: C.modoPique ? Math.min(1.05, j.rpm || 0) : null, tierra: !!C.p.tierra });
    V.cuadro(dt, { giro: c.giro }); if (V.tumbo()) { sonido.efecto('toca'); vibra(12); }
    if (!corre) {
      if (!finT) { gana = C.gano ? S.ganar(J.n, C.resultado) : null; J.fallos = C.gano ? 0 : S.perder(J.n); if (graba && gana && (gana.primera || gana.marca)) { S.e.fantasmas[J.n] = graba; S.guardar(); } T.mostrar(false); pantallaViva(false); }
      finT += dt; if (finT > 1.7 && !finDatos) { finDatos = C.grabado.datos.length; sonido.apagar(); sonido.bajar(true); P.resultado(J.n, C.resultado, gana, J.fallos); J.modo = 'fin'; }
    }
  }
  function pausar() { if (J.modo !== 'carrera' || J.C.fase === 'fin') return; J.modo = 'pausa'; T.mostrar(false); sonido.apagar(); sonido.bajar(true); P.pausa(); }
  J.seguir = () => { P.limpiar(); T.mostrar(true); sonido.bajar(false); sonido.arrancar(J.C.auto.clase); antes = performance.now(); J.modo = 'carrera'; };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); }); addEventListener('blur', pausar);
  let avisoFalla = false; S.alCambiar(() => { if (S.falla && !avisoFalla) { avisoFalla = true; J.P.aviso(J.L.t('noGuarda'), 6000); } else if (!S.falla) avisoFalla = false; });

  /* ---- la repetición: se mira desde el aire y se mueve con la mano ---- */
  J.repetir = () => { const C = J.C; C.grabado.datos.length = finDatos; V.abrirGrabado(); rep = J.rep = { t: 0, vel: 1, corre: true, max: finDatos / (C.grabado.n * 7) / C.grabado.hz - 0.1, pixel: false }; J.modo = 'repite'; };
  J.pixel = q => { rep.pixel = q; lienzo.classList.toggle('pixel', q); V.medir(); if (q) V.R.setPixelRatio(0.3); };
  J.finRepetir = () => { J.pixel(false); J.modo = 'fin'; };
  const dedos = new Map(); let largo0 = 0;
  lienzo.addEventListener('contextmenu', e => e.preventDefault());
  lienzo.addEventListener('pointerdown', e => { if (J.modo !== 'repite' && J.modo !== 'garaje') return; dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); lienzo.setPointerCapture(e.pointerId); largo0 = 0; });
  lienzo.addEventListener('pointermove', e => {
    const d = dedos.get(e.pointerId); if (!d) return; const dx = e.clientX - d.x, dy = e.clientY - d.y; d.x = e.clientX; d.y = e.clientY;
    if (J.modo === 'garaje') return V.girarGaraje(dx); if (J.modo !== 'repite') return;
    if (dedos.size === 1) { e.buttons & 2 ? V.moverGrabado.mueve(-dx, dy) : V.moverGrabado.orbita(dx, dy); return; }
    const [a, b] = [...dedos.values()], l = Math.hypot(a.x - b.x, a.y - b.y); if (largo0) V.moverGrabado.zoom(largo0 / Math.max(1, l)); largo0 = l; V.moverGrabado.mueve(-dx / 2, dy / 2);
  });
  for (const q of ['pointerup', 'pointercancel']) lienzo.addEventListener(q, e => { dedos.delete(e.pointerId); largo0 = 0; });
  lienzo.addEventListener('wheel', e => { if (J.modo === 'repite') V.moverGrabado.zoom(Math.exp(e.deltaY * 0.001)); }, { passive: true });

  /* ---- el garaje ---- */
  J.garaje = (id, equipo) => { V.garaje(id, equipo, J.tintaVista ?? J.tinta()); J.modo = 'garaje'; T.ocultar(); };

  /* ---- el reloj ---- */
  let antes = performance.now(); const P = J.P = crearPantallas($('pantalla'), J);
  function cuadro(ahora) {
    requestAnimationFrame(cuadro); const dt = Math.min(0.1, Math.max(0.001, (ahora - antes) / 1000)); antes = ahora;
    try {
      if (J.modo === 'carrera') cuadroCarrera(dt);
      else if (J.modo === 'demo') { mover(J.C, dt, piloto(J.C)); J.C.eventos.length = 0; V.cuadro(dt, { demo: true }); if (J.C.fase === 'fin' && (gasto += dt) > 4) { gasto = 0; J.modo = 'nada'; J.portada(); } }
      else if (J.modo === 'fin') { if ((finT += dt) < 6) mover(J.C, dt, {}); J.C.eventos.length = 0; V.cuadro(dt); }
      else if (J.modo === 'repite') { if (rep.corre) { rep.t += dt * rep.vel; if (rep.t >= rep.max) { rep.t = rep.max; rep.corre = false; P.repPinta(); } } V.cuadroGrabado(dt * (rep.corre ? rep.vel : 0), rep.t); P.repTiempo(rep.t / rep.max); }
      else if (J.modo === 'garaje') V.cuadroGaraje(dt, { arriba: innerWidth > innerHeight ? 0.5 : 0.65, lado: innerWidth > innerHeight ? Math.min(0.46, 480 / innerWidth) / 2 : 0, fondos: J.tintes });
      else V.quieto();
      if (J.modo !== 'carrera') P.control();
    } catch (e) { if (!J.fallo) { J.fallo = e.message; console.error(e); } }
  }
  /* solo para mirar desde las pruebas: nada se mueve por aquí */
  const desvio = (C, j) => { const m = enPista(C.p, j.s + 8 + j.v * 0.55, 0, {}); return angulo(Math.atan2(m.x - j.x, m.z - j.z) - j.h); };
  window.TURNO_CERO = { estado: () => { const C = J.C, j = C?.jugador; return { modo: J.modo, pantalla: P.actual, noche: J.n, fallo: J.fallo, ms: V.ms, dibujos: V.info().calls, triangulos: V.info().triangles, paso: S.e.paso, lucas: S.e.lucas, carrera: C && { fase: C.fase, t: C.t, v: j.v, s: j.s, d: j.d, desvio: C.nivel.modo === 'pique' ? 0 : desvio(C, j), golpes: j.golpes, posicion: C.posicion, prog: j.prog / C.total, rpm: j.rpm, nitro: C.manejo.nitro, resultado: C.resultado } }; } };
  J.temporada(nivel(Math.min(100, S.e.paso)).temporada); document.fonts?.ready.finally(() => { P.portada(); carga.hidden = true; if (S.danada) P.aviso(J.L.t('danada'), 7000); else if (S.falla) P.aviso(J.L.t('noGuarda'), 6000); }); requestAnimationFrame(cuadro);
  /* la web armada se guarda para jugar sin internet y se puede instalar */
  if (globalThis.TC_VERSION && ed.id === 'web' && !globalThis.TC_SOLO && location.protocol === 'https:') navigator.serviceWorker?.register('sw.js').catch(() => {});
}
