#!/usr/bin/env node
/* Turno Cero · herramientas/historia.mjs — saca la historia completa a un documento para leer, desde los mismos textos del juego
   (src/idiomas/es.js). Uso: node herramientas/historia.mjs > docs/HISTORIA.md */
import { crearLengua } from '../src/idiomas/indice.js';
import { NIVELES, TEMPORADAS } from '../src/juego/niveles.js';
const L = crearLengua('es'), di = l => { const [, v, t] = /^([A-Z]) (.*)$/s.exec(l), x = t.replaceAll('{yo}', 'Cero'); return v === 'K' ? `*${x}*` : `**${L.voz(v).replace('{yo}', 'Cero')}:** ${x}`; }, s = ['# Turno Cero · la historia', '', '> Sale de `src/idiomas/es.js` con `node herramientas/historia.mjs`: no se edita a mano. Las cursivas son del narrador; «Cero» es el apodo de quien juega y se puede cambiar.', '', '## Prólogo', ''];
const pon = l => s.push(...l.map(q => di(q) + '  '), ''); pon(L.prologo());
TEMPORADAS.forEach((T, i) => { s.push(`## Temporada ${i + 1} · ${L.temporada(i)}`, '', `La pieza de La Cero: ${L.pieza(i)}.`, ''); pon(L.apertura(i)); for (const N of NIVELES.filter(q => q.temporada === i)) { const q = L.nivel(N.n); s.push(`### Noche ${N.n} · ${q.titulo}`, '', `${L.t('m_' + N.modo)} · premio: ${L.cosa(N.premio)}`, ''); pon(q.antes); s.push('Al ganar: ' + di(q.gana), ''); } });
s.push('## Epílogo', ''); pon(L.epilogo()); console.log(s.join('\n').trimEnd());
