#!/usr/bin/env node
/* Turno Cero · herramientas/construir-web.mjs — arma lo que se publica. La campaña queda en un solo archivo, `index.html`: con el
   código, los estilos y las letras adentro, juega sola, sin internet y sin nada al lado. Junto a ella van el mundo abierto
   (mundo.html con sus archivos), la política de privacidad, el ícono y lo que necesita la web para instalarse.
   Uso: node herramientas/construir-web.mjs [salida] [--edicion web|movil|descarga|pago]
        --solo   deja únicamente el index.html (la campaña, sin el mundo abierto)          (necesita npm ci: esbuild) */
import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), solo = args.includes('--solo'), ie = args.indexOf('--edicion'), edicion = ie < 0 ? 'web' : args[ie + 1];
if (!['web', 'movil', 'descarga', 'pago'].includes(edicion)) { console.error('No hay una edición «' + edicion + '»'); process.exit(1); }
const salida = resolve(args.find((a, i) => !a.startsWith('--') && (ie < 0 || i !== ie + 1)) || join(raiz, 'publicar'));
if (existsSync(salida)) {
  if (!existsSync(join(salida, '.turno-cero-generado'))) { console.error('La salida ya existe y no la armó este comando: ' + salida); process.exit(1); }
  rmSync(salida, { recursive: true });
}
mkdirSync(salida, { recursive: true });
const { version } = JSON.parse(readFileSync(join(raiz, 'VERSION.json'), 'utf8')), lee = f => readFileSync(join(raiz, f), 'utf8');
const arma = async (entrada, mas) => (await build({ entryPoints: [join(raiz, entrada)], bundle: true, minify: true, charset: 'utf8', write: false, target: ['chrome111', 'safari16.4', 'firefox128'], legalComments: 'none', loader: { '.woff2': 'dataurl' }, ...mas })).outputFiles[0].text;
const js = (await arma('src/principal.js', { format: 'esm' })).replaceAll('</script', '<\\/script'), css = await arma('src/estilo.css', {});
const cabeza = `<script>TC_EDICION=${JSON.stringify(edicion)};TC_VERSION=${JSON.stringify(version)}${solo ? ';TC_SOLO=1' : ''}</script>`;
const pwa = edicion === 'web' && !solo ? '<link rel="manifest" href="app.webmanifest"><link rel="apple-touch-icon" href="icono-512.png">' : '', icono = 'data:image/svg+xml,' + encodeURIComponent(lee('src/icono.svg').trim());
let html = lee('index.html'); const cambia = (a, b) => { if (!html.includes(a)) throw new Error('index.html ya no trae: ' + a); html = html.replace(a, () => b); };
cambia('<link rel="icon" href="src/icono.svg">', `<link rel="icon" href="${icono}">${pwa}`); cambia('<link rel="stylesheet" href="src/estilo.css">', `<style>${css}</style>${cabeza}`); cambia('<script type="module" src="./src/principal.js"></script>', `<script type="module">${js}</script>`);
/* las licencias de lo que va adentro */
html = html.replace('<!doctype html>', () => '<!doctype html>\n<!-- Turno Cero ' + version + ' © 2026. Lleva three.js (MIT, © 2010-2024 three.js authors) y las letras Ranchers, Alegreya Sans, Dela Gothic One y Pixelify Sans (SIL OFL 1.1). -->');
writeFileSync(join(salida, 'index.html'), html); writeFileSync(join(salida, '.turno-cero-generado'), '');
if (!solo) {
  /* del motor y de src/ solo va lo que el mundo abierto carga de verdad (y el trabajador que arma los sectores) */
  const { metafile } = await build({ absWorkingDir: raiz, entryPoints: ['src/arranque.js', 'motor/src/mundo/trabajador-sectores.js'], bundle: true, write: false, metafile: true, outdir: 'x', format: 'esm', logLevel: 'error' }), usados = Object.keys(metafile.inputs);
  for (const f of ['mundo.html', 'privacidad.html', 'mundo', 'VERSION.json', 'LICENSE', 'src/fuentes', 'src/icono.svg', 'src/web/icono-512.png', ...usados]) cpSync(join(raiz, f), join(salida, f), { recursive: true });
  if (edicion === 'web') { for (const f of ['app.webmanifest', 'icono-512.png']) cpSync(join(raiz, 'src/web', f), join(salida, f)); writeFileSync(join(salida, 'sw.js'), lee('src/web/sw.js').replace('VERSION', version + '-' + html.length)); writeFileSync(join(salida, '.nojekyll'), ''); }
}
console.log(`✓ Turno Cero ${version} (${edicion}${solo ? ', un solo archivo' : ''}) en ${salida}: la campaña pesa ${(html.length / 1024).toFixed(0)} KB`);
