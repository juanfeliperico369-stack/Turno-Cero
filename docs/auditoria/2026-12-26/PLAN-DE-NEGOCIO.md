# Plan de negocio (auditoría, 26‑dic‑2026)

No prometo ganancias. No soy asesor financiero ni contador.

## Primero: atacar `docs/NEGOCIO.md`
Corrí `herramientas/simular-negocio.mjs`: **da exactamente las tablas del documento**. La cuenta está bien hecha. Los supuestos no.

| Supuesto | ¿Tiene fuente? | ¿Sirve para una persona sin público? |
|---|---|---|
| 30.000 instalaciones (mediana), 400.000 (P90) | No. Remite a otra simulación sin fuente | No. Es el dato que manda y es el más optimista |
| 3 · 7 · 15 noches ganadas | La retención citada no da ese número | Es una estimación |
| eCPM US$ 0,8 · 2 · 5 | Sí, rango plausible | Sí, el 5 es alto |
| Compra el 1 % | «Lo usual» | Optimista sin tienda que funcione |
| 2.000 listas de deseos | No | No: hoy hay cero |
| Comisiones | Sí | Sí |
| «Sin comunidad recupera el 78 %» | — | Sale de lo anterior. No lo creas |

**Falta:** tu tiempo, la marca (COP 1.347.500), constituir empresa, contador, impuestos, costo de conseguir un jugador, devoluciones (van dentro del «neto»), soporte y revisión de las traducciones.

Algo que sí aguanta: no pagar publicidad. Traer un jugador en América Latina cuesta entre US$ 0,14 y 0,55 ([GAMES.GG](https://games.gg/news/mobile-game-marketing-costs-2027/), [Click-Vision](https://click-vision.com/mobile-game-marketing-statistics)) y el documento calcula que deja US$ 0,035.

## Mi simulación
`node docs/auditoria/2026-12-26/simulacion.mjs` · 40.000 corridas, semilla fija, TRM 3.386,60 ([25 al 28‑dic](https://dolar.wilkinsonpc.com.co/2026-12)). Casi todos los supuestos de público son **míos**; están marcados arriba del archivo.

### 12 meses (lo que queda, sin pagar tus horas)
| Camino | US$ P10 / P50 / P90 | COP P50 | Gana | US$ por hora (P50) |
|---|---|---|---|---|
| Gratis con anuncios y compras | −1.433 / −1.028 / −226 | −3,5 M | 8 % | −2,7 |
| De pago en computador | −4.055 / −3.016 / 10.022 | −10,2 M | 20 % | −9,1 |
| Becas y patrocinios | −867 / −672 / 1.950 | −2,3 M | 15 % | −3,8 |
| Portafolio (empleo o encargos) | 0 / 0 / 6.239 | 0 | 30 % | 0 (P90: 70) |

### 36 meses
| Camino | US$ P10 / P50 / P90 | COP P50 | Gana | US$ por hora (P50) |
|---|---|---|---|---|
| Gratis con anuncios y compras | −1.793 / −1.349 / −10 | −4,6 M | 10 % | −1,6 |
| De pago en computador | −4.369 / −3.215 / 19.002 | −10,9 M | 24 % | −4,4 |
| Becas y patrocinios | −1.734 / −1.167 / 5.235 | −4,0 M | 35 % | −2,8 |
| Portafolio | 0 / 11.023 / 32.735 | 37,3 M | 60 % | 52,7 |

**Casi nadie lo descarga** (menos de 1.000 instalaciones y menos de 100 copias): 22 % de las corridas. Ahí se pierde cerca de US$ 1.100 en celular y US$ 3.500 en computador.

El costo alto del computador es sobre todo revisar nueve idiomas (~US$ 2.400, precio supuesto). Con solo español e inglés baja mucho.

**Cómo leer el portafolio:** es el camino que mejor paga en mi modelo, y también el que tiene menos datos. Las probabilidades son un supuesto mío. Tómalo como una dirección, no como plata.

## Camino recomendado
**Gratis en la web como vitrina → portafolio y encargos → becas cuando haya empresa y números.** El de pago en computador se decide después, con listas de deseos reales. Los anuncios no valen la pena todavía.

### Primeros 30 días
1. Prender la web (H-016).
2. Arreglar H-001, H-003, H-002 y H-007.
3. Diez personas lo juegan frente a ti. No les expliques.
4. Publicarlo también en itch.io (gratis, da estadísticas sin meter rastreo en el juego).
5. **Gasto:** 0.

### Hasta el día 90
1. 30 probadores. Anotar hasta qué noche llegan.
2. 24 videos cortos.
3. Un teléfono Android de gama media y medir los cuadros.
4. Una página de portafolio: el estilo, la ciudad generada, el HTML de 1,4 MB.
5. **Gasto:** COP 350.000 a 1.000.000.

### Hasta el día 365
1. Google Play (US$ 25) solo si pasa la puerta.
2. Cinco cartas: universidades, Ruta N, Área Metropolitana, escuelas de diseño, marcas de barrio.
3. Si hay un socio o encargo: SAS y marca.
4. Steam (US$ 100) solo con el disparador de abajo.
5. **Gasto:** COP 1 a 3 millones sin marca ni Steam.

## La cifra para parar
- **Día 60:** si menos de **12 de 30** probadores llegan a la noche 5, no hagas más contenido: el problema es el juego.
- **Día 90 de publicado:** con al menos 24 videos, si hay menos de **1.000 partidas o instalaciones**, no gastes más plata. Queda como obra de portafolio y se cierra la 1.0.

## La cifra para acelerar
Una de estas: **5.000 instalaciones en 90 días**, o **2.000 listas de deseos**, o **1 de cada 10 vuelve a los 7 días**. Entonces: empresa, marca, revisión de idiomas y Steam.

## Los tres datos que harían confiable esta cuenta
| Dato | Cómo conseguirlo barato |
|---|---|
| Cuántas noches juega una persona | 30 probadores; te mandan su partida exportada |
| Cuántos llegan por video | 10 videos con enlace a itch.io; mirar visitas |
| Cuántos vuelven | Google Play Console o itch.io, sin poner rastreo |

## Valor de tu hora
En juegos gratis o de pago, el caso probable es negativo: pagas por trabajar. Eso está bien si es tu obra y tu escuela. Está mal si esperas vivir de ella en 2027.
