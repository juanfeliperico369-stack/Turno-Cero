# Bitácora de Turno Cero

## 22-dic-2026 · Estabilizar: todo unido y jugable · el Claude de Turno Cero
- **Qué:** se unieron los PR #2 (el juego, el motor, el mundo y la CI), #3 (el plan por fases) y #4 (lo que llega de Run City) en una sola rama, con un solo plan vivo (`docs/PLAN-T1.md`, con el registro de pedidos).
- **Arreglo:** el juego se quedaba en «Cargando El Poblado…» para siempre, porque el motor exige cero errores y un edificio (V58_85) no se triangula. Ahora un dato dañado aislado se omite y se avisa en la consola (`src/escena.js`, `mundoJugable`). La causa se reportó al motor.
- **Nuevo:** `herramientas/humo.mjs`, una prueba de 30 s a 412 × 860: carga, arranca en el sedán y avanza.
- **Firma:** — el Claude de Turno Cero

## 20-dic-2026 · El repositorio propio · el Claude de Turno Cero
- **Qué:** el autor creó `Turno-Cero`. Aquí llegan, de `motorcity/turno-cero/` y `motorcity/docs/turno-cero/`: el juego (`index.html` y `src/`, la escena en El Poblado de la T1.1), el mundo (`mundo/valle/`, 353 sectores de Run City), la copia del motor (`motor/`, con `herramientas/traer-motor.mjs`), los documentos, la skill `turno-cero`, la revisión rápida (`herramientas/revisar.mjs`) y la CI que la corre.
- **Verificado:** `node herramientas/revisar.mjs` en verde (la sintaxis, los imports enlazados en Node, los ids de la página y las dos copias exactas).
- **Firma:** — el Claude de Turno Cero
