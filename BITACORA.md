# Bitácora de Turno Cero

## 29-dic-2026 · La 1.0.1: más liviana y con letra grande · el Claude de Turno Cero
- **El dibujo cuesta menos:** lo que solo se nota de cerca se calcula solo de cerca, y el cielo se refleja solo en lo que brilla. Contra la 0.9.1, en el nivel con que arranca un teléfono el sobrecosto bajó de 25 % a 8 %, y en el siguiente, de 33 % a 20 % (medido sin tarjeta gráfica). Se ve igual.
- **«Letra grande»** en los ajustes, en las diez lenguas, para la campaña y el mundo abierto. `humo-pantallas.mjs` la prueba con `--grande`, y con otra lengua con `--lengua=de`.
- **Sin comprobar:** teléfono real, sonido oído y traducciones leídas por hablantes.
- **Firma:** — el Claude de Turno Cero

## 29-dic-2026 · La 1.0.0: el dibujo nuevo y la auditoría aplicada · el Claude de Turno Cero
- **Por qué:** el autor pidió sumar una lista de técnicas de render sin perder el arte, aplicar la auditoría y dejar el juego definitivo.
- **El dibujo:** cielo con dispersión y nubes volumétricas que además alumbra y se refleja, día y noche que avanzan, pintura con rugosidad y metal, faros en la bruma, desenfoque de movimiento, etalonaje por hora y partículas. Todo pasa por la línea y la gubia (relevo § 0, «La luz»).
- **Las reglas:** antes 28 noches se ganaban sin tocar nada con la ayuda media; ahora ninguna. Un buen piloto gana las cien; uno regular, 90. En la fuga los agentes se iban adelante y nunca alcanzaban: corregido.
- **La auditoría:** 37 de 40 hallazgos aplicados (dos de ellos en parte); H‑035 y H‑036 no, y H‑016 depende del autor. Uno a uno, en `docs/auditoria/RESPUESTA-2026-12-26.md`.
- **Sin comprobar:** teléfono real y sus fps, el sonido oído por alguien, y las traducciones leídas por hablantes.
- **Firma:** — el Claude de Turno Cero

## 26-dic-2026 · La 0.9.1: el carro invisible, el logo y el video · el Claude de Turno Cero
- **La falla:** al pisar el andén o la hierba, el carro del jugador se volvía invisible. `fuera` quería decir «eliminado» en los rivales y «fuera de la vía» en el jugador. Lo notó la sesión del PR #12 en dos capturas. `simular-campana.mjs` ahora lo comprueba en las cien noches; con la falla puesta marca 81.
- **De esa sesión entraron** el logo dibujado letra por letra y el video de la repetición (hasta 20 s, para bajar o compartir; no sale en el APK).
- **Además:** motor 6.5.0; en horizontal el consejo ya no tapa el carro; y el prompt para que otra IA audite el proyecto (`docs/auditoria/PROMPT-AUDITORIA.md`).
- **Sin comprobar:** teléfono real, sonido oído y traducciones leídas por hablantes.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · Las doce técnicas de luz · el Claude de Turno Cero
- **Por qué:** el autor mandó un reel con doce técnicas para que un juego 3D no parezca de plastilina y pidió aplicarlas.
- **Qué:** las doce están en la campaña, talladas a tinta; en el mundo abierto van todas menos el reflejo plano y las cáusticas, porque no hay agua a la vista. La lista y cómo se apagan, en el relevo § 0, «La luz».
- **De paso:** los avisos de los locales salían con grano, la tierra del cañón parecía tablas y las grietas del asfalto hacían lazos. Corregido.
- **Publicado:** la 0.9.0, versión `v0.9.0-10` (PR #11), con la batería y la CI en verde.
- **Sin comprobar:** cuánto le cuesta a la tarjeta gráfica de un teléfono. Si no alcanza, el juego baja la luz solo.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · La ciudad y el mapa nuevos, y vertical y horizontal · el Claude de Turno Cero
- **Por qué:** el autor vio en la noche 71 casas enterradas, techos en el aire y torres regadas en potreros, y pidió cuidar el vertical y el horizontal.
- **Qué:** cada edificio va sobre el suelo que se dibuja, con cimiento y lote propio; el valle desde el aire tiene río, autopista, metro, manzanas y barrios por la ladera; el mundo abierto se dibuja a tinta y usa los carros del garaje; hay conos, canecas, guacales y sillas que se tumban. Nubes y rocas del cañón, nuevas.
- **Giro del teléfono:** se corrigió un instante en negro al girar y cada vez que bajaba la nitidez (el lienzo se borraba después de dibujar), los botones montados en celulares de 360 px, la aguja de los piques sobre el carro y la cámara del mundo abierto, muy pegada en vertical.
- **Pruebas nuevas:** `revisar-ciudad.mjs` (entra también a `publicar.yml`) y `humo-pantallas.mjs`.
- **Sin comprobar:** un teléfono real, girándolo y midiendo los fps.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · El rediseño, las placas y la optimización · el Claude de Turno Cero
- **Qué:** letras, interfaz, elenco, garaje y mundo abierto con estilo de letrero de taller (`docs/RELEVO-TURNO-CERO.md`, «El estilo»). Las placas ganadas ahora se ven en el carro, con frases en el vidrio de atrás. El garaje horizontal ya no queda tapado por el panel.
- **Optimización:** el juego pesa 1393 KB (antes 1602). Los dibujos se compilan en segundo plano antes de arrancar, no a mitad de la carrera; esa ganancia no se pudo medir aquí, porque el navegador de pruebas no compila en paralelo.
- **Unión:** `main` traía la 0.3.0 de otra sesión, hecha en paralelo sobre la misma base. Quedó esta versión, con lo suyo que faltaba (la lista, en el relevo § 0). La partida guardada usa la misma llave: nadie pierde avance.
- **Verificado:** las cien noches abren y se ganan en la simulación; la noche 100 se corre entera hasta el final; las diez lenguas caben. **Sin comprobar:** teléfono real, oído humano y hablantes de cada lengua.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · Siete idiomas y los planes (0.3.0) · el Claude de Turno Cero
- **Qué:** inglés, portugués, francés, ruso, chino y japonés; la edición de Google Play con anuncios y compras, armada aparte; el instalador de Windows corregido; `NEGOCIO.md`, `LANZAMIENTO.md` y `COMUNIDAD.md`; la Biblia al día.
- **Verificado:** `revisar.mjs` (cada idioma completo), las pantallas en ruso, chino, japonés y francés, y el armado de Windows. Sin comprobar: anuncios y compras en un celular, y la lectura de nativos.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · La campaña ya se juega (0.2.0) · el Claude de Turno Cero
- **Qué:** `principal.js` y `pantallas.js` unen las piezas; `index.html` es la campaña y `mundo.html` el mundo abierto. HTML único, escritorio para tres sistemas, privacidad, botón «atrás» del celular y dificultad ajustada.
- **Verificado:** `revisar.mjs`, `simular-campana.mjs`, `humo.mjs` (la página, el HTML único sin internet y el mundo) y el escritorio de Linux. Sin comprobar: un teléfono real y el sonido.
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · Las piezas de la campaña de cien noches · el Claude de Turno Cero
- **Qué:** el motor de carreras (`src/carrera/`), las 100 noches, los 150 objetos, la partida, el negocio, las viñetas, el tablero, el sonido y la historia en español (`docs/HISTORIA.md`). Se entrega a otra IA por pedido del autor.
- **Falta:** `src/principal.js` y las pantallas: el juego nuevo aún no se puede jugar. `index.html` (el mundo abierto) no cambió. El orden está en `docs/RELEVO-TURNO-CERO.md`, § 0.
- **Verificado:** `node herramientas/revisar.mjs`, `node herramientas/simular-campana.mjs` y la sintaxis de todos los archivos. Sin ver en pantalla: tablero, viñetas, estilos y caballito. Sin oír: el sonido.
- **Firma:** — el Claude de Turno Cero

## 22-dic-2026 · El tráfico, la gente y la publicación (T1.1 y T1.8) · el Claude de Turno Cero
- **Qué:** `src/trafico.js` (los carros por su carril, con IDM y una reserva por cruce; esquivan los estacionados y frenan por ti y por la gente; la gente camina por los andenes y se aparta). `calles.js` arma la red por nodo. Dos fallos que impedían arrancar el juego: un techo que el motor no triangulaba (V58_85, `medellin.js` le pone techo plano) y las vías del borde del recorte (`escena.js`, `mundoJugable`, unido con el arreglo de la otra sesión). El carro del arranque sale a lo largo de la calle. La publicación: `publicar.yml` (web en `gh-pages` y APK en una versión), `herramientas/construir-web.mjs`, el proyecto Android (`com.turnocero.juego`) con su ícono propio, versión 0.1.0.
- **Verificado:** `node herramientas/revisar.mjs` en verde; jugado en Chromium a 412 × 860: carga, se maneja por la Carrera 43A y circulan hasta 28 carros y 14 personas sin errores.
- **Firma:** — el Claude de Turno Cero

## 22-dic-2026 · Estabilizar: todo unido y jugable · el Claude de Turno Cero
- **Qué:** se unieron los PR #2 (el juego, el motor, el mundo y la CI), #3 (el plan por fases) y #4 (lo que llega de Run City) en una sola rama, con un solo plan vivo (`docs/PLAN-T1.md`, con el registro de pedidos).
- **Arreglo:** el juego se quedaba en «Cargando El Poblado…» para siempre, porque el motor exige cero errores y un edificio (V58_85) no se triangula. Ahora un dato dañado aislado se omite y se avisa en la consola (`src/escena.js`, `mundoJugable`). La causa se reportó al motor.
- **Nuevo:** `herramientas/humo.mjs`, una prueba de 30 s a 412 × 860: carga, arranca en el sedán y avanza.
- **Firma:** — el Claude de Turno Cero

## 20-dic-2026 · El repositorio propio · el Claude de Turno Cero
- **Qué:** el autor creó `Turno-Cero`. Aquí llegan, de `motorcity/turno-cero/` y `motorcity/docs/turno-cero/`: el juego (`index.html` y `src/`, la escena en El Poblado de la T1.1), el mundo (`mundo/valle/`, 353 sectores de Run City), la copia del motor (`motor/`, con `herramientas/traer-motor.mjs`), los documentos, la skill `turno-cero`, la revisión rápida (`herramientas/revisar.mjs`) y la CI que la corre.
- **Verificado:** `node herramientas/revisar.mjs` en verde (la sintaxis, los imports enlazados en Node, los ids de la página y las dos copias exactas).
- **Firma:** — el Claude de Turno Cero

## 25-dic-2026 · La campaña de cien noches, completa (0.9.0) · el Claude de Turno Cero
- **Qué:** `src/principal.js` y las pantallas unen todo; diez idiomas; un solo HTML con cuatro ediciones; web, APK, Linux, Windows y macOS en la CI; pruebas nuevas (noches, lenguas, sonido). Se quitó una barra negra que tapaba la cuenta regresiva, la fuga ya dice a cuántos metros viene la patrulla y la música subió 4 dB.
- **Verificado:** las cien noches abren sin errores en el navegador; las diez lenguas caben a 360 y 412 px; el ensayo de la CI armó los cinco paquetes.
- **Sin verificar:** nadie lo ha oído, ni se ha medido en un teléfono, ni se han abierto el APK, Windows y macOS en un aparato.

## 25-dic-2026 · El motor 6.3.0, el detalle que baja solo y la historia para leer · el Claude de Turno Cero
- **Qué:** la pantalla final con Abril y Cero; el motor 6.3.0; si el teléfono no llega a 30 cuadros ni con la nitidez al mínimo, el detalle baja un nivel al terminar la noche; la pausa muestra los fps; `medir-cuadro.mjs`; `historia-web.mjs`; publicar ya no se frena si a GitHub le faltan computadores Mac.
- **Verificado:** `revisar.mjs`; la campaña, el mundo abierto y las noches 55 a 64 en el navegador. El código gasta de 6 a 9 ms por cuadro con el procesador frenado 4 veces.
- **Sin verificar:** los fps en un teléfono; el cambio de `publicar.yml` solo corre de verdad al publicar.
- **Firma:** — el Claude de Turno Cero
