/* Turno Cero · src/juego/catalogo.js — todo lo que se puede tener: 20 vehículos y 130 cosméticos. Nada es exclusivo de pago:
   100 objetos se ganan pasando los 100 niveles (niveles.js) y los otros 50 juntando estrellas (cada 6). Además cualquiera se
   adelanta con lucas (la plata del juego) o con una compra. Los diseños son propios y sin marcas; los nombres se traducen
   en idiomas/ (cosas.<id>). Ningún cosmético cambia el manejo. */

/* vmax km/h · acel m/s² · giro rad/s · agarre m/s² · tierra 0..1 (qué tan bien va en destapado) */
const V = (id, clase, vmax, acel, giro, agarre, tierra, lucas, forma) => ({ id, tipo: 'vehiculo', clase, vmax, acel, giro, agarre, tierra, lucas, forma });
export const VEHICULOS = Object.freeze([
  V('tinto', 'calle', 168, 8.6, 1.95, 18, 0.55, 1500, { largo: 4.3, ancho: 1.72, alto: 1.42, tipo: 'cajon' }),
  V('panela', 'calle', 172, 8.8, 1.8, 17.5, 0.75, 2200, { largo: 4.8, ancho: 1.84, alto: 1.6, tipo: 'platon' }),
  V('arepa', 'calle', 186, 9.6, 2.15, 19.5, 0.5, 3000, { largo: 3.7, ancho: 1.7, alto: 1.45, tipo: 'compacto' }),
  V('relampago', 'calle', 208, 10.4, 1.95, 20, 0.35, 5000, { largo: 4.3, ancho: 1.86, alto: 1.14, tipo: 'cuna' }),
  V('guayacan', 'calle', 204, 10.6, 2.3, 20, 0.45, 6000, { largo: 4.45, ancho: 1.8, alto: 1.28, tipo: 'cupe' }),
  V('condor', 'calle', 226, 11.6, 1.8, 19.5, 0.4, 7500, { largo: 4.9, ancho: 1.94, alto: 1.32, tipo: 'musculo' }),
  V('nocturno', 'calle', 232, 11, 1.9, 21.5, 0.4, 8500, { largo: 5, ancho: 1.9, alto: 1.42, tipo: 'lujo' }),
  V('campero', 'calle', 196, 10.4, 1.95, 19.5, 1, 6500, { largo: 4.2, ancho: 1.86, alto: 1.86, tipo: 'campero' }),
  V('chiva', 'calle', 190, 10.8, 1.75, 21, 0.9, 9000, { largo: 7.2, ancho: 2.2, alto: 2.7, tipo: 'chiva' }),
  V('colibri', 'calle', 222, 12, 2.4, 22.5, 0.4, 9500, { largo: 3.75, ancho: 1.72, alto: 1.1, tipo: 'descapotado' }),
  V('orquidea', 'calle', 292, 14, 2.15, 25, 0.45, 18000, { largo: 4.6, ancho: 2, alto: 1.12, tipo: 'hiper' }),
  V('lacero', 'calle', 288, 14.4, 2.3, 25, 0.95, 25000, { largo: 4.5, ancho: 1.9, alto: 1.24, tipo: 'cero' }),
  V('mensajera', 'moto', 176, 10.4, 2.35, 19.5, 0.7, 2600, { largo: 2, ancho: 0.76, alto: 1.1, tipo: 'moto' }),
  V('tabano', 'moto', 248, 13.4, 2.25, 22, 0.35, 7800, { largo: 2.1, ancho: 0.72, alto: 1.12, tipo: 'motodeportiva' }),
  V('cabra', 'moto', 188, 11.8, 2.5, 20, 1, 5600, { largo: 2.15, ancho: 0.8, alto: 1.25, tipo: 'motocross' }),
  V('luciernaga', 'moto', 236, 15, 2.35, 22.5, 0.5, 9800, { largo: 2.05, ancho: 0.7, alto: 1.05, tipo: 'electrica' }),
  V('ovalo88', 'ovalo', 288, 10.5, 1.5, 34, 0.3, 11000, { largo: 5, ancho: 1.98, alto: 1.3, tipo: 'ovalo' }),
  V('andina', 'pista', 306, 15, 2.2, 27, 0.1, 16000, { largo: 5.3, ancho: 1.95, alto: 0.98, tipo: 'formula' }),
  V('gallinazo', 'avion', 268, 14, 1.8, 20, 1, 10000, { largo: 7.4, ancho: 9.6, alto: 2.4, tipo: 'avioneta' }),
  V('barranquero', 'avion', 322, 17, 2.4, 20, 1, 15000, { largo: 6.6, ancho: 7.4, alto: 2.2, tipo: 'acrobata' }),
].map(Object.freeze));

const lista = (tipo, lucas, filas) => filas.map(([id, dato], i) => Object.freeze({ id, tipo, dato, lucas: lucas + Math.floor(i / 4) * Math.round(lucas * 0.15) }));
export const COSMETICOS = Object.freeze([
  ...lista('color', 400, [['ladrillo', '#c4512d'], ['sodio', '#f2a531'], ['neblina', '#c9d6d8'], ['guayaba', '#f0616d'], ['mazorca', '#f7d046'], ['quebrada', '#2f8f9d'], ['berraco', '#d7263d'], ['cafetal', '#2f5d3a'],
    ['panelita', '#8d5524'], ['noche', '#1c2340'], ['cal', '#f4efe2'], ['orquidia', '#b04fc4'], ['lulo', '#a7c833'], ['asfalto', '#3b3f45'], ['mango', '#ff8a1f'], ['cielito', '#6bb7ec'],
    ['mora', '#6b2146'], ['aguardiente', '#dfe7c9'], ['heliconia', '#ff3d54'], ['menta', '#7fe0b8'], ['petroleo', '#0f4c5c'], ['salina', '#f7b7a3'], ['oroviejo', '#b98b2f'], ['tintapura', '#111014']]),
  ...lista('acabado', 900, [['brillante', 1], ['mate', 2], ['metalico', 3], ['perlado', 4], ['oxido', 5], ['cromado', 6], ['tornasol', 7], ['tintaviva', 8]]),
  ...lista('patron', 700, [['franja', 1], ['doblefranja', 2], ['cuadros', 3], ['llamas', 4], ['rayo', 5], ['tramado', 6], ['silletas', 7], ['curvasnivel', 8], ['escalones', 9], ['mitades', 10],
    ['zarpazo', 11], ['ladrillos', 12], ['radio', 13], ['salpicon', 14], ['malla', 15], ['chivero', 16], ['ondas', 17], ['estrellado', 18], ['ajedrez', 19], ['cicatriz', 20]]),
  ...lista('rin', 600, [['tapas', 1], ['cincoaspas', 2], ['estrella', 3], ['turbina', 4], ['disco', 5], ['malacate', 6], ['flor', 7], ['sierra', 8], ['rayos', 9], ['cometa', 10]]),
  ...lista('neon', 800, [['ambar', '#ffb02e'], ['cian', '#28e0ff'], ['fucsia', '#ff2e9a'], ['verdelimon', '#a8ff2e'], ['rojo', '#ff3131'], ['violeta', '#8f4bff'], ['blanco', '#fff7df'], ['arcoiris', 'arcoiris']]),
  ...lista('estela', 800, [['azulgas', '#3aa7ff'], ['candela', '#ff6a1f'], ['humo', '#d9d2c5'], ['petalos', '#ff8fb5'], ['chispas', '#ffe04a'], ['monedas', '#ffc93a'], ['tintero', '#121014'], ['neonverde', '#5dff7a'], ['amanecer', '#ff7ac0'], ['fantasma', '#c8f4ff']]),
  ...lista('pito', 500, [['clasico', 1], ['chivera', 2], ['tren', 3], ['pato', 4], ['serenata', 5], ['laser', 6]]),
  ...lista('tinta', 1800, [['noir', 1], ['fanzine', 2], ['plano', 3], ['sepia', 4], ['neonoir', 5], ['acuarela', 6], ['grabadura', 7], ['ocho', 8], ['negativo', 9], ['dorada', 10]]),
  ...lista('traje', 1100, [['overol', { chaqueta: '#3d5a80', casco: '#e8e2d2' }], ['cuero', { chaqueta: '#23201f', casco: '#1c1b1b' }], ['mama', { chaqueta: '#b23a2e', casco: '#f0e7d3' }], ['impermeable', { chaqueta: '#e8c531', casco: '#2b2b2b' }],
    ['ruana', { chaqueta: '#7b5a41', casco: '#cbb79a' }], ['liga', { chaqueta: '#1f7a5c', casco: '#f4f1e6' }], ['formulero', { chaqueta: '#f0f0ee', casco: '#d7263d' }], ['aviadora', { chaqueta: '#5b4a34', casco: '#8a6b3f' }],
    ['festivalero', { chaqueta: '#ff5fa2', casco: '#39e6c2' }], ['nocturna', { chaqueta: '#2a2350', casco: '#7f6bff' }], ['campeona', { chaqueta: '#f2b632', casco: '#17141c' }], ['cerotraje', { chaqueta: '#111014', casco: '#f7f3e8' }]]),
  ...lista('voz', 900, [['barrio', 1], ['radiopirata', 2], ['novelera', 3], ['robotica', 4], ['callada', 5]]),
  ...lista('marco', 700, [['cartel', 1], ['taxista', 2], ['maquinita', 3], ['cabina', 4], ['hangar', 5], ['festivalero_m', 6], ['minimo', 7]]),
  ...lista('placa', 300, [['loma', 'LOM 001'], ['valle', 'VDA 094'], ['parce', 'PAR 53'], ['tate', 'TAT 0'], ['palmas', 'PAL 117'], ['lluvia', 'LLU 404'], ['calor', 'CAL 040'], ['campeon', 'UNO 111'], ['cielo', 'CIE 747'], ['tc000', 'TC 000']]),
]);
export const TIPOS = Object.freeze(['color', 'acabado', 'patron', 'rin', 'neon', 'estela', 'pito', 'tinta', 'traje', 'voz', 'marco', 'placa']);
export const CATALOGO = Object.freeze([...VEHICULOS, ...COSMETICOS]);
const POR_ID = new Map(CATALOGO.map(o => [o.tipo + '.' + o.id, o]));
/** Un objeto por su clave: 'vehiculo.tinto', 'color.sodio'… */
export const cosa = clave => POR_ID.get(clave) || null;
export const claveDe = o => o.tipo + '.' + o.id;
export const vehiculo = id => POR_ID.get('vehiculo.' + id) || null;

/* ---- los precios en dinero real (US$) y sus productos en las tiendas ---- */
export const PRECIO_TODO = 2.99, PRECIO = Object.freeze({ vehiculo: 0.99, tinta: 0.49, traje: 0.49, acabado: 0.49, patron: 0.29, marco: 0.29, voz: 0.29, rin: 0.29, neon: 0.29, estela: 0.29, color: 0.29, pito: 0.29, placa: 0.29 });
export const APOYOS = Object.freeze([{ id: 'apoyo_tinto', precio: 0.99 }, { id: 'apoyo_empanadas', precio: 2.99 }, { id: 'apoyo_repuestos', precio: 9.99 }]);
export const SKU_TODO = 'turnocero_todo';
export const skuDe = o => ('tc_' + o.tipo + '_' + o.id).toLowerCase();

/* ---- lo que se gana con estrellas: 50 objetos, uno cada 6 (con las 300 se tiene todo) ---- */
export const CADA_ESTRELLAS = 6;
/* las mejoras del taller: solo con lucas, nunca con dinero real */
export const MEJORAS = Object.freeze(['motor', 'llantas', 'turbo']);
export const NIVEL_MEJORA = 5;
export const costoMejora = (v, nivel) => Math.round((250 + v.lucas * 0.09) * (nivel + 1) / 10) * 10;
