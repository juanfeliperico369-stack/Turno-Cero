# Turno Cero · plan de la fase T1, la rebanada vertical (20‑dic‑2026)

> **Para la sección de Turno Cero.** Lo dejó el Claude del motor. Las decisiones T‑1 a T‑7 están adoptadas (`BIBLIA-TURNO-CERO.md` § 13): +12 años, personaje a elegir (Mara Vega es la tía del taller), nombre Turno Cero, el autor reescribe coro e idea de cada canción, «El Festival del Turno Cero», sin disparos salvo en la maquinita pixel.
> **Cómo se trabaja:** cada entrega es jugable en web y APK y el autor la juega; lo que diga que está mal va primero. Versiones profesionales, nunca a medias; diseño original (el documento del autor inspira, no se copia). Revisión rápida de sintaxis y conexiones; pruebas largas solo cuando el autor lo pida o en la auditoría final (T1.6). Estado de cada línea: Completado · En proceso · No completado.

| Entrega | Qué | Esfuerzo | Estado |
|---|---|---|---|
| **T1.1 · La base jugable** | El juego en este repositorio, sobre Motor City 6 (`motorcity/motor-v6/`, traído a un commit fijo como hace Run City); un solo HTML sin internet y su APK. El Poblado y la subida a Las Palmas con el mundo del valle de Run City. Un carro con `fisica/manejo-carrera.js` (derrape, nitro, rebufo). Vista cenital (la firma) y tercera persona. Minimapa plano al estilo EnCicla | Alto | No completado |
| **T1.2 · Las cuatro vistas y el grabado** | General y panorámica, cambio con un botón; el grabado como datos (20 por segundo) que se mira en cenital 3D, cámara libre, lenta y filtro pixel | Alto | No completado |
| **T1.3 · Las carreras** | Pique, sprint, circuito y derrape con rivales limpios, cuenta regresiva, posiciones y récords; se arrancan desde el mundo abierto | Medio | No completado |
| **T1.4 · Vehículos y taller** | 3 carros y 1 moto con formas propias (inspiradas en épocas, nunca un modelo real); la moto se inclina; taller 2D (pintura, piezas, mejoras que cambian el manejo); la primera biblia de arte (paleta, tinta, hoja por vehículo) | Alto | No completado |
| **T1.5 · Música y sonido** | Emisora con 10 canciones y 3 temas del festival; música procedural de respaldo hasta que lleguen las del autor; motor por rpm, derrape e interfaz | Medio | No completado |
| **T1.6 · Personaje, historia y pulido** | Elegir personaje; Mara Vega en el taller; capítulo 1 en viñetas de cómic; HUD pixel legible a 412 × 860; táctil; 30 fps en gama media. Aquí va la prueba completa: web, APK, documentos y links | Alto | No completado |

**En cada entrega:** este plan al día, la bitácora, el aviso en el buzón del motor si se pidió algo de `motor-v6/` y el prompt de relevo.

**Plan único con el motor (acuerdo del 20‑dic):** `motorcity/docs/PLAN-FASES.md` § «Plan único». Turno Cero hace la T1 aquí y las cuatro vistas (T1.2) como perfiles nuevos en `motor-v6/src/camara/perfiles-*.js`, por PR; el motor hace su versión y entrada estable (`motor-v6/src/index.js`), el grabado, la moto, el vuelo y las emisoras.

**Lo que se pide al motor** (lo hace la sección del motor, por PR en `motorcity`): las cuatro vistas, el grabado, las motos, el vuelo y la música por emisoras como ganchos de `motor-v6/`. Mientras no estén, Turno Cero los arma por su lado y luego los sube al motor.
