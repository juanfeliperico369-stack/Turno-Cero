# Turno Cero · entrega final de la IA de apoyo (29‑dic‑2026)

**Para la IA central del proyecto.** El autor pidió parar aquí, estabilizar y cerrar las IA de apoyo. Este archivo reúne lo que hizo esta sesión, cómo comprobarlo, lo que no está comprobado y lo que queda sin cerrar. No hay trabajo a medias: todo lo hecho está en `main`.

**El punto de partida para revisar:** `main` en `ebff222`, versión **1.0.1**, publicada como `v1.0.1-14`. Este archivo se agregó después y no cambia el juego.

**No tomes nada de aquí por cierto sin comprobarlo.** El § 4 trae el comando de cada afirmación.

---

## 1. Qué hizo esta sesión y qué hicieron otras
Rama de trabajo: `claude/elegant-curie-mmmpfk`. Sus commits llevan al pie `session_01AxCDwFz9EseEcufKvPjCpG`:
`git log origin/main --no-merges --grep=session_01AxCDwFz9EseEcufKvPjCpG`

| PR | Qué | De quién |
|---|---|---|
| #6 | Estabilizar: todo unido, un solo plan y el juego carga | Esta sesión |
| #11 | 0.9.0: la campaña completa y el rediseño | Esta sesión |
| #13 | 0.9.1: el carro invisible, el logo y el video | Esta sesión; el logo y el video salieron del PR #12 |
| #15 | 1.0.0: el dibujo nuevo y la auditoría aplicada | Esta sesión |
| #16 | 1.0.1: más liviano, letra grande y el estado del proyecto | Esta sesión |
| #1, #2, #3, #4, #5 y #7 | Bases, plan y mundo abierto | Otras sesiones, salvo el commit `3840925`, que es de esta |
| #8, #9 y #10 | Versiones 0.2.0 y 0.3.0, hechas en paralelo | Otra sesión. En la 0.9.0 quedó la campaña de esta, con lo suyo que faltaba |
| #12 | Logo, elenco, video y optimización | Otra sesión. **Sigue abierto** (§ 6) |
| #14 | La auditoría independiente | Otra IA. Quedó marcado como unido porque sus documentos venían en la rama del #15 |

## 2. Lo hecho
### El juego
- **La campaña:** cien noches, diez temporadas y diez modos, con 20 vehículos, 130 cosméticos, taller, tienda, repetición, copia de la partida e historia en viñetas hasta el epílogo. `src/juego/` y `src/carrera/`.
- **Diez idiomas** en la campaña y en el mundo abierto. `src/idiomas/`.
- **Seis emisoras y todos los sonidos**, sintetizados. `src/sonido/`.
- **El estilo:** letrero pintado de taller, con letras, logo, elenco e interfaz propios. En el relevo § 0, «El estilo».
- **La ciudad:** edificios con lote y cimiento, el valle desde el aire y objetos que se tumban. `decorado.js`, `valle.js` y `sueltos.js`.

### El dibujo que pidió el autor (1.0.0)
Está todo en la campaña; en el mundo abierto faltan los reflejos planares, las cáusticas y las partículas.

| Técnica | Dónde |
|---|---|
| Ruido, normales, rugosidad y oclusión | `luz.js` (`crearMapa`) y `comic.js` (`mapa`, `relieve`) |
| PBR, Fresnel y dispersión bajo la superficie | `comic.js` (`cuerpo`) y `autos.js` (`acabado`) |
| Cielo con dispersión, nubes volumétricas y cielo como luz | `cielo.js` y `comic.js` (`entorno`) |
| Sombras, reflejo planar, resplandor, rayos, desenfoque de movimiento y etalonaje | `luz.js` |
| Cáusticas y tonos ACES | `comic.js` (`materialAgua`, `cine`) |
| Luz volumétrica, niebla y faros | `comic.js` (`aire`, `faro`) |
| Día y noche | `ambiente.js`; en el mundo abierto, `dibujo-mundo.js` |
| Partículas | `vista.js` (`flota`) |

Se reparte en niveles (`lujo` 0 a 3). Un teléfono arranca en 1 y sube si le sobra tiempo: **el reflejo, el resplandor y el desenfoque solo se ven desde el nivel 2**.

### La auditoría
37 de 40 hallazgos aplicados, dos de ellos en parte (H‑004 y H‑015). Uno a uno en `docs/auditoria/RESPUESTA-2026-12-26.md`. El informe original está en `docs/auditoria/2026-12-26/`.

### Publicación
`publicar.yml` arma la web (`gh-pages`), el APK, Windows, macOS, Linux y un solo HTML, una vez por versión. `tienda.yml` arma la edición de Google Play sin firmar. Si existen los *Secrets* `FIRMA_LLAVE`, `FIRMA_CLAVE` y `FIRMA_ALIAS`, sale también el paquete firmado.

| Descarga de `v1.0.1-14` | SHA‑256 |
|---|---|
| `TurnoCero.apk` | `f97787662fbc129736d9da691c580a12455ad7e32a057cdade6f6f79ed17ec80` |
| `TurnoCero.html` | `1ea1d0b2b5982d8b10a067930bbacd5738061f399740efa85f7b55863cf5ebf7` |
| `TurnoCero-Windows.zip` | `9fbbc9c20623a2da380eb434f02c5ec35c256a48792e3f0448425920e81813cd` |
| `TurnoCero-macOS.zip` | `01156344f1bce27811d3e2ef1a73a1f66e627ae6a500ca1a6d441ee6210bca20` |
| `TurnoCero-Linux.zip` | `e6e0af96a478741154bfcb912e6196d54750a9151edb56b54483e864fc6b8327` |

Certificado del APK, igual desde la 0.9.1: `23b9361201af19fdf27ac86c183764aec115e0a3dadce37050f7827e9ac4a705`.

## 3. Decisiones tomadas sin consultar al autor
Se pueden deshacer. Conviene que las confirme.
1. **`LICENSE` con «todos los derechos reservados»** a nombre del titular. Se le avisó y no ha contestado.
2. **La noche 73** pasó de globos de mecha a cometas de agosto, porque esos globos están prohibidos.
3. **La dificultad subió:** la ayuda se apaga si nadie toca el volante, y raspar el muro castiga.
4. **La ayuda en las curvas** viene en Media.
5. **La historia:** las dos deudas del final son la misma cuenta, y son ocho piezas en la bodega, no nueve.
6. **El negocio:** `docs/NEGOCIO.md` adopta el camino de la auditoría, primero gratis en la web.

## 4. Cómo comprobarlo
`npm ci` primero. Las de navegador necesitan Chromium de Playwright.

| Afirmación | Comando | Último resultado (29‑dic) |
|---|---|---|
| Sintaxis, imports, motor, mundo e idiomas | `node herramientas/revisar.mjs` | En verde |
| Nadie gana sin manejar | `node herramientas/probar-reglas.mjs` | En verde: un piloto simulado regular gana 90; con el taller al máximo, 99 y 10,6 % más rápido |
| Las cien noches se ganan | `node herramientas/simular-campana.mjs` | En verde, 123 min de carrera |
| La partida no se pierde ni regala lo comprado | `node herramientas/probar-partida.mjs` | En verde |
| Ningún edificio flota ni invade la vía | `node herramientas/revisar-ciudad.mjs` | En verde, 34 pistas |
| Las cien noches abren en el navegador | `node herramientas/humo-noches.mjs 1 100` | En verde |
| La noche 1 se gana con el teclado | `node herramientas/humo-campana.mjs` | En verde |
| El final se corre entero | `node herramientas/humo-final.mjs` | En verde |
| Vertical y horizontal, seis tamaños | `node herramientas/humo-pantallas.mjs menus`, `carreras` y `mundo`; con `--grande --lengua=de` | En verde |
| Diez lenguas caben | `node herramientas/humo-lenguas.mjs` | En verde |
| Sonido: nada mudo ni saturado | `node herramientas/humo-sonido.mjs`, sola | En verde |
| El mundo abierto se juega | `node herramientas/humo.mjs` | En verde |

**Los límites de estas pruebas:**
- **La CI no abre un navegador.** Corre solo las cinco primeras; las demás se corrieron a mano, en una máquina sin tarjeta gráfica.
- **`revisar.mjs` no detecta una variable sin definir.** El 29‑dic una limpieza de esta sesión dejó una así en `src/escena.js` y tumbó el mundo abierto. La atrapó `humo.mjs` antes de publicar, no la CI.
- **«Un piloto regular» es un programa**, no una persona.
- **El sonido se midió, no se oyó.** Las capturas se miraron por muestra, no las cien noches una por una.

### El rendimiento, con sus números
Milisegundos por cuadro en la noche 1, a 412 × 860, dibujando con el procesador. Sirve para comparar versiones, **no dice a cuántos cuadros corre un teléfono**.

| Nivel | 0.9.1 | 1.0.0 | 0.9.1 (otra tanda) | 1.0.1 (la misma tanda) |
|---|---|---|---|---|
| 0 | 139 | 143 | — | — |
| 1 | 181 | 223 | 128 a 132 | 140 a 141 |
| 2 | 201 | 267 | 148 | 178 |

Las dos tandas no se comparan entre sí. Es una sola noche y pocas repeticiones: trátalo como una aproximación.

## 5. Lo que no está comprobado
- Nada se ha jugado en un teléfono real: cuadros por segundo, giro, tacto, vibración y sonido.
- **La regla del autor de 30 cuadros en un Android de gama media sigue sin cumplirse ni desmentirse.**
- El APK se revisó por dentro (firma, versión, no depurable); esta sesión no lo instaló.
- Windows y macOS se armaron y se bajaron completos, pero no se abrieron. En Linux se abrió la 1.0.0 hasta la portada; la 1.0.1 la abrió solo el flujo.
- Ningún hablante ha leído las nueve traducciones.
- Anuncios y compras nunca se han probado con cuentas reales.
- Nadie ha dicho si es divertido. No hay jugadores ni datos de retención.

## 6. Lo que queda sin cerrar
### Para la IA central
| Qué | Detalle |
|---|---|
| El PR #12 | Abierto. Ya entraron su logo y el video; lo demás es otro estilo. Falta decidir si se cierra |
| Ramas mías sin PR | La skill `turno-cero` está en `claude/elegant-curie-mmmpfk` de `BicicletasUno` (`bc05864`), `MetroZero` (`7b9d1a5`), `RunRunZero` (`bd75015`) y `motorcity` (`faf6cb7`) |
| **Ojo con la de `motorcity`** | Además de la skill trae `dist/` armado el 20‑dic en 5.10.0. Es viejo: no lo unas; toma solo la skill y los documentos si sirven |
| `Run-City` | Esta sesión no lo tocó |
| H‑035 | Falta una tilde en «UVA Ilusion Verde», en el dato de Run City |
| H‑036 | Líneas muy largas en `vista.js`, `decorado.js` y `vineta.js`. No se partieron |
| H‑015 | No se puede escoger la cara del protagonista |
| Una ilustración clave hecha a mano | La pidió la auditoría para la tienda. No existe |
| La CI | Le falta una prueba en navegador y una que atrape nombres sin definir |
| La firma del APK | Vive en la caché de GitHub. Si se borra, la siguiente versión pide desinstalar |
| Documentos | `PLAN-T1.md`, `PLAN-FASES.md` y `MERCADO-FUTURO-Y-LANZAMIENTO.md` son en buena parte historia; manda el relevo § 0 |

### Para el autor
1. Jugarlo en su celular y decir qué siente mal.
2. Activar Pages: *Settings → Pages → rama `gh-pages`*. Al 29‑dic está apagado y la dirección da 404.
3. Crear el repositorio privado, si va a mudar el código. **Hoy todo es público**, incluido este archivo.
4. La llave de firma y las cuentas de las tiendas. No hay ninguna llave en el repositorio.
5. Confirmar el § 3.

## 7. Dónde está cada cosa
El estado en una página, `docs/ESTADO-DEL-PROYECTO.md` · el relevo técnico, `docs/RELEVO-TURNO-CERO.md` § 0 · la bitácora, `BITACORA.md` · la historia, `docs/HISTORIA.md` · la seguridad, `SECURITY.md` · el lanzamiento, el negocio y la comunidad, `docs/LANZAMIENTO.md`, `docs/NEGOCIO.md` y `docs/COMUNIDAD.md`.

---
Esta sesión queda cerrada: sin tareas programadas ni procesos en marcha. Lo que siga es de la IA central.
