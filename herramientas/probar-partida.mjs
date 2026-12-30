/* Turno Cero · herramientas/probar-partida.mjs — la partida guardada, sin navegador (un segundo): que nada se pierda en silencio y que
   lo comprado no se consiga con un archivo. Uso: node herramientas/probar-partida.mjs */
import { crearEstado, CLAVE, COPIA } from '../src/juego/estado.js';
import { cosa } from '../src/juego/catalogo.js'; import { nivel, PREMIOS_ESTRELLAS } from '../src/juego/niveles.js';
const mal = [], di = (ok, t) => { if (!ok) mal.push(t); }, memoria = (d = {}, llena = false) => ({ d, getItem: k => d[k] ?? null, setItem(k, v) { if (llena) throw new Error('sin espacio'); d[k] = v; }, removeItem(k) { delete d[k]; } });
/* 1 · una partida nueva: ayuda media, nada comprado */
let m = memoria(), S = crearEstado({ memoria: m }); di(S.nueva && !S.danada && !S.falla, 'una partida nueva sale como dañada o sin guardar'); di(S.e.ajustes.ayuda === 1, 'la ayuda de fábrica no es Media');
/* 2 · ganar da el premio, las lucas y las estrellas, y queda escrito */
const r = S.ganar(1, { t: 50, estrellas: 3, puntos: 0 }); di(S.e.paso === 2 && S.tiene(nivel(1).premio) && r.lucas > 0, 'ganar la noche 1 no da lo suyo'); di(JSON.parse(m.d[CLAVE]).paso === 2, 'no se guardó al ganar');
for (let n = 2; n <= 100; n++) S.ganar(n, { t: 50, estrellas: 3, puntos: 0 }); di(PREMIOS_ESTRELLAS.every(q => S.tiene(q.clave)), 'con todas las estrellas falta algún premio'); di(S.e.paso === 101, 'las cien noches no terminan en 101');
S = crearEstado({ memoria: m }); di(S.e.paso === 101 && !S.nueva, 'la partida no se vuelve a leer');
/* 3 · traer un archivo no regala lo comprado, ni borra lo propio */
const comprable = S.e.cosas[0], truco = JSON.stringify({ ...JSON.parse(S.exportar()), todo: true, libre: true, comprado: [comprable] });
let T = crearEstado({ memoria: memoria() }); di(T.importar(truco) && !T.e.todo && !T.e.libre && !T.e.comprado.length, 'un archivo desbloquea lo que se compra'); di(T.e.paso === 101, 'el archivo no trae el avance');
T = crearEstado({ memoria: memoria() }); T.darCompra('todo'); T.importar(JSON.stringify({ ...JSON.parse(S.exportar()), todo: false })); di(T.e.todo, 'traer un archivo borra la compra propia'); di(!T.importar('{') && !T.importar('{"v":9}'), 'acepta un archivo que no es una partida');
/* 4 · una partida dañada o de otra versión se aparta, no se pierde */
for (const q of ['{"v":1,"paso":', '{"v":7,"paso":60}']) { m = memoria({ [CLAVE]: q }); T = crearEstado({ memoria: m }); T.guardar(); di(T.danada && m.d[COPIA] === q, 'una partida que no se entiende se pierde: ' + q); }
/* 5 · si no se puede guardar, se sabe */
T = crearEstado({ memoria: memoria({}, true) }); let aviso = 0; T.alCambiar(() => { aviso += T.falla; }); T.guardar(); di(T.falla && aviso === 1, 'no poder guardar pasa en silencio'); T = crearEstado({ memoria: null }); di(T.falla, 'sin almacenamiento no se avisa');
/* 6 · empezar de cero limpia todo, menos lo comprado y los ajustes */
m = memoria({ 'turnocero.v1': 'x', 'turnocero.persecucion': '9' }); T = crearEstado({ memoria: m }); T.darCompra(comprable); T.ganar(1, { t: 50, estrellas: 1, puntos: 0 }); T.borrar(); di(T.e.paso === 1 && T.e.comprado.includes(comprable) && !m.d['turnocero.v1'] && !m.d['turnocero.persecucion'], 'empezar de cero deja cosas o borra lo comprado'); di(!!cosa(comprable), 'el objeto de la prueba no existe');
if (mal.length) { console.error('✗ ' + mal.join('\n✗ ')); process.exit(1); } console.log('✓ La partida: se guarda, se aparta si se daña, avisa si no puede y no regala lo comprado.');
