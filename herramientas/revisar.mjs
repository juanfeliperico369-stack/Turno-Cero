#!/usr/bin/env node
/* Turno Cero · la revisión rápida (segundos, sin navegador): lo que el autor pide comprobar mientras se desarrolla.
   1. la sintaxis de cada archivo de src/ y herramientas/ (node --check);
   2. que cada import relativo de src/ exista y que cada nombre importado lo exporte su módulo (cargándolos en Node);
   3. que cada id que el código pide con $('…') o getElementById exista en index.html o mundo.html, o lo cree el código;
   4. que motor/ y mundo/valle/ sean las copias exactas (traer-motor y traer-mundo con --comprobar).
   5. que cada lengua de la campaña siga el orden de es.js (herramientas/lenguas.mjs).
   Uso: node herramientas/revisar.mjs */
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), mal = [];
const js = d => fs.readdirSync(path.join(RAIZ, d), { recursive: true }).filter(f => /\.m?js$/.test(f) && !/node_modules|android|escritorio.juego/.test(f)).map(f => path.join(RAIZ, d, f));
const fuentes = js('src'), herramientas = js('herramientas');

for (const f of [...fuentes, ...herramientas]) {
  try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { mal.push('sintaxis: ' + path.relative(RAIZ, f) + '\n' + e.stderr); }
}
/* los módulos que no tocan el navegador al cargarse: si un nombre importado no existe, Node falla al enlazar */
for (const f of fuentes.filter(f => !/(arranque|principal|sw)\.js$/.test(f))) {
  try { await import(pathToFileURL(f).href); } catch (e) { mal.push('enlace: ' + path.relative(RAIZ, f) + ': ' + e.message); }
}
for (const f of fuentes) for (const [, imp] of fs.readFileSync(f, 'utf8').matchAll(/from '(\.[^']+)'/g)) {
  if (!fs.existsSync(path.resolve(path.dirname(f), imp))) mal.push('import roto: ' + path.relative(RAIZ, f) + ' → ' + imp);
}
const html = ['index.html', 'mundo.html'].map(f => fs.readFileSync(path.join(RAIZ, f), 'utf8')).join('\n'), ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const todo = fuentes.map(f => fs.readFileSync(f, 'utf8')).join('\n');
for (const [, id] of todo.matchAll(/\.id = '([^']+)'/g)) ids.add(id);
for (const [, id] of todo.matchAll(/(?:\$|getElementById)\('([^']+)'\)/g)) if (!ids.has(id)) mal.push('id sin elemento: ' + id);
mal.push(...(await import('./lenguas.mjs')).lenguas());
for (const h of ['traer-motor.mjs', 'traer-mundo.mjs']) {
  try { execFileSync(process.execPath, [path.join(RAIZ, 'herramientas', h), '--comprobar'], { stdio: 'pipe' }); } catch (e) { mal.push(h + ' --comprobar:\n' + e.stdout); }
}
console.log(mal.length ? '✗ ' + mal.length + ' problemas:\n  ' + mal.join('\n  ') : `✓ revisión rápida: ${fuentes.length + herramientas.length} archivos, sus imports, los ids de la página, el motor y el mundo`);
process.exit(mal.length ? 1 : 0);
