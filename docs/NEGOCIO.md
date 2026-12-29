# Turno Cero · el negocio (25‑dic‑2026)

> Manda sobre `MERCADO-FUTURO-Y-LANZAMIENTO.md`, que es del 15‑dic y suponía un juego sin anuncios y a US$ 14,99. Es **una hipótesis, no un pronóstico**: los supuestos están en `herramientas/simular-negocio.mjs`; se cambian ahí y se vuelve a correr.

## El camino que mandó la auditoría (29‑dic; va antes que las cuentas de abajo)
La cuenta de este documento está bien hecha, pero **parte de un número sin fuente**: las 30.000 instalaciones. Hoy no hay público, así que esa cifra no se puede defender. Mientras no haya datos propios:
1. **Gratis en la web, como vitrina.** Prender Pages y subirlo también a itch.io. Costo: cero.
2. **Diez personas lo juegan frente a ti**, sin explicarles; después, treinta probadores. Se anota hasta qué noche llegan.
3. **La puerta:** si menos de 12 de los 30 llegan a la noche 5, se para y se arregla el juego antes de gastar en tiendas.
4. **Portafolio y encargos**, y becas o patrocinios cuando haya números. Google Play (US$ 25), solo si se pasa la puerta; Steam, solo con listas de deseos reales.

No están en las tablas: tu tiempo, la marca, constituir empresa, contador, impuestos y la revisión de las traducciones. La simulación de la auditoría y sus supuestos: `docs/auditoria/2026-12-26/PLAN-DE-NEGOCIO.md`.

## En corto
1. **El modelo que pediste es justo, pero deja poco por persona:** unos **US$ 35 por cada mil instalaciones** en el celular. Con cien mil, unos US$ 3.500 al año.
2. **Los anuncios no son el negocio.** Uno por noche ganada son 100 como máximo, pero la mayoría de la gente juega pocas noches. Dejan cerca de la mitad de lo que dejan las compras.
3. **La versión de pago para computador pesa tanto como todo el celular**, y depende de las listas de deseos que se junten antes de lanzar.
4. **Lo que más mueve el resultado es el público que haya antes del lanzamiento.** Con el triple de alcance, el caso probable pasa de unos US$ 3.600 a unos US$ 14.400.
5. **No cuenta tu tiempo, los impuestos ni sueldos.** Por eso la probabilidad de recuperar los gastos sale alta: los gastos son muy pequeños.

## El modelo
| Dónde | Precio | Anuncios | Qué se vende |
|---|---|---|---|
| Google Play y App Store | Gratis | Uno por noche ganada, solo la primera vez | «Todo desbloqueado» a US$ 2,99; cosméticos sueltos de US$ 0,29 a 0,99; apoyos de US$ 0,99, 2,99 y 9,99 |
| Página oficial y descargas de computador | Gratis, todo se puede abrir | Solo los dibujados del propio juego: **no pagan** | Donación |
| Steam, Epic y Microsoft Store | **US$ 4,99 (propuesta mía, por decidir)** | No | El juego completo |

Todo se gana jugando. Las mejoras de los carros solo se pagan con lucas del juego.

## La simulación del primer año
### Sin comunidad
| | Pesimista (P10) | Probable (P50) | Optimista (P90) |
|---|---|---|---|
| Instalaciones en el celular | 2.336 | 30.629 | 395.051 |
| Anuncios | US$ 34 | US$ 464 | US$ 6.244 |
| Compras en el celular | US$ 62 | US$ 848 | US$ 11.577 |
| Computador (Steam, Epic, Microsoft) | US$ 137 | US$ 1.542 | US$ 16.349 |
| Donaciones en la web | US$ 2 | US$ 31 | US$ 421 |
| **Ingresos** | US$ 904 | US$ 5.426 | US$ 38.517 |
| **Lo que queda** | −US$ 984 | US$ 3.603 | US$ 36.622 |

Probabilidad de recuperar los gastos: **78 %**.

### Con comunidad armada antes (3 veces el alcance)
| | Pesimista (P10) | Probable (P50) | Optimista (P90) |
|---|---|---|---|
| Instalaciones en el celular | 6.572 | 88.660 | 1.202.385 |
| Anuncios | US$ 95 | US$ 1.343 | US$ 19.212 |
| Compras en el celular | US$ 166 | US$ 2.479 | US$ 35.205 |
| Computador (Steam, Epic, Microsoft) | US$ 451 | US$ 4.788 | US$ 48.701 |
| Donaciones en la web | US$ 7 | US$ 95 | US$ 1.293 |
| **Ingresos** | US$ 2.726 | US$ 16.214 | US$ 117.041 |
| **Lo que queda** | US$ 879 | US$ 14.386 | US$ 115.151 |

Probabilidad de recuperar los gastos: **94 %**.

### Un video se vuelve viral (10 veces el alcance)
| | Pesimista (P10) | Probable (P50) | Optimista (P90) |
|---|---|---|---|
| Instalaciones en el celular | 22.118 | 305.543 | 4.109.028 |
| Anuncios | US$ 312 | US$ 4.642 | US$ 66.606 |
| Compras en el celular | US$ 565 | US$ 8.280 | US$ 120.282 |
| Computador (Steam, Epic, Microsoft) | US$ 1.500 | US$ 15.743 | US$ 162.936 |
| Donaciones en la web | US$ 25 | US$ 316 | US$ 4.373 |
| **Ingresos** | US$ 9.408 | US$ 54.808 | US$ 391.716 |
| **Lo que queda** | US$ 7.611 | US$ 53.035 | US$ 389.922 |

Probabilidad de recuperar los gastos: **99 %**.

### Cuánto deja cada tamaño de público en el celular
| Instalaciones | Anuncios | Compras | Total |
|---|---|---|---|
| 10.000 | US$ 112 | US$ 238 | US$ 350 |
| 100.000 | US$ 1.120 | US$ 2.380 | US$ 3.500 |
| 1.000.000 | US$ 11.200 | US$ 23.800 | US$ 35.000 |

### Qué mueve más el resultado (el caso probable, cambiando una sola cosa)
| Cambio | Lo que queda (P50) |
|---|---|
| Como está | US$ 3.513 |
| Se juegan el doble de noches por persona | US$ 4.343 |
| Compra el doble de gente | US$ 4.861 |
| El doble de listas de deseos en Steam | US$ 5.924 |
| Steam a US$ 7,99 | US$ 4.968 |
| El doble de instalaciones | US$ 5.638 |

## Los supuestos que más pesan
| Supuesto | Valor (mínimo · probable · máximo) | De dónde sale |
|---|---|---|
| Instalaciones el primer año | mediana 30 000 · una de cada diez corridas pasa de 400 000 | **Sin fuente** (venía de otra simulación nuestra). Es el dato que manda y el más optimista: sin difusión puede ser mucho menos |
| Noches ganadas por persona | 3 · 7 · 15 | Estimación, con la retención típica: 22 % vuelve al día siguiente, 4 % a la semana y 0,7 % al mes |
| Pago por mil anuncios | US$ 0,8 · 2 · 5 | América Latina: US$ 1,5 a 8. Se baja porque pedimos anuncios no personalizados |
| Quienes compran algo | 0,3 % · 1 % · 2,5 % | Lo usual en juegos gratis: un dígito bajo |
| Comisión en el celular | 15 % | Prudente: Google anunció tarifas menores en algunos países |
| Steam | 30 %, y 62 % del precio de lista después de descuentos, precios regionales y devoluciones | Lo usual |

## Lo que recomiendo
1. **No gastar en publicidad pagada:** con US$ 0,035 por instalación, cualquier anuncio comprado cuesta más de lo que devuelve.
2. **Abrir la página de Steam pronto**, aunque el juego salga meses después: cada lista de deseos cuenta.
3. **Buscar convocatorias y patrocinios locales** (Crea Digital, la ciudad). Uno solo puede valer más que el primer año de ventas.
4. **La música aparte:** la banda sonora puede vivir en las plataformas y traer público al juego.
5. **Revisar a los 30 días** con datos reales y volver a correr la simulación.

## Fuentes
- Retención y compras: [GameAnalytics 2026](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game) · [Mixpanel 2026](https://mixpanel.com/blog/mobile-gaming-benchmarks-2026/)
- Pago de anuncios: [Playio 2026](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026) · [Appodeal](https://appodeal.com/the-mobile-ecpm-report-updated-q4-2024-view)
- Comisiones: [Google Play](https://support.google.com/googleplay/android-developer/answer/16497028?hl=en) · [Epic, 0 % del primer millón al año](https://store.epicgames.com/en-US/news/epic-games-store-updates-revenue-share-keep-100-of-the-first-1m-per-product-per-year)
