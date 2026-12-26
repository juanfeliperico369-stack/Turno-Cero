# Para unir a la 0.9.0: lo de la rama `claude/gallant-lamport-w3i26r`

El autor pidió el 26‑dic: «Publica todo lo que hiciste, dile a la otra IA que lo agregue y para». Esta sesión para aquí.

**Cómo está:** la rama sale de la 0.3.0 y no tiene la 0.9.0 (PR #11) adentro: va a chocar en `src/carrera/`, `src/juego/`, `src/estilo.css`, `mundo.html` y los flujos. Conviene traer por piezas sobre `main`, no unir de golpe. **La versión no baja:** el `0.4.0` / `versionCode 13` de aquí es solo de esta rama.

| Pieza | Dónde | Nota |
|---|---|---|
| Logo dibujado letra por letra (el último cero es una llanta con aguja) | `src/juego/logo.js` | No depende de nada |
| Ícono y pantalla de inicio desde el logo | `herramientas/android/icono.mjs`, `res/`, `src/web/icono-512.png` | Reemplaza `icono.py` |
| Elenco de tres cuartos y 13 lugares dibujados | `src/juego/vineta.js` | Mismas funciones: `gesto, busto, partir, vineta` |
| Colores por temporada y letras (Ranchers, Seymour One, Neucha, Sofia Sans Condensed) | `src/juego/jefes.js` (`TINTES`), `src/estilo.css`, `src/fuentes/` | La 0.9.0 tiene otro estilo: no mezclar los dos a medias |
| Video de la repetición, hasta 20 s, para bajar o compartir | `filma` y `filmar` en `src/juego/pantallas.js`; texto `video` en las diez lenguas | Probado en Chromium (MP4); no sale en el APK |
| Final con amanecer | `creditos` en `src/juego/pantallas.js`, `#creditos` en el CSS | La 0.9.0 tiene el suyo: escoger uno |
| Plumilla, cielo dibujado de último, contornos solo cerca, público más liviano | `src/carrera/{comic,ambiente,decorado}.js` | Medido aquí, en noches 1, 33, 52 y 62: de 28 a 48 % menos tiempo por cuadro que la 0.3.0, sin teléfono |
| Colores de fábrica, filete, flecos y placa en los carros | `src/carrera/autos.js` (`FABRICA`) | La 0.9.0 ya tiene placas |
| Mundo abierto a tinta en una pasada | `src/entintado.js` | La 0.9.0 tiene `dibujo-mundo.js`: escoger uno |
| Motor 6.4.0 | `motor/` (`a28b9f3`) | Ya está unido en `motorcity` |
| Prueba de letreros en tres tamaños | `herramientas/humo-lenguas.mjs` | Choca de nombre con la de la 0.9.0 |

**Comprobado en esta rama:** revisión rápida; las cien noches abren y la simulación las gana; campaña, HTML único y mundo abierto se juegan en Chromium; la web juega sin internet. Las diez lenguas caben, salvo un letrero en ruso a 360 px que se acortó después y no se volvió a medir.

**Sin comprobar:** teléfono real, sonido oído, traducciones leídas por hablantes, y el APK y el escritorio de esta rama (no se armaron).

**Por revisar:** en dos capturas acostadas, después de un golpe (noches 6 y 63), el carro de quien juega no se ve. No se buscó la causa ni se miró si pasa en la 0.9.0.

**Los diez repositorios del reel que mandó el autor (26‑dic):** no se agregó ninguno. Casi todos son para C++ o Godot, y aquí la física, las partículas y las mallas son propias. `meshoptimizer` sería el primero a mirar si algún día entran modelos 3D hechos por fuera. Es una apreciación, no una prueba.
