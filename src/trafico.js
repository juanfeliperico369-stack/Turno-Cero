/* Turno Cero · src/trafico.js — el tráfico y la gente de El Poblado (T1.1, 22‑dic‑2026).
   - LOS CARROS van por las vías de carros cargadas (calles.viales), por la derecha, en su carril (las avenidas de 4 o más
     carriles tienen dos por sentido). Siguen al de adelante con el modelo del conductor inteligente (IDM), frenan por ti, por
     la gente que cruza y por el que tienen al frente, y esquivan los carros estacionados abriéndose hacia la raya del centro.
     En cada cruce de tres vías o más entra uno a la vez (una reserva por nodo, con paciencia de 5 s para que nadie se trabe).
     Al llegar al final de una vía eligen la siguiente, con más ganas de seguir derecho que de voltear; en una calle ciega dan
     la vuelta en U. Los límites son los de Medellín: 30 km/h en el barrio, 50 en las avenidas y 60 en las vías rápidas.
   - LA GENTE camina por los andenes (y por el centro de las peatonales), a su paso, y se aparta si un carro se le viene.
     Nadie se lastima: en todo público, la gente esquiva y los carros frenan.
   - Todo aparece en un anillo alrededor tuyo, lejos de lo que mira la cámara, y se va cuando queda lejos. Lo que se dibuja se
     interpola entre pasos (60 Hz de simulación), y los carros van en un solo lote del motor (CapaTrafico: una llamada de dibujo).
   - Para chocar: choca(cuerpo nuevo, cuerpo de antes) solo bloquea si el choque se hace más hondo, para que nunca quedes trabado
     con un carro encima; ocupado(x, z, r) sirve para no aparecer encima de uno.
   Coordenadas del mapa: x al este y z al norte; el rumbo 0 es el norte (el mismo de estado.rumbo). */
import { CapaTrafico } from '../motor/src/render/trafico.js';

const LIMITE = { local: 8.3, avenida: 13.9, carretera: 16.6 };
const TOPE = { baja: { carros: 12, gente: 6 }, media: { carros: 20, gente: 10 }, alta: { carros: 28, gente: 14 } };
const ANILLO = { carros: [70, 200], gente: [25, 95] }, FUERA = { carros: 250, gente: 130 };
const IDM = { a: 1.8, b: 3.2, s0: 2.2, T: 1.25 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* el punto de una vía a la distancia s en el sentido dir (1: de desde a hasta), corrido off metros a la derecha de la marcha */
function enVia(via, dir, s, off, o) {
  const ps = via.pts, D = via.dist, n = ps.length, sg = clamp(dir > 0 ? s : via.total - s, 0, via.total);
  let i = 1; while (i < n - 1 && D[i] < sg) i++;
  const l = D[i] - D[i - 1] || 1, u = clamp((sg - D[i - 1]) / l, 0, 1);
  let dx = (ps[i][0] - ps[i - 1][0]) / l, dz = (ps[i][1] - ps[i - 1][1]) / l;
  if (dir < 0) { dx = -dx; dz = -dz; }
  o.x = ps[i - 1][0] + (ps[i][0] - ps[i - 1][0]) * u + dz * off;
  o.z = ps[i - 1][1] + (ps[i][1] - ps[i - 1][1]) * u - dx * off;
  o.rumbo = Math.atan2(dx, dz); o.fx = dx; o.fz = dz;
  return o;
}
/* el rumbo con que se sale de una vía por su nodo de llegada, y con el que se entra desde el de salida */
function rumboExtremo(via, dir, alFinal) {
  const ps = via.pts, n = ps.length;
  const [a, b] = (dir > 0) === alFinal ? [ps[n - 2], ps[n - 1]] : [ps[1], ps[0]];
  return alFinal ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.atan2(a[0] - b[0], a[1] - b[1]);
}
const nodoFinal = (via, dir) => (dir > 0 ? via.hasta : via.desde);

export function crearTrafico({ THREE, escena, marco, calles, altura, crearModelo, animarPersona, estacionados = () => [], calidad = 'media', azar = Math.random }) {
  const tope = TOPE[calidad] || TOPE.media;
  const capa = new CapaTrafico({ tope: TOPE.alta.carros, marco });
  capa.raiz.name = 'trafico'; escena.add(capa.raiz);
  const carros = [], gente = [], reservas = new Map(), tmp = {};
  let num = 0, siguiente = 0, jugador = { x: 0, z: 0, rumbo: 0, velocidad: 0, enVehiculo: false };
  const cuenta = { altas: 0, bajas: 0, esperas: 0, golpes: 0 };

  /* la altura de la vía en ese punto (la misma rasante que se pisa, calles.bajo) */
  const alturaEn = (via, x, z, yRef) => {
    const vs = calles.bajo(x, z, altura(x, z));
    let mejor = null;
    for (const v of vs) if (v.via.id === via.id) return v.y;
    for (const v of vs) if (mejor === null || Math.abs(v.y - yRef) < Math.abs(mejor - yRef)) mejor = v.y;
    return mejor ?? altura(x, z) ?? yRef;
  };

  /* ---------- elegir por dónde seguir ---------- */
  function siguienteVia(via, dir, paraGente) {
    const nodo = nodoFinal(via, dir), r0 = rumboExtremo(via, dir, true);
    const ops = (paraGente ? calles.deNodoTodas : calles.deNodo).get(nodo) || [];
    let total = 0; const pesos = [];
    for (const w of ops) {
      if (w.id === via.id) { pesos.push(0); continue; }
      const d = w.desde === nodo ? 1 : -1, r1 = rumboExtremo(w, d, false);
      const c = Math.cos(r1 - r0), p = c > 0.7 ? 3 : c > -0.3 ? 1.2 : 0.15;
      pesos.push(p); total += p;
    }
    if (!total) return null;
    let k = azar() * total;
    for (let i = 0; i < ops.length; i++) { k -= pesos[i]; if (k <= 0 && pesos[i]) return { via: ops[i], dir: ops[i].desde === nodo ? 1 : -1 }; }
    return null;
  }
  const carrilesPorSentido = via => Math.max(1, Math.floor((via.carriles || 2) / 2));
  const offCarril = (via, k) => { const w = via.calzada / Math.max(2, via.carriles || 2); return w * (Math.min(k, carrilesPorSentido(via) - 1) + 0.5); };
  /* el corte antes del cruce: donde para el que espera (en los cruces de tres vías o más) */
  const corte = nodo => ((calles.deNodo.get(nodo)?.length || 0) >= 3 ? 7 : 0);

  /* ---------- nacer y morir ---------- */
  const camaraMira = (x, z) => {
    const dx = x - jugador.x, dz = z - jugador.z, d = Math.hypot(dx, dz) || 1;
    return (dx * Math.sin(jugador.rumbo) + dz * Math.cos(jugador.rumbo)) / d > 0.35 && d < 150;
  };
  function lugar(lista, [r0, r1], minLargo) {
    for (let intento = 0; intento < 8; intento++) {
      const via = lista[Math.floor(azar() * lista.length)];
      if (!via || via.total < minLargo) continue;
      const dir = azar() < 0.5 ? 1 : -1, s = minLargo / 2 + azar() * (via.total - minLargo);
      enVia(via, dir, s, 0, tmp);
      const d = Math.hypot(tmp.x - jugador.x, tmp.z - jugador.z);
      if (d < r0 || d > r1 || camaraMira(tmp.x, tmp.z)) continue;
      return { via, dir, s };
    }
    return null;
  }
  function nacerCarro() {
    const l = lugar(calles.viales, ANILLO.carros, 18); if (!l) return;
    if (carros.some(c => c.via === l.via && c.dir === l.dir && Math.abs(c.s - l.s) < 14)) return;
    const c = { id: 'tr' + (++num), via: l.via, dir: l.dir, s: l.s, k: Math.floor(azar() * carrilesPorSentido(l.via)), off: 0, v: 0, k0: 0.9 + azar() * 0.2,
      largo: 3.9 + azar() * 0.8, ancho: 1.72 + azar() * 0.12, espera: 0, golpe: 0, sig: null, x: 0, z: 0, y: 0, rumbo: 0, px: 0, pz: 0, py: 0, pr: 0 };
    c.off = offCarril(c.via, c.k); c.v = (LIMITE[c.via.tipo] || LIMITE.local) * 0.6;
    colocar(c, true); c.sig = siguienteVia(c.via, c.dir, false); carros.push(c); cuenta.altas++;
  }
  function nacerPersona() {
    const l = lugar(calles.caminables, ANILLO.gente, 6); if (!l) return;
    const p = { id: 'pe' + (++num), via: l.via, dir: l.dir, s: l.s, lado: azar() < 0.5 ? 1 : -1, aparte: 0, v: 1.1 + azar() * 0.5, x: 0, z: 0, y: 0, rumbo: 0, px: 0, pz: 0, py: 0,
      modelo: crearModelo('persona'), fase: azar() * 10, mueve: 0 };
    p.modelo.traverse(m => { if (m.isMesh) m.castShadow = calidad !== 'baja'; });
    escena.add(p.modelo); colocarPersona(p, true); gente.push(p); cuenta.altas++;
  }
  const offAnden = (via, lado) => (via.tipo === 'peatonal' ? lado * Math.min(1, via.medio * 0.4) : lado * Math.max(via.calzada / 2 + 0.6, (via.calzada / 2 + via.medio) / 2));

  function colocar(c, inicial) {
    if (!inicial) { c.px = c.x; c.pz = c.z; c.py = c.y; c.pr = c.rumbo; }
    enVia(c.via, c.dir, c.s, c.off, tmp); c.x = tmp.x; c.z = tmp.z; c.rumbo = tmp.rumbo; c.fx = tmp.fx; c.fz = tmp.fz;
    c.y = alturaEn(c.via, c.x, c.z, c.y || jugadorY);
    if (inicial) { c.px = c.x; c.pz = c.z; c.py = c.y; c.pr = c.rumbo; }
  }
  function colocarPersona(p, inicial) {
    if (!inicial) { p.px = p.x; p.pz = p.z; p.py = p.y; }
    enVia(p.via, p.dir, p.s, offAnden(p.via, p.lado) + p.aparte * p.lado, tmp); p.x = tmp.x; p.z = tmp.z; p.rumbo = tmp.rumbo;
    p.y = alturaEn(p.via, p.x, p.z, p.y || jugadorY);
    if (inicial) { p.px = p.x; p.pz = p.z; p.py = p.y; }
  }
  function quitarCarro(i) { const c = carros[i]; for (const [n, id] of reservas) if (id === c.id) reservas.delete(n); carros.splice(i, 1); cuenta.bajas++; }
  function quitarPersona(i) { gente[i].modelo.removeFromParent(); gente.splice(i, 1); cuenta.bajas++; }

  /* ---------- lo que hay adelante ---------- */
  /* la distancia libre hasta lo que está en el carril de c (un cuerpo con x, z, medio ancho), o Infinity */
  function hueco(c, x, z, medio, alcance) {
    const dx = x - c.x, dz = z - c.z, a = dx * c.fx + dz * c.fz;
    if (a <= -1 || a > alcance) return Infinity;
    const lat = Math.abs(dx * c.fz - dz * c.fx);
    return lat < c.ancho / 2 + medio + 0.35 ? a - c.largo / 2 - medio : Infinity;
  }
  let jugadorY = 0;
  function pasoCarro(c, dt) {
    const vmax = (LIMITE[c.via.tipo] || LIMITE.local) * c.k0;
    if (c.golpe > 0) { c.golpe -= dt; c.v = Math.max(0, c.v - 8 * dt); colocar(c, false); return; }
    let gap = Infinity, vLider = vmax;
    /* el de adelante en la misma vía y sentido, y el que ya entró a la siguiente */
    for (const o of carros) {
      if (o === c) continue;
      if (o.via === c.via && o.dir === c.dir && o.s > c.s && Math.abs(o.off - c.off) < 1.8) { const g = o.s - c.s - (o.largo + c.largo) / 2; if (g < gap) { gap = g; vLider = o.v; } }
      else if (c.sig && o.via === c.sig.via && o.dir === c.sig.dir && o.s < 25) { const g = c.via.total - c.s + o.s - (o.largo + c.largo) / 2; if (g < gap) { gap = g; vLider = o.v; } }
      else if (Math.abs(o.x - c.x) < 14 && Math.abs(o.z - c.z) < 14) { const g = hueco(c, o.x, o.z, o.ancho / 2, 12); if (g < gap) { gap = g; vLider = 0; } }
    }
    /* tú y la gente que cruza */
    const gj = hueco(c, jugador.x, jugador.z, jugador.enVehiculo ? 0.95 : 0.4, 30); if (gj < gap) { gap = gj; vLider = jugador.enVehiculo ? Math.min(jugador.velocidad, vmax) : 0; }
    for (const p of gente) { const g = hueco(c, p.x, p.z, 0.35, 18); if (g < gap) { gap = g; vLider = 0; } }
    /* los estacionados: me abro hacia el centro si caben; si no, paro detrás */
    let offQuiero = offCarril(c.via, c.k);
    for (const e of estacionados()) {
      if (Math.abs(e.x - c.x) > 26 || Math.abs(e.z - c.z) > 26) continue;
      const dx = e.x - c.x, dz = e.z - c.z, a = dx * c.fx + dz * c.fz; if (a < -3 || a > 24) continue;
      const lat = dx * c.fz - dz * c.fx, borde = lat - e.v.ancho / 2;   // lat > 0: a la derecha
      if (lat > 0 && borde < c.off + c.ancho / 2 + 0.3) {
        const cabe = borde - c.ancho / 2 - 0.3;
        if (cabe > -0.2) offQuiero = Math.min(offQuiero, Math.max(0.15, cabe));
        else { const g = a - c.largo / 2 - e.v.largo / 2 - 1; if (g < gap) { gap = g; vLider = 0; } }
      }
    }
    c.off += clamp(offQuiero - c.off, -1.4 * dt, 1.4 * dt);
    /* el cruce: uno a la vez, con paciencia */
    const nodo = nodoFinal(c.via, c.dir), resta = c.via.total - c.s, cut = corte(nodo);
    if (cut && resta < cut + 12) {
      const due = reservas.get(nodo);
      if (!due || due === c.id || c.espera > 5) { reservas.set(nodo, c.id); }
      else { const g = resta - cut - c.largo / 2; if (g < gap) { gap = g; vLider = 0; } c.espera += dt; cuenta.esperas += dt; }
    }
    /* sin siguiente: la vuelta en U al final, despacio */
    if (!c.sig && resta < 10) vLider = Math.min(vLider, 3);
    /* IDM */
    const dv = c.v - vLider, sEst = IDM.s0 + Math.max(0, c.v * IDM.T + c.v * dv / (2 * Math.sqrt(IDM.a * IDM.b)));
    const acc = IDM.a * (1 - (c.v / vmax) ** 4 - (gap < 200 ? (sEst / Math.max(0.1, gap)) ** 2 : 0));
    c.v = clamp(c.v + clamp(acc, -9, IDM.a) * dt, 0, vmax);
    c.s += c.v * dt;
    if (c.s >= c.via.total) {
      for (const [n, id] of reservas) if (id === c.id && n !== nodo) reservas.delete(n);
      const resto = c.s - c.via.total;
      if (c.sig) { c.via = c.sig.via; c.dir = c.sig.dir; c.s = resto; }
      else { c.dir = -c.dir; c.s = resto; }
      c.k = Math.min(c.k, carrilesPorSentido(c.via) - 1); c.espera = 0; c.sig = siguienteVia(c.via, c.dir, false);
    } else if (c.s > 12) {
      /* ya salió del cruce de donde venía: lo suelta */
      const atras = c.dir > 0 ? c.via.desde : c.via.hasta; if (reservas.get(atras) === c.id) reservas.delete(atras);
    }
    colocar(c, false);
  }
  function pasoPersona(p, dt) {
    /* se aparta si un carro (tú) se le viene encima rápido */
    const dx = p.x - jugador.x, dz = p.z - jugador.z, d = Math.hypot(dx, dz);
    const amenaza = jugador.enVehiculo && jugador.velocidad > 2.5 && d < 7;
    p.aparte = clamp(p.aparte + (amenaza ? 3.5 : -0.8) * dt, 0, 2.2);
    const quieto = !jugador.enVehiculo && d < 1.1;
    p.mueve = quieto ? 0 : amenaza ? p.v * 1.6 : p.v;
    p.s += p.mueve * dt;
    if (p.s >= p.via.total) {
      const sig = siguienteVia(p.via, p.dir, true);
      if (sig) { p.s -= p.via.total; p.via = sig.via; p.dir = sig.dir; }
      else { p.dir = -p.dir; p.s = 0; p.lado = -p.lado; }
    }
    colocarPersona(p, false);
  }

  /* ---------- lo que se llama desde la escena ---------- */
  function rehacer() {
    /* las vías son nuevas (otra rejilla): cada uno sigue en la suya por su id, o se va */
    for (let i = carros.length - 1; i >= 0; i--) {
      const c = carros[i], v = calles.porId.get(c.via.id);
      if (!v || !calles.deNodo.has(v.desde)) { quitarCarro(i); continue; }
      c.via = v; c.sig = siguienteVia(v, c.dir, false);
    }
    for (let i = gente.length - 1; i >= 0; i--) { const p = gente[i], v = calles.porId.get(p.via.id); if (!v) quitarPersona(i); else p.via = v; }
  }
  function paso(dt, t, j) {
    jugador = j; jugadorY = j.y ?? jugadorY;
    for (const c of carros) pasoCarro(c, dt);
    for (const p of gente) pasoPersona(p, dt);
    if (t < siguiente) return;
    siguiente = t + 0.25;
    for (let i = carros.length - 1; i >= 0; i--) { const c = carros[i], d = Math.hypot(c.x - j.x, c.z - j.z); if (d > FUERA.carros && !camaraMira(c.x, c.z)) quitarCarro(i); }
    for (let i = gente.length - 1; i >= 0; i--) { const p = gente[i], d = Math.hypot(p.x - j.x, p.z - j.z); if (d > FUERA.gente && !camaraMira(p.x, p.z)) quitarPersona(i); }
    if (carros.length < tope.carros && calles.viales.length) nacerCarro();
    if (gente.length < tope.gente && calles.caminables.length) nacerPersona();
  }
  const mezcla = (a, b, f) => a + (b - a) * f;
  const mezclaAng = (a, b, f) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * f;
  const vistos = [];
  function dibujar(alfa, t) {
    vistos.length = 0;
    for (const c of carros) vistos.push({ id: c.id, x: mezcla(c.px, c.x, alfa), y: mezcla(c.py, c.y, alfa), z: mezcla(c.pz, c.z, alfa), rumbo: mezclaAng(c.pr, c.rumbo, alfa), ancho_m: c.ancho, largo_m: c.largo });
    capa.actualizar(vistos, { x: jugador.x, z: jugador.z, radio: 400 });
    for (const p of gente) {
      marco.colocarModelo(p.modelo, { x: mezcla(p.px, p.x, alfa), y: mezcla(p.py, p.y, alfa), z: mezcla(p.pz, p.z, alfa) }, p.rumbo);
      animarPersona(p.modelo, t + p.fase, p.mueve);
    }
  }
  /* la penetración de un cuerpo (puntos con radio) en un carro: > 0 si se meten */
  function hondo(cuerpo, y) {
    let peor = 0, quien = null;
    for (const c of carros) {
      if (Math.abs(c.y - y) > 2.2 || Math.abs(c.x - cuerpo.puntos[0].x) > 9 || Math.abs(c.z - cuerpo.puntos[0].z) > 9) continue;
      for (const q of cuerpo.puntos) {
        const dx = q.x - c.x, dz = q.z - c.z, lon = Math.abs(dx * c.fx + dz * c.fz), lat = Math.abs(dx * c.fz - dz * c.fx);
        const p = Math.min(c.largo / 2 + cuerpo.radio - lon, c.ancho / 2 + cuerpo.radio - lat);
        if (p > peor) { peor = p; quien = c; }
      }
    }
    return { peor, quien };
  }
  /** ¿moverse al cuerpo `nuevo` choca con un carro? Solo si el choque se hace más hondo que en `antes`. */
  function choca(nuevo, antes, y, velocidad = 0) {
    const a = hondo(nuevo, y); if (!a.quien) return false;
    const b = hondo(antes, y); if (a.peor <= b.peor + 1e-3) return false;
    if (velocidad > 4 && a.quien.golpe <= 0) { a.quien.golpe = 2.5; cuenta.golpes++; }
    return true;
  }
  const ocupado = (x, z, r = 3) => carros.some(c => Math.hypot(c.x - x, c.z - z) < r + c.largo / 2);
  return {
    rehacer, paso, dibujar, choca, ocupado,
    luces: v => capa.luces(v),
    estado: () => ({ carros: carros.length, gente: gente.length, tope, reservas: reservas.size, ...cuenta, quietos: carros.filter(c => c.v < 0.3).length }),
  };
}
