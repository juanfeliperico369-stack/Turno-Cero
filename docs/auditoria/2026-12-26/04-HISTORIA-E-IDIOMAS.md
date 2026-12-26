# Historia, textos e idiomas

## 7. Historia — **7/10**
La voz es de aquí y los personajes se distinguen en dos líneas. El final paga la promesa de la mamá. Hay un error de cuentas, una deuda que se diluye y un protagonista que casi no quiere nada.

**Lo que funciona**
- «Sobran noventa», «con miedo y con cuidado», «no me dejes ganar / nunca aprendí a hacer eso». Son frases que se recuerdan.
- Cada temporada tiene dueño, pieza y tono. Pulgarín y Maximiliano cambian. Tato traiciona y vuelve.
- Suena a Medellín sin postal: tinto, mandados, policías acostados, escalas, silleteros. No hay armas, drogas ni narcotráfico. No vi personas reales ni marcas reales en los textos.
- El epílogo cierra a Abril con una regla clara: alguien de su casa tenía que ganarle.

**Lo que no**
- Nueve piezas donde hay ocho (H-013).
- La deuda del rayón se confunde con la de Abril (H-014).
- El protagonista responde más de lo que quiere. Su deseo de encontrar a la mamá casi no se dice antes de la temporada 10.
- Las noches avanzan en las temporadas 1, 9 y 10. En la 3, 6 y 8 varias repiten «prueba, rival, chiste».
- El carro del cliente es de Nonplus (apertura 1) y en la noche 35 «su dueño» lo manda a revisar y uno se lo gana. Raro.
- **Los globos de la noche 73 (H-003).** Es el error más serio de la historia.
- Las fugas de Tránsito se celebran. La historia lo suaviza con humor y Pulgarín termina de aliado. Un patrocinador público va a preguntar por eso.

**Mapa.** Las pistas de Las Palmas, Santa Elena, el Oriente, el túnel y el río están bien puestas como idea. El «desierto» está fuera de Antioquia y el juego lo presenta como viaje: está bien. No verifiqué trazados contra la ciudad real.

## 8. Textos e idiomas — **7/10**
El español es muy bueno. Los otros nueve se leen completos, sin claves sueltas y con el mismo orden. Tienen calcos y unos pocos errores claros; ningún hablante los ha leído.

**Cómo revisé:** leí los diez archivos de `src/idiomas/`. **No soy hablante nativo certificado.** Corrí `humo-lenguas` en los diez: todo cabe. No mide que esté bien.

**Confianza y qué debe leer un nativo**
| Idioma | Mi confianza | Qué debe mirar un nativo |
|---|---|---|
| Español | Alta | Chistes de calle con jóvenes de Medellín |
| Inglés | Alta | Humor y tono de Tato |
| Portugués, francés, italiano | Media alta | Juegos de palabras (Veleta, barrer, dar papaya) |
| Alemán | Media | Tratamiento tú/usted, nombres de modos |
| Ruso | Media | Casos con números `{n}` y todo diálogo largo |
| Chino, japonés, coreano | Media baja | **Todo**: registro, humor y nombres |

**Lo que corregiría**
| Idioma | Clave | Hoy | Propuesta | Por qué |
|---|---|---|---|---|
| es | noche 86 | nueve piezas | ocho piezas | Cuentas (H-013) |
| es | noche 73 | globos «bonitos» | otro obstáculo | H-003 |
| es | `textos.js` «calle» | mezcla «busque» y «Frena» | un solo trato | Coherencia |
| ko | `cosas.rin` | 다섯 살 | 5스포크 | Dice «cinco años» |
| fr | `destapado` | Piste | Tout-terrain | «Piste» es la pista |
| fr | `p_puesto` | Tu finis numéro {n}. | Tu finis à la {n}ᵉ place. | Calco |
| fr | `rival` | Rival | Adversaire | Sin género |
| it | `color.cafetal` | Caffè verde | Piantagione | Dice «café verde» |
| pt | noche 9 | O Cata-vento avisa | A Cata-vento avisa | Ivana es mujer |
| pt | noche 37 | você é maluquice pura | você é maluco de vez | No se dice |
| pt | `o_huida` | a Fiscalização | o guarda de trânsito | Suena a impuestos |
| de | `color.petroleo` | Erdöl | Petrol | Es el color, no el crudo |
| de | `color.berraco` | Mutiges Rot | Knallrot | Calco |
| zh, ja, ko, ru | `color.petroleo` | «petróleo» crudo | azul petróleo | Igual |
| zh, ja | noche 98 y nombres | «La Cero» y «零号 / ラ・セロ» mezclados | uno solo | Coherencia |
| en | `p_puesto` | You finished number {n}. | You finished in place {n}. | Calco |
| en | `o_crono` | Finish before {n} | Finish in under {n} | Es una duración |
| en | noche 21 | Nobody gets down in a hurry | You don't go downhill in a rush | Ambiguo |
| en | noche 72 | I ran out of antenna | I'm losing the signal | Calco |
| en | noche 80 | Let whoever makes it start it up | Let whoever gets there wind it | Un reloj se le da cuerda |
| en | `color.berraco` | Gutsy red | Fierce red | Raro |
| ru | `o_carrera` | в первой {n}-ке | в топ-{n} | Coloquial y forzado con algunos números |

**Chistes que se pierden:** «La Veleta», el «te dije que caminaras» de Caro a Nico y «sobran noventa» como frase de vidrio (en el carro queda en español). Los avisos del mundo y las frases de los carros no se traducen; está bien como sabor local.

**Comentarios y documentos en español:** claros y sin errores que estorben. El problema no es el idioma sino que se contradicen (H-033).
