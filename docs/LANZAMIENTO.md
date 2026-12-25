# Turno Cero · el negocio y el lanzamiento, en corto (25‑dic‑2026)

El mercado y los riesgos, a fondo: `MERCADO-FUTURO-Y-LANZAMIENTO.md`. Aquí va lo que cambia con la campaña de cien noches.

## 1. Las ediciones
| Edición | Dónde | Qué trae | Datos personales |
|---|---|---|---|
| `web` | Página oficial | Todo se puede abrir gratis; descargas y donación | Ninguno |
| `descarga` | Windows, macOS, Linux y el APK de la página | Gratis, sin internet; anuncios inventados de la casa | Ninguno |
| `movil` | Google Play y App Store | Gratis; anuncios de verdad (uno por noche ganada) y compras | Los usa la red de anuncios: pide consentimiento y otra política |
| `pago` | Steam, Epic, Microsoft Store | Todo abierto, sin anuncios | Ninguno |

## 2. La simulación del primer año
Se corre con `node herramientas/simular-negocio.mjs`. **Los datos de entrada son supuestos, no mediciones**; se cambian en el archivo.

| Caso | Descargas | Anuncios | Compras | Versión de pago | Total, antes de impuestos |
|---|---|---|---|---|---|
| Prudente | 20.000 | US$135 | US$157 | US$314 | **US$605** |
| Medio | 120.000 | US$2.165 | US$2.691 | US$2.512 | **US$7.367** |
| Bueno | 600.000 | US$24.008 | US$26.908 | US$16.744 | **US$67.660** |

Lo que enseña:
- **Con pocas descargas, los anuncios casi no pagan** (US$135) y son lo único que obliga a recoger datos. Conviene lanzar sin ellos y ponerlos cuando haya público.
- Pesan sobre todo las descargas y cuántas noches juega cada persona: la comunidad va antes que la tienda.

## 3. El lanzamiento, por escalones
| Paso | Qué | Se pasa al siguiente cuando | Estado |
|---|---|---|---|
| 1 | Página oficial y APK: la 0.9.0 | El autor la jugó en su teléfono y la oyó | Espera al autor |
| 2 | Prueba con 20 a 50 personas; se corrige | Más de la mitad pasa la noche 10 y nadie reporta un cierre | No completado |
| 3 | itch.io y las descargas de escritorio | La página tiene visitas constantes | No completado |
| 4 | Google Play: prueba cerrada y salida en Colombia | Calificación de 4,2 o más y sin cierres graves | No completado |
| 5 | Google Play en todos los países, con los 10 idiomas revisados por hablantes | | No completado |
| 6 | Steam y las demás tiendas de pago; App Store | | No completado |

## 4. La comunidad
- **Dónde:** un canal de videos cortos y un Discord. Una sola persona los puede llevar.
- **Qué se publica:** la repetición de una carrera por semana (el juego ya la graba y tiene cámara libre), una viñeta de la historia y un reto: «la noche 22, sin una sola caída».
- **Lo que no se hace:** compararse con otros juegos, usar sus nombres ni prometer fechas.
- **Quien reporta un fallo** sale en los créditos con su apodo, si quiere.

## 5. La privacidad
- La política está en `privacidad.html` y dice la verdad de hoy: no se recoge ningún dato y la partida vive en el aparato.
- **La edición `movil` la cambia:** la red de anuncios usa el identificador del teléfono. Antes de publicarla hacen falta una política nueva, el consentimiento y la ficha de datos de cada tienda.
- El juego es para mayores de 12: así se declara la edad en las tiendas.

## 6. Lo que decide el autor
1. ¿Se lanza sin anuncios de verdad (recomendado) o con ellos?
2. Las cuentas de las tiendas y el enlace de donación.
3. Activar Pages (rama `gh-pages`) para que la página exista.
4. La firma propia del APK, como secreto del repositorio.
