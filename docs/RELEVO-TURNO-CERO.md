# Turno Cero · el relevo (al día: 25‑dic‑2026)

## 0. LO VIGENTE: la campaña de cien noches (léelo primero; manda sobre lo de abajo)

El autor pidió el juego **terminado y completo** y cambió el rumbo: una campaña arcade de 100 niveles con historia en viñetas, estilo de novela gráfica «un tanto ruda y cambiante», gratis y para todas las tiendas. El 25‑dic pidió publicar lo hecho y que **otra IA lo una y lo continúe**. Todo está en la rama `claude/gallant-lamport-w3i26r`.

**El estado (0.3.0, 25‑dic):** la campaña **ya se juega de principio a fin** en `index.html`. El mundo abierto vive en `mundo.html` y se abre desde la portada. Lo retomó esta misma sesión por pedido del autor.

### Qué hay
| Pieza | Archivo | Estado |
|---|---|---|
| Une todo: arranque, ciclo, repetición, fantasma, controles | `src/principal.js` | Completado |
| Todas las pantallas | `src/juego/pantallas.js`, `src/estilo.css` | Completado; vistas a 412 × 860, y las primeras también a 900 × 480 |
| Carreras, dibujo, 100 noches, 150 objetos | `src/carrera/`, `src/juego/` | Completado. `simular-campana.mjs`: 100 de 100 y 150 de 150 |
| La dificultad | `corrida.js` | Ajustada: sin tocar nada se ganan 17 de 100 con la ayuda alta. Falta que la juegue gente |
| La historia en español | `src/idiomas/es.js`, `docs/HISTORIA.md` | Completado; espera la lectura del autor |
| Un solo HTML sin internet | `herramientas/empaquetar.mjs` | Completado (1,2 MB) |
| Windows, macOS y Linux | `herramientas/escritorio/`, `publicar.yml` | Linux abierto y probado; Windows y macOS armados, sin abrir en un equipo real ni firma de tienda |
| El sonido y las 6 emisoras | `src/sonido/sonido.js` | Conectado; **nadie lo ha oído todavía** |
| Anuncios de AdMob y compras de tienda | `src/juego/negocio.js`, `herramientas/android/tienda.mjs`, `tienda.yml` | La edición de tienda se arma aparte con sus complementos; **faltan las cuentas del autor y probarla en un celular**. El APK de GitHub usa la edición `descarga`: todo se puede abrir gratis y solo salen anuncios dibujados |
| Inglés, portugués, francés, ruso, chino y japonés | `src/idiomas/` | Completado; falta la revisión de nativos |
| Negocio, lanzamiento y comunidad | `docs/NEGOCIO.md`, `LANZAMIENTO.md`, `COMUNIDAD.md` | Completado |

### Lo siguiente, en orden
1. **Lo que diga el autor** después de jugarlo: manejo, dificultad, sonido y rendimiento en su celular.
2. **La tienda:** con las cuentas del autor, poner sus identificadores en `configuracion.js` y `ADMOB_APP`, crear los 154 productos y probar anuncio, compra y restaurar en un celular.
3. **Exportar la repetición como video corto:** es lo que más ayuda a la comunidad.
4. **Más idiomas** (alemán, italiano, coreano): copiar `es.js`, traducir en el mismo orden y sumarlo en `indice.js`; `revisar.mjs` avisa si falta algo.
5. **El escalón 1 del lanzamiento:** `docs/LANZAMIENTO.md`.

### El negocio (decisión del autor)
- **Normal, gratis** (Google Play, App Store, página oficial): todo se gana jugando desde cero; nada es solo de pago. Se venden los objetos uno por uno y «Todo desbloqueado» por **US$2,99**, para siempre y sin anuncios. Hay opción de apoyar.
- **Anuncios:** uno por noche ganada la primera vez, unos 100 por jugador. Nunca al repetir, al perder ni en carrera.
- **Página oficial:** todo se puede abrir gratis; donación, descargas para Windows, Mac y Linux, y dónde comprarlo.
- **De pago** (Steam, Epic, Microsoft Store): todo abierto y sin anuncios.
- Sin cuentas ni servidor: cada quien es dueño de su partida.

### Lo que hay que decirle al autor o esperar de él
- La tienda de Amazon para teléfonos Android cerró el 20‑ago‑2025; quedan Fire TV y las tabletas Fire.
- Los anuncios usan el identificador del aparato: chocan con «no se recoge ningún dato» y piden consentimiento. La política ya lo explica (`privacidad.html`).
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
