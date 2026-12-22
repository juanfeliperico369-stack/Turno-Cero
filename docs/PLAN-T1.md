# Turno Cero · el plan vivo de la T1 (la rebanada vertical) · desde el 20‑dic‑2026

> **Es un plan cambiante, no una línea recta** (el autor, 20‑dic): se vuelve atrás a pulir lo que quede flojo y se suman las ideas nuevas. Cada fila lleva su estado: **Completado**, **En proceso**, **No completado** o **Espera al autor**. Quien avance, cambia el estado y deja una línea en la bitácora.
>
> **Los tres propósitos de cada versión:** (1) profesional y completa, nunca una demo a medias; (2) un diseño gráfico original (las referencias inspiran; ningún material ajeno entra al juego); (3) divertida, atractiva, intuitiva y profunda.

## 1. Las preguntas T‑1 a T‑7 (biblia § 13)
El autor (20‑dic): «haz lo que mejor convenga». Las propuestas quedan **adoptadas** (provisionales: se pueden cambiar sin rehacer nada):

| # | Pregunta | Se sigue con | Cómo se cambia |
|---|---|---|---|
| T‑1 | La edad | Mayores de 12: groserías suaves y apagables, sin armas ni drogas | Un ajuste de lenguaje y la ficha de la tienda |
| T‑2 | ¿Mara Vega o elegir personaje? | Se elige personaje; Mara Vega es la tía del taller | Solo los textos del capítulo 1 |
| T‑3 | El nombre | Turno Cero | El título está en un solo lugar: `src/config.js` (cuando exista) |
| T‑4 | ¿Repositorio propio? | Sí: el autor creó `Turno-Cero` el 20‑dic y el juego vive ahí, con su copia del motor (`motor/`) y su mundo (`mundo/valle/`) | — |
| T‑5 | ¿Quién escribe las letras? | El autor escribe o reescribe el coro y la idea de cada canción | `MUSICA-200.md` § 5 |
| T‑6 | El nombre del festival | «El Festival del Turno Cero» | Un texto |
| T‑7 | ¿Disparos en el aire? | No: carreras, acrobacias y esquivar; disparos solo en la maquinita pixel, contra globos y drones | — |

## 2. Lo que se reutiliza (nada se rehace)
| Pieza | De dónde | Cómo llega |
|---|---|---|
| El mundo de El Poblado y Las Palmas (353 sectores, la red del GPS recortada, los semáforos y el camino de la bajada, 7,3 MB) | `Run-City/mundo/valle/ciudad` y `contenido/encicla/bajada-palmas.json` | `node herramientas/traer-mundo.mjs` (con `--comprobar`, verifica las huellas) |
| La carga por cercanía, los sectores 3D, el GPS, la cámara, el tráfico, la gente, las luces | `motor-v6/src/` | La copia exacta en `motor/src/` (`node herramientas/traer-motor.mjs`) |
| El manejo de carreras: perfiles calle, pista y óvalo, derrape con freno de mano, nitro, rebufo, llantas y pits | `motor-v6/src/fisica/manejo-carrera.js` (5.10.0) | `motor/src/fisica/manejo-carrera.js` |
| La escena jugable: caminar, subir y bajar del carro, el GPS, la persecución, el nitro y el derrape | `juegos/turno-cero/juego/src/` (Turno Cero 6, la demo de Manhattan) | Se adapta al valle dentro de `src/` |
| Los circuitos cerrados con vallas, semáforo de cinco luces y rivales; el acabado con tinta; la dinámica de los vehículos | `Run-City/juego/src/circuitos.js`, `carrera.js`, `acabado.js`, `dinamica.js` | Lo común se sube a `motor-v6/` por PR («lo común sube al motor»), para que Run City y Turno Cero usen lo mismo |
| El APK | `Run-City/herramientas/android/` (Capacitor 8, API 36, la firma guardada) | Se copia la plantilla a `turno-cero/android/` con su propio id |

## 3. Las fases de la T1
| Fase | Qué | Estado |
|---|---|---|
| **T1.0b · El repositorio propio** | El juego, el mundo, el motor (`herramientas/traer-motor.mjs`), los documentos, la skill y la CI, movidos de `motorcity/turno-cero/` a `Turno-Cero` | Completado (20‑dic) |
| **T1.0 · Estabilizar** | El motor sano (145 de 146 pruebas; la que fallaba era `dist/` en 5.9.1, reconstruido); las 36 pruebas de Node de `motor-v6` en verde; el mundo de la T1 traído y validado con el cargador del motor; las preguntas T‑1 a T‑7 con su decisión; este plan; la skill `turno-cero`; el relevo | **Completado** (20‑dic) |
| **T1.1 · La escena** | `index.html` y `src/`: El Poblado y Las Palmas por cercanía, la cara de Medellín, la portada, el arranque en el carro propio (en la calle más cercana y a lo largo de ella), bajarse y caminar, el GPS real (Parque El Poblado → Alto de Las Palmas: 11 km), la persecución, el guardado `turnocero.v1` y el lenguaje de calle o suave. **22‑dic:** el tráfico (`src/trafico.js`: carros por su carril con IDM, una reserva por cruce, esquivan los estacionados, frenan por ti y por la gente; hasta 12, 20 o 28 según la calidad) y la gente por los andenes, que se aparta; y dos fallos que impedían arrancar: un techo que el motor no triangulaba (V58_85) y las vías del borde del recorte. Jugado en Chromium a 412 × 860: carga, maneja y el tráfico circula sin errores | **Completado** (22‑dic) |
| **T1.2 · Las cuatro vistas** | Cenital (la firma), general, tercera persona y panorámica, con un botón; cada carrera sugiere la suya. Va al motor (`motor-v6/src/camara/`) sin tocar la cámara única de Run City | No completado |
| **T1.3 · Las carreras** | El manejo de `motor-v6/src/fisica/manejo-carrera.js` en el carro (hoy usa la física arcade con el nitro y el derrape de la persecución); pique (la recta de la avenida El Poblado), sprint (la bajada de Las Palmas, 11,7 km), circuito (calles cerradas alrededor del Parque Lleras) y derrape (puntos por ángulo, velocidad y cercanía); rivales con nombre | No completado |
| **T1.4 · El grabado** | Cada carrera como datos (20 por segundo), vista en cenital 3D con cámara libre, cámara lenta y filtro pixel; al motor, como `motor-v6/src/nucleo/grabado.js` | No completado |
| **T1.5 · El taller** | 3 carros y 1 moto de diseño propio (por época, nunca un modelo real), afinar con números que se entienden, pintar en 2D; la moto con su inclinación (al motor) | No completado |
| **T1.6 · La cara** | La biblia de arte (paleta EnCicla de tarde, tinta, proporciones), el HUD pixel, el minimapa, la portada y el capítulo 1 «La loma» en viñetas | No completado |
| **T1.7 · La música** | Una emisora de 10 canciones y 3 temas del festival, por Web Audio en Opus; el reproductor por emisoras va al motor | Espera al autor (las canciones; el reproductor se hace igual) |
| **T1.8 · Web y APK** | `.github/workflows/publicar.yml`: al unir a `main`, la web en `gh-pages` (https://juanfeliperico369-stack.github.io/Turno-Cero/) y el APK en una versión (`releases/latest/download/TurnoCero.apk`), con `herramientas/construir-web.mjs`, el proyecto Android de Run City renombrado (`com.turnocero.juego`) y un ícono propio (`herramientas/android/icono.py`). Versión 0.1.0 en `VERSION.json` | En proceso (22‑dic): sale con la unión del PR #2 |

## 3b. El plan único con el motor (acuerdo del 20‑dic, `motorcity/docs/PLAN-FASES.md` § «Plan único»)
- **Turno Cero hace:** la T1 en este repositorio y las cuatro vistas (T1.2) como perfiles nuevos en `motorcity/motor-v6/src/camara/perfiles-*.js`, por PR, sin tocar la cámara única de Run City.
- **La sección del motor hace:** su versión y entrada estable (`motor-v6/src/index.js`), el grabado (T1.4), la moto (T1.5), el vuelo y las emisoras (T1.7). Mientras no estén, Turno Cero los arma en `src/` y luego los sube al motor.
- **Música de respaldo:** mientras lleguen las canciones del autor, la emisora suena con música procedural propia; el motor del carro suena por rpm, el derrape y la interfaz.
- **El minimapa** plano al estilo EnCicla va desde la primera entrega jugable (T1.6 lo pule).
- **La prueba completa** (web, APK, documentos y links) va al cierre de la T1, como pidió el autor.

## 4. Lo que queda pendiente fuera de la T1
| Qué | Estado |
|---|---|
| Compartir la skill `turno-cero` a los demás repositorios, con las instrucciones para cada IA (`node motor.mjs skills --integrar --agente <ia>`) | No completado |
| Investigar juegos parecidos (carreras de mundo abierto en celular, cenitales y de derrape) para tomar ideas, nunca material | No completado |
| La pregunta de la música con IA y sus derechos (`MUSICA-200.md`) | Espera al autor |
