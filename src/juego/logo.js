/* Turno Cero · src/juego/logo.js — el nombre del juego, letra por letra. No es una tipografía: son letras gordas dibujadas
   aquí, como las que se pintan a mano en las busetas, torcidas para que TURNO se achique y CERO crezca hasta trancar el bloque. */
const L = {
  T: [96, 'M0 2 L96 0 L93 35 L67 33 L70 100 L27 100 L30 34 L4 38Z'], U: [96, 'M0 0 L39 0 L38 58 Q38 71 48 71 Q58 71 58 58 L57 0 L96 0 L96 56 Q96 100 48 100 Q0 100 0 56Z'],
  R: [100, 'M0 0 L54 0 Q95 0 95 32 Q95 53 78 60 L100 100 L57 100 L43 67 L38 67 L39 100 L0 100Z M38 25 L38 42 L50 42 Q59 42 59 33 Q59 25 50 25Z'], N: [104, 'M0 0 L40 0 L66 46 L64 0 L104 0 L104 100 L64 100 L38 53 L40 100 L0 100Z'],
  O: [106, 'M53 0 Q106 0 106 50 Q106 100 53 100 Q0 100 0 50 Q0 0 53 0Z M53 27 Q41 27 41 50 Q41 73 53 73 Q65 73 65 50 Q65 27 53 27Z'], C: [98, 'M98 36 L59 38 Q58 27 50 27 Q39 27 39 50 Q39 73 50 73 Q58 73 59 62 L98 64 Q95 100 50 100 Q0 100 0 50 Q0 0 50 0 Q95 0 98 36Z'],
  E: [84, 'M0 0 L84 0 L80 31 L38 29 L38 38 L73 37 L70 62 L38 61 L38 71 L82 68 L84 100 L0 100Z'],
  /* la última es el cero: una llanta con la aguja clavada en las doce */
  0: [122, 'M61 0 Q122 0 122 50 Q122 100 61 100 Q0 100 0 50 Q0 0 61 0Z M66 20 L61 56 L48 25 Q32 32 32 50 Q32 78 61 78 Q90 78 90 50 Q90 26 66 20Z'],
};
/** Tuerce una letra: cada punto pasa por f(x, y) y las rectas se parten para que se doblen con el renglón. */
function tuerce(d, x0, f) {
  let o = '', px = 0, py = 0; const p = (x, y) => { const [a, b] = f(x0 + x, y / 100); return a.toFixed(1) + ' ' + b.toFixed(1); };
  for (const [, c, n] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) { const v = n.trim().split(/\s+/).map(Number); if (c === 'Z') { o += 'Z'; continue; } if (c === 'M') o += 'M' + p(v[0], v[1]); if (c === 'L') for (let i = 1; i <= 4; i++) o += 'L' + p(px + (v[0] - px) * i / 4, py + (v[1] - py) * i / 4); if (c === 'Q') for (let i = 1; i <= 7; i++) { const t = i / 7, u = 1 - t; o += 'L' + p(u * u * px + 2 * u * t * v[0] + t * t * v[2], u * u * py + 2 * u * t * v[1] + t * t * v[3]); } px = v.at(-2); py = v.at(-1); }
  return o;
}
function renglon(t, ancho, f) { const w = [...t].reduce((a, c) => a + L[c][0] + 6, -6), k = ancho / w; let x = 0, d = ''; for (const c of t) { d += tuerce(L[c][1], x, (a, y) => f(a * k, y)); x += L[c][0] + 6; } return d; }
const W = 600, cos = x => 124 + 54 * Math.cos(x / W * 3.0 + 0.1);   /* la costura entre los dos renglones */
const ARRIBA = renglon('TURNO', W, (x, y) => [x + (1 - y) * 10, 14 - 14 * x / W + y * (cos(x) - 14 + 14 * x / W)]), ABAJO = renglon('CER0', W, (x, y) => [x + 10 - y * 10, cos(x) + 13 + y * (300 - cos(x) - 13 - 16 * (1 - x / W))]);
let n = 0;
/** Solo el cero (122 × 100), para el ícono. */
export const CERO = L[0][1];
/** El logo en SVG. a: la segunda tinta; b: el papel. */
export function logo(a = 'var(--a)', b = 'var(--b)', tinta = 'var(--tinta)') {
  const id = 'lg' + ++n, onda = y => `M-20 ${y}Q80 ${y - 34} 170 ${y - 6}T340 ${y - 12}T480 ${y - 26}T660 ${y - 20}V340H-20Z`;
  return `<svg class="logo" viewBox="-14 -10 640 334" role="img" aria-label="Turno Cero"><defs><clipPath id="${id}a"><path d="${ARRIBA}" clip-rule="evenodd"/></clipPath><clipPath id="${id}b"><path d="${ABAJO}" clip-rule="evenodd"/></clipPath></defs>
<g fill="${tinta}" stroke="${tinta}" stroke-linejoin="round" fill-rule="evenodd"><path d="${ARRIBA}${ABAJO}" stroke-width="15"/><path d="${ARRIBA}${ABAJO}" stroke-width="15" transform="translate(5 6)"/><path d="${ARRIBA}${ABAJO}" stroke-width="15" transform="translate(10 12)"/></g>
<path d="${ARRIBA}" fill="#fff" fill-rule="evenodd"/><path d="${ABAJO}" fill="${b}" fill-rule="evenodd"/><g clip-path="url(#${id}a)"><path d="M-20 158Q90 118 200 122T420 74T660 40V340H-20Z" fill="${b}"/><path d="M-20 158Q90 118 200 122T420 74T660 40" fill="none" stroke="${tinta}" stroke-width="3.5"/></g><g clip-path="url(#${id}b)"><path d="${onda(268)}" fill="${a}"/><path d="${onda(268).replace('V340H-20Z', '')}" fill="none" stroke="${tinta}" stroke-width="3.5"/></g></svg>`;
}
