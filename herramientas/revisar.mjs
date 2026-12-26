#!/usr/bin/env node
/* Turno Cero · la revisión rápida (segundos, sin navegador): lo que el autor pide comprobar mientras se desarrolla.
   1. la sintaxis de cada archivo de src/ y herramientas/ (node --check);
   2. que cada import relativo de src/ exista y que cada nombre importado lo exporte su módulo (cargándolos en Node);
   3. que cada id que el código pide con $('…') o getElementById exista en index.html o mundo.html, o lo cree el código;
   4. que motor/ y mundo/valle/ sean las copias exactas (traer-motor y traer-mundo con --comprobar).
   5. que la campaña cuadre: 100 noches, 150 objetos que se ganan jugando, y cada lengua completa y en el mismo orden.
   Uso: node herramientas/revisar.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), mal = [];
const js = (d, hondo) => fs.readdirSync(path.join(RAIZ, d), { withFileTypes: true }).flatMap(f => f.isDirectory() ? (hondo ? js(path.join(d, f.name), true) : []) : /\.m?js$/.test(f.name) ? [path.join(RAIZ, d, f.name)] : []);
const fuentes = js('src', true), herramientas = js('herramientas');

for (const f of [...fuentes, ...herramientas]) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { mal.push('sintaxis: ' + path.relative(RAIZ, f) + '\n' + e.stderr); }
}
/* los módulos que no tocan el navegador al cargarse: si un nombre importado no existe, Node falla al enlazar */
for (const f of fuentes.filter(f => !/(arranque|principal)\.js$/.test(f))) {
  if (f.endsWith('sw.js')) continue;   /* corre en el navegador, no en una página ni en Node */
  try { await import(pathToFileURL(f).href); } catch (e) { mal.push('enlace: ' + path.relative(RAIZ, f) + ': ' + e.message); }
}
for (const f of fuentes) for (const [, imp] of fs.readFileSync(f, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
  if (!fs.existsSync(path.resolve(path.dirname(f), imp))) mal.push('import roto: ' + path.relative(RAIZ, f) + ' → ' + imp);
}
const html = ['index.html', 'mundo.html'].map(f => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n'), ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const todo = fuentes.map(f => fs.readFileSync(f, 'utf8')).join('\n');
for (const [, id] of todo.matchAll(/\.id = '([^']+)'/g)) ids.add(id);
for (const [, id] of todo.matchAll(/(?:\$|getElementById)\('([^']+)'\)/g)) if (!ids.has(id)) mal.push('id sin elemento: ' + id);
for (const h of ['traer-motor.mjs', 'traer-mundo.mjs']) {
  try { execFileSync(process.execPath, [path.join(RAIZ, 'herramientas', h), '--comprobar'], { stdio: 'pipe' }); } catch (e) { mal.push(h + ' --comprobar:\n' + e.stdout); }
}
try {
  const { IDIOMAS } = await import('../src/idiomas/indice.js'), { NIVELES, PREMIOS_ESTRELLAS } = await import('../src/juego/niveles.js'), { CATALOGO } = await import('../src/juego/catalogo.js'), es = IDIOMAS.es;
  const premios = new Set([...NIVELES.map(n => n.premio), ...PREMIOS_ESTRELLAS.map(p => p.clave)]); if (NIVELES.length !== 100 || premios.size !== CATALOGO.length) mal.push(`campaña: ${NIVELES.length} noches y ${premios.size} de ${CATALOGO.length} objetos`);
  const huecos = t => (t.match(/\{\w+\}/g) || []).sort().join();
  for (const [k, L] of Object.entries(IDIOMAS)) {
    const no = m => mal.push(`idioma ${k}: ${m}`);
    for (const g of ['voces', 'ui', 'tipos', 'cosas']) for (const q of Object.keys(es[g])) if (typeof L[g]?.[q] !== 'string') no(`falta ${g}.${q}`); else if (huecos(L[g][q]) !== huecos(es[g][q])) no(`${g}.${q}: no tiene los mismos huecos`);
    for (const q of Object.keys(es.cosas)) if (L.cosas?.[q]?.split('|').length !== es.cosas[q].split('|').length) no(`cosas.${q}: ${L.cosas?.[q]?.split('|').length} nombres`);
    if (L.ui?.casa?.split('|').length !== 6 || L.temporadas?.split('|').length !== 10 || L.piezas?.split('|').length !== 10) no('casa, temporadas o piezas incompletas');
    const N = L.niveles?.split('\n') || []; if (N.length !== 100) no(`${N.length} noches`); N.forEach((l, i) => { const a = l.split('|'); if (a.length !== 4 || a.slice(1).some(x => !/^[A-Z] \S/.test(x)) || a.slice(1).map(x => x[0]).join() !== es.niveles.split('\n')[i].split('|').slice(1).map(x => x[0]).join()) no(`noche ${i + 1}`); });
    const A = L.aperturas?.split('\n') || []; if (A.length !== 10 || A.some(l => l.split('~').some(x => !/^[A-Z] \S/.test(x)))) no('aperturas'); for (const q of ['prologo', 'epilogo']) if (!L[q] || L[q].split('\n').length !== es[q].split('\n').length || L[q].split('\n').some(x => !/^[A-Z] \S/.test(x))) no(q);
  }
} catch (e) { mal.push('campaña: ' + e.message); }
console.log(mal.length ? '✗ ' + mal.length + ' problemas:\n  ' + mal.join('\n  ') : `✓ revisión rápida: ${fuentes.length + herramientas.length} archivos, sus imports, los ids de la página, el motor y el mundo`);
process.exit(mal.length ? 1 : 0);
