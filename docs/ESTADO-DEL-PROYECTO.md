# Turno Cero · estado del proyecto (29‑dic‑2026, versión 1.0.1)

**En una frase:** el juego está completo y publicado para descargar; falta probarlo con personas y en teléfonos de verdad.

## Lo que hay
Cien noches en diez temporadas · diez modos (carrera, duelo, contrarreloj, derrape, pique, eliminación, huida, tráfico, aros y esquivar) · 20 vehículos · 130 cosméticos · 34 pistas · historia en viñetas de principio a fin · seis emisoras sintetizadas · un paseo abierto por El Poblado y Las Palmas · diez idiomas · sin cuentas, sin internet y sin recoger datos.

## Cómo va cada parte
| Parte | Estado | Lo que falta |
|---|---|---|
| Campaña, reglas y garaje | Completado | Que la jueguen personas |
| Historia | Completado | Que el autor la lea y la apruebe |
| Dibujo y luz | Completado | Medirlo en la tarjeta gráfica de un teléfono |
| Vertical y horizontal | Completado en seis tamaños de pantalla | Girar un teléfono de verdad |
| Medellín libre (mundo abierto) | Completado como paseo con persecución | — |
| Sonido y música | Hecho y medido: nada mudo ni saturado | Que alguien lo oiga; las canciones del autor |
| Diez idiomas | Completado | Que un hablante lea cada una de las nueve traducciones |
| Accesibilidad | «Menos movimiento», «Letra grande», ayuda en las curvas y formas además de colores | Probarlo con quien lo necesite |
| Auditoría externa | 37 de 40 hallazgos aplicados, dos en parte (`docs/auditoria/RESPUESTA-2026-12-26.md`) | H‑016 es del autor; H‑035 es de Run City; H‑036 se deja |
| Android (APK) | Publicado, no depurable | Abrirlo en un teléfono |
| Windows y macOS | Publicados | Abrirlos en un computador |
| Linux | Publicado; se abrió y arranca | — |
| Página web | Armada en `gh-pages` | **Activar Pages** |
| Google Play | El paquete se arma solo cuando exista la llave | Cuenta, llave de firma y 12 probadores durante 14 días |
| Negocio | Plan escrito, sin promesas | Jugadores reales |

## Lo que solo puede hacer el autor, en orden
1. Jugar las primeras diez noches en su celular. Los cuadros por segundo salen en la pausa.
2. Activar la página: *Settings → Pages → Deploy from a branch → `gh-pages`*.
3. Sentar a diez personas a jugarlo sin explicarles nada, y anotar hasta qué noche llegan.
4. Crear el repositorio privado, si quiere mudar el código.
5. Crear la llave de firma y la cuenta de Google Play cuando se pase la puerta de `docs/NEGOCIO.md`.

## Los riesgos
- **Rendimiento:** sin un teléfono real no se sabe a cuántos cuadros corre. El juego baja el detalle solo si no le alcanza.
- **La firma del APK** vive en una caché de GitHub. Si se pierde, la siguiente versión pide desinstalar la anterior. Se resuelve con la llave propia.
- **Nadie ha dicho todavía si es divertido.** Las pruebas dicen que se puede ganar y que hay que manejar bien; lo demás lo dicen las personas.

## Los documentos
El relevo técnico, `docs/RELEVO-TURNO-CERO.md` · la historia, `docs/HISTORIA.md` · el lanzamiento, `docs/LANZAMIENTO.md` · el negocio, `docs/NEGOCIO.md` · la comunidad, `docs/COMUNIDAD.md` · la bitácora, `BITACORA.md`.
