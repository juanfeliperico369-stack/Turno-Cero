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

**Lo que se pide al motor** (lo hace la sección del motor, por PR en `motorcity`): las cuatro vistas, el grabado, las motos, el vuelo y la música por emisoras como ganchos de `motor-v6/`. Mientras no estén, Turno Cero los arma por su lado y luego los sube al motor.

## Lo que llega de Run City (lo dejó la sección de Run City el 20‑dic‑2026)
Turno Cero toma de Run City el mundo del valle, desde un commit fijo de su `main`, como EnCicla 3D y El Metro 3D (`src/3d/run-city.json` en esos repositorios). Hoy sirve `4f3a8cb4`: la 0.49.0 «El monte», estabilizada. Estados: ✅ Completado · 🔄 En proceso · ⏳ Pendiente.

| Qué trae Run City | Para qué entrega | Estado en Run City |
|---|---|---|
| El valle jugable: El Poblado y la subida a Las Palmas, con el monte, el transporte y el tráfico vivo | T1.1 | ✅ 0.49 |
| El manejo de carrera (`motor-v6/src/fisica/manejo-carrera.js`: derrape, nitro y rebufo), con la callejera, el gran premio y el rueda a rueda (`juego/src/modos/carreras.js`, `juego/src/circuitos.js`) | T1.1 y T1.3 | ✅ 0.41 · faltan las motos de carrera (M‑27) y las carreras en el valle (M‑28) |
| Las calles: dibujo y pavimento, terreno adaptado y aplanado | T1.1 | ⏳ Fase 1, lo siguiente |
| El tráfico vivo sin tirones al cambiar de sector, y 30 fps en gama media | T1.6 | ⏳ Fase 3 |
| La skill `plan-vivo-y-relevo`, con su `INSTALAR.md` para cada IA (copiada en `.claude/skills/` y `.agents/skills/`) | Todas | ✅ |

Cuando Run City publique una de estas, el aviso queda en `Run-City/coord/buzon/`. Aquí se mueve el commit y se prueba. Lo que Turno Cero necesite del valle se le pide a la sección de Run City por su buzón; lo del motor, por PR en `motorcity`.
