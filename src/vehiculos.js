/* Turno Cero · src/vehiculos.js — lo que se maneja en Medellín: a pie y cuatro vehículos sin marca (los diseños propios del taller llegan en la T1.5).
   Cada uno lleva su forma (modelos.js), su movimiento (la física del motor: fisica/arcade.js, TIPOS_MOVIMIENTO), su
   velocidad máxima en m/s, su manejo (multiplica el giro) y sus medidas reales en metros. A pie se corre sosteniendo
   «correr». Las velocidades son de juego arcade (R10 del plan: nada se siente lento), no las de la ley de tránsito. */
import { perfilMovimiento, VELOCIDADES } from '../motor/src/fisica/arcade.js';

//                  id        nombre               forma      movimiento   m/s                  manejo ancho largo alto
export const VEHICULOS = Object.freeze([
  ['pie',    'A pie',             'persona', 'caminar', VELOCIDADES.caminar, 1.3,  0.6,  0.6, 1.75],
  ['sedan',  'Sedán',             'sedan',   'motor',   22,                  0.95, 1.85, 4.7, 1.45],
  ['taxi',   'Taxi',              'taxi',    'motor',   21,                  0.95, 1.85, 4.9, 1.55],
  ['moto',   'Moto',              'moto',    'motor',   24,                  1.1,  0.8,  2.1, 1.2],
  ['furgon', 'Furgón de reparto', 'furgon',  'pesado',  17,                  0.85, 2.05, 5.6, 2.5],
].map(([id, nombre, forma, movimiento, velocidad, manejo, ancho, largo, alto]) =>
  Object.freeze({ id, nombre, forma, movimiento, velocidad, manejo, ancho, largo, alto })));

export const PIE = VEHICULOS[0];
export const ESTACIONABLES = Object.freeze(VEHICULOS.filter(v => v.id !== 'pie'));
export const IDS = Object.freeze(VEHICULOS.map(v => v.id));
export const porId = id => VEHICULOS.find(v => v.id === id) || null;
export const aPie = v => v.movimiento === 'caminar';
export const conMotor = v => !aPie(v);

/* los colores de pintura (sin marcas: el taxi es amarillo, como los de la ciudad, sin letreros) */
export const PINTURAS = Object.freeze({
  sedan: ['#2f6fae', '#c4312d', '#e8e2d2', '#3a3a48', '#5c8a48', '#e2703a', '#7a5bb0'],
  taxi: ['#f2b705'],
  moto: ['#3a3a48', '#c4312d', '#2f6fae', '#e8e2d2'],
  furgon: ['#efe5cf', '#e2b04a', '#2f8f9d', '#c4512d'],
});

const PERFILES = new Map(VEHICULOS.map(v => [v.id, perfilMovimiento(v.movimiento, { velocidadMax: v.velocidad, manejo: v.manejo })]));
const CORRER = perfilMovimiento('correr', { velocidadMax: VELOCIDADES.correr, manejo: 1.3 });
/** El perfil de la física: el del vehículo, o el de correr si va a pie y sostiene «correr». */
export const perfil = (v, { correr = false } = {}) => (aPie(v) && correr ? CORRER : PERFILES.get(v.id));

/** El cuerpo para los choques: círculos a lo largo del eje (un carro no es una bola), con su radio. */
export function cuerpo(v, x, z, rumbo) {
  if (aPie(v)) return { radio: 0.32, puntos: [{ x, z }] };
  const r = v.ancho / 2 * 0.92, n = Math.max(1, Math.ceil(v.largo / v.ancho)), paso = n > 1 ? (v.largo - 2 * r) / (n - 1) : 0;
  const sx = Math.sin(rumbo), sz = Math.cos(rumbo), puntos = [];
  for (let i = 0; i < n; i++) { const d = -((n - 1) * paso) / 2 + i * paso; puntos.push({ x: x + sx * d, z: z + sz * d }); }
  return { radio: r, puntos };
}

/** La huella del vehículo quieto (el rectángulo girado), para que quien camina no lo atraviese. Con el frente hacia
 *  (sin, cos), la derecha es (cos, −sin): x al oriente y z al norte. */
export function huella(v, x, z, rumbo) {
  const sx = Math.sin(rumbo), sz = Math.cos(rumbo), a = v.ancho / 2, l = v.largo / 2, dx = sz, dz = -sx;
  return [
    [x + sx * l + dx * a, z + sz * l + dz * a], [x + sx * l - dx * a, z + sz * l - dz * a],
    [x - sx * l - dx * a, z - sz * l - dz * a], [x - sx * l + dx * a, z - sz * l + dz * a],
  ];
}
