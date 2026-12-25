#!/usr/bin/env node
/* Turno Cero · herramientas/productos-tienda.mjs — la lista de productos para crear en Google Play y en App Store Connect,
   sacada del mismo catálogo del juego. Uso: node herramientas/productos-tienda.mjs > productos.csv */
import { productos } from '../src/juego/negocio.js'; import { crearLengua } from '../src/idiomas/indice.js';
const es = crearLengua('es'), en = crearLengua('en'), apoyo = { apoyo_tinto: 'a_tinto', apoyo_empanadas: 'a_empanadas', apoyo_repuestos: 'a_repuestos' };
const nombre = (L, p) => p.clave === 'todo' ? L.t('todo') : apoyo[p.sku] ? L.t(apoyo[p.sku]) : L.cosa(p.clave), c = x => `"${String(x).replace(/"/g, '""')}"`;
console.log('producto,tipo,precio_usd,nombre_es,nombre_en'); for (const p of productos()) console.log([p.sku, p.consumible ? 'consumible' : 'no consumible', p.precio.toFixed(2), c(nombre(es, p)), c(nombre(en, p))].join(','));
