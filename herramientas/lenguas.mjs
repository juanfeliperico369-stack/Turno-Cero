/* Turno Cero · herramientas/lenguas.mjs — comprueba que cada lengua siga el orden de es.js: las mismas claves, los mismos {datos},
   el mismo número de nombres, viñetas y noches, y las mismas voces hablando en cada viñeta. Lo usa revisar.mjs. */
import { IDIOMAS } from '../src/idiomas/indice.js';
import { FILAS } from '../src/idiomas/mundo.js';
export function lenguas() {
  const es = IDIOMAS.es, mal = [], datos = t => (t.match(/\{\w+\}/g) || []).sort().join(), voces = t => t.split(/[\n|~]/).filter(q => /^[A-Z] /.test(q)).map(q => q[0]).join(''), cuenta = (t, q) => t.split(q).length;
  for (const [id, L] of Object.entries(IDIOMAS)) {
    if (id === 'es') continue; const falta = q => mal.push(`lengua ${id}: ${q}`);
    for (const k in es.ui) { if (!L.ui?.[k]) falta('falta ui.' + k); else if (datos(L.ui[k]) !== datos(es.ui[k])) falta('los {datos} de ui.' + k); } for (const k in L.ui) if (!(k in es.ui)) falta('sobra ui.' + k);
    for (const k in es.voces) if (L.voces?.[k] === undefined) falta('voces.' + k); for (const k in es.tipos) if (!L.tipos?.[k]) falta('tipos.' + k);
    for (const k in es.cosas) if (cuenta(L.cosas?.[k] || '', '|') !== cuenta(es.cosas[k], '|')) falta('cuántos nombres hay en cosas.' + k);
    for (const k of ['temporadas', 'piezas']) if (cuenta(L[k] || '', '|') !== 10) falta(k); if (cuenta(L.ui.casa || '', '|') !== cuenta(es.ui.casa, '|')) falta('ui.casa');
    for (const k of ['prologo', 'aperturas', 'epilogo', 'niveles']) { const a = es[k].split('\n'), b = (L[k] || '').split('\n'); if (a.length !== b.length) { falta(`${k}: ${b.length} líneas en vez de ${a.length}`); continue; } const sin = q => (k === 'niveles' ? q.slice(q.indexOf('|') + 1) : q); a.forEach((q, i) => { if (voces(sin(q)) !== voces(sin(b[i])) || cuenta(q, '|') !== cuenta(b[i], '|')) falta(`${k}, línea ${i + 1}: «${b[i].slice(0, 50)}»`); }); }
  }
  for (const [i, f] of FILAS.entries()) { if (f.length !== 10 || f.some(q => !q)) mal.push(`idiomas/mundo.js: el renglón ${i + 1} no trae las diez lenguas (${f[0].slice(0, 30)})`); else if (f.some(q => datos(q) !== datos(f[0]))) mal.push(`idiomas/mundo.js: los {datos} de «${f[0].slice(0, 30)}»`); }
  return mal;
}
