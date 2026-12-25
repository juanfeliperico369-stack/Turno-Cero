/* Turno Cero · cuánto podría dejar el primer año, en tres casos. TODO son supuestos (nadie los ha medido): cámbialos y vuelve a correr.
   Uso: node herramientas/simular-negocio.mjs */
const CASOS = {
  prudente: { descargas: 20000, noches: 6, mil: 1.5, todo: 0.002, sueltas: 0.002, apoyo: 0.0005, pago: 150 },
  medio: { descargas: 120000, noches: 11, mil: 2.2, todo: 0.006, sueltas: 0.006, apoyo: 0.001, pago: 1200 },
  bueno: { descargas: 600000, noches: 18, mil: 3, todo: 0.012, sueltas: 0.012, apoyo: 0.002, pago: 8000 },
}, TIENDA = 0.15, STEAM = 0.3, PRECIO = 2.99, SUELTA = 0.99, APOYO = 2.5, SE_VEN = 0.75;
const fila = c => { const anuncios = c.descargas * (1 - c.todo) * c.noches * SE_VEN * c.mil / 1000, compras = c.descargas * (c.todo * PRECIO + c.sueltas * SUELTA + c.apoyo * APOYO) * (1 - TIENDA), pago = c.pago * PRECIO * (1 - STEAM); return { descargas: c.descargas, 'noches ganadas por jugador': c.noches, 'anuncios US$': Math.round(anuncios), 'compras US$': Math.round(compras), 'versión de pago US$': Math.round(pago), 'total US$ (antes de impuestos)': Math.round(anuncios + compras + pago) }; };
console.table(Object.fromEntries(Object.entries(CASOS).map(([k, c]) => [k, fila(c)])));
