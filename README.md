# Turno Cero

Un juego de carreras arcade en Medellín con alma de novela gráfica: cien noches, una deuda y diez piezas. Carros, motos, óvalo, fórmula y aviones; diez idiomas; gratis, sin cuentas y sin internet. Trae además «Medellín libre», un paseo abierto por El Poblado sobre el motor Motor City 6.

- **Jugar en local:** `python3 -m http.server 8080` y abrir `http://localhost:8080/`.
- **La campaña:** `index.html`, `src/principal.js`, `src/carrera/` y `src/juego/`. **El mundo abierto:** `mundo.html` y `src/arranque.js`.
- **Armar un solo HTML:** `npm ci` y `node herramientas/construir-web.mjs salida --edicion descarga --solo`.
- **El motor:** `motor/` (copia de `motorcity/motor-v6`). **El mundo:** `mundo/valle/` (copia de Run City).
- **Cómo va:** `docs/ESTADO-DEL-PROYECTO.md`.
- **Los documentos:** `docs/` (la biblia, el plan vivo, el relevo y las 200 canciones). Para agentes: `CLAUDE.md`.

Los datos del mundo: © colaboradores de OpenStreetMap (ODbL) vía Overture Maps Foundation; Catastro de Medellín (datos abiertos); relieve SRTM (NASA). El código y el arte son del autor; todos los derechos reservados.
