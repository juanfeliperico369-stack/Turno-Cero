/* Turno Cero · src/juego/pantallas.js — todo lo que se lee y se toca fuera de la carrera: portada, historia, antes de correr,
   resultado, las noches, garaje, tienda, ajustes, pausa, repetición y el anuncio de la casa. Los estilos: src/estilo.css. */
import { LICENCIAS } from './licencias.js';
import { NIVELES, TEMPORADAS, nivel } from './niveles.js';
import { VEHICULOS, COSMETICOS, TIPOS, MEJORAS, NIVEL_MEJORA, APOYOS, cosa, claveDe, vehiculo, costoMejora } from './catalogo.js';
import { TINTES } from './jefes.js';
import { nivelPiloto } from './estado.js';
import { CONFIG } from './configuracion.js';
import { vineta, partir, busto, VALLE } from './vineta.js';
import { logo } from './logo.js';
import { reloj } from './tablero.js';
import { IDIOMAS, crearLengua } from '../idiomas/indice.js';

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const estrellas = n => `<span class="est" role="img" aria-label="${n}/3">${[0, 1, 2].map(i => `<i class="${i < n ? 'si' : ''}" style="--i:${i}"></i>`).join('')}</span>`;
const nativo = () => !!globalThis.Capacitor?.isNativePlatform?.();

export function crearPantallas(el, J) {
  const { S, ed } = J, t = (k, d) => J.L.t(k, d); let hace = {}, volver = null, tAviso = 0, conTeclas = false; addEventListener('keydown', () => { conTeclas = true; }, true); addEventListener('pointerdown', () => { conTeclas = false; }, true);
  const P = { actual: '' }, num = n => Math.round(n).toLocaleString(J.L.id);

  /* cada pantalla dice qué hace cada botón (data-a) y a dónde lleva «atrás» */
  function pinta(id, html, acciones = {}, atras = null, clase = 'papel') {
    P.actual = id; hace = acciones; volver = atras; el.innerHTML = `<section class="pan ${clase}" id="${id}">${html}</section>`;
    if (conTeclas) el.querySelector('.fuerte')?.focus({ preventScroll: true });
  }
  P.limpiar = () => { P.actual = ''; hace = {}; volver = null; el.innerHTML = ''; };
  const toca = (a, v, b) => { const f = hace[a]; if (f) { J.sonido.efecto('toca'); f(v, b); } };
  el.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) toca(b.dataset.a, b.dataset.v, b); });
  el.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) hace[b.dataset.i]?.(b.value, b); });
  el.addEventListener('change', e => { const b = e.target.closest('[data-c]'); if (b) hace[b.dataset.c]?.(b.value, b); });
  const atras = () => { if (volver) { J.sonido.efecto('toca'); volver(); return true; } return false; };
  addEventListener('keydown', e => { if (e.code === 'Escape' && P.actual && !e.repeat && atras()) e.stopImmediatePropagation(); }, true);
  /* el botón «atrás» del teléfono: siempre hay un paso de más en la historia del navegador */
  try { history.replaceState({ tc: 0 }, ''); history.pushState({ tc: 1 }, ''); addEventListener('popstate', () => { if (P.actual === '' ? (dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape' })), true) : atras()) history.pushState({ tc: 1 }, ''); else history.back(); }); } catch { /* sin historia */ }
  /* el control en los menús: cruceta para moverse, A para tocar, B para volver */
  let padAntes = [];
  P.control = () => {
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null; if (!p) return; const B = p.buttons.map(q => q.pressed), nuevo = i => B[i] && !padAntes[i]; const bs = [...el.querySelectorAll('button:not(:disabled),a[href],input,select')], i = bs.indexOf(document.activeElement);
    if (nuevo(13) || nuevo(15)) bs[(i + 1) % bs.length]?.focus(); else if (nuevo(12) || nuevo(14)) bs[(i - 1 + bs.length) % bs.length]?.focus(); else if (nuevo(0)) document.activeElement?.click?.(); else if (nuevo(1)) atras(); padAntes = B;
  };
  P.aviso = (texto, dura = 2200) => { document.querySelector('.aviso')?.remove(); const a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); a.textContent = texto; document.body.append(a); clearTimeout(tAviso); tAviso = setTimeout(() => a.remove(), dura); };
  const cab = (titulo, extra = '') => `<header class="cab"><button data-a="volver" aria-label="${t('volver')}">◀</button><h2>${esc(titulo)}</h2>${extra}</header>`;
  const bolsa = () => `<span class="bolsa" aria-label="lucas">$ ${num(S.e.lucas)}</span>`;
  const color = n => J.temporada(nivel(Math.min(100, Math.max(1, n))).temporada);

  /* ---- la portada ---- */
  P.portada = () => {
    const n = Math.min(100, S.e.paso), hecho = S.e.paso > 100; color(n); J.portada();
    pinta('portada', `<div><h1>${logo()}</h1><p class="lema">${t('lema')}</p></div><nav class="menu">
      <button class="fuerte" data-a="jugar">${S.e.visto.prologo ? t('continuar') : t('jugar')}<small>${hecho ? t('completo') : t('noche', { n }) + ' · ' + esc(J.L.nivel(n).titulo)}</small></button>
      <button data-a="noches">${t('noches')}</button><button data-a="garaje">${t('garaje')}</button><button data-a="historia">${t('historia')}</button>
      ${globalThis.TC_SOLO ? '' : `<button data-a="mundo">${t('mundo')}</button>`}<button data-a="tienda">${ed.compras ? t('tienda') : t('apoyar')}</button><button data-a="ajustes">${t('ajustes')}</button></nav>`,
    { jugar: () => { if (!S.e.visto.prologo) return P.prologo(); hecho ? P.noches() : P.noche(n); }, noches: P.noches, garaje: () => P.garaje(P.portada), historia: P.historia, mundo: () => { location.href = 'mundo.html'; }, tienda: () => P.tienda(P.portada), ajustes: () => P.ajustes(P.portada) }, null, '');
  };

  /* ---- leer viñetas: una por toque ---- */
  const quien = v => J.L.voz(v).replace('{yo}', S.e.apodo), traje = () => cosa('traje.' + S.e.equipo.traje)?.dato || null;
  const cuadros = lineas => lineas.map((l, i) => { const q = partir(l); return vineta(q, i, { nombre: quien(q.v), apodo: S.e.apodo, ropa: traje() }); }).join('');
  function leer(cabeza, lineas, fin, { boton = 'seguir', atras: a = null } = {}) {
    J.quieto(); let ve = 0; const mas = () => { const l = el.querySelectorAll('.vin'); if (ve >= l.length) return fin(); l[ve].classList.add('ver'); if (ve) l[ve].scrollIntoView({ behavior: 'smooth', block: 'end' }); J.sonido.efecto('vineta'); ve++; if (ve >= l.length) { el.querySelector('.fuerte').textContent = t(boton); el.querySelector('[data-a=salta]')?.remove(); } };
    pinta('historia', `<div class="rol" data-a="mas"><div class="lectura">${cabeza}${cuadros(lineas)}</div></div><div class="pie"><button data-a="salta">${t('saltar')}</button><button class="fuerte" data-a="mas">${t('seguir')}</button></div>`, { mas, salta: fin }, a); requestAnimationFrame(() => { if (P.actual === 'historia' && !ve) mas(); });
  }
  P.leer = leer;
  const tempo = i => `<div class="tempo"><p>${t('temporada', { n: i + 1 })}</p><h2>${esc(J.L.temporada(i))}</h2></div>`;
  P.prologo = () => { color(1); leer('', J.L.prologo(), () => { S.e.visto.prologo = 1; S.guardar(); P.noche(1); }, { atras: P.portada }); };
  P.epilogo = () => { color(100); leer('', J.L.epilogo(), () => { S.e.visto.epilogo = 1; S.guardar(); const f = 300 - S.estrellas(); const seg = Math.round(NIVELES.reduce((a, L) => a + (S.e.niveles[L.n]?.t || 0), 0));
    pinta('completo', `<div class="amanece"><i class="sol"></i>${VALLE}<h1>${logo()}</h1><div class="dos"><div>${busto('A', '', null)}</div><div>${busto('C', '', traje())}</div></div></div><div class="rol"><div class="lectura"><div class="caja gran"><h3>${t('completo')}</h3><p>${f > 0 ? t('completoTxt', { n: f }) : t('todoYa')}</p></div><div class="ficha"><div><small>★</small><b>${S.estrellas()}/300</b></div><div><small>${t('tiempo')}</small><b>${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}</b></div></div><p class="nota centro">${TEMPORADAS.map((_, k) => J.L.temporada(k)).join(' · ')}</p></div></div><div class="pie"><button class="fuerte" data-a="si">${t('listo')}</button></div>`, { si: P.portada }, P.portada); }); };

  /* ---- una noche: la apertura de su temporada si toca, lo que se dicen y la ficha ---- */
  P.noche = n => { const L = nivel(n); color(n); if (L.q === 0 && !S.e.visto['t' + L.temporada]) return leer(tempo(L.temporada), J.L.apertura(L.temporada), () => { S.e.visto['t' + L.temporada] = 1; S.guardar(); P.previa(n); }, { atras: P.portada }); P.previa(n); };
  function objetivo(L, C) {
    const m = L.modo; if (m === 'carrera') return (L.puesto || 3) === 1 ? t('o_gana') : t('o_carrera', { n: L.puesto || 3 });
    return t('o_' + m, { n: m === 'crono' ? reloj(C.metas[0]) : m === 'eliminacion' ? L.cadaElim || 18 : m === 'derrape' || m === 'aros' ? num(C.metas[0]) : '' });
  }
  P.previa = n => {
    color(n); const L = nivel(n), C = J.corridaDe(n), N = J.L.nivel(n), v = C.auto, q = S.e.niveles[n], mio = S.tiene('vehiculo.' + v.id) && S.e.vehiculo === v.id;
    J.quieto(); pinta('previa', `${cab(t('noche', { n }))}<div class="rol"><div class="lectura"><h2 class="gordo">${esc(N.titulo)}</h2>${cuadros(N.antes).replaceAll('class="vin ', 'class="vin ver ')}
      <div class="ficha"><div class="osc an"><small>${t('m_' + L.modo)}</small><b>${esc(objetivo(L, C))}</b></div>
      <div><small>${mio ? esc(J.L.tipo('vehiculo')) : t('presta')}</small><b>${esc(J.L.cosa('vehiculo.' + v.id))}</b></div><button data-a="garaje"><b>${t('garaje')}</b><small>${t('usar')}</small></button>
      <div class="${q ? '' : 'an'}"><small>${t('premio')} · ${esc(J.L.tipo(L.premio.split('.')[0]))}</small><b>${esc(J.L.cosa(L.premio))} ${q ? '✓' : ''}</b></div>${q ? `<div>${estrellas(q.e)}${q.t && L.modo === 'crono' ? `<small> ${reloj(q.t)}</small>` : ''}</div>` : ''}</div></div></div>
      <div class="pie"><button class="fuerte" data-a="correr">${t('correr')}</button></div>`, { volver: P.portada, correr: () => J.correr(n), garaje: () => P.garaje(() => P.previa(n), cosa('vehiculo.' + L.presta).clase) }, P.portada);
  };

  /* ---- el resultado ---- */
  P.resultado = (n, r, g, fallos) => {
    const L = nivel(n), N = J.L.nivel(n), m = L.modo, cifra = (k, v) => `<span>${t(k)} <b>${v}</b></span>`; J.sonido.efecto(g ? 'lucas' : 'vineta'); if (g?.premios.length) setTimeout(() => J.sonido.efecto('premio'), 700);
    const cif = [cifra('tiempo', reloj(r.t)), ['carrera', 'duelo', 'eliminacion', 'pique'].includes(m) ? cifra('puesto', r.posicion) : '', r.puntos ? cifra('puntos', num(r.puntos)) : '', m === 'aros' ? cifra('aros', r.aros) : '', m !== 'pique' ? cifra('golpes', r.golpes) : ''].join('');
    const arriba = g ? `<h2>${t('gano')}</h2>${estrellas(r.estrellas)}` : `<h2>${t('perdio')}</h2><p><b>${t('p_' + r.motivo, { n: r.posicion })}</b></p>`;
    const premios = g ? g.premios.map(k => { const S0 = NIVELES[n - 1].premio === k; return `<div class="gana"><span>${S0 ? t('ganaste') : t('estrellasPremio', { n: S.donde(k).estrellas })} · ${esc(J.L.tipo(k.split('.')[0]))}<br><b>${esc(J.L.cosa(k))}</b></span></div>`; }).join('') + `<div class="gana"><b>+$ ${num(g.lucas)}</b><span>+${g.xp} XP${g.sube ? ' · ' + t('subiste', { n: g.sube }) : ''}${g.marca ? ' · ' + t('recordNuevo') : ''}</span></div>` : '';
    const dice = g ? cuadros([N.gana]).replace('class="vin ', 'class="vin ver ') : '', saltar = !g && fallos >= 3 && n === S.e.paso ? `<button data-a="saltar">${t('saltarNivel')}</button><p class="nota" style="margin-top:6px">${t('saltarTxt')}</p>` : '';
    const otra = () => J.correr(n), sigue = async () => { if (g?.primera && J.negocio.hayAnuncio(n)) await J.negocio.anuncio(n); if (n === 100 && !S.e.visto.epilogo) return P.epilogo(); if (n >= 100) return P.noches(); P.noche(n + 1); };
    pinta('fin', `<div class="hoja papel">${arriba}<div class="cifras">${cif}</div>${premios}${dice}${saltar}<div class="fila"><button data-a="otra">${t('otra')}</button><button data-a="grabado">${t('grabado')}</button><button data-a="salir">${t('salir')}</button></div><button class="fuerte" style="width:100%;margin-top:8px" data-a="${g ? 'sigue' : 'otra'}">${g ? t('seguir') : t('otra')}</button></div>`,
      { otra, sigue, salir: P.portada, saltar: () => { S.saltar(n); n >= 100 ? P.epilogo() : P.noche(n + 1); }, grabado: () => P.repeticion(() => P.resultado(n, r, g && { ...g }, fallos)) }, P.portada, '');
    if (!g) el.querySelector('.fila [data-a=otra]')?.remove();
  };

  /* ---- la pausa ---- */
  P.pausa = () => { const seguir = () => J.seguir(); pinta('pausa', `<div class="caja papel"><h2>${t('pausa')}</h2><p>${t('noche', { n: J.n })} · ${esc(J.L.nivel(J.n).titulo)}</p><button class="fuerte" data-a="seguir">${t('seguir')}</button><button data-a="otra">${t('otra')}</button><button data-a="ajustes">${t('ajustes')}</button><button data-a="salir">${t('rendirse')}</button><p class="nota centro">${Math.round(1000 / J.V.ms)} fps · ${t('cal' + S.e.ajustes.calidad)}</p></div>`, { seguir, otra: () => J.correr(J.n), ajustes: () => P.ajustes(P.pausa, true), salir: P.portada }, seguir, 'velo'); };

  /* ---- la repetición: se mira, se le toma foto y se graba en video (hasta 20 s) para bajarlo o compartirlo ---- */
  const TIPO_V = !nativo() && HTMLCanvasElement.prototype.captureStream ? ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(q => globalThis.MediaRecorder?.isTypeSupported?.(q)) : null;
  function filmar(lienzo, cambia) {
    const partes = [], g = new MediaRecorder(lienzo.captureStream(30), { mimeType: TIPO_V, videoBitsPerSecond: 8e6 }); let s = 20, guarda = true; const r = setInterval(() => (--s > 0 ? cambia(s) : g.stop()), 1000); cambia(s);
    g.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
    g.onstop = async () => {
      clearInterval(r); for (const p of g.stream.getTracks()) p.stop(); cambia(0); if (!guarda || !partes.length) return; const f = new File(partes, `turno-cero-noche-${J.n}.${TIPO_V.includes('mp4') ? 'mp4' : 'webm'}`, { type: TIPO_V.split(';')[0] });
      try { if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    };
    g.start(500); return { para() { if (g.state !== 'inactive') g.stop(); }, bota() { guarda = false; if (g.state !== 'inactive') g.stop(); } };
  }
  P.repeticion = fin => {
    let film = null; J.repetir(); const R = J.rep, sal = () => { film?.bota(); J.finRepetir(); fin(); };
    pinta('rep', `<div class="abajo"><input type="range" min="0" max="1000" value="0" data-i="ir" aria-label="${t('tiempo')}"><div class="fila"><button data-a="toca" id="repToca"></button>${[0.25, 0.5, 1, 2].map(v => `<button data-a="vel" data-v="${v}" aria-pressed="${v === 1}">×${v}</button>`).join('')}</div>
      <div class="fila"><button data-a="sigue">${t('seguirCarro')}</button><button data-a="pixel" aria-pressed="false">${t('pixel')}</button>${nativo() ? '' : `<button data-a="foto">${t('foto')}</button>${TIPO_V ? `<button data-a="video" aria-pressed="false">${t('video')}</button>` : ''}`}<button data-a="salir">${t('salir')}</button></div></div>`,
    { ir: v => { R.t = v / 1000 * R.max; R.corre = false; P.repPinta(); }, toca: () => { if (R.t >= R.max) R.t = 0; R.corre = !R.corre; P.repPinta(); }, vel: (v, b) => { R.vel = +v; el.querySelectorAll('[data-a=vel]').forEach(q => q.setAttribute('aria-pressed', q === b)); }, sigue: () => J.V.moverGrabado.sigue(), pixel: (_, b) => { J.pixel(!R.pixel); b.setAttribute('aria-pressed', R.pixel); },
      foto: () => { const a = document.createElement('a'); a.href = J.V.foto(); a.download = `turno-cero-noche-${J.n}.jpg`; a.click(); },
      video: (_, b) => { if (film) return film.para(); if (R.t >= R.max) R.t = 0; R.corre = true; P.repPinta(); film = filmar(J.V.R.domElement, s => { b.textContent = s ? `● ${s}` : t('video'); b.setAttribute('aria-pressed', !!s); if (!s) film = null; }); }, salir: sal }, sal, ''); P.repPinta();
  };
  P.repPinta = () => { const b = el.querySelector('#repToca'); if (b) { b.textContent = J.rep.corre ? '❚❚' : '▶'; b.setAttribute('aria-label', J.rep.corre ? t('pausa') : t('seguir')); } };
  P.repTiempo = q => { const r = el.querySelector('#rep input'); if (r && document.activeElement !== r) r.value = Math.round(q * 1000); else if (r && J.rep.corre) r.value = Math.round(q * 1000); };

  /* ---- las cien noches ---- */
  P.noches = () => {
    J.quieto(); const aqui = Math.min(100, S.e.paso); color(aqui);
    pinta('noches', `${cab(t('noches'), `<span class="bolsa">★ ${S.estrellas()}/300</span>`)}<div class="rol"><div class="lectura">${TEMPORADAS.map((T, i) => `<div class="temporada" style="--a:${TINTES[i][0]};--b:${TINTES[i][1]}"><i>${i + 1}</i><h3>${esc(J.L.temporada(i))}</h3><small>${esc(J.L.pieza(i))}</small></div><div class="noches" style="--a:${TINTES[i][0]};--b:${TINTES[i][1]}">${NIVELES.slice(i * 10, i * 10 + 10).map(L => { const q = S.e.niveles[L.n]; return `<button data-a="ir" data-v="${L.n}" class="${L.n === aqui ? 'aqui' : ''} ${L.jefe ? 'jefe' : ''}" ${S.puede(L.n) ? '' : 'disabled'} aria-label="${t('noche', { n: L.n })}: ${esc(J.L.nivel(L.n).titulo)}">${L.n}${estrellas(q?.e || 0)}</button>`; }).join('')}</div>`).join('')}</div></div>`,
      { volver: P.portada, ir: n => P.noche(+n) }, P.portada); el.querySelector('.aqui')?.scrollIntoView({ block: 'center' });
  };

  /* ---- la historia, para volver a leerla ---- */
  P.historia = () => {
    J.quieto(); const e = S.e; pinta('relectura', `${cab(t('historia'))}<div class="rol"><div class="lectura" style="display:grid;gap:8px">${e.visto.prologo ? `<button data-a="pro">00 · ${t('historia')}</button>` : ''}${TEMPORADAS.map((_, i) => `<button data-a="tem" data-v="${i}" ${e.visto['t' + i] ? '' : 'disabled'}>${i + 1} · ${e.visto['t' + i] ? esc(J.L.temporada(i)) : '…'}</button>`).join('')}${e.visto.epilogo ? '<button data-a="epi">00:00</button>' : ''}</div></div>`,
      { volver: P.portada, pro: () => leer('', J.L.prologo(), P.historia, { atras: P.historia }), epi: () => leer('', J.L.epilogo(), P.historia, { atras: P.historia }),
        tem: i => { i = +i; J.temporada(i); const l = [...J.L.apertura(i)]; for (const L of NIVELES.slice(i * 10, i * 10 + 10)) if (e.niveles[L.n]) { const N = J.L.nivel(L.n); l.push(`K ${L.n} · ${N.titulo}`, ...N.antes, N.gana); } leer(tempo(i), l, P.historia, { atras: P.historia }); } }, P.portada);
  };

  /* ---- el garaje (que también vende por lucas) ---- */
  let gVeh = null, gTab = 'vehiculo', gSel = null;
  P.garaje = (fin, clase = null) => {
    gVeh = (S.e.vehiculo && (!clase || vehiculo(S.e.vehiculo).clase === clase) ? S.e.vehiculo : null) || VEHICULOS.find(v => (!clase || v.clase === clase) && S.tiene('vehiculo.' + v.id))?.id || VEHICULOS.find(v => !clase || v.clase === clase).id; gTab = 'vehiculo'; gSel = 'vehiculo.' + gVeh;
    const sal = () => { delete J.tintaVista; J.V.fijarEstilo(J.tinta()); fin(); };
    const eq = () => { const o = cosa(gSel), e = { ...S.e.equipo }; if (o && o.tipo !== 'vehiculo') { if (gTab === 'color2') e.color2 = o.id; else e[o.tipo] = o.id; } return e; };
    const ver = () => { const o = cosa(gSel); J.tintaVista = o?.tipo === 'tinta' ? o.dato : J.tinta(); J.garaje(gVeh, eq()); };
    const puesto = k => { const [tipo, id] = k.split('.'); return tipo === 'vehiculo' ? S.e.vehiculo === id : S.e.equipo[gTab === 'color2' ? 'color2' : tipo] === id; };
    const muestra = o => (o.tipo === 'color' || (o.tipo === 'neon' && o.dato !== 'arcoiris') || o.tipo === 'estela' ? `<i style="background:${o.dato}"></i>` : o.tipo === 'traje' ? `<i style="background:linear-gradient(90deg,${o.dato.chaqueta} 50%,${o.dato.casco} 50%)"></i>` : o.dato === 'arcoiris' ? '<i style="background:linear-gradient(90deg,#f33,#fc3,#3f6,#3cf,#93f)"></i>' : '');
    function trato() {
      if (gTab === 'mejoras') return `<p class="nota" style="flex:1 1 100%">${t('mejoraTxt')}</p>`; const o = cosa(gSel), k = gSel; if (!o) return ''; const d = S.donde(k), tiene = S.tiene(k);
      const como = tiene ? '' : d.noche ? t('loGanas', { n: d.noche }) : t('loGanasE', { n: d.estrellas });
      const bot = tiene ? (puesto(k) ? (o.tipo === 'vehiculo' ? `<button disabled>✓ ${t('puesto_')}</button>` : `<button data-a="quitar">${t('quitar')}</button>`) : `<button class="fuerte" data-a="poner">${t('equipar')}</button>`) : `<button class="fuerte" data-a="lucas">$ ${num(o.lucas)}</button>${ed.compras ? `<button data-a="dinero">${J.negocio.precioDe('tc_' + o.tipo + '_' + o.id, J.negocio.PRECIO[o.tipo])}</button>` : ''}`;
      return `<b>${esc(J.L.cosa(k))}</b><p class="nota">${como}</p>${bot}${tiene && o.tipo === 'pito' ? '<button data-a="oir">♪</button>' : ''}`;
    }
    function lista() {
      if (gTab === 'mejoras') { const v = vehiculo(gVeh), q = S.mejorasDe(gVeh); return MEJORAS.map(m => `<button data-a="mejora" data-v="${m}" ${q[m] >= NIVEL_MEJORA || !S.tiene('vehiculo.' + gVeh) ? 'disabled' : ''}><b>${t(m)}</b><span>${'●'.repeat(q[m])}${'○'.repeat(NIVEL_MEJORA - q[m])}</span><span>${q[m] >= NIVEL_MEJORA ? t('alMaximo') : '$ ' + num(costoMejora(v, q[m]))}</span></button>`).join(''); }
      const l = gTab === 'vehiculo' ? VEHICULOS : COSMETICOS.filter(o => o.tipo === (gTab === 'color2' ? 'color' : gTab));
      return l.map(o => { const k = claveDe(o); return `<button data-a="ver" data-v="${k}" class="${S.tiene(k) ? '' : 'no'} ${k === gSel ? 've' : ''} ${puesto(k) ? 'pu' : ''}">${muestra(o)}<span>${esc(J.L.cosa(k))}</span></button>`; }).join('');
    }
    const barras = () => { const v = vehiculo(gVeh), b = (k, q) => `<span>${t(k)}</span><i style="--v:${Math.round(Math.min(1, q) * 100)}%"></i>`; return b('velocidad', v.vmax / 330) + b('aceleracion', v.acel / 17) + b('agarre', v.agarre / 34) + b('destapado', v.tierra); };
    const tabs = ['vehiculo', 'mejoras', 'color', 'color2', ...TIPOS.filter(q => q !== 'color')], rotulo = q => (q === 'mejoras' ? t('mejoras') : q === 'color2' ? t('segundoColor') : J.L.tipo(q));
    function todo() {
      const r = el.querySelector('#garaje .rol')?.scrollTop || 0, f = el.querySelector('#garaje .fichas')?.scrollLeft || 0, mismo = P.gTab === gTab; P.gTab = gTab;
      pinta('garaje', `${cab(J.L.cosa('vehiculo.' + gVeh), bolsa())}<div class="barras">${barras()}</div><div class="taller papel"><div class="fichas" role="tablist">${tabs.map(q => `<button role="tab" data-a="tab" data-v="${q}" aria-selected="${q === gTab}">${esc(rotulo(q))}</button>`).join('')}</div><div class="trato">${trato()}</div><div class="rol"><div class="cosas">${lista()}</div></div></div>`, acc, sal, '');
      el.querySelector('.fichas').scrollLeft = f; if (mismo) el.querySelector('.rol').scrollTop = r;
    }
    const acc = {
      volver: sal, tab: q => { gTab = q; const id = S.e.equipo[q]; gSel = q === 'vehiculo' ? 'vehiculo.' + gVeh : q === 'mejoras' ? null : id ? (q === 'color2' ? 'color' : q) + '.' + id : null; if (!gSel && q !== 'mejoras') gSel = claveDe(COSMETICOS.find(o => o.tipo === (q === 'color2' ? 'color' : q) && S.tiene(claveDe(o))) || COSMETICOS.find(o => o.tipo === (q === 'color2' ? 'color' : q))); ver(); todo(); },
      ver: k => { gSel = k; if (gTab === 'vehiculo') gVeh = k.split('.')[1]; if (k.startsWith('pito.')) J.sonido.pito(cosa(k).dato); ver(); todo(); }, oir: () => J.sonido.pito(cosa(gSel).dato),
      poner: () => { S.poner(gTab === 'color2' ? 'color2' : cosa(gSel).tipo, cosa(gSel).id); J.sonido.efecto('abre'); todo(); }, quitar: () => { S.poner(gTab === 'color2' ? 'color2' : cosa(gSel).tipo, null); ver(); todo(); },
      lucas: () => { if (!S.comprarLucas(gSel)) return P.aviso(t('noAlcanza')); J.sonido.efecto('premio'); S.poner(gTab === 'color2' ? 'color2' : cosa(gSel).tipo, cosa(gSel).id); todo(); },
      dinero: async () => { await compra(J.negocio.comprarCosa(cosa(gSel))); if (P.actual === 'garaje') todo(); }, mejora: m => { if (!S.mejorar(gVeh, m)) return P.aviso(t('noAlcanza')); J.sonido.efecto('abre'); todo(); },
    };
    ver(); todo();
  };
  async function compra(p) { const r = await p; P.aviso(t(r === 'ok' ? 'gracias' : r === 'cerrada' ? 'tiendaCerrada' : 'sinCompra')); return r; }

  /* ---- la tienda y el apoyo ---- */
  P.tienda = fin => {
    J.quieto(); const N = J.negocio, enlace = (n, u) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>` : `<span class="pronto fila" style="margin:0;justify-content:center;align-items:center">${esc(n)}: ${t('pronto')}</span>`), otra = () => P.tienda(fin);
    const cajas = [];
    if (ed.compras) cajas.push(S.e.todo ? `<div class="caja gran"><h3>${t('todo')}</h3><p>${t('todoYa')}</p></div>` : `<div class="caja gran"><h3>${t('todo')}</h3><p>${t('todoTxt')}</p><button class="fuerte" data-a="todo">${N.precioDe('turnocero_todo', N.PRECIO_TODO)}</button><p class="nota" style="margin-top:8px">${t('todoNota')}</p></div>`);
    if (ed.libre) cajas.push(`<div class="caja gran"><h3>${t('webLibre')}</h3><p>${t('webLibreTxt')}</p><button class="fuerte" data-a="libre">${S.e.libre ? t('desactivar') : t('activar')}</button></div>`);
    if (ed.compras) cajas.push(`<div class="caja"><h3>${t('apoyar')}</h3><p>${t('apoyarTxt')}</p><div class="fila">${APOYOS.map(a => `<button data-a="apoyo" data-v="${a.id}">${t(a.id.replace('apoyo_', 'a_'))}<br>${N.precioDe(a.id, a.precio)}</button>`).join('')}</div></div><div class="caja"><button data-a="restaurar" style="width:100%">${t('restaurar')}</button></div>`);
    if (ed.donar) cajas.push(`<div class="caja"><h3>${t('apoyar')}</h3><p>${t('apoyarTxt')}</p><div class="fila">${enlace(t('donar'), CONFIG.donar)}</div></div>`);
    if (ed.descargas) cajas.push(`<div class="caja"><h3>${t('descargar')}</h3><p>${t('descargarTxt')}</p><div class="fila">${Object.entries(CONFIG.descargas).map(([n, u]) => enlace(n, u)).join('')}</div></div>`);
    if (ed.donar) cajas.push(`<div class="caja"><h3>${t('donde')}</h3><div class="fila">${Object.entries(CONFIG.tiendas).map(([n, u]) => enlace(n, u)).join('')}</div></div>`);
    if (ed.id === 'pago') cajas.push(`<div class="caja gran"><h3>${t('todo')}</h3><p>${t('todoYa')}</p></div>`);
    pinta('tienda', `${cab(ed.compras ? t('tienda') : t('apoyar'), bolsa())}<div class="rol"><div class="lectura">${cajas.join('')}</div></div>`, { volver: fin, todo: async () => { await compra(N.comprarTodo()); otra(); }, libre: () => { S.e.libre = !S.e.libre; S.guardar(); otra(); }, apoyo: id => compra(N.apoyar(id)), restaurar: async () => { P.aviso(t(await N.restaurar() ? 'listo' : 'tiendaCerrada')); otra(); } }, fin);
  };

  /* ---- el anuncio de la casa: marcas inventadas de la loma ---- */
  P.casa = n => new Promise(listo => {
    J.quieto(); const l = t('casa').split('|'), frase = l[n % l.length], [marca, ...lema] = frase.split(':'); let q = 3, reloj3 = 0; const sale = () => { if (q > 0) return; clearInterval(reloj3); listo(); };
    pinta('anuncio', `<div class="cab"><h2>${t('anuncio')}</h2></div><div class="cartel">${busto(['Z', 'M', 'T', 'B', 'F', 'I'][n % 6], '¡Buenas!')}<h2>${esc(marca)}</h2><p><b>${esc(lema.join(':').trim())}</b></p></div><p class="nota" style="color:var(--tinta)">${t('anuncioTxt')}</p><div class="pie"><button class="fuerte" data-a="sale" disabled></button></div>`, { sale }, sale);
    const b = el.querySelector('.fuerte'), dice = () => { b.textContent = q > 0 ? t('anuncioSigue', { n: q }) : t('seguir'); b.disabled = q > 0; }; dice(); reloj3 = setInterval(() => { q--; dice(); if (q <= 0) clearInterval(reloj3); }, 1000);
  });

  /* ---- los ajustes ---- */
  P.ajustes = (fin, enCarrera = false) => {
    if (!enCarrera) J.quieto(); const A = S.e.ajustes, otra = () => { const r = el.querySelector('.rol')?.scrollTop || 0; P.ajustes(fin, enCarrera); el.querySelector('.rol').scrollTop = r; };
    const grupo = (k, ops, act) => `<div class="fila" role="group" aria-label="${t(k)}">${ops.map(([v, x]) => `<button data-a="${act}" data-v="${v}" aria-pressed="${String(act === 'calma' ? J.calma() : A[act]) === String(v)}">${t(x)}</button>`).join('')}</div>`;
    const pon = (k, f = q => q) => v => { A[k] = f(v); S.guardar(); otra(); };
    pinta('ajustes', `${cab(t('ajustes'))}<div class="rol"><div class="lectura">
      <div class="caja"><h3>${t('control')}</h3>${grupo('control', [['botones', 'k_botones'], ['deslizar', 'k_deslizar'], ['inclinar', 'k_inclinar']], 'control')}<label>${t('ayuda')}</label>${grupo('ayuda', [[2, 'alta'], [1, 'media'], [0, 'baja_']], 'ayuda')}</div>
      <div class="caja"><label>${t('sonido')}<input type="range" min="0" max="100" value="${Math.round(A.sonido * 100)}" data-i="son"></label><label>${t('musica')}<input type="range" min="0" max="100" value="${Math.round(A.musica * 100)}" data-i="mus"></label><label>${t('vibracion')}</label>${grupo('vibracion', [[true, 'si'], [false, 'no']], 'vibra')}</div>
      <div class="caja"><label style="margin-top:0">${t('calidad')}</label>${grupo('calidad', [[0, 'cal0'], [1, 'cal1'], [2, 'cal2']], 'calidad')}<label>${t('calma')}</label>${grupo('calma', [[true, 'si'], [false, 'no']], 'calma')}<label>${t('letra')}</label>${grupo('letra', [[true, 'si'], [false, 'no']], 'letra')}${enCarrera ? '' : `<label>${t('idioma')}<select data-c="idioma">${Object.entries(IDIOMAS).map(([k, q]) => `<option value="${k}" ${k === J.L.id ? 'selected' : ''}>${q.nombre}</option>`).join('')}</select></label><label>${t('apodo')}<input type="text" maxlength="12" value="${esc(S.e.apodo)}" data-c="apodo"></label>`}</div>
      ${enCarrera ? '' : `<div class="caja"><h3>${t('partida')}</h3><p class="nota">${t('partidaTxt')}</p><p>${t('piloto', { n: nivelPiloto(S.e.xp) })} · ★ ${S.estrellas()} · ${Math.round(S.progreso() * 100)} %</p><div class="fila"><button data-a="saca">${t('exportar')}</button><button data-a="trae">${t('importar')}</button><button data-a="borra">${t('borrar')}</button></div></div>
      <div class="caja"><div class="fila"><button data-a="creditos">${t('creditos')}</button>${globalThis.TC_SOLO ? '' : `<a href="${CONFIG.privacidad}">${t('privacidad')}</a>`}</div></div>`}</div></div>`, {
      volver: fin, control: pon('control'), ayuda: v => { A.ayuda = +v; J.ponerAyuda(); S.guardar(); otra(); }, calma: v => { A.calma = v === 'true'; J.V.quietud = J.calma(); S.guardar(); otra(); }, letra: v => { A.letra = v === 'true'; J.ponerLetra(); S.guardar(); otra(); }, vibra: pon('vibra', v => v === 'true'), calidad: v => { A.calidad = +v; J.V.fijarCalidad(+v); S.guardar(); otra(); },
      son: v => { A.sonido = v / 100; J.sonido.volumen(A.sonido, A.musica); S.guardar(); }, mus: v => { A.musica = v / 100; J.sonido.volumen(A.sonido, A.musica); S.guardar(); },
      idioma: v => { A.idioma = v; S.guardar(); J.L = crearLengua(v); document.documentElement.lang = v; otra(); }, apodo: v => { S.e.apodo = v.replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Cero'; S.guardar(); otra(); },
      saca: () => copia(true), trae: () => copia(false), borra: () => pregunta(t('borrarTxt'), () => { S.borrar(); P.portada(); }, otra),
      creditos: () => pinta('creditos', `${cab(t('creditos'))}<div class="rol"><div class="lectura"><div class="caja"><h3>Turno Cero ${globalThis.TC_VERSION || ''}</h3><p>© 2026 Turno Cero. ${t('ficcion')}</p></div><div class="caja nota"><p>Motor City 6 · three.js (MIT) · Ranchers, Alegreya Sans, Dela Gothic One, Pixelify Sans (SIL OFL 1.1)</p><p>© OpenStreetMap contributors (ODbL), Overture Maps Foundation · Catastro de Medellín · SRTM (NASA)</p><details><summary>MIT · SIL OFL 1.1</summary><pre class="licencias">${esc(LICENCIAS)}</pre></details></div></div></div>`, { volver: otra2 }, otra2) }, fin);
    const otra2 = () => P.ajustes(fin);
    function copia(saca) {
      pinta('copia', `${cab(t(saca ? 'exportar' : 'importar'))}<div class="lectura"><p class="nota">${t('partidaTxt')}</p><textarea rows="9" ${saca ? 'readonly' : `placeholder="${t('pegar')}"`} aria-label="${t('partida')}" style="margin:10px 0">${saca ? esc(S.exportar()) : ''}</textarea>${saca ? `<div class="fila"><button class="fuerte" data-a="copia">${t('copiar')}</button>${nativo() ? '' : `<button data-a="baja">${t('archivo').replace(/^.*$/, '⭳ .json')}</button>`}</div>` : `<div class="fila"><button data-a="abre">${t('archivo')}</button><button class="fuerte" data-a="carga">${t('listo')}</button></div><input type="file" accept=".json,application/json" hidden data-c="arch">`}</div>`, {
        volver: otra2, copia: async () => { const a = el.querySelector('textarea'); a.select(); try { await navigator.clipboard.writeText(a.value); } catch { document.execCommand('copy'); } P.aviso(t('copiado')); },
        baja: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([S.exportar()], { type: 'application/json' })); a.download = 'turno-cero-partida.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); },
        abre: () => el.querySelector('input[type=file]').click(), arch: async (_, b) => { if (b.files[0]) el.querySelector('textarea').value = await b.files[0].text(); }, carga: () => { if (!S.importar(el.querySelector('textarea').value)) return P.aviso(t('malCopia')); J.ponerLetra(); P.aviso(t('importada')); P.portada(); },
      }, otra2);
    }
  };
  function pregunta(texto, si, no) { pinta('pregunta', `<div class="caja papel"><p><b>${esc(texto)}</b></p><button data-a="si">${t('si')}</button><button class="fuerte" data-a="no">${t('no')}</button></div>`, { si, no }, no, 'velo'); }
  return P;
}
