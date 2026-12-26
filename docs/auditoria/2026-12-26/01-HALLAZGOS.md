# Hallazgos, de lo más grave a lo menor

Commit auditado: `e9e16c3` (26‑dic‑2026). No hay ninguno que **bloquee**.
**Confirmado** = lo repetí. **Probable** = lo vi en el código. Las sospechas van al final.

## Graves

**H-001 · Grave · Confirmado** — El juego se gana solo
**Dónde:** `src/juego/estado.js:7` (ayuda 2 de fábrica), `src/principal.js:19` (`AYUDA[2] = 1`), `src/carrera/corrida.js:130` y `:139` (acelera y gira solo)
**Cómo repetirlo:** partida nueva, noche 1, «¡A correr!» y no tocar nada. Gana en 36 s con 2 estrellas. La noche 2 se gana con 3.
**Qué le pasa al jugador:** simulé las 100 noches con la física del juego. Sin tocar la pantalla gana **60**, 21 de ellas con 3 estrellas. Incluye la 100, el jefe final. Solo apretando nitro gana 68. Contra el reloj: 11 de 11. Carrera: 25 de 30. Duelo: 13 de 17. Al mantener solo «derrape» también gana 60.
**Arreglo propuesto:** dejar «Media» de fábrica (sin tocar gana 28) y que la ayuda alta sea una opción. Subir el ritmo de los rivales y apretar los tiempos del reloj, que se ganan solos hasta con ayuda media (11 de 11). Agregar a `simular-campana.mjs` la regla «sin tocar no se gana». Dos a cuatro días.

**H-002 · Grave · Confirmado** — En la edición de tienda, una partida escrita a mano desbloquea todo lo que se vende
**Dónde:** `src/juego/estado.js:15` (acepta `todo` y `libre` del archivo) y `:59` (`importar`)
**Cómo repetirlo:** edición `movil` → Ajustes → Traer copia → pegar `{"v":1,"todo":true}`. Lo comprobé en Node sobre `crearEstado`: `abierto()` queda en verdadero y La Cero aparece como tuya. Con `"libre":true` pasa igual.
**Qué le pasa al jugador:** nada malo. Al negocio sí: el «Todo» de US$ 2,99 y los 130 cosméticos salen gratis con una línea de texto. También salta los anuncios.
**Arreglo propuesto:** al importar, nunca tomar `todo`, `comprado` ni `libre` del archivo. Las compras se recuperan con «Restaurar compras». Media hora. La edición `movil` todavía no está publicada: se arregla antes.

**H-003 · Grave · Confirmado** — La noche 73 celebra los globos de mecha, que están prohibidos
**Dónde:** `src/idiomas/es.js:131` («El valle suelta mil globos… Bonitos») y los otros nueve idiomas
**Cómo repetirlo:** leer la noche 73, «Globos de diciembre».
**Qué le pasa al jugador:** en el Valle de Aburrá los globos causan incendios y Medellín los tiene prohibidos hasta el 31‑ene‑2027 ([Minuto30, dic‑2026](https://www.minuto30.com/que-tristeza-casi-seis-veces-mas-animales-afectados-por-polvora-en-el-valle-de-aburra/464352/)). Un juego «de Medellín» que los pinta bonitos choca con la ciudad y con quien pueda apoyarlo (Alcaldía, Área Metropolitana).
**Arreglo propuesto:** cambiar los obstáculos (drones, cometas, gallinazos) o que el texto los trate como el peligro que son. Medio día.

**H-004 · Grave · Confirmado** — El APK que se publica es de depuración, con una firma que se puede perder
**Dónde:** `.github/workflows/publicar.yml:118` (`assembleDebug`), `:100` a `:110` (la llave vive en la caché; si no está, crea otra)
**Cómo repetirlo:** bajé `TurnoCero.apk` de la versión `v0.9.1-11` (8,1 MB, sha256 `41e0a8ba598631365c7b473698cf001366cf819c028d29293684214c61acd3cd`) y lo abrí con `androguard`: `debuggable=true`, firma solo v2, certificado `CN=Android Debug` creado el 22-dic-2026 (SHA-256 `23B9361201AF19FDF27AC86C183764AEC115E0A3DADCE37050F7827E9AC4A705`). Las versiones `v0.9.0-10` y `v0.1.0-1` traen el mismo certificado: la caché ha aguantado hasta ahora.
**Qué le pasa al jugador:** un APK de depuración se puede inspeccionar por USB y no sirve para tienda. GitHub borra cachés que no se usan en 7 días. Si la llave se pierde, la versión nueva no se instala encima: hay que desinstalar, y **se pierde la partida**.
**Arreglo propuesto:** `assembleRelease` firmado con una llave propia guardada en *Secrets*, con copia fuera de GitHub. Medio día.

## Medias

**Más datos sobre H-001 (medidos después):** dejar un solo lado oprimido ganó las 4 noches de tráfico probadas (4 de 4) y 3 de 3 de esquivar en el aire: rozar el muro también gana. En una copia local, que no publiqué, probé tres cambios juntos (la ayuda se apaga si no se toca el volante, el muro cuesta más, y obstáculos al centro en el aire): las noches ganadas sin tocar bajaron de 60 a 4, el piloto automático siguió ganando 100 de 100 y las pruebas del repositorio pasaron. Es un indicio de que el arreglo es viable, no una propuesta terminada.

**H-005 · Media · Confirmado** — Las mejoras del taller casi no cambian nada
**Dónde:** `src/juego/catalogo.js` (`costoMejora`), `src/carrera/corrida.js`
**Cómo repetirlo:** mismo piloto automático, sin mejoras y al máximo (15 niveles). Noche 4: 42,8 s y 42,6 s. Noche 57: 101,3 y 95,7. Noche 92: 123,1 y 115,9.
**Qué le pasa al jugador:** junta lucas para algo que no se siente y que no necesita: todo se gana sin mejorar.
**Arreglo propuesto:** noches que pidan mejoras y efectos que se noten (nitro más largo, frenada). Uno o dos días.

**H-006 · Media · Confirmado** — El pique es una sola regla
**Dónde:** `src/carrera/corrida.js` (modo `pique`), `src/juego/tablero.js`
**Cómo repetirlo:** sostener el gas en lo verde y cambiar cuando la aguja pase de 0,9. Las 8 noches de pique salen con 3 estrellas. Cambiando a lo loco se pierden las 8.
**Qué le pasa al jugador:** el pique 8 es igual al 1.
**Arreglo propuesto:** zona verde distinta por marcha y por vehículo, rival que presione, nitro con momento justo. Un día.

**H-007 · Media · Confirmado** — Una partida dañada se borra sin avisar
**Dónde:** `src/juego/estado.js:29` y `:31`
**Cómo repetirlo:** escribir `{"v":1,"paso":57` en `turnocero.carrera.v1` y abrir. Arranca en la noche 1. Al primer guardado, la dañada queda encima. El comentario dice «sin tocar la copia», pero no hay copia. Una partida `"v":2` corre la misma suerte.
**Qué le pasa al jugador:** pierde todo su avance.
**Arreglo propuesto:** antes de empezar de cero, copiar el texto a `turnocero.carrera.copia` y avisar. Una hora.

**H-008 · Media · Confirmado** — Con el almacenamiento lleno, el juego no dice que no está guardando
**Dónde:** `src/juego/estado.js:31`
**Cómo repetirlo:** hacer que `setItem` falle y abrir Ajustes. Todo se ve normal.
**Qué le pasa al jugador:** juega una hora, cierra y no queda nada.
**Arreglo propuesto:** un aviso la primera vez que falle. Una hora.

**H-009 · Media · Confirmado** — «Diez idiomas», pero el mundo abierto está solo en español
**Dónde:** `src/textos.js:15`, `src/persecucion.js:225`, `mundo.html`
**Cómo repetirlo:** juego en inglés → «Free-roam Medellín». Todo sale en español.
**Qué le pasa al jugador:** quien no habla español queda perdido.
**Arreglo propuesto:** pasar esos textos a `src/idiomas/`, o decir en el botón que está en español. Un día.

**H-010 · Media · Confirmado** — Las pruebas rápidas no atrapan fallas de juego
**Dónde:** `herramientas/revisar.mjs`, `simular-campana.mjs`, `revisar-ciudad.mjs`
**Cómo repetirlo:** en una copia metí tres fallas: repetir paga 10 veces más; los golpes del tráfico no quitan vida; el carro se vuelve invisible lejos del eje. Las tres pruebas dieron verde en los tres casos.
**Qué le pasa al jugador:** una falla de economía o de reglas llega publicada. La CI de cada PR solo corre `revisar.mjs`.
**Arreglo propuesto:** pruebas de reglas en Node (vida, premios, estrellas, importar) y correr `simular-campana` en cada PR. Un día.

**H-011 · Media · Probable** — «Empezar de cero» no borra todo lo que dice la política
**Dónde:** `privacidad.html:7` contra `src/juego/estado.js:60`
**Cómo repetirlo:** `borrar()` conserva apodo, ajustes y compras. Tampoco toca la partida del mundo abierto (`turnocero.v1`), el récord de persecución ni los controles.
**Qué le pasa al jugador:** cree que borró y queda información en su aparato.
**Arreglo propuesto:** borrar esas llaves o corregir el texto. Una hora.

**H-012 · Media · Probable** — «Menos movimiento» del teléfono no frena la sacudida ni las rayas de velocidad
**Dónde:** `src/carrera/vista.js:144` (sacudida) y el bloque de rayas; `src/estilo.css:113` solo cubre la interfaz. El mundo abierto sí lo respeta.
**Qué le pasa al jugador:** quien se marea no puede apagarlo en la campaña.
**Arreglo propuesto:** un ajuste propio y leer `prefers-reduced-motion`. Una hora.

**H-013 · Media · Confirmado** — La bodega tiene nueve piezas y solo pueden ser ocho
**Dónde:** `src/idiomas/es.js:144` (noche 86) y sus traducciones
**Cómo repetirlo:** las piezas se ganan en las noches 10, 20… 80. Se las llevan en la 81. La placa (la novena) se gana en la 90.
**Qué le pasa al jugador:** quien lleva la cuenta se da cuenta.
**Arreglo propuesto:** «ocho piezas». Diez minutos.

**H-014 · Media · Probable** — La deuda del taller, que arranca la historia, no se cierra con claridad
**Dónde:** `src/idiomas/es.js` (apertura 1, apertura 7, noche 60 y epílogo)
**Qué le pasa al jugador:** el problema son cien noches para pagar el rayón. El epílogo dice «La deuda da cero» y habla de la deuda que firmó Abril. La «suma que no cuadra» de la noche 60 no se retoma.
**Arreglo propuesto:** dos viñetas que unan las dos deudas. Dos horas.

**H-015 · Media · Confirmado** — No se elige personaje y se le habla en masculino
**Dónde:** `docs/BIBLIA-TURNO-CERO.md:78` y `PLAN-T1.md` § 1 lo prometen; en Ajustes solo hay apodo. `es.js:95` y otras: «estás loco», «mijo», «peinado».
**Qué le pasa al jugador:** media audiencia queda por fuera del espejo.
**Arreglo propuesto:** frases neutras. Elegir cara puede esperar. Medio día.

**H-016 · Media · Confirmado** — La página oficial no está prendida
**Dónde:** `gh api repos/…/Turno-Cero` responde `has_pages: false`. Las notas de la versión anuncian la dirección web.
**Qué le pasa al jugador:** el enlace no abre. Sin web no hay a quién mostrarle el juego.
**Arreglo propuesto:** Settings → Pages → rama `gh-pages`. Cinco minutos, y solo el autor puede.

**H-017 · Media · Confirmado** — Repositorio público sin licencia y avisos incompletos
**Dónde:** no hay `LICENSE`. `herramientas/construir-web.mjs` quita los comentarios de licencia y deja solo una línea; MIT pide incluir su texto.
**Qué le pasa:** nadie sabe qué puede usar. El archivo único no cumple del todo.
**Arreglo propuesto:** un `LICENSE` («todos los derechos reservados» si eso quieres) y los textos MIT y OFL en créditos. Una hora.

**H-018 · Media · Probable** — Seguridad de papel desactualizada
**Dónde:** `SECURITY.md:6` habla de `MotorCity-getaway.apk` y de un flujo que no existe aquí. Pide fijar las acciones a un commit; `publicar.yml:27` usa `@v4`. `publicar.yml:18` da `contents: write` a todos los trabajos, incluidos los que corren `npm ci`.
**Arreglo propuesto:** reescribirlo, fijar acciones y dar escritura solo a `web` y `publicar`. Una hora.

**H-019 · Media · Confirmado** — En el mundo abierto, el aviso tapa «Nitro» y «Bajar»
**Dónde:** `mundo.html:39` (`.aviso`)
**Cómo repetirlo:** a 412 × 860, chocar. El letrero cae encima de los botones. Captura: `capturas/mundo-abierto.jpg`.
**Qué le pasa al jugador:** pierde el nitro justo en la persecución.
**Arreglo propuesto:** poner el aviso arriba. Quince minutos.

**H-020 · Media · Confirmado** — Cada carrera vuelve a armar unos 15 programas de dibujo
**Dónde:** `src/carrera/vista.js` (`montar` y `desmontar`), `src/carrera/decorado.js` (materiales nuevos en cada pista)
**Cómo repetirlo:** contar `createProgram` en 20 carreras: pasó de 42 a 345. La memoria no crece (10,8 → 11,7 MB): no es una fuga.
**Qué le pasa al jugador:** espera de más antes de cada noche y posibles tirones. Cuánto pesa en un teléfono no lo medí.
**Arreglo propuesto:** guardar los materiales entre carreras. Medio día.

**H-021 · Media · Probable** — Los efectos caros arrancan prendidos y, si bajan, no vuelven
**Dónde:** `src/carrera/vista.js:194` (calidad «Normal» = `lujo` 2: sombra, reflejo y resplandor), `:189` (`lujo` solo baja), `src/principal.js:94` (baja la calidad y la guarda para siempre)
**Qué le pasa al jugador:** un teléfono medio empieza pesado. Un tirón pasajero lo deja feo el resto de la sesión.
**Arreglo propuesto:** arrancar en `lujo` 1 y subir si sobra tiempo. Medio día, midiendo en un teléfono.

**H-022 · Media · Confirmado** — La cuenta del negocio se apoya en un número sin fuente
**Dónde:** `herramientas/simular-negocio.mjs:9`
**Qué pasa:** la mediana de 30.000 instalaciones sale de «la simulación del 15‑dic», que tampoco tiene fuente. No están la marca, la empresa, los impuestos ni tu tiempo. Ver `PLAN-DE-NEGOCIO.md`.
**Arreglo propuesto:** medir antes de proyectar.

**H-023 · Media · Confirmado** — Las herramientas de armado tienen alertas de seguridad
**Dónde:** `herramientas/android/package-lock.json` (`cross-spawn` crítica, `tar` alta), `herramientas/escritorio/package-lock.json` (`extract-zip` alta)
**Cómo repetirlo:** `npm audit --package-lock-only` en cada carpeta. La raíz sale limpia.
**Qué pasa:** corren al armar, no en el aparato del jugador.
**Arreglo propuesto:** `npm audit fix` y subir `@electron/packager`. Una hora.

**H-038 · Media · Confirmado** — La app de computador se conecta a Google al abrir
**Dónde:** `herramientas/escritorio/main.cjs:14` (`webPreferences` sin `spellcheck: false`)
**Cómo repetirlo:** abrir la versión Linux publicada con `--log-net-log=registro.json`. Aparece una petición a `https://redirector.gvt1.com/edgedl/chrome/dict/en-us-10-2.bdic` (el diccionario del corrector de Chromium).
**Qué le pasa al jugador:** el juego dice que funciona sin internet y que no recoge nada, y `privacidad.html` incluye la descarga de computador. Google recibe la dirección IP al abrirlo.
**Arreglo propuesto:** `spellcheck: false`. Diez minutos.

**H-039 · Media · Confirmado por código** — Cambiar la «ayuda» de manejo en pausa no hace nada hasta reiniciar
**Dónde:** `src/principal.js:42` (la ayuda se entrega una sola vez, al crear la carrera); `src/juego/pantallas.js` (ajustes se abre desde la pausa)
**Cómo repetirlo:** en carrera, pausa → ajustes → cambiar la ayuda → volver. La carrera sigue con el valor anterior. Lo comprobé leyendo el código, no jugando.
**Qué le pasa al jugador:** cree que la opción no sirve.
**Arreglo propuesto:** que la carrera lea el ajuste en cada paso, o avisar «aplica en la próxima carrera».

## Menores

| # | Certeza | Qué | Dónde | Arreglo |
|---|---|---|---|---|
| H-024 | Confirmado | En el resultado, «Ivana «la Veleta» Ri…» sale cortado a 412 px | `src/estilo.css` (`.globo b`) | Nombre corto. 15 min |
| H-025 | Confirmado | En el mundo abierto se corta la cola de la «g»: «Astorga» parece «Astoraa» | `mundo.html:22` | `line-height:1.15`. 5 min |
| H-026 | Confirmado | Si la ventana pierde el foco sin ocultarse, la carrera sigue | `src/principal.js:100` | Pausar en `blur`. 10 min |
| H-027 | Confirmado | Coreano: el rin «Cinco aspas» dice «cinco años» (다섯 살) | `src/idiomas/ko.js:28` | 5스포크. 5 min |
| H-028 | Confirmado | Errores de traducción (tabla en `04`) | `fr.js`, `it.js`, `pt.js`, `de.js` | 1 h |
| H-029 | Confirmado | Inglés y francés con calcos | `en.js:11`, `:77`, `:128`, `:136`; `fr.js:11` | 1 h |
| H-030 | Confirmado | Todos los carros del mismo modelo llevan la misma placa, incluido el tuyo | `src/carrera/autos.js:180` | Sumar el puesto al número. 30 min |
| H-031 | Probable · motor | Se publica el motor entero; buena parte de sus módulos no la importa nadie | `herramientas/construir-web.mjs` | Copiar solo lo usado. 2 h |
| H-032 | Probable | Quedan restos de la demo de Manhattan: zonas de respeto, puentes cerrados, comentarios de Central Park | `src/medellin.js:156`, `:241`, `src/escena.js` | Borrar. 2 h |
| H-033 | Confirmado | Documentos que se contradicen: 5 emisoras y el código tiene 6; `PLAN-T1` da por no hecho lo ya hecho; `MERCADO` dice «sin anuncios» | `docs/` | Archivar lo viejo. 2 h |
| H-034 | Confirmado | Un identificador usa una marca real (`rimax`). El jugador no lo ve | `src/carrera/sueltos.js:7` | `silla`. 5 min |
| H-035 | Confirmado · datos | Destino «UVA Ilusion Verde» sin tilde | `mundo/valle/red-gps.json` | Arreglar en Run City |
| H-036 | Confirmado | Líneas de hasta 1.700 caracteres y nombres de una letra | `src/carrera/vista.js`, `src/juego/vineta.js`, `decorado.js` | Partir primero `vista.js` y `corrida.js`. 1 a 2 días |
| H-037 | Confirmado | El mundo abierto mezcla «tú» y «usted» en el mismo modo de lenguaje | `src/textos.js:15` | Escoger uno. 15 min |

**H-040 · Menor · Confirmado** — El ícono y la pantalla de arranque de Android no son los de la web
**Dónde:** `herramientas/android/icono.py` (aro y bandera a cuadros) frente a `src/web/icono-512.png` (aro y aguja)
**Cómo repetirlo:** poner las dos imágenes lado a lado.
**Qué le pasa al jugador:** parecen dos productos distintos.
**Arreglo propuesto:** generar todos los íconos desde un solo dibujo. Una hora.

## Sospechas (no comprobadas)
- En iPhone, «Inclinar» puede no pedir permiso: la petición no sale directo de un toque (`src/juego/tablero.js`).
- La llave de firma vive en una caché (H‑004). No sé si `publicar.yml` corre tan seguido como para que la caché no se borre.
- El reflejo y la bruma pueden costar demasiado en un Android de gama media. Nadie lo ha medido.
- Chino, japonés y coreano usan las letras del sistema; en aparatos sin ellas podrían verse mal.
