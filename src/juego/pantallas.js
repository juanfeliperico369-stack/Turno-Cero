/* Turno Cero · src/juego/pantallas.js — todas las pantallas: portada, viñetas, antes de correr, resultado, las noches, garaje,
   tienda, ajustes, pausa, repetición y el anuncio de la casa. Cada una se dibuja en #pantalla y sus botones llaman a una acción. */
import { VEHICULOS, COSMETICOS, TIPOS, MEJORAS, NIVEL_MEJORA, APOYOS, cosa, claveDe, vehiculo, costoMejora, skuDe, PRECIO, PRECIO_TODO, SKU_TODO, CATALOGO } from './catalogo.js';
import { NIVELES, TEMPORADAS, PREMIOS_ESTRELLAS, nivel } from './niveles.js';
import { nivelPiloto, xpDe } from './estado.js';
import { busto, partir, vineta } from './vineta.js';
import { logo } from './logo.js';
import { TINTES } from './jefes.js';
import { VOCES, reloj } from './tablero.js';
import { EMISORAS } from '../sonido/sonido.js';
import { IDIOMAS } from '../idiomas/indice.js';
import { CONFIG } from './configuracion.js';

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'), miles = n => Math.round(n).toLocaleString('es-CO');
const estrellas = (n, tot = 3) => `<span class="est" role="img" aria-label="${n}/${tot}">${Array.from({ length: tot }, (_, i) => `<i style="--i:${i}" ${i < n ? 'class="si"' : ''}></i>`).join('')}</span>`;
const nativo = () => !!globalThis.Capacitor?.isNativePlatform?.();

export function crearPantallas(el, J) {
  const { S } = J, t = (k, d) => J.L.t(k, d); let accion = {}, atras = null, gar = {}, tAviso = 0;
  const tinte = i => { const [a, b] = TINTES[i] || TINTES[0]; document.documentElement.style.setProperty('--a', a); document.documentElement.style.setProperty('--b', b); };
  /** Dibuja una pantalla. acc: las acciones de sus botones (data-x="nombre:valor"). volver: lo que hace Escape o el botón atrás. */
  function poner(id, html, acc = {}, volver = null, clase = 'papel') { el.innerHTML = `<section class="pan ${clase}" id="${id}">${html}</section>`; accion = acc; atras = volver; if (id !== 'portada') cuida(); }
  const limpiar = () => { el.innerHTML = ''; accion = {}; atras = null; };
  el.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b || b.disabled) return; const [k, v] = b.dataset.x.split(/:(.*)/s); J.sonido.efecto('toca'); accion[k]?.(v, b); });
  el.addEventListener('input', e => { const b = e.target.closest('[data-i]'); if (b) accion[b.dataset.i]?.(b.value, b); });
  el.addEventListener('change', e => { const b = e.target.closest('[data-c]'); if (b) accion[b.dataset.c]?.(b.value, b); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && atras && el.firstChild) { e.preventDefault(); atras(); } });
  /* el botón «atrás» del celular: vuelve una pantalla o pausa la carrera; solo en la portada sale del juego */
  let guardia = false; const cuida = () => { if (!guardia) try { history.pushState({ tc: 1 }, ''); guardia = true; } catch { /* página sin historial */ } };
  addEventListener('popstate', () => { guardia = false; if (!el.firstChild) J.parar(); else if (atras) atras(); if (!el.querySelector('#portada')) cuida(); });
  /* el control también maneja los menús */
  let pa = []; setInterval(() => { if (!el.firstChild || !navigator.getGamepads) return; const p = [...navigator.getGamepads()].find(Boolean); if (!p) return; const h = p.buttons.map(b => b.pressed), n = i => h[i] && !pa[i], B = [...el.querySelectorAll('button:not(:disabled),a[href],input,select')].filter(q => q.offsetParent !== null); let i = B.indexOf(document.activeElement); if (n(13) || n(15)) B[(i + 1) % B.length]?.focus(); if (n(12) || n(14)) B[(i - 1 + B.length) % B.length]?.focus(); if (n(0)) (i < 0 ? el.querySelector('.fuerte') || B[0] : B[i])?.click(); if (n(1)) atras?.(); pa = h; }, 90);
  function aviso(txt) { document.querySelector('.aviso')?.remove(); const d = document.createElement('div'); d.className = 'aviso'; d.setAttribute('role', 'status'); d.textContent = txt; document.body.append(d); clearTimeout(tAviso); tAviso = setTimeout(() => d.remove(), 2600); }
  const cab = (titulo, extra = '') => `<div class="cab"><button data-x="volver" aria-label="${t('volver')}">←</button><h2>${titulo}</h2>${extra}</div>`, bolsa = () => `<span class="bolsa">$${miles(S.e.lucas)}</span>`;
  const objetivo = (q, K) => t('o_' + J.clave(q), { n: J.meta(q, K) });

  /* ---- portada ---- */
  function portada() {
    const n = Math.min(100, S.e.paso), fin = S.e.paso > 100; tinte(nivel(n).temporada); J.portada(); const b = (k, x) => `<button data-x="${x}">${t(k)}</button>`;
    poner('portada', `<div><h1>${logo()}</h1><p class="lema">${t('lema')}</p></div><div class="menu"><button class="fuerte" data-x="jugar">${t(S.nueva && n === 1 ? 'jugar' : fin ? 'noches' : 'continuar')}<small>${fin ? t('completo') : t('noche', { n }) + ' · ' + J.L.nivel(n).titulo}</small></button>${b('noches', 'noches')}${b('garaje', 'garaje')}${b('tienda', 'tienda')}${b('ajustes', 'ajustes')}${b('apoyar', 'apoyar')}${b('mundo', 'mundo')}</div>`,
      { jugar: () => (fin ? noches() : entrar(n)), noches, garaje: () => garaje(portada), tienda: () => tienda(portada), ajustes, apoyar: () => tienda(portada, 'apoyo'), mundo: () => { location.href = 'mundo.html'; } }, null, '');
    if (globalThis.TC_SIN_MUNDO) el.querySelector('[data-x=mundo]').remove();
  }

  /* ---- las viñetas: un toque trae la siguiente ---- */
  function historia(paginas, alFinal, titulo = '') {
    let p = 0, i = 0; const ropa = J.dato('traje');
    const pinta = () => {
      i = 0; const l = paginas[p].map(partir); poner('historia', `<div class="rol" data-x="mas"><div class="lectura">${p === 0 ? titulo : ''}${l.map((q, k) => vineta(q, k, { nombre: J.L.voz(q.v).replace('{yo}', S.e.apodo), apodo: S.e.apodo, ropa })).join('')}</div></div><div class="pie"><button data-x="saltar">${t('saltar')}</button><button class="fuerte" data-x="mas">${t('seguir')}</button></div>`,
        { mas, saltar: alFinal }, alFinal); mas();
    };
    const mas = () => { const v = [...el.querySelectorAll('.vin')]; if (i < v.length) { v[i].classList.add('ver'); if (i) v[i].scrollIntoView({ block: 'end', behavior: 'smooth' }); i++; J.sonido.efecto('vineta'); } else if (++p < paginas.length) pinta(); else alFinal(); }; pinta();
  }
  const partes = l => { const s = []; for (let i = 0; i < l.length; i += 4) s.push(l.slice(i, i + 4)); if (s.length > 1 && s.at(-1).length === 1) s.at(-2).push(...s.pop()); return s; };
  const rotulo = i => `<div class="tempo"><p>${t('temporada', { n: i + 1 })}</p><h2>${J.L.temporada(i)}</h2></div>`;
  /** Entra a una noche: si abre temporada, primero su apertura (y antes de la primera, el prólogo). */
  function entrar(n, sin = false) {
    const q = nivel(n), i = q.temporada; tinte(i); J.tapar(); if (sin || q.q || S.e.visto['t' + i]) return previa(n);
    const ab = () => historia([J.L.apertura(i)], () => { S.e.visto['t' + i] = 1; S.guardar(); previa(n); }, rotulo(i)); if (n === 1) historia(partes(J.L.prologo()), ab); else ab();
  }

  /* ---- antes de correr ---- */
  function previa(n, presta = false) {
    const q = nivel(n), l = J.L.nivel(n), g = S.e.niveles[n]; tinte(q.temporada); J.tapar(); const a = S.vehiculoPara(q), metas = J.metasDe(q), suyo = a.id !== q.presta, otros = VEHICULOS.filter(v => v.clase === q.clase && S.tiene('vehiculo.' + v.id));
    poner('previa', `${cab(t('noche', { n }), bolsa())}<div class="rol"><div class="lectura"><h2 class="titulo">${l.titulo}</h2>${l.antes.map((s, k) => { const o = partir(s); return vineta(o, k, { nombre: J.L.voz(o.v).replace('{yo}', S.e.apodo), apodo: S.e.apodo, ropa: J.dato('traje') }).replace('class="vin', 'class="ver vin'); }).join('')}
      <div class="ficha"><div class="osc an"><small>${t('m_' + q.modo)}</small><b>${objetivo(q, { metas })}</b></div><button data-x="cambiar" ${n === 1 || !otros.length ? 'disabled style="opacity:1"' : ''}><small>${suyo ? t('usar') : t('presta')}</small><b>${J.L.cosa('vehiculo.' + a.id)}</b></button><div><small>${t('premio')}</small><b>${g ? '✓ ' : ''}${J.L.cosa(q.premio)}</b></div>${g ? `<div class="an">${estrellas(g.e)} ${q.modo === 'crono' && g.t ? reloj(g.t) : ''}</div>` : ''}</div></div></div><div class="pie"><button class="fuerte" data-x="ya">${t('correr')}</button></div>`,
      { volver: n === 1 && !S.e.niveles[1] ? portada : noches, ya: () => correr(n), cambiar: () => garaje(() => previa(n), q.clase) }, noches);
  }
  function correr(n) { poner('espera', `<h2 style="margin:auto;font-size:52px;text-align:center">${t('cargando')}</h2>`); J.sonido.efecto('ya'); setTimeout(() => J.correr(n), 60); }

  /* ---- el resultado ---- */
  function resultado(C, da, fallos) {
    const q = C.nivel, r = C.resultado, n = q.n, l = J.L.nivel(n), v = (k, x) => `<span>${t(k)} <b>${x}</b></span>`; tinte(q.temporada); J.sonido.efecto(da ? 'premio' : 'pierde');
    const cifras = [q.modo === 'derrape' ? v('puntos', miles(r.puntos)) : v('tiempo', reloj(r.t)), C.rivales.length && q.modo !== 'huida' ? v('puesto', r.posicion) : '', q.modo === 'aros' ? v('aros', r.aros + '/' + C.aros) : '', q.modo !== 'pique' ? v('golpes', r.golpes) : ''].join('');
    const motivo = { puesto: 'p_puesto', puntos: 'p_puntos', vidas: 'p_vidas', tiempo: 'p_tiempo', eliminado: 'p_eliminado', multa: 'p_multa', aros: 'p_aros', tarde: 'p_tarde' }[r.motivo] || 'perdio', g = partir(l.gana);
    const cuerpo = da ? `${estrellas(r.estrellas)}<div class="cifras">${cifras}</div>${da.primera ? vineta(g, 1, { nombre: J.L.voz(g.v).replace('{yo}', S.e.apodo), apodo: S.e.apodo, ropa: J.dato('traje') }).replace('class="vin', 'class="ver vin') : ''}${da.marca ? `<div class="gana"><b>${t('recordNuevo')}</b></div>` : ''}${da.premios.map(k => `<div class="gana"><span>${t('ganaste')}</span><b>${J.L.cosa(k)}</b></div>`).join('')}${da.primera && q.jefe ? `<div class="gana"><span>La Cero</span><b>${J.L.pieza(q.temporada)}</b></div>` : ''}${da.sube ? `<div class="gana"><b>${t('subiste', { n: da.sube })}</b></div>` : ''}<div class="cifras"><span><b>+$${miles(da.lucas)}</b></span><span><b>+${da.xp}</b> XP</span></div>`
      : `<p style="font-weight:700;margin:6px 0">${t(motivo, { n: r.posicion })}</p><div class="cifras">${cifras}</div><p class="nota">${objetivo(q)}</p>${fallos >= 3 && n === S.e.paso ? `<div class="gana"><span>${t('saltarTxt')}</span><button data-x="saltar">${t('saltarNivel')}</button></div>` : ''}`;
    poner('fin', `<div class="hoja papel"><h2>${t(da ? 'gano' : 'perdio')}</h2>${cuerpo}<div class="fila"><button data-x="rep">${t('grabado')}</button><button data-x="otra">${t('otra')}</button></div><div class="pie"><button data-x="salir">${t('salir')}</button><button class="fuerte" data-x="${da ? 'seguir' : 'otra'}">${t(da ? 'seguir' : 'otra')}</button></div></div>`,
      { otra: () => correr(n), salir: async () => { if (da?.primera) await J.N.anuncio(n); noches(); }, rep: () => J.repetir(), saltar: () => { S.saltar(n); siguiente(n); }, seguir: async () => { if (da.primera) await J.N.anuncio(n); siguiente(n); } }, null, ''); ultimo = [C, da, fallos];
    if (da) for (let i = 0; i < r.estrellas; i++) setTimeout(() => J.sonido.efecto('estrella'), 200 + i * 180);
  }
  let ultimo = null;
  function siguiente(n) { if (n === 100) { J.tapar(); return historia(partes(J.L.epilogo()), creditos); } entrar(n + 1); }
  /* ---- el final: amanece sobre la loma, con Abril y con quien jugó ---- */
  function creditos() {
    tinte(0); const seg = Math.round(NIVELES.reduce((a, q) => a + (S.e.niveles[q.n]?.t || 0), 0)), f = 300 - S.estrellas(), casas = Array.from({ length: 26 }, (_, i) => { const x = i * 17 - 12, h = 26 + (i * 37 % 29) + 34 * Math.abs(i - 12) / 12, y = 300 - h; return `<path d="M${x} ${y}l${15 + i % 4} ${i % 3 - 1}v${h}h-${15 + i % 4}Z"/>${i % 2 ? `<path d="M${x + 4} ${y + 8}h5v6h-5Z" fill="#ffd21f"/>` : ''}`; }).join('');
    const cielo = `<svg class="cielo" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H400V300H0Z" fill="#ff8fb8"/><path d="M0 96L120 84 260 102 400 80V300H0Z" fill="#ff9d5c"/><path d="M0 164L150 176 280 158 400 172V300H0Z" fill="#ffd21f"/><path d="M200 118L226 122 250 136 268 160 274 186 270 214H130L126 188 132 160 150 136 174 122Z" fill="#fffdf6"/><path d="M0 226C60 190 110 214 170 196S300 214 400 176V300H0Z" fill="#c3122f"/><path d="M-10 128C100 172 260 176 410 120" fill="none" stroke="#15131a" stroke-width="2.5"/><path d="M86 154v12M72 166h28l-3 20H75ZM300 154v12M286 166h28l-3 20h-22Z" stroke="#15131a" stroke-width="2.5"/><g fill="#15131a">${casas}</g></svg>`;
    poner('creditos', `<div class="final">${cielo}<h1>${logo('#c3122f', '#ff8fb8')}</h1><div class="dos"><div>${busto('A')}</div><div>${busto('C', '', J.dato('traje'))}</div></div></div><div class="cierre"><h2>${t('completo')}</h2><p>${f > 0 ? t('completoTxt', { n: f }) : t('gracias')}</p><div class="cifras"><span>★ <b>${S.estrellas()}/300</b></span><span>${t('tiempo')} <b>${Math.floor(seg / 60)}:${String(seg % 60).padStart(2, '0')}</b></span></div><p class="nota">${t('ficcion')}</p></div><div class="pie"><button class="fuerte" data-x="volver">${t('noches')}</button></div>`, { volver: noches }, noches);
  }

  /* ---- las noches ---- */
  function noches() {
    J.tapar(); const e = S.e, ac = Math.min(99, e.paso - 1); tinte(Math.floor(ac / 10)); const p = nivelPiloto(e.xp), prox = PREMIOS_ESTRELLAS.find(q => q.estrellas > S.estrellas());
    poner('noches', `${cab(t('noches'), bolsa())}<div class="rol"><div class="ficha" style="margin:0 0 16px"><div class="osc"><small>${esc(e.apodo)}${J.dato('placa') ? ' · ' + J.dato('placa') : ''}</small><b>${t('piloto', { n: p })}</b><div class="poder" style="--v:${p >= 50 ? 100 : (e.xp - xpDe(p)) / (xpDe(p + 1) - xpDe(p)) * 100}%"></div></div><div><b>★ ${S.estrellas()}/300</b><small>${prox ? prox.estrellas + ' ★ → ' + J.L.cosa(prox.clave) : '✓'}</small></div></div>
      ${TEMPORADAS.map((T, i) => `<div class="ruta" style="--a:${TINTES[i][0]};--b:${TINTES[i][1]}" ${i === Math.floor(ac / 10) ? 'id="aqui"' : ''}><div class="temporada"><h3>${J.L.temporada(i)}</h3><button data-x="cuento:${i}" ${S.e.visto['t' + i] || S.puede(i * 10 + 1) ? '' : 'disabled'} aria-label="${t('historia')}: ${J.L.temporada(i)}">${t('historia')}</button></div><div class="noches">${NIVELES.slice(i * 10, i * 10 + 10).map((q, k) => `<button data-x="ir:${q.n}" style="--k:${k + 1}" class="${q.n === e.paso ? 'aqui' : ''} ${q.jefe ? 'jefe' : ''}" ${S.puede(q.n) ? '' : 'disabled'} aria-label="${t('noche', { n: q.n })}"><span>${q.n}</span>${e.niveles[q.n] ? estrellas(e.niveles[q.n].e) : ''}</button>`).join('')}</div></div>`).join('')}</div>`,
      { volver: portada, ir: n => entrar(+n), cuento: i => { tinte(+i); historia([...(i === '0' ? partes(J.L.prologo()) : []), J.L.apertura(+i)], noches, i === '0' ? '' : rotulo(+i)); } }, portada); el.querySelector('#aqui')?.scrollIntoView({ block: 'start' }); if (ac < 10) el.querySelector('.rol').scrollTop = 0;
  }

  /* ---- el garaje: probar, ponerse, mejorar y comprar ---- */
  function garaje(volver, clase = null) {
    const e = S.e; gar = { volver, clase, tab: 'vehiculo', prueba: null, auto: null }; const m = VEHICULOS.filter(v => (!clase || v.clase === clase)), mio = m.find(v => v.id === e.vehiculo) || m.find(v => S.tiene('vehiculo.' + v.id)) || m[0]; gar.auto = mio.id; gar.prueba = 'vehiculo.' + mio.id; pintaGaraje();
  }
  function pintaGaraje(entero = true) {
    const { tab, clase, prueba } = gar, e = S.e, o = cosa(prueba), v = vehiculo(gar.auto), eq = { ...e.equipo }; if (o && o.tipo !== 'vehiculo') eq[tab === 'color2' ? 'color2' : o.tipo] = o.id; if (entero !== 'lista') J.garaje(gar.auto, eq);
    const puesto = k => { const [tp, id] = k.split('.'); return tab === 'color2' ? e.equipo.color2 === id : tp === 'vehiculo' ? e.vehiculo === id : e.equipo[tp] === id; };
    const lista = tab === 'taller' ? [] : tab === 'vehiculo' ? VEHICULOS.filter(q => !clase || q.clase === clase) : COSMETICOS.filter(q => q.tipo === (tab === 'color2' ? 'color' : tab)), mj = S.mejorasDe(v.id);
    const nota = !o ? '' : S.tiene(prueba) ? '' : (d => (d.noche ? t('loGanas', { n: d.noche }) : t('loGanasE', { n: d.estrellas })))(S.donde(prueba));
    const trato = tab === 'taller' ? '' : !o ? '' : `<div class="trato"><p><b>${J.L.cosa(prueba)}</b>${nota ? `<br><span class="nota">${nota}</span>` : ''}</p>${S.tiene(prueba) ? (puesto(prueba) ? (o.tipo === 'vehiculo' ? `<button disabled>✓</button>` : `<button data-x="quitar">${t('quitar')}</button>`) : `<button data-x="poner" class="ya">${t('equipar')}</button>`) : `<button data-x="lucas" ${e.lucas < o.lucas ? 'style="opacity:.6"' : 'class="ya"'}>$${miles(o.lucas)}</button>${J.ed.compras ? `<button data-x="dolar">${J.N.precioDe(skuDe(o), PRECIO[o.tipo])}</button>` : ''}`}</div>`;
    const cubo = q => { const k = claveDe(q), c = tab === 'color' || tab === 'color2' || tab === 'neon' || tab === 'estela' ? `<i style="background:${q.dato === 'arcoiris' ? 'linear-gradient(90deg,#ff3131,#ffe04a,#5dff7a,#28e0ff,#8f4bff)' : q.dato}"></i>` : tab === 'traje' ? `<i style="background:linear-gradient(90deg,${q.dato.chaqueta} 60%,${q.dato.casco} 60%)"></i>` : ''; return `<button data-x="ver:${k}" class="${S.tiene(k) ? '' : 'no'} ${prueba === k ? 've' : ''} ${puesto(k) ? 'pu' : ''}">${c}${tab === 'placa' ? q.dato : J.L.cosa(k)}${S.tiene(k) ? '' : '<small>$' + miles(q.lucas) + '</small>'}</button>`; };
    const taller = `<p class="nota">${t('mejoraTxt')}</p>${MEJORAS.map(m => { const c = costoMejora(v, mj[m]), max = mj[m] >= NIVEL_MEJORA; return `<div class="trato" style="margin-top:8px"><p><b>${t(m)}</b><br>${estrellas(mj[m], NIVEL_MEJORA)}</p><button data-x="mejora:${m}" ${max || !S.tiene('vehiculo.' + v.id) ? 'disabled' : e.lucas < c ? 'style="opacity:.6"' : 'class="ya"'}>${max ? t('alMaximo') : '$' + miles(c)}</button></div>`; }).join('')}`;
    const rol = el.querySelector('#garaje .rol')?.scrollTop || 0, fx = el.querySelector('#garaje .fichas')?.scrollLeft || 0, W = (n, x) => `<span>${t(n)}</span><i style="--v:${Math.min(100, x * 100)}%"></i>`, tabs = clase ? ['vehiculo', 'taller'] : ['vehiculo', 'taller', 'color', 'color2', ...TIPOS.slice(1)];
    poner('garaje', `<div class="cab"><button data-x="volver" aria-label="${t('volver')}">←</button><h2>${J.L.cosa('vehiculo.' + v.id)}</h2>${bolsa()}</div><div class="barras">${W('velocidad', (v.vmax - 140) / 185)}${W('aceleracion', (v.acel - 6) / 11)}${v.clase === 'avion' ? '' : W('agarre', (v.agarre - 14) / 20) + W('destapado', v.tierra)}</div>
      <div class="taller papel"><div class="fichas" role="tablist">${tabs.map(q => `<button role="tab" data-x="tab:${q}" aria-selected="${q === tab}">${q === 'taller' ? t('mejoras') : q === 'color2' ? t('segundoColor') : J.L.tipo(q)}</button>`).join('')}</div>${trato}<div class="rol">${tab === 'taller' ? taller : `<div class="cosas">${lista.map(cubo).join('')}</div>`}</div></div>`,
      { volver: gar.volver, tab: q => { gar.tab = q; const tp = q === 'color2' ? 'color' : q; gar.prueba = q === 'taller' ? null : q === 'vehiculo' ? 'vehiculo.' + gar.auto : e.equipo[q] ? tp + '.' + e.equipo[q] : null; pintaGaraje(); if (q !== 'vehiculo') el.querySelector('.rol').scrollTop = 0; },
        ver: k => { const q = cosa(k); gar.prueba = k; if (q.tipo === 'vehiculo') gar.auto = q.id; if (q.tipo === 'pito') J.sonido.pito(q.dato); if (q.tipo === 'voz') aviso(VOCES[q.dato]?.nitro ? VOCES[q.dato].nitro + ' ' + VOCES[q.dato].choque : '…'); pintaGaraje(); }, poner: () => { S.poner(tab === 'color2' ? 'color2' : o.tipo, o.id); J.sonido.efecto('abre'); pintaGaraje('lista'); }, quitar: () => { S.poner(tab === 'color2' ? 'color2' : o.tipo, null); gar.prueba = null; pintaGaraje(); },
        lucas: () => { if (S.comprarLucas(prueba)) { J.sonido.efecto('lucas'); S.poner(tab === 'color2' ? 'color2' : o.tipo, o.id); pintaGaraje('lista'); } else aviso(t('noAlcanza')); }, dolar: async () => { decir(await J.N.comprarCosa(o)); if (el.querySelector('#garaje')) pintaGaraje('lista'); }, mejora: m => { if (S.mejorar(v.id, m)) { J.sonido.efecto('lucas'); pintaGaraje('lista'); } else aviso(t('noAlcanza')); } }, gar.volver, '');
    el.querySelector('#garaje .rol').scrollTop = rol; el.querySelector('#garaje .fichas').scrollLeft = fx;
  }
  const decir = r => aviso(t(r === 'ok' ? 'gracias' : r === 'cerrada' ? 'tiendaCerrada' : 'sinCompra'));

  /* ---- la tienda ---- */
  function tienda(volver = portada, donde = '') {
    J.tapar(); const { ed } = J, otra = () => tienda(volver, donde), n = CATALOGO.filter(o => S.tiene(claveDe(o))).length;
    const enlaces = (o, pr = true) => Object.entries(o).map(([k, u]) => (u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(k)}</a>` : pr ? `<span class="nota pronto" style="align-self:center;text-align:center">${esc(k)}<br>${t('pronto')}</span>` : '')).join('');
    const todo = ed.todo || S.e.todo ? `<div class="caja"><h3>${t('todo')}</h3><p>${t('todoYa')}</p></div>` : ed.compras ? `<div class="caja gran"><h3>${t('todo')}</h3><p>${t('todoTxt')}</p><button class="fuerte" data-x="todo">${J.N.precioDe(SKU_TODO, PRECIO_TODO)}</button><p class="nota" style="margin-top:8px">${t('todoNota')}</p></div>` : ed.libre ? `<div class="caja gran"><h3>${t('webLibre')}</h3><p>${t('webLibreTxt')}</p><button class="fuerte" data-x="libre">${t(S.e.libre ? 'desactivar' : 'activar')}</button></div>` : '';
    const apoyo = `<div class="caja" id="apoyo"><h3>${t('apoyar')}</h3><p>${t('apoyarTxt')}</p>${ed.compras ? `<div class="fila">${APOYOS.map(a => `<button data-x="apoya:${a.id}">${t('a_' + a.id.split('_')[1])}<br>${J.N.precioDe(a.id, a.precio)}</button>`).join('')}</div>` : ed.donar ? `<div class="fila">${enlaces({ [t('donar')]: CONFIG.donar })}</div>` : ''}</div>`;
    poner('tienda', `${cab(t('tienda'), bolsa())}<div class="rol"><div class="lectura">${todo}<div class="caja"><h3>${n}/${CATALOGO.length}</h3><div class="poder" style="--v:${n / CATALOGO.length * 100}%"></div><div class="fila"><button data-x="garaje">${t('garaje')}</button></div></div>${apoyo}${ed.descargas ? `<div class="caja"><h3>${t('descargar')}</h3><p>${t('descargarTxt')}</p><div class="fila">${enlaces(CONFIG.descargas)}</div></div><div class="caja"><h3>${t('donde')}</h3><div class="fila">${enlaces(CONFIG.tiendas)}</div></div>` : ''}${ed.compras ? `<div class="pie"><button class="fuerte" data-x="restaura">${t('restaurar')}</button></div>` : ''}</div></div>`,
      { volver, garaje: () => garaje(otra), todo: async () => { decir(await J.N.comprarTodo()); otra(); }, libre: () => { S.e.libre = !S.e.libre; S.guardar(); J.sonido.efecto('premio'); otra(); }, apoya: async id => decir(await J.N.apoyar(id)), restaura: async () => { await J.N.restaurar(); otra(); } }, volver); if (donde) el.querySelector('#' + donde)?.scrollIntoView();
  }

  /* ---- ajustes ---- */
  function ajustes(arriba = 0) {
    J.tapar(); const a = S.e.ajustes, op = (k, l, v) => `<div class="fila">${l.map(([x, n]) => `<button data-x="${k}:${x}" aria-pressed="${String(v) === String(x)}">${n}</button>`).join('')}</div>`, sube = f => v => { const y = el.querySelector('.rol').scrollTop; f(v); S.guardar(); ajustes(y); };
    poner('ajustes', `${cab(t('ajustes'))}<div class="rol"><div class="lectura"><div class="caja"><label for="cIdioma">${t('idioma')}</label><select id="cIdioma" data-c="idioma">${Object.entries(IDIOMAS).map(([k, l]) => `<option value="${k}" ${k === J.L.id ? 'selected' : ''}>${l.nombre}</option>`).join('')}</select><label for="cApodo">${t('apodo')}</label><input id="cApodo" type="text" maxlength="12" autocomplete="off" data-c="apodo" value="${esc(S.e.apodo)}"></div>
      <div class="caja"><label>${t('control')}</label>${op('control', ['botones', 'deslizar', 'inclinar'].map(k => [k, t('k_' + k)]), a.control)}<label>${t('ayuda')}</label>${op('ayuda', [[2, t('alta')], [1, t('media')], [0, t('baja_')]], a.ayuda)}<label>${t('camara')}</label>${op('camara', ['tercera', 'general', 'cenital', 'panoramica'].map((k, i) => [i, t('c_' + k)]), a.camara)}</div>
      <div class="caja"><label for="cSon">${t('sonido')}</label><input id="cSon" type="range" min="0" max="1" step=".05" value="${a.sonido}" data-i="sonido"><label for="cMus">${t('musica')}</label><input id="cMus" type="range" min="0" max="1" step=".05" value="${a.musica}" data-i="musica">${op('emisora', [['', '★'], ...EMISORAS.map((k, i) => [k, `${88 + i * 3}.${i + 1}`])], a.emisora || '')}<div class="fila"><button data-x="vibra" aria-pressed="${a.vibra}">${t('vibracion')}</button></div></div>
      <div class="caja"><label>${t('calidad')}</label>${op('calidad', [0, 1, 2].map(i => [i, t('cal' + i)]), a.calidad)}</div>
      <div class="caja"><h3>${t('partida')}</h3><p class="nota">${t('partidaTxt')}</p><div class="fila"><button data-x="exportar">${t('exportar')}</button><button data-x="importar">${t('importar')}</button><button data-x="borrar">${t('borrar')}</button></div></div><p class="nota">${t('ficcion')} <a href="${CONFIG.privacidad}" style="color:inherit">${t('privacidad')}</a></p></div></div>`,
      { volver: portada, idioma: k => { J.lengua(k); ajustes(); }, apodo: v => { S.e.apodo = v.replace(/[<>&"]/g, '').trim().slice(0, 12) || 'Cero'; S.guardar(); }, control: sube(v => { a.control = v; if (v === 'inclinar') globalThis.DeviceOrientationEvent?.requestPermission?.().catch(() => {}); }), ayuda: sube(v => (a.ayuda = +v)), camara: sube(v => (a.camara = +v)), calidad: sube(v => { a.calidad = +v; J.vista().fijarCalidad(+v); }), emisora: sube(v => { a.emisora = v || null; J.sonido.sintonizar(v || 'pirata'); }), vibra: sube(() => { a.vibra = !a.vibra; J.vibra(40); }),
        sonido: v => { a.sonido = +v; J.volumen(); S.guardar(); }, musica: v => { a.musica = +v; J.volumen(); S.guardar(); }, exportar, importar, borrar }, portada); el.querySelector('.rol').scrollTop = arriba;
  }
  async function exportar() { const d = S.exportar(); let bien = false; try { await navigator.clipboard.writeText(d); bien = true; } catch { /* sin portapapeles */ } if (!nativo()) try { const u = URL.createObjectURL(new Blob([d], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'turno-cero-partida.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 4000); bien = true; } catch { /* sin descargas */ } if (bien) aviso(t('copiado')); else velo(`<h2>${t('exportar')}</h2><textarea rows="6" readonly>${esc(d)}</textarea><button data-x="no">${t('listo')}</button>`, { no: () => ajustes() }); }
  function velo(html, acc, volver = acc.no) { poner('velo', `<div class="caja" role="dialog" aria-modal="true">${html}</div>`, acc, volver, 'velo'); }
  function importar() { const mete = d => { const ok = S.importar(d); aviso(t(ok ? 'importada' : 'malCopia')); if (ok) { J.volumen(); if (S.e.ajustes.idioma) J.lengua(S.e.ajustes.idioma); portada(); } }; velo(`<h2>${t('importar')}</h2><label for="cPega">${t('pegar')}</label><textarea id="cPega" rows="4"></textarea><button class="fuerte" data-x="si">${t('importar')}</button><label for="cArchivo">${t('archivo')}</label><input id="cArchivo" type="file" accept=".json,application/json" data-c="archivo"><button data-x="no">${t('volver')}</button>`, { si: () => mete(el.querySelector('textarea').value), no: () => ajustes(), archivo: async (_, b) => { if (b.files[0]?.size < 5e6) mete(await b.files[0].text()); } }); }
  function borrar() { velo(`<h2>${t('borrar')}</h2><p>${t('borrarTxt')}</p><button data-x="si">${t('si')}</button><button class="fuerte" data-x="no">${t('no')}</button>`, { si: () => { S.borrar(); portada(); }, no: () => ajustes() }); }

  /* ---- pausa, repetición y anuncio de la casa ---- */
  function pausa() { const n = J.C.nivel.n; velo(`<h2>${t('pausa')}</h2><p>${objetivo(J.C.nivel)}</p><button class="fuerte" data-x="no">${t('continuar')}</button><button data-x="otra">${t('otra')}</button><button data-x="fuera">${t('rendirse')}</button><p class="nota" style="text-align:center">${Math.round(1000 / J.vista().ms)} fps · ${t('cal' + S.e.ajustes.calidad)}</p>`, { no: () => J.seguir(), otra: () => correr(n), fuera: () => { J.dejar(); noches(); } }); }
  function repeticion(rep) {
    const lz = document.getElementById('lienzo'), cierra = () => { graba?.stop(); lz.classList.remove('pixel'); J.vista().fijarCalidad(S.e.ajustes.calidad); J.vista().fijarEstilo(J.estilo()); J.volverAlFin(); resultado(...ultimo.slice(0, 1), ultimo[1] && { ...ultimo[1], premios: [], primera: ultimo[1].primera }, ultimo[2]); }; let px = false, graba = null;
    poner('rep', `<div class="cab"><button data-x="volver" aria-label="${t('volver')}">←</button></div><div class="abajo"><input type="range" id="cT" min="0" max="${rep.fin}" step="0.05" value="0" data-i="t" aria-label="${t('tiempo')}"><div class="fila"><button data-x="corre">❚❚</button>${[0.1, 0.25, 1, 2].map(v => `<button data-x="vel:${v}" aria-pressed="${v === rep.vel}">×${v}</button>`).join('')}</div><div class="fila"><button data-x="sigue">${t('seguirCarro')}</button><button data-x="pixel" aria-pressed="false">${t('pixel')}</button><button data-x="tinta">${J.L.tipo('tinta')}</button>${nativo() ? '' : `<button data-x="foto">${t('foto')}</button>${filma() ? `<button data-x="video" aria-pressed="false">${t('video')}</button>` : ''}`}</div></div>`,
      { volver: cierra, t: v => { rep.t = +v; rep.corre = false; el.querySelector('[data-x=corre]').textContent = '▶'; }, corre: (_, b) => { rep.corre = !rep.corre; b.textContent = rep.corre ? '❚❚' : '▶'; }, vel: (v, b) => { rep.vel = +v; for (const q of el.querySelectorAll('[data-x^=vel]')) q.setAttribute('aria-pressed', q === b); }, sigue: () => J.vista().moverGrabado.sigue(), pixel: (_, b) => { px = !px; b.setAttribute('aria-pressed', px); lz.classList.toggle('pixel', px); J.vista().fijarCalidad(px ? -1 : S.e.ajustes.calidad); }, tinta: () => J.vista().fijarEstilo(((J.vista().U.uEstilo.value | 0) + 1) % 11), foto: () => { const a = document.createElement('a'); a.href = J.vista().foto(); a.download = 'turno-cero.jpg'; a.click(); }, video: (_, b) => { if (graba) return graba.stop(); graba = filmar(lz, () => { graba = null; b.setAttribute('aria-pressed', false); b.textContent = t('video'); }, s => { b.textContent = '● ' + s; }); b.setAttribute('aria-pressed', true); rep.corre = true; } }, cierra, '');
  }
  /* ---- el video de la repetición: lo que se ve en el lienzo, hasta 20 segundos, para compartir ---- */
  const TIPOS_V = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  function filma() { return !!HTMLCanvasElement.prototype.captureStream && TIPOS_V.find(q => globalThis.MediaRecorder?.isTypeSupported?.(q)); }
  function filmar(lz, fin, dice) {
    const tipo = filma(), partes = [], g = new MediaRecorder(lz.captureStream(30), { mimeType: tipo, videoBitsPerSecond: 8e6 }); let s = 20; const r = setInterval(() => (--s > 0 ? dice(s) : g.stop()), 1000); dice(s);
    g.ondataavailable = e => { if (e.data.size) partes.push(e.data); };
    g.onstop = async () => {
      clearInterval(r); for (const p of g.stream.getTracks()) p.stop(); fin(); if (!partes.length) return; const f = new File(partes, 'turno-cero.' + (tipo.includes('mp4') ? 'mp4' : 'webm'), { type: tipo.split(';')[0] });
      try { if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
    };
    g.start(500); return g;
  }
  function pintarRep(rep) { const r = el.querySelector('#cT'); if (r && rep.corre) r.value = rep.t; }
  const QUIEN = ['Z', 'G', 'I', 'M', 'T', 'P'];
  function anuncioCasa(n) {
    return new Promise(fin => { const i = n % 6, comp = J.ed.compras; let s = 5; const sale = () => { clearInterval(r); J.sonido.bajar(false); fin(); }; J.sonido.bajar(true);
      poner('anuncio', `<div class="cab"><h2>${t('anuncio')}</h2><button data-x="sale" disabled>${t('anuncioSigue', { n: s })}</button></div><div class="cartel">${busto(QUIEN[i], '¡Ya!')}<h2>${t('casa').split('|')[i]}</h2></div><p class="nota" style="text-align:center">${t('anuncioTxt')}</p>${comp ? `<div class="pie"><button data-x="quita">${t('quitarAnuncios')} · ${J.N.precioDe(SKU_TODO, PRECIO_TODO)}</button></div>` : ''}`, { sale, quita: async () => { const q = await J.N.comprarTodo(); decir(q); if (q === 'ok') sale(); } }, null, '');
      const r = setInterval(() => { const b = el.querySelector('#anuncio [data-x=sale]'); if (!b) return clearInterval(r); if (--s > 0) b.textContent = t('anuncioSigue', { n: s }); else { b.disabled = false; b.textContent = t('seguir'); clearInterval(r); } }, 1000); });
  }
  return { portada, noches, previa, garaje, tienda, ajustes, resultado, pausa, repeticion, pintarRep, anuncioCasa, limpiar, entrar, aviso, fondoGaraje() { const i = Math.floor(Math.min(99, S.e.paso - 1) / 10); return { arriba: innerWidth > innerHeight ? 0.5 : 0.7, fondos: TINTES[i] }; } };
}
