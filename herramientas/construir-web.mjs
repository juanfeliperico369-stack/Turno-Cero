#!/usr/bin/env node
/* Turno Cero · herramientas/construir-web.mjs — arma lo que se publica (la web y el APK): la página, el juego, la copia del
   motor y El Poblado, tal cual, en una carpeta. Sin empaquetar ni minificar: es el mismo juego que corre en local.
   Uso: node herramientas/construir-web.mjs <salida> */
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const salida = resolve(process.argv[2] || join(raiz, 'publicar'));
if (!process.argv[2]) console.log('(sin salida: se usa publicar/)');
if (existsSync(salida)) {
  if (!existsSync(join(salida, '.turno-cero-generado'))) { console.error('La salida ya existe y no la armó este comando: ' + salida); process.exit(1); }
  rmSync(salida, { recursive: true });
}
mkdirSync(salida, { recursive: true });
for (const f of ['index.html', 'src', 'motor', 'mundo', 'VERSION.json']) cpSync(join(raiz, f), join(salida, f), { recursive: true });
writeFileSync(join(salida, '.nojekyll'), '');
writeFileSync(join(salida, '.turno-cero-generado'), '');
const { version } = JSON.parse(readFileSync(join(raiz, 'VERSION.json'), 'utf8'));
console.log(`✓ Turno Cero ${version} armado en ${salida}`);
