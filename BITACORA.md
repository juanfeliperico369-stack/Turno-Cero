# Bitácora de Turno Cero

## 22-dic-2026 · El tráfico, la gente y la publicación (T1.1 y T1.8) · el Claude de Turno Cero
- **Qué:** `src/trafico.js` (los carros por su carril, con IDM y una reserva por cruce; esquivan los estacionados y frenan por ti y por la gente; la gente camina por los andenes y se aparta). `calles.js` arma la red por nodo. Dos fallos que impedían arrancar el juego: un techo que el motor no triangulaba (V58_85, `medellin.js` le pone techo plano) y las vías del borde del recorte (`escena.js`, `mundoListo`). El carro del arranque sale a lo largo de la calle. La publicación: `publicar.yml` (web en `gh-pages` y APK en una versión), `herramientas/construir-web.mjs`, el proyecto Android (`com.turnocero.juego`) con su ícono propio, versión 0.1.0.
- **Verificado:** `node herramientas/revisar.mjs` en verde; jugado en Chromium a 412 × 860: carga, se maneja por la Carrera 43A y circulan hasta 28 carros y 14 personas sin errores.
- **Firma:** — el Claude de Turno Cero

## 20-dic-2026 · El repositorio propio · el Claude de Turno Cero
- **Qué:** el autor creó `Turno-Cero`. Aquí llegan, de `motorcity/turno-cero/` y `motorcity/docs/turno-cero/`: el juego (`index.html` y `src/`, la escena en El Poblado de la T1.1), el mundo (`mundo/valle/`, 353 sectores de Run City), la copia del motor (`motor/`, con `herramientas/traer-motor.mjs`), los documentos, la skill `turno-cero`, la revisión rápida (`herramientas/revisar.mjs`) y la CI que la corre.
- **Verificado:** `node herramientas/revisar.mjs` en verde (la sintaxis, los imports enlazados en Node, los ids de la página y las dos copias exactas).
- **Firma:** — el Claude de Turno Cero
