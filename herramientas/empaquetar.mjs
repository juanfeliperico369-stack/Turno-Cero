#!/usr/bin/env node
/* Turno Cero · herramientas/empaquetar.mjs — la campaña entera en un solo HTML que abre sin internet (código, estilos y letras
   adentro). Lo usan la descarga, el escritorio y las pruebas. El mundo abierto pesa aparte y no va adentro.
   Uso: node herramientas/empaquetar.mjs <salida.html> [edicion]   (edicion: web, descarga, pago o movil)
   Necesita esbuild 0.28.2: npm i --no-save esbuild@0.28.2, o ESBUILD=<ruta de su carpeta>. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join, dirname, resolve } from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..'), [, , salida = 'dist/turno-cero.html', ed = 'descarga'] = process.argv; if (!['web', 'descarga', 'pago', 'movil'].includes(ed)) { console.error('Edición desconocida: ' + ed); process.exit(1); }
const { build } = createRequire(import.meta.url)(process.env.ESBUILD || 'esbuild'), lee = f => readFileSync(join(raiz, f), 'utf8');
const r = await build({ entryPoints: [join(raiz, 'src/principal.js')], bundle: true, minify: true, format: 'iife', target: ['chrome87', 'safari15'], write: false, legalComments: 'none', charset: 'utf8' }), js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
const css = lee('src/estilo.css').replace(/url\((fuentes\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${readFileSync(join(raiz, 'src', f)).toString('base64')})`);
const html = lee('index.html').replace('<link rel="stylesheet" href="src/estilo.css">', () => `<style>${css}</style>`).replace('<script type="module" src="./src/principal.js"></script>', () => `<script>globalThis.TC_EDICION=${JSON.stringify(ed)};globalThis.TC_SIN_MUNDO=true</script>\n<script>${js}</script>`);
if (/src="\.\/src|href="src/.test(html)) { console.error('Quedó algo sin empaquetar'); process.exit(1); }
const f = resolve(salida); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html); console.log(`✓ ${salida} (${ed}): ${(html.length / 1024).toFixed(0)} KB`);
