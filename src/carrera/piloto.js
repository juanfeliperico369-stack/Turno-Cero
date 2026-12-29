/* Turno Cero · src/carrera/piloto.js — un piloto automático honesto: maneja con los mismos controles del jugador. Sirve para
   la demostración de la portada y para simular los 100 niveles (herramientas/simular-campana.mjs). habilidad: 0 a 1. */
import { enPista, limitar, angulo } from './pista.js';
export function crearPiloto({ habilidad = 0.85, D = [1.7, 0.45, 0.006, 0.6] } = {}) {
  const a = {}, b = {}; let gasta = 0, fase = 0;
  return C => {
    const j = C.jugador, p = C.p, c = { giro: 0, acel: 1, freno: false, derrape: false, nitro: false }, modo = C.nivel.modo; fase++;
    if (modo === 'pique') {
      if (C.t < 0) { c.gas = (j.previa || 0) < 0.7; return c; }
      const [a, b] = C.verde[j.marcha] || [0.9, 0.98]; c.cambio = j.rpm > a + (b - a) * (habilidad > 0.75 ? 0.35 : 0.9) && fase % 2 === 0; c.nitro = j.marcha > 2 && (j.fresco > 0 || C.t > 7); return c;
    }
    if (C.auto.clase === 'avion') {
      let meta = null; for (const o of C.cosas) if (!o.hecho && o.s > j.s + 2 && (!meta || o.s < meta.s)) meta = o;
      let d = 0, alt = 16;
      if (meta && meta.tipo === 'aro') { d = meta.d; alt = meta.alt; }
      else if (meta && meta.s - j.s < 90) { const cerca = Math.hypot(meta.d - j.d, meta.alt - j.alt) < 9; d = cerca ? meta.d + (meta.d > 0 ? -13 : 13) : j.d; alt = cerca ? (meta.alt > 18 ? 8 : 28) : j.alt; }
      c.giro = limitar((d - j.d) * 0.16, -1, 1) * (0.6 + 0.4 * habilidad); c.sube = limitar((alt - j.alt) * 0.14, -1, 1); c.nitro = C.manejo.nitro > 0.5 && modo !== 'esquivar'; return c;
    }
    const v = Math.max(8, j.v), m = enPista(p, j.s + 8 + v * 0.55, 0, a), q = enPista(p, j.s + 14 + v * 1.25, 0, b);
    let d = limitar(-q.k * 55, -1, 1) * p.medio * 0.5;
    for (const o of [...C.trafico, ...C.rivales]) { if (o.eliminado || o.agente) continue; const ds = o.s - j.s; if (ds > -2 && ds < 12 + v * 1.1 && Math.abs(o.d - j.d) < 2.7) d = o.d + (o.d > 0 ? -3.6 : 3.6); }
    if (C.trafico.length) {   /* con tráfico: el carril más despejado de los próximos dos segundos */
      let mejor = Infinity;
      for (const f of [-0.78, -0.5, -0.2, 0.2, 0.5, 0.78]) {
        const dd = f * p.medio; let costo = Math.abs(dd - j.d) * 0.6 + Math.abs(dd - d) * 0.25;
        for (const o of [...C.trafico, ...C.rivales]) { if (o.agente || o.eliminado) continue; const ds = o.s - j.s, t = ds / Math.max(4, v - (o.sentido || 1) * o.v); if (ds > -6 && t > -0.2 && t < 2.6 && Math.abs(o.d - dd) < 2.9) costo += 26 / (0.4 + Math.max(0, t)); }
        if (costo < mejor) { mejor = costo; c.dd = dd; }
      }
      d = c.dd; for (const o of C.trafico) { const ds = o.s - j.s, t = ds / Math.max(4, v - o.sentido * o.v); if (ds > 0 && t < 0.5 + habilidad * 0.7 && v > 20 && Math.min(Math.abs(o.d - d), Math.abs(o.d - j.d)) < 2.5) c.freno = c.alto = true; }
    }
    d = limitar(d, -p.medio + 1.3, p.medio - 1.3);
    const tx = m.x - Math.cos(m.h) * d, tz = m.z + Math.sin(m.h) * d, err = angulo(Math.atan2(tx - j.x, tz - j.z) - j.h);
    c.giro = limitar(-err * 2.6, -1, 1);
    const kmax = Math.max(Math.abs(q.k), Math.abs(m.k)), segura = Math.sqrt((C.A.agarre * 0.92) * (0.8 + 0.25 * habilidad) * (p.tierra ? 0.8 : 1) * (C.nivel.clima === 'lluvia' ? 0.88 : 1) / Math.max(1e-4, kmax));
    c.freno = !!c.alto || v > segura * 1.12; if (v > segura) c.acel = 0.2;
    if (modo === 'derrape') {
      const curva = Math.abs(m.k) > D[2]; c.derrape = v > 13 && Math.abs(j.d) < p.medio * D[3] && (curva || Math.abs(j.combo) > 0);
      if (c.derrape) { const vira = curva ? -Math.sign(m.k) : -Math.sign(angulo(j.h - j.c) || 1); if (Math.abs(j.desliza || 0) < 0.55) c.giro = limitar(-err * D[0] + vira * D[1], -1, 1); }
      c.freno = v > segura * 1.3;
    }
    else c.derrape = Math.abs(m.k) > 0.022 && v > 17;
    c.nitro = C.manejo.nitro > 0.42 && kmax < 0.006 && ++gasta > 20;
    if (C.nivel.pits && !j.usado && j.vuelta === Math.floor(C.vueltas / 2)) c.pits = true;
    return c;
  };
}
