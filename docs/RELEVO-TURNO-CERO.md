# Turno Cero · el relevo (al día: 25‑dic‑2026)

## 0. LO VIGENTE: la campaña de cien noches (léelo primero; manda sobre lo de abajo)

El autor pidió el juego **terminado y completo** y cambió el rumbo: una campaña arcade de 100 niveles con historia en viñetas, estilo de novela gráfica «un tanto ruda y cambiante», gratis y para todas las tiendas. El 25‑dic pidió publicar lo hecho y que **otra IA lo una y lo continúe**. Todo está en la rama `claude/gallant-lamport-w3i26r`.

**El estado, sin adornos:** el juego nuevo **todavía no se puede jugar**. Las piezas están hechas; falta el archivo que las une (`src/principal.js`) y las pantallas. `index.html` sigue siendo el mundo abierto de siempre y no cambió: unir la rama no daña lo publicado. `carrera.html` es la página nueva y **no arranca** hasta que exista `src/principal.js`; `construir-web.mjs` no la publica.

### Qué hay
| Pieza | Archivo | Estado |
|---|---|---|
| Pistas, física, rivales, 10 modos, piloto de prueba | `src/carrera/{pista,corrida,piloto}.js` | Completado. `node herramientas/simular-campana.mjs`: las 100 noches se ganan, 122 min de carrera, 150 de 150 objetos jugando |
| Dibujo de cómic, 20 vehículos, Medellín con sus tipologías, 4 cámaras, repetición y garaje | `src/carrera/{comic,ambiente,autos,decorado,vista}.js` | Completado; visto en unas 25 noches. Falta confirmar hacia dónde apuntan las flechas de las curvas |
| El caballito de las motos (derrape sostenido en recta: carga nitro; si se pasa, se cae) | `corrida.js`, `vista.js` | Hecho; **sin verlo en pantalla** |
| 100 noches, 150 objetos, premios, precios | `src/juego/{niveles,catalogo}.js` | Completado |
| La partida (`turnocero.carrera.v1`), XP, lucas, taller, copia para llevar | `src/juego/estado.js` | Hecho; probado en Node, sin pantalla |
| Ediciones, anuncios (AdMob con identificadores de prueba) y compras | `src/juego/{negocio,configuracion}.js` | Escrito; **sin probar en un teléfono**. Faltan los complementos en Android |
| Los textos y la historia en español | `src/idiomas/{es,indice}.js`, `docs/HISTORIA.md` | Completado; espera la lectura del autor |
| Los personajes y las viñetas en SVG | `src/juego/vineta.js` | Escrito; **sin verlo en pantalla** |
| El tablero, los botones, deslizar, inclinar, teclado y control | `src/juego/tablero.js` | Escrito; **sin conectar ni ver** |
| Motores, golpes, pitos y 6 emisoras que componen solas | `src/sonido/sonido.js` | Escrito; **sin oírlo** |
| Colores y letras (OFL) de la interfaz | `src/estilo.css`, `src/fuentes/` | Escrito; **sin ver** |
| `src/principal.js` y las pantallas | | **No completado: es lo primero** |
| Los otros 9 idiomas | | No completado |
| Un solo HTML, web, APK y escritorio | | No completado |

### Lo siguiente, en orden
1. **`src/principal.js`**, que une todo:
   - **Arranque:** `crearEstado({ edicion: edicion() })`, `crearLengua(e.ajustes.idioma || elegir())`, `crearVista(lienzo)` y, una sola vez, `V.fijarClases(VEHICULOS)`; luego `crearSonido()`, que se prende con el primer toque.
   - **La carrera:** `L = nivel(n)`, `auto = S.vehiculoPara(L)`, `crearCorrida({ nivel: L, auto, mejoras: S.mejorasDe(auto.id), ayuda })`. `V.montar(C, { equipo, estilo, jefe, fantasma })`; `equipo` lleva los ids y `estilo` es el `dato` de la tinta. `JEFES` y `TINTES` están en `jefes.js`.
   - **Cada cuadro:** `c = T.leer(dt)`, paso fijo de 1/60 con `C.paso(1/60, c)`, vaciar `C.eventos` (van a `V.evento`, `sonido.efecto` y `T.gritar`), `V.cuadro(dt, { giro: c.giro })`, `T.pintar(dt)` y `sonido.rodar`. Hay que poner `C.frena` (freno o derrape) y `C.modoPique`: la vista los lee.
   - **El fin:** `C.fase === 'fin'` → `S.ganar(n, C.resultado)` o `S.perder(n)`; a los 3 intentos se ofrece `S.saltar(n)`.
2. **Las pantallas** (los estilos ya están en `estilo.css`): portada con el piloto corriendo detrás (`crearPiloto`), prólogo, apertura de cada temporada, antes de correr, resultado, las noches, garaje (que también vende), tienda, ajustes, pausa, repetición (`V.abrirGrabado`, `V.cuadroGrabado`, `V.moverGrabado`), anuncio de la casa y epílogo.
3. **Los idiomas:** copiar `es.js`, traducir en el mismo orden y sumarlos en `indice.js`: inglés, portugués, francés, ruso, chino, japonés, y luego alemán, italiano y coreano.
4. **Cambiar la entrada:** `index.html` pasa a `mundo.html` y `carrera.html` a `index.html`, en el mismo cambio que `revisar.mjs`, `humo.mjs` y `construir-web.mjs`. `revisar.mjs` hoy solo mira `src/*.js`: hay que hacerlo recursivo.
5. **Publicar:** un solo HTML con esbuild, el APK con `@capacitor-community/admob` 8.x (la 9 pide Capacitor 9) y `cordova-plugin-purchase`, y el escritorio con Electron en la CI.
6. **Los documentos que pidió el autor:** simulación del negocio, plan de lanzamiento escalonado, comunidad, privacidad, y la Biblia puesta al día con las 10 temporadas.

### El negocio (decisión del autor)
- **Normal, gratis** (Google Play, App Store, página oficial): todo se gana jugando desde cero; nada es solo de pago. Se venden los objetos uno por uno y «Todo desbloqueado» por **US$2,99**, para siempre y sin anuncios. Hay opción de apoyar.
- **Anuncios:** uno por noche ganada la primera vez, unos 100 por jugador. Nunca al repetir, al perder ni en carrera.
- **Página oficial:** todo se puede abrir gratis; donación, descargas para Windows, Mac y Linux, y dónde comprarlo.
- **De pago** (Steam, Epic, Microsoft Store): todo abierto y sin anuncios.
- Sin cuentas ni servidor: cada quien es dueño de su partida.

### Lo que hay que decirle al autor o esperar de él
- La tienda de Amazon para teléfonos Android cerró el 20‑ago‑2025; quedan Fire TV y las tabletas Fire.
- Los anuncios usan el identificador del aparato: chocan con «no se recoge ningún dato» y piden consentimiento y una política de privacidad nueva.
- En Google Play el apoyo va como compra dentro de la app; el enlace de donación, solo en la página oficial.
- Espera al autor: cuentas de las tiendas y de AdMob, enlace de donación, activar Pages (rama `gh-pages`), sus canciones y su lectura de `docs/HISTORIA.md`.
- **La competencia (25‑dic):** hay una beta gratuita de Medellín en moto, para mayores de 18, con piques, mundo abierto y helicóptero, que tiene mucha atención en redes. El autor quiere adelantarse. Lo nuestro es distinto: historia, cien noches, diez temporadas, +12 y estilo de cómic. No se copia nada de ella.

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
