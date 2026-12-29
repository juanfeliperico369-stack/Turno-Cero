# Primera impresión, jugabilidad, funciones y sonido

Jugué en Chromium sin tarjeta gráfica, a 412 × 860 y en horizontal. No usé un teléfono. Soy una IA: no me aburro ni me emociono. Donde digo «me gustó» o «se perdió», es un juicio, no una sensación.

## 1. Primera impresión — **7/10**
El título y la primera tarjeta enganchan: un carro ajeno, «nadie sabrá», una rival con carácter. El dibujo no se parece a lo de siempre. La carrera no sostiene esa promesa: en la noche 1 se gana sin tocar.

- **Lo que entra bien:** el logo pintado a mano, la portada con el carro andando, «Jugar» en grande, el idioma que se escoge solo.
- **Primer tropiezo:** el prólogo abre con la pantalla casi vacía y una sola frase. Los cuadros salen de a toque.
- **¿Entendí?** Sí. «Toca a los lados para girar. El carro acelera solo.» basta.
- **El momento exacto:** noche 1, segundo 36. Gané sin haber hecho nada ([H-001](01-HALLAZGOS.md)). La noche 2 también, con 3 estrellas. La 3 (pique) la perdí.
- **¿Ganas de la noche 4?** Por la historia, sí. Por manejar, no.
- **¿Lo reconocería entre diez parecidos?** Sí. Por el grabado, las letras y las viñetas. No por cómo se maneja.
- El nombre de la rival sale cortado en el resultado (H-024).

## 2. Jugabilidad — **4/10**
Hay diez modos con reglas distintas y bien explicadas. Pero con la ayuda de fábrica, cuatro de ellos se ganan solos. Las decisiones que el juego ofrece casi no cuentan.

**Cómo lo probé:** abrí en el navegador una o más noches de cada modo y de cada temporada (1, 6, 10, 13, 14, 15, 16, 17, 18, 19, 33, 34, 45, 57, 62, 71, 72, 73, 77, 83, 92, 100), unos 10 segundos cada una. Las 100 completas las corrí con la física del juego en Node. **No jugué a mano dos noches enteras de cada modo.** Juzgar el tacto del manejo pide un dedo en un teléfono.

| Modo | Gana sin tocar (ayuda de fábrica) | ¿Se siente distinto? |
|---|---|---|
| Carrera | 25 de 30 | Poco: se llega solo |
| Duelo | 13 de 17 | Es una carrera con un rival |
| Eliminación | 6 de 8 | Sí, por el reloj |
| Contra el reloj | 11 de 11 | No presiona |
| Fuga | 3 de 7 | Sí |
| Esquivar | 2 de 3 | Sí |
| Derrape | 0 de 9 | Sí |
| Tráfico | 0 de 4 | Sí |
| Aros | 0 de 3 | Sí, y es bonito |
| Pique | 0 de 8 | Sí, pero una sola regla (H-006) |

- **Derrape y nitro:** el derrape carga el nitro y el nitro se gasta solo cuando se quiere. La idea está bien. No obliga a nada: sin ellos se gana.
- **Mejoras:** no cambian el resultado (H-005).
- **Rivales:** pierden contra un carro que nadie maneja. Acompañan más que compiten.
- **Dificultad:** sube en los rivales, pero no lo suficiente. Con ayuda «Media», sin tocar se ganan 28; con «Baja», 10. La curva real la decide un ajuste, no la campaña.
- **Economía:** repetir paga 30 %. Se puede juntar plata sin fin, despacio. No es grave: no hay nada en línea.
- **Estrellas y después del 100:** 300 estrellas para los 50 premios. No hay contenido nuevo después.
- **Atajos:** tras 3 derrotas se puede saltar la noche. Perder a propósito pasa la historia entera.
- **Duración:** `simular-campana.mjs` calcula 122 minutos de carrera.

## 3. Funciones y lógica — **7/10**
Casi todo lo que probé hace lo que dice, en vertical y en horizontal. Fallan los bordes del guardado. El mundo abierto se siente como otro juego.

| Prueba | Resultado |
|---|---|
| `humo-pantallas` menús, carreras y mundo, seis tamaños | Pasa |
| `humo-campana` y `humo-final` (noche 100 hasta el final) | Pasan |
| Pausa, girar en pausa, seguir, Escape | Bien. El tiempo no corre |
| Perder el foco sin ocultar la página | Sigue corriendo (H-026) |
| Recargar a media noche | Se pierde solo esa noche |
| Cambiar idioma a media carrera | No se puede (el selector se esconde en pausa). Bien |
| Partida dañada | Se pisa (H-007) |
| Almacenamiento lleno | No avisa (H-008) |
| Archivo único, sin internet y sin servidor | Carga. No pide nada a la red |
| Garaje, tienda, historia, ajustes a 412 px | Nada se sale |
| Repetición, foto, video | Bajan `.jpg` y `.mp4` |
| Mando (simulado): moverse y pausar | Bien |
| 20 carreras seguidas | Memoria estable |
| Cuatro ediciones (`web`, `movil`, `descarga`, `pago`) | Las cuatro arman. Las reglas salen de `negocio.js`. `movil` sin probar con tienda ni anuncios |

Falta: no hay forma de cambiar de personaje (H-015), y el mundo abierto no conecta con la campaña (ni lucas, ni carros, ni historia).

## 10. Sonido — **sin nota**
No tengo parlantes. Leí `src/sonido/sonido.js` y corrí `humo-sonido.mjs`: nada queda mudo ni saturado (las emisoras, entre −27 y −24 dB; los picos, por debajo de 0,75). Eso no dice si suena bien.

- Todo se fabrica en el aparato: seis emisoras, motores por clase de vehículo, golpes y pitos. No pesa nada y no hay líos de derechos.
- Cada emisora es un patrón de 16 pasos, cuatro acordes y una melodía al azar que cambia cada 8 compases. **Sospecho** que cansa pronto. Hay que oírlo.
- Las 200 canciones del autor están todas «por hacer» (`docs/canciones.json`). La biblia dice que «la música manda». Hoy no hay música del autor.
