/* Turno Cero · src/carrera/sueltos.js — lo que hay suelto en la orilla: conos, canecas, cajas de fruta y sillas de plástico. Quien
   les pega los manda a volar: toman la velocidad del carro, giran, rebotan contra el piso, ruedan y se quedan donde caigan.
   Es física de verdad (masa, rebote, roce y giro), pero solo de adorno: no frena a nadie, así que no cambia la carrera. */
import { THREE, color as C } from './comic.js';
import { enPista, ubicar, azar, limitar } from './pista.js';

const G = 19, TIPOS = { conito: { alto: 0.33, r: 0.4, rebote: 0.45, liviano: 1 }, caneca: { alto: 0.45, r: 0.5, rebote: 0.3, liviano: 0.8 }, guacal: { alto: 0.28, r: 0.55, rebote: 0.25, liviano: 0.85 }, rimax: { alto: 0.45, r: 0.5, rebote: 0.4, liviano: 1.05 } };
const POR = { ladera: ['guacal', 'rimax', 'caneca', 'rimax'], ciudad: ['caneca', 'conito', 'guacal'], viaducto: ['conito'], monte: ['conito', 'guacal'], flores: ['guacal', 'rimax'], tunel: ['conito'], canon: ['conito', 'caneca'], festival: ['rimax', 'caneca', 'conito'], estadio: ['conito'], desierto: ['conito', 'caneca'], granfestival: ['rimax', 'conito', 'caneca'] };
const COLOR = { conito: ['#ff6a1f'], caneca: ['#2f6f5a', '#3a5a8a', '#4a4658'], guacal: ['#d0a060', '#b98a4a'], rimax: ['#f4f1e8', '#c4312d', '#2f6fae', '#2f8f5a'] };

export function crearSueltos(p, { limite, pieza, piso, solido, linea, calidad = 1 }) {
  const tipos = POR[p.bioma], grupo = new THREE.Group(), L = [], r = azar('sueltos-' + p.id); if (!tipos) return { grupo, paso: () => 0, reinicia() {}, libera() {} };
  /* hasta dónde ruedan: la pared de las casas, la baranda, o monte abajo */
  const pared = limite + ({ ladera: 2.1, ciudad: 2.1, viaducto: 0.4, estadio: 0.4, festival: 0.4, granfestival: 0.4, tunel: 1 }[p.bioma] ?? 999), aqui = {};
  /* van en montoncitos en la orilla, nunca en la línea de carrera, y más por fuera de las curvas */
  for (let s = 60; s < p.largo - 60; s += (34 + r() * 50) / [0.5, 1, 1.3][calidad]) {
    const q = enPista(p, s, 0, {}), l = Math.abs(q.k) > 0.006 ? Math.sign(q.k) : r() < 0.5 ? -1 : 1, t = tipos[Math.floor(r() * tipos.length)], n = 1 + Math.floor(r() * 3.4);
    for (let i = 0; i < n; i++) { const a = enPista(p, s + i * (t === 'conito' ? 3.2 : 0.95), l * (limite - 0.15 - (t === 'conito' ? 0.2 : r() * 0.5)), {}); L.push({ t, x: a.x, y: a.y + TIPOS[t].alto, z: a.z, s: a.s, i: Math.round(s / p.paso), vx: 0, vy: 0, vz: 0, giro: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a.h + (t === 'rimax' ? l * -1.57 : 0) + (r() - 0.5) * 0.7), ex: 0, ey: 0, ez: 0, vivo: 0, c: COLOR[t][Math.floor(r() * COLOR[t].length)] }); }
  }
  const mallas = {}, mt = new THREE.Matrix4(), v = new THREE.Vector3(), uno = new THREE.Vector3(1, 1, 1), q = new THREE.Quaternion(), eje = new THREE.Vector3(), pone = o => mallas[o.t].m.setMatrixAt(o.n, mt.compose(v.set(o.x, o.y, o.z), o.giro, uno));
  for (const t of new Set(L.map(o => o.t))) { const l = L.filter(o => o.t === t), g = pieza(t), m = new THREE.InstancedMesh(g, solido, l.length), k = new THREE.InstancedMesh(g, linea, l.length); k.instanceMatrix = m.instanceMatrix; m.frustumCulled = k.frustumCulled = false; mallas[t] = { m, k }; l.forEach((o, n) => { o.n = n; m.setColorAt(n, C(o.c)); pone(o); }); grupo.add(m); if (calidad) grupo.add(k); }
  const vivos = new Set();
  function golpear(o, a, lat, fuerza) {
    const T = TIPOS[o.t], sh = Math.sin(a.c ?? a.h), ch = Math.cos(a.c ?? a.h), k = Math.min(a.v, 60) * T.liviano; o.vivo = 6; vivos.add(o);
    o.vx = sh * k * (0.75 + Math.random() * 0.35) - ch * lat * k * 0.22; o.vz = ch * k * (0.75 + Math.random() * 0.35) + sh * lat * k * 0.22; o.vy = 2.4 + k * (0.1 + Math.random() * 0.09); const w = k * 0.32; o.ex = ch * w + (Math.random() - 0.5) * 6; o.ey = (Math.random() - 0.5) * 12; o.ez = -sh * w + (Math.random() - 0.5) * 6; return fuerza;
  }
  /** Un paso. autos: [jugador, …rivales]. Devuelve la fuerza del golpe del jugador (0 si no le pegó a nada). */
  function paso(dt, autos) {
    let g = 0; dt = Math.min(dt, 0.05);
    for (let w = 0; w < autos.length; w++) { const a = autos[w]; if (!(a.v > 2) || a.eliminado) continue; const sh = Math.sin(a.h), ch = Math.cos(a.h); for (const o of L) { const dx = o.x - a.x, dz = o.z - a.z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5 || o.vivo > 5.6 || Math.abs(o.y - a.y) > 2) continue; const al = dx * sh + dz * ch, la = -dx * ch + dz * sh, T = TIPOS[o.t]; if (Math.abs(al) < 2.2 + T.r && Math.abs(la) < 0.95 + T.r) { golpear(o, a, limitar(la, -1, 1), 1); if (!w) g = Math.max(g, a.v); } } }
    for (const o of vivos) {
      const T = TIPOS[o.t]; o.vivo -= dt; o.vy -= G * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; ubicar(p, o.x, o.z, o.i, aqui); o.i = aqui.i; if (Math.abs(aqui.d) > pared) { const l = Math.sign(aqui.d), h = aqui.h, e = enPista(p, aqui.s, l * pared, {}), w = (-o.vx * Math.cos(h) + o.vz * Math.sin(h)) * l; o.x = e.x; o.z = e.z; if (w > 0) { o.vx += Math.cos(h) * l * w * 1.35; o.vz -= Math.sin(h) * l * w * 1.35; o.ey *= -1; } }
      const suelo = (Math.abs(aqui.d) < limite + 1.8 ? aqui.y + 0.04 : piso(o.x, o.z)) + T.alto * 0.72;
      if (o.y < suelo) { o.y = suelo; const quieto = Math.abs(o.vy) < 1.6; o.vy = quieto ? 0 : -o.vy * T.rebote; const f = Math.exp(-dt * 2.2) * (quieto ? 1 : 0.78); o.vx *= f; o.vz *= f; const h = Math.exp(-dt * (quieto ? 4 : 1.5)); /* al tocar el piso rueda hacia donde va */ o.ex = (o.ex * 0.7 + o.vz * 0.3 / T.r * 0.6) * h; o.ez = (o.ez * 0.7 - o.vx * 0.3 / T.r * 0.6) * h; o.ey *= h; }
      const w = Math.hypot(o.ex, o.ey, o.ez); if (w > 0.01) o.giro.premultiply(q.setFromAxisAngle(eje.set(o.ex / w, o.ey / w, o.ez / w), w * dt)); pone(o); mallas[o.t].m.instanceMatrix.needsUpdate = true;
      if (o.vivo <= 0 && Math.hypot(o.vx, o.vz) < 0.4) vivos.delete(o); else if (o.vivo <= 0) o.vivo = 0.3;
    }
    return g;
  }
  /** Todo vuelve a su sitio (para la repetición). */
  function reinicia() { vivos.clear(); for (const o of L) { o.x = o.x0; o.y = o.y0; o.z = o.z0; o.i = o.i0; o.giro.copy(o.g0); o.vx = o.vy = o.vz = o.ex = o.ey = o.ez = o.vivo = 0; pone(o); } for (const t in mallas) mallas[t].m.instanceMatrix.needsUpdate = true; }
  for (const o of L) { o.x0 = o.x; o.y0 = o.y; o.z0 = o.z; o.i0 = o.i; o.g0 = o.giro.clone(); }
  /** Para la prueba: un carro a 100 km/h por toda la orilla. Devuelve qué salió mal, o ''. */
  function probar() {
    let hondo = 0, pegados = 0; const a = {}; for (const l of [-1, 1]) for (let s = 0; s < p.largo; s += 0.46) { enPista(p, s, l * (limite - 0.4), a); a.v = 28; if (paso(1 / 60, [a])) pegados++; for (const o of vivos) if (!(o.y > Math.min(aquiPiso(o), o.piso ?? 1e9) - 0.2)) hondo++; }
    for (let i = 0; i < 1200 && vivos.size; i++) paso(1 / 60, []); return hondo ? hondo + ' objetos atraviesan el piso' : L.length && !pegados ? 'no se le pega a nada' : vivos.size ? vivos.size + ' objetos no paran' : '';
  }
  const aquiPiso = o => { ubicar(p, o.x, o.z, o.i, aqui); return Math.abs(aqui.d) < limite + 1.8 ? aqui.y : piso(o.x, o.z); };
  return { grupo, paso, reinicia, probar, cuantos: () => L.length, volando: () => vivos.size, libera() { for (const t in mallas) { mallas[t].m.dispose(); mallas[t].k.dispose(); } } };
}
