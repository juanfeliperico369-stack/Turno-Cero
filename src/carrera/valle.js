/* Turno Cero · src/carrera/valle.js — el Valle de Aburrá visto desde el aire: el río canalizado, la autopista con carros, el metro,
   las manzanas del plano y los barrios que trepan la ladera por calles que siguen la montaña. Nada va suelto: cada casa tiene su
   lote, su calle y su cimiento. Usa las herramientas del decorado (ctx), que ya saben la altura exacta del suelo dibujado. */
import { THREE, color as C } from './comic.js';
import { enPista, indice } from './pista.js';

export const FONDO = 22, PLANO = 96;   /* metros del corredor al fondo del valle · hasta dónde llega lo plano */
/* las calles paralelas al río y las hileras de casas, por su distancia al eje */
const CALLES = [58, 82, 108, 138, 168, 198, 228], HILERAS = [[69, 12, 0], [95, 13, 0], [118.5, 9, 1], [128.5, 9, 1], [148.5, 9, 1], [158.5, 9, 1], [178.5, 9, 2], [188.5, 9, 2], [208.5, 9, 2], [218.5, 9, 2], [238, 9, 3]];

export function vestirValle(ctx) {
  const { p, r, T, L: _L, pon, edificio, cinta, franja, sitio, piso, cerca, libre, reservar, col, densidad, lado, trozoDe, matCalle, M, dobles, matAgua, solido, linea, grupo, vivos, calidad, loc } = ctx;
  const asf = C('#5b5868'), con = C('#a9a49c'), agua = C('#5f8a80'), pasto = C('#6d8a58');
  /* el río en su canal, con las dos calzadas de la autopista */
  cinta([[-26.6, -FONDO + 0.3, pasto], [-24, -FONDO + 0.5, pasto], [-14, -FONDO - 4.2, con], [-13.8, -FONDO - 4.5, con]].reverse(), dobles); cinta([[-13.9, -FONDO - 4.3, agua], [13.9, -FONDO - 4.3, agua]].reverse(), matAgua); cinta([[13.8, -FONDO - 4.5, con], [14, -FONDO - 4.2, con], [24, -FONDO + 0.5, pasto], [26.6, -FONDO + 0.3, pasto]].reverse(), dobles);
  const via = M(matCalle({ ...p, medio: 7, bioma: 'viaducto', id: 'autopista', tierra: false }, '#676475'));
  for (const s of [-1, 1]) { cinta([[s * 34 - 7.6, -FONDO + 0.62], [s * 34, -FONDO + 0.7], [s * 34 + 7.6, -FONDO + 0.62]], via, { sd: true, centro: s * 34 }); cinta([[s * 34 - 8.4, -FONDO - (s > 0 ? 0.6 : 9), con], [s * 34 - 7.6, -FONDO + 0.6, con]], dobles); cinta([[s * 34 + 8.4, -FONDO - (s < 0 ? 0.6 : 9), con], [s * 34 + 7.6, -FONDO + 0.6, con]], dobles); }
  /* las calles de los barrios: siguen la curva de la montaña */
  for (const l of [-1, 1]) for (const d of CALLES) franja(i => [l * d, i], 0, p.n - 1, d < 100 ? 7 : 5.4, asf);
  /* las transversales: suben del río al último barrio */
  const cruces = new Set(); for (let i = 14; i < p.n - 8; i += 17 + Math.floor(r() * 5)) cruces.add(i);
  for (const i of cruces) for (const l of [-1, 1]) { const alto = 5 + Math.floor(r() * 2.4); const fin = CALLES[Math.min(CALLES.length - 1, alto)]; franja(k => [l * (43 + (fin - 43) * k / 24), i], 0, 24, 5, asf, true); }
  const enCruce = s => { const i = s / p.paso; for (const c of cruces) if (Math.abs(c - i) * p.paso < 9.5) return true; return false; };

  /* cada trecho de ladera es un barrio distinto, como en la ciudad */
  const PLANOS = [['comercio', 4], ['aptos', 3], ['casona', 2], ['vidrio', 1], ['bodega', 1.4]], COMUNA = [['ladrillo', 7], ['pintada', 3.4], ['tienda', 1], ['mural', 0.5]], POBLADO = [['torre', 4], ['blanca', 2.4], ['aptos', 3], ['casona', 1.4]], TRADICIONAL = [['aptos', 3.5], ['casona', 3], ['pintada', 2], ['tienda', 1.4]];
  const saca = m => { let q = r() * m.reduce((a, o) => a + o[1], 0); for (const [t, w] of m) if ((q -= w) <= 0) return T[t]; return T[m[0][0]]; };
  const barrios = l => Array.from({ length: Math.ceil(p.largo / 380) + 1 }, (_, i) => [COMUNA, l > 0 ? POBLADO : TRADICIONAL, COMUNA, l > 0 ? TRADICIONAL : COMUNA][(i + (l > 0 ? 0 : 2)) % 4]);
  for (const l of [-1, 1]) {
    const B = barrios(l);
    for (const [d, fo0, zona] of HILERAS) {
      let s = 8 + r() * 6; while (s < p.largo - 10) {
        const m = zona === 0 ? PLANOS : B[Math.floor((s + d * 0.6) / 380)] || COMUNA, t = saca(m), torre = t[1] >= 8, comuna = m === COMUNA;
        const an = torre ? 14 + r() * 4 : t[0] === 8 ? 20 : zona === 0 ? 10 + r() * 7 : comuna ? 6 + r() * 3.4 : 9 + r() * 5, hueco = zona === 3 ? 0.55 : zona === 2 ? 0.2 : comuna ? 0.05 : 0.13;
        if (enCruce(s + an / 2)) { s += 5; continue; }
        if (r() > hueco * (densidad < 1 ? 1.8 : 1)) edificio(s + an / 2, l * d, an - 0.5, torre ? 13 : fo0 - r() * 1.2, { t, lejos: true, tope: zona === 0 ? (d < 80 ? 6 : 16) : comuna ? 4 : 18 });
        else if (zona < 3 && r() < 0.6) pon('copa', Math.round(s / p.paso), ...suelto(s + an / 2, l * d), r() * 6, 1 + r() * 0.6, verde());
        s += an + (torre ? 7 + r() * 8 : comuna ? 0.2 + r() * 0.9 : 1.4 + r() * 3);
      }
    }
  }
  function suelto(s, d) { const q = enPista(p, s, d, loc), x = q.x, z = q.z; return [x, piso(x, z), z]; }
  function verde() { return r() < 0.16 ? '#f7c531' : col(['#4f8a4a', '#437a45', '#5c9a50', '#3f7a45', '#6a9a48']); }
  /* los árboles: en fila junto al río y a la autopista, y el bosque de los cerros */
  for (const l of [-1, 1]) {
    for (let s = 5; s < p.largo - 5; s += 9 / densidad) for (const d of [23.5, 45.5]) if (r() < 0.8) pon('copa', Math.round(s / p.paso), ...suelto(s + r() * 4, l * (d + r() * 1.4)), r() * 6, 0.8 + r() * 0.5, verde());
    for (let s = 5; s < p.largo - 5; s += 5.5 / densidad) { const d = 246 + r() * r() * 70; const [x, y, z] = suelto(s, l * d), c = cerca(x, z, 9); if (c && c.dist > 240) pon('copa', Math.round(s / p.paso), x, y - 0.4, z, r() * 6, 1.2 + r() * 1.3, col(['#3f7a45', '#356b40', '#4a8246'])); }
  }
  /* lo que uno reconoce desde arriba: canchas, iglesias, la biblioteca del cerro y la aguja del Centro */
  for (let s = 150, k = 0; s < p.largo - 120; s += 230 + r() * 90, k++) { const l = k % 2 ? 1 : -1, que = ['cancha', 'templo', 'cancha', 'biblioteca'][k % 4]; hito(que, s, l * (que === 'biblioteca' ? 172 : que === 'cancha' ? 69 : 96)); }
  hito('aguja', p.largo * 0.22, 92);
  function hito(que, s, d) { const [x, y, z] = suelto(s, d); ctx.quitar(x, z, que === 'aguja' ? 17 : que === 'cancha' ? 19 : 15); pon(que, Math.round(s / p.paso), x, y + (que === 'cancha' ? 0.75 : -0.6), z, enPista(p, s, 0, loc).h + (que === 'cancha' ? 0 : d > 0 ? -Math.PI / 2 : Math.PI / 2)); }

  /* los carros de la autopista: van y vienen siempre alrededor de quien vuela */
  const n = calidad ? 44 : 20, m = new THREE.InstancedMesh(ctx.pieza('carrito'), solido, n), k = calidad ? new THREE.InstancedMesh(ctx.pieza('carrito'), linea, n) : null, a = {}, mt = new THREE.Matrix4(), qu = new THREE.Quaternion(), y1 = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), uno = new THREE.Vector3(1.25, 1.25, 1.25);
  const D = Array.from({ length: n }, (_, i) => ({ l: i % 2 ? 1 : -1, c: 1.8 + (i % 4 > 1 ? 3 : 0), f: r() * 900, v: 15 + r() * 9 })); D.forEach((_, i) => m.setColorAt(i, C(col(['#ffc81f', '#c4512d', '#f4f1e8', '#2f8f9d', '#8fa0b8', '#4a4658', '#e2b04a'])))); m.frustumCulled = false; grupo.add(m); if (k) { k.instanceMatrix = m.instanceMatrix; k.frustumCulled = false; grupo.add(k); }
  vivos.push((t, s0) => { D.forEach((o, i) => { const sen = r2(i) ? 1 : -1, s = s0 - 200 + ((o.f + t * o.v * sen) % 900 + 900) % 900; enPista(p, s, o.l * 34 + sen * o.c, a); qu.setFromAxisAngle(y1, a.h + (sen < 0 ? Math.PI : 0)); m.setMatrixAt(i, mt.compose(v.set(a.x, a.y - FONDO + 0.72, a.z), qu, uno)); }); m.instanceMatrix.needsUpdate = true; });
  const r2 = i => Math.floor(i / 2) % 2;
}
