# Turno Cero · el relevo (al día: 29‑dic‑2026)

## 0. LO VIGENTE: la campaña de cien noches (léelo primero; manda sobre lo de abajo)

**El juego está completo y se juega de principio a fin** (1.0.1): cien noches, diez temporadas, diez modos, 20 vehículos, 130 cosméticos, historia en viñetas y diez idiomas. El autor autorizó publicarla. Falta que la juegue y la oiga. La rama es `claude/elegant-curie-mmmpfk`.

**Cierre del 29‑dic:** la IA de apoyo entregó y paró. Lo hecho, cómo comprobarlo y lo que queda sin cerrar: `docs/ENTREGA-FINAL-2026-12-29.md`.

### El prompt para quien siga
> Eres el Claude a cargo de **Turno Cero** (`juanfeliperico369-stack/Turno-Cero`). Lee `CLAUDE.md`, este § 0, `docs/PLAN-FASES.md` y `docs/LANZAMIENTO.md`. La campaña está completa: corrige lo que el autor diga al jugarla y sigue con lo que no esté **Completado** en la tabla. Comprueba con `node herramientas/revisar.mjs` y con las pruebas de abajo que toquen lo que cambies. Pocos mensajes, nada a medias, nadie sube directo a `main`.

### Cómo está hecho
- `index.html` → `src/principal.js`: une el estado, la vista, el tablero, el sonido y las pantallas. `mundo.html` → `src/arranque.js`: el mundo abierto de El Poblado, que se conserva.
- `src/carrera/`: pista, física, rivales, dibujo y cámaras. `src/juego/`: noches, objetos, partida, negocio, tablero, pantallas y viñetas. `src/idiomas/`: un archivo por lengua, todos en el orden de `es.js`. `src/sonido/`: todo sintetizado.
- `window.TURNO_CERO.estado()` es solo de lectura: con él esperan las pruebas.
- Se arma con `node herramientas/construir-web.mjs <salida> --edicion web|movil|descarga|pago [--solo]`; `--solo` da un solo HTML, que también abre sin servidor.

### El estado
| Qué | Estado |
|---|---|
| La campaña, las pantallas, el garaje, la repetición y la copia de la partida | Completado |
| El rediseño del 25‑dic (letras, interfaz, elenco, garaje, carros y mundo abierto) | Completado; el autor no lo ha visto |
| La ciudad y el mapa nuevos, y lo que se tumba (pedido del 25‑dic) | Completado; el autor no lo ha visto |
| Las doce técnicas de luz del reel que mandó el autor | Completado: sombra, reflejo, resplandor, bruma y las demás (abajo, «La luz»); **sin medir en la tarjeta gráfica de un teléfono** |
| Vertical y horizontal en todo el juego (pedido del 25‑dic) | Completado: lo cuida `humo-pantallas.mjs` en seis tamaños; **sin girar un teléfono de verdad** |
| Las placas que se ganan en el garaje | Completado: antes se ganaban y no se veían; ahora van en el carro |
| Diez idiomas | Completado; los nueve traducidos **no los ha leído un hablante** |
| Web, APK, Linux, Windows y macOS en `publicar.yml` | Completado: el ensayo del 25‑dic armó los cinco. El APK, Windows y macOS **no se han abierto en un aparato** |
| Oírlo | Medido (nada mudo ni saturado); **nadie lo ha oído** |
| 30 fps en un Android de gama media | **Sin medir en un teléfono.** El código gasta de 6 a 9 ms por cuadro con el procesador frenado 4 veces (`node herramientas/medir-cuadro.mjs 4 1 57`); falta la tarjeta gráfica. La nitidez y el detalle bajan solos, y la pausa muestra los fps |
| Publicar | La 0.9.0 salió con el PR #11 (`v0.9.0-10`). La 0.9.1 arregla el carro invisible y suma el logo y el video. La 1.0.0 trae el dibujo nuevo y la auditoría; la 1.0.1 lo hace más liviano y suma «Letra grande». La web está en `gh-pages`, pero **falta que el autor active Pages** (Settings → Pages → rama `gh-pages`) |
| El PR #12 (otra sesión, rama desde la 0.3.0) | Completado por piezas en la 0.9.1: entraron su logo dibujado y el video de la repetición. No entraron su elenco, letras, colores, ícono, final y mundo a tinta: son otro estilo y no se mezclan |
| Pasar a un repositorio privado | En proceso: falta que el autor lo cree. El público queda con la web y las descargas |
| La auditoría independiente (PR #14) | Completado: hallazgo por hallazgo en `docs/auditoria/RESPUESTA-2026-12-26.md`. Sus documentos entraron con esta rama |
| Las técnicas de dibujo que pidió el autor el 27‑dic | Completado (abajo, «La luz»); **sin medir en la tarjeta gráfica de un teléfono** |
| Edición `movil` (Google Play): AdMob, compras y AAB sin firmar | En proceso: se arma con `herramientas/android/tienda.mjs` y lo prueba `tienda.yml`; falta probarla con las cuentas del autor |
| Unir las dos versiones | Completado: otra sesión hizo la 0.2.0 y la 0.3.0 en paralelo. Se conserva esta (0.9.0, más completa) y de aquella se trajeron la edición de Google Play, `NEGOCIO.md`, `COMUNIDAD.md`, `LANZAMIENTO.md`, la simulación y los obstáculos de las carreras de avión |
| El motor 6.5.0 | Completado: traído de `motorcity` `bf9e865` y probado en los dos juegos |
| Compartir la skill `turno-cero` a los otros repositorios | Completado en la rama de trabajo de `motorcity`, `BicicletasUno`, `MetroZero` y `RunRunZero`, sin PR; `Run-City` es solo lectura |

### El estilo (25‑dic; no volver atrás)
Pedido del autor: que no parezca hecho por una IA. La idea es **el letrero pintado a mano de un taller de barrio**:
- **Letras:** Ranchers en los títulos, Alegreya Sans para leer, Dela Gothic One solo en cirílico y Pixelify Sans solo en la maquinita. Están en `src/fuentes/`, con su licencia.
- **Interfaz:** placas esmaltadas con filete adentro, pared de cal con zócalo de triángulos, noches como fichas de turno y temporadas como tablas de ruta. El logo son letras dibujadas a mano (`src/juego/logo.js`), con un cero que es llanta y aguja. `mundo.html` usa lo mismo.
- **Dibujo:** la sombra se talla con golpes de gubia (`trama` en `comic.js`), como un grabado en linóleo; en el piso va apenas insinuada (`iluminarPiso`) para que se vea la pista.
- **Elenco:** cada cara tiene su nariz, ceja, párpado y señas (`ELENCO` en `vineta.js`), y cada personaje su lugar detrás (`ESCENA`).
- **Carros:** placa, frase en el vidrio de atrás y puertas dibujadas (`autos.js`).
- **Fuera:** papel crema con puntos, rayos de sol, tarjetas blancas iguales, emojis de botón y caras simétricas.

### La ciudad (25‑dic; no volver atrás)
El autor vio casas enterradas, techos sueltos y torres regadas en potreros. Reglas que quedaron en el código:
- **Nada va suelto.** Todo se apoya con `piso(x, z)` (`decorado.js`): la altura del triángulo que se dibuja, no la de la fórmula. Cada edificio aparta su lote (`libre`, `reservar`), tiene cimiento (`aBase`) y se descarta si se monta o invade la vía. `revisar-ciudad.mjs` lo comprueba en todas las pistas.
- **Volúmenes:** segundo piso volado, tercer piso a medio hacer, torres con zócalo y remate, apartamentos en L, balcones y toldos de verdad de cerca.
- **El valle desde el aire** (`valle.js`): río canalizado, autopista con carros, metro, manzanas con calles, barrios por la ladera, bosque, canchas, iglesias, la biblioteca y la aguja.
- **Lo suelto** (`sueltos.js`): conos, canecas, guacales y sillas que salen volando, rebotan y ruedan. Es de adorno: no frena a nadie ni cambia la carrera.
- **El mundo abierto** (`dibujo-mundo.js`): el motor dibuja como siempre en una hoja aparte y una pasada más la vuelve tinta. Los carros son los del garaje. El suelo va corrido hacia atrás en la profundidad para que no se asome sobre el asfalto.
- **Los repositorios que mandó el autor** (Jolt, Terrain3D, FastNoise2, meshoptimizer y otros) son para Unreal, Godot o C++: se tomaron ideas, ningún código. Jolt para la web pesa más que todo el juego.

### La luz (25‑dic; las doce técnicas que pidió el autor)
Van todas al servicio de la tinta: la sombra se talla a gubia, no se difumina como en un juego realista. Están en `luz.js` (mapa, sombra, espejo y hoja final) y en `GLSL` de `comic.js`.

| Técnica | Dónde | Campaña | Mundo abierto |
|---|---|---|---|
| Ruido, normales y rugosidad | `crearMapa`, `mapa`, `relieve`: una sola textura hecha al arrancar | Sí; la lata de los carros va pulida (`gLata`) | Sí, de cerca |
| Oclusión | Al pie de los muros y bajo la cornisa (`materialEdificio`); los rincones de toda la pantalla solo en alto | Sí | Sí |
| Sombra del sol | `sombra` y `solea` | Sí | La del motor |
| Luz que pasa por las hojas, y luz de borde (Fresnel) | `cuerpo` | Sí | Sí |
| Reflejo plano | `reflejo` y `espejo` | Calle mojada y el río (viaducto y valle) | No: no hay agua a la vista |
| Cáusticas | `materialAgua` | El río | No, por lo mismo |
| Bruma por altura, y rayos de sol | `aire` y la hoja final | Sí | Sí |
| Resplandor | La hoja final: lo encendido se marca en el canal alfa | Ventanas, faros, neón y astro | Solo lo muy claro |
| Tonos ACES | `cine`, dentro de `tinta` | Siempre | Siempre |

**Lo que sumó la 1.0.0:**

| Técnica | Dónde | Campaña | Mundo abierto |
|---|---|---|---|
| Dispersión del aire y nubes volumétricas | `cielo.js`: una panorámica que se pinta por tiras, una por cuadro, y se corta con línea y gubia | Sí | Sí |
| Cielo como luz (HDRI) | `entorno` en `comic.js`: lee esa panorámica más borrosa mientras más áspero | Lata, vidrio, cromo, charcos y agua | Vidrio y lo pulido |
| PBR: rugosidad y metal por acabado, brillo GGX y Fresnel | `cuerpo` en `comic.js`; `acabado` en `autos.js` | Sí | Sí |
| Dispersión bajo la superficie | `cuerpo`: hojas a contraluz y piel | Sí | Sí |
| Día y noche | `ambiente.js` (`avanza`, `mezclarHoras`): cada carrera pasa a la hora siguiente | Sí | Un día entero en 12 minutos, con ventanas y faros |
| Luz volumétrica | `faro` y `aire`: los faros en el piso y en la bruma; los conos de los postes | Sí | Los faros |
| Desenfoque de movimiento | `junta` en `luz.js`: con profundidad en alto, hacia el punto de fuga en normal; el carro queda nítido | Sí | Sí |
| Etalonaje | `copia` en `ambiente.js`, aplicado en la hoja final | Por hora | Por hora |
| Partículas | `flota` en `vista.js`: polvo, luciérnagas, hojas, arena, papelitos o chispas según el lugar | Sí | No |

- **Cuánto se gasta** lo dice `lujo`: 0 nada · 1 relieve, sombra, bruma y borde · 2 además reflejo y resplandor · 3 además rincones y sombra fina. Calidad baja, normal y alta llegan hasta 0, 2 y 3; un teléfono arranca en 1 y sube si sobra tiempo. Si pasa de 27 ms por cuadro, `ajustar` baja el lujo antes que la nitidez, y al nivel que no aguantó no vuelve en esa sesión. Con «Menos movimiento» no hay barrido, sacudida, rayas ni relámpagos. Contra la 0.9.1 cuesta lo mismo en el nivel 0, cerca de 8 % más en el 1 y 20 % más en el 2 (medido sin tarjeta gráfica). En el nivel 2 la sombra y el espejo se turnan, uno por cuadro.
- **Para mirar un nivel fijo:** `node herramientas/ver-noches.mjs <carpeta> 33:0:5 --lujo 3`. Solo sirve en el servidor de pruebas.
- **Lo que no debe pasar:** un material nuevo de la campaña que no llame `tapa(vW)` o `aqui(vW)` se queda sin sombra ni bruma.

### Vertical y horizontal
Todo cambio de tamaño del lienzo espera al próximo cuadro (`porMedir`): si se hace después de dibujar, la pantalla sale en negro un instante. En el mundo abierto parado la cámara va más atrás (`PARADO` en `escena.js`). En horizontal la portada corre el carro a la derecha del menú.

### Las pruebas (cada una dura cerca de un minuto)
| Comando | Qué mira |
|---|---|
| `node herramientas/revisar.mjs` | Sintaxis, imports, ids, motor, mundo e idiomas |
| `node herramientas/revisar-ciudad.mjs` | Ningún edificio flota, se entierra, se monta ni invade la vía; lo suelto no atraviesa el piso (5 s) |
| `node herramientas/humo-pantallas.mjs menus` (o `carreras`, `mundo`) | Vertical y horizontal: nada se sale, se monta ni queda en negro al girar |
| `node herramientas/probar-reglas.mjs` | Nadie gana sin manejar, un buen piloto gana las cien y el taller se siente (15 s) |
| `node herramientas/probar-partida.mjs` | La partida: no se pierde, avisa y no regala lo comprado (1 s) |
| `node herramientas/simular-campana.mjs` | Las cien noches se ganan; 122 min de carrera |
| `node herramientas/humo-campana.mjs` | Gana la noche 1 con el teclado y recorre las pantallas |
| `node herramientas/humo-noches.mjs 1 33` | Abre cada noche en el navegador; en tres partes a la vez |
| `node herramientas/humo-lenguas.mjs de,it` | Que todo quepa a 360 y a 412 px; de a dos lenguas |
| `node herramientas/humo-sonido.mjs` | Graba y mide emisoras, motores, golpes y pitos. Sola, sin otras a la vez |
| `node herramientas/humo-final.mjs` | Corre la noche 100 entera y llega al epílogo; tarda dos minutos |
| `node herramientas/historia-web.mjs > historia.html` | La historia en viñetas, para leer |
| `node herramientas/medir-cuadro.mjs 4 1 57` | Los milisegundos de procesador por cuadro, con el equipo frenado 4 veces |
| `node herramientas/ver-noches.mjs <carpeta> 22:0:9:Space` | Capturas para mirar |

### Las decisiones
- **El APK de la página usa la edición `descarga`:** anuncios inventados de la casa, sin red ni datos. Los de verdad van solo en `movil`.
- **`publicar.yml` publica solo desde `main`**; en otra rama es un ensayo.
- El negocio, `docs/NEGOCIO.md`; el lanzamiento, las ediciones y la privacidad, `docs/LANZAMIENTO.md`; la comunidad, `docs/COMUNIDAD.md`.
- La tienda de Amazon para teléfonos Android cerró el 20‑ago‑2025; quedan Fire TV y las tabletas Fire. En Google Play el apoyo va como compra; el enlace de donación, solo en la página.
- **La competencia:** hay una beta gratuita de Medellín en moto, para mayores de 18. Lo nuestro es otra cosa: historia, cien noches, +12 y estilo de cómic. No se copia nada de ella.

### Lo que se espera del autor
Jugarlo en su teléfono y oírlo; activar Pages (`gh-pages`); decidir los anuncios; las cuentas de las tiendas, el enlace de donación y la firma del APK; sus canciones; y leer `docs/HISTORIA.md`.

---
*Lo que sigue es el relevo del 22‑dic, del mundo abierto; sirve de historia.*


## 1. El prompt para quien siga
> Eres el Claude a cargo de **Turno Cero**, el juego de carreras 3D de Medellín sobre Motor City 6. Tu repositorio es `juanfeliperico369-stack/Turno-Cero` (el juego en `index.html` y `src/`, el motor copiado en `motor/`, el mundo en `mundo/valle/`). El motor se cambia en `juanfeliperico369-stack/motorcity` (`motor-v6/`, por PR, sin romper Run City) y se trae con `node herramientas/traer-motor.mjs`; `Run-City` es de solo lectura y de ahí sale el mundo. Lee `CLAUDE.md`, la skill `turno-cero`, este relevo, `docs/PLAN-T1.md` y `docs/BIBLIA-TURNO-CERO.md`, y sigue con la primera fase del plan que no esté **Completado**. Trabaja el código a fondo y verifícalo por la sintaxis y la conexión de los archivos (`node herramientas/revisar.mjs`) y, si tocas la escena, la prueba de humo de 30 s (`node herramientas/humo.mjs`); las pruebas largas, solo cuando el autor las pida. Nada de chat de avance ni capturas. Cada versión, profesional y completa, con diseño original y divertida. Al cerrar, actualiza los estados del plan, `BITACORA.md`, `coord/buzon/` y este relevo.

## 2. Lo último (20‑dic‑2026, el Claude de Turno Cero)
| Lo pedido | Estado |
|---|---|
| Tomar el mando de Turno Cero y comprender el proyecto | Completado |
| Estabilizar: el motor sano (`dist/` reconstruido en 5.10.0; 146 de 146 en `node motor.mjs prueba`; las 36 de Node de `motor-v6` en verde, y las 4 de Orbe corren en la CI con los datos de Run City) | Completado |
| El mundo de la T1 en `mundo/valle/` (353 sectores, 7,3 MB), validado con el cargador del motor | Completado |
| Las preguntas T‑1 a T‑7: el autor dijo «haz lo que mejor convenga»; las propuestas quedan adoptadas (`PLAN-T1.md` § 1) | Completado |
| El plan vivo de la T1 y la skill `turno-cero` (también en `.agents/skills/`) | Completado |
| Compartir las skills a los demás repositorios (lo hace la sección del motor, `docs/PLAN-FASES.md` fase E) e investigar juegos parecidos | En proceso · No completado |
| El repositorio propio `Turno-Cero`: el juego, el motor (`motor/`), el mundo, los documentos, la skill y la CI | Completado (20‑dic) |
| La T1.1, la escena jugable en El Poblado, con el tráfico y la gente (`src/trafico.js`) | Completado (22‑dic) |
| Dos fallos que impedían arrancar el juego: el techo de V58_85 (`medellin.js`, techo plano donde la terraza no se triangula) y las vías del borde del recorte (`escena.js`, `mundoJugable`) | Completado (22‑dic) |
| La T1.8: la web en `gh-pages` y el APK por la CI (`publicar.yml`), versión 0.1.0 | En proceso: sale al unir el PR #2 a `main` |
| 22‑dic: unir los PR #2, #3 y #4 en una rama, un solo plan (`PLAN-T1.md`), el arreglo de la carga que no terminaba y la prueba de humo | Completado |

## 3. Lo siguiente, en orden
1. **T1.8, cerrar:** comprobar que la web y el APK salieron al unir el PR #2 (Actions → «Turno Cero · publicar la web y el APK»). Si la web no aparece, el autor activa Pages desde la rama `gh-pages` en Settings → Pages.
2. **T1.2:** las cuatro vistas como perfiles nuevos de la cámara en `motorcity/motor-v6/src/camara/perfiles-*.js`, por PR, sin cambiar la cámara única de Run City.
3. **T1.3:** las carreras (pique, sprint, circuito y derrape) con `motor/src/fisica/manejo-carrera.js` y el tráfico de `src/trafico.js` como obstáculo.
4. **Para el motor (por su buzón):** que un edificio que no se triangula se omita solo, sin dejar el sector entero sin listo (`sectores-3d.js`, `poligonoArriba`).
5. Lo demás del `PLAN-T1.md` § 3.
