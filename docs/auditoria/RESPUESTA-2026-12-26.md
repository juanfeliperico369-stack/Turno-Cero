# Lo que se hizo con la auditoría del 26‑dic‑2026 (versión 1.0.0, 29‑dic)

El informe está en `2026-12-26/`. Aquí, hallazgo por hallazgo. «Aplicado» quiere decir en el código y probado; lo demás dice qué falta.

| Hallazgo | Estado | Qué se hizo |
|---|---|---|
| H‑001 El juego se gana solo | Aplicado | La ayuda se apaga si nadie toca el volante; raspar el muro frena y golpea; metas y rivales más exigentes; los vuelos tapan los rincones. Nadie gana sin tocar, solo con nitro, raspando un lado ni solo acelerando, en ninguna de las cien noches (`probar-reglas.mjs`) |
| H‑002 Una partida escrita a mano desbloquea lo que se vende | Aplicado | Un archivo trae el avance, nunca lo comprado (`probar-partida.mjs`) |
| H‑003 Globos de mecha en la noche 73 | Aplicado | Ahora son cometas de agosto: el dibujo, el título y los diálogos en las diez lenguas |
| H‑004 APK de depuración | Aplicado en parte | Sale la variante *release*, que no se puede depurar. La firma sigue siendo la de la caché, para que se instale encima de la anterior. **Falta la llave del titular** en *Secrets*: con ella se arma además el paquete de Google Play |
| H‑005 Las mejoras casi no cambian nada | Aplicado | El taller al máximo baja el tiempo 10,6 % (antes 4,7 %) |
| H‑006 El pique es una sola regla | Aplicado | La zona verde cambia por marcha y por carro, se angosta con las noches, y el nitro patina en primera y segunda |
| H‑007 Partida dañada se borra | Aplicado | Se aparta tal cual y se avisa |
| H‑008 No dice que no guarda | Aplicado | Avisa y manda a sacar una copia |
| H‑009 El mundo abierto solo en español | Aplicado | Diez lenguas (`src/idiomas/mundo.js`) |
| H‑010 Las pruebas no atrapan fallas de juego | Aplicado | `probar-reglas.mjs`, `probar-partida.mjs` y `simular-campana.mjs` corren en cada subida |
| H‑011 «Empezar de cero» deja cosas | Aplicado | Borra también lo del mundo abierto |
| H‑012 «Menos movimiento» | Aplicado | Sigue al aparato y se puede cambiar en Ajustes: sin sacudida, rayas, barrido ni relámpagos |
| H‑013 Nueve piezas en la bodega | Aplicado | Ocho, en las diez lenguas |
| H‑014 La deuda del taller no se cierra | Aplicado | La Contadora lo dice en el final: la cuenta de Abril y la del taller eran la misma |
| H‑015 Se le habla en masculino | Aplicado en parte | Frases neutras en español, portugués y francés. Escoger cara no está hecho |
| H‑016 La página no está prendida | **Solo el autor** | Settings → Pages → rama `gh-pages` |
| H‑017 Sin licencia ni avisos completos | Aplicado | `LICENSE` (todos los derechos reservados) y los textos completos MIT y OFL dentro del juego |
| H‑018 Seguridad de papel | Aplicado | `SECURITY.md` nuevo, acciones fijadas a un commit y permiso de escritura solo en los dos trabajos que publican |
| H‑019 El aviso tapa Nitro y Bajar | Aplicado | El aviso subió |
| H‑020 Cada carrera rehace sus programas | Aplicado | Los materiales de una carrera se sueltan cuando la siguiente ya está lista |
| H‑021 Efectos caros prendidos de entrada | Aplicado | En un teléfono arranca liviano, sube si sobra tiempo y no guarda la bajada |
| H‑022 Negocio sin fuente | Aplicado | `docs/NEGOCIO.md` lo dice y adopta el camino de la auditoría |
| H‑023 Alertas en las herramientas | Aplicado | `npm audit` en cero en las dos carpetas |
| H‑024 Nombre cortado | Aplicado | El nombre parte en dos renglones |
| H‑025 Letras recortadas en el mundo | Aplicado | |
| H‑026 No pausa al perder el foco | Aplicado | |
| H‑027 a H‑029 Traducciones | Aplicado | La tabla entera de `04-HISTORIA-E-IDIOMAS.md`. **Falta que las lea un hablante de cada lengua** |
| H‑030 Placas y rivales repetidos | Aplicado | Cada carro, su placa |
| H‑031 Se publica todo el motor | Aplicado | Solo los archivos que se usan |
| H‑032 Restos de Manhattan | Aplicado | Se quitaron los puentes cerrados, las zonas de respeto, sus frases y los comentarios; el valle no tenía datos de eso |
| H‑033 Documentos que se contradicen | Aplicado | Los viejos dicen arriba que son historia y qué documento manda |
| H‑034 Una marca en un identificador | Aplicado | `silla` |
| H‑035 Una tilde en un destino | No aplicado | El dato es de Run City, que aquí es solo lectura |
| H‑036 Líneas muy largas | No aplicado | No cambia el juego y mover tanto código antes de publicar arriesga más de lo que da |
| H‑037 Mezcla de tú y usted | Aplicado | Todo de tú |
| H‑038 El escritorio llama a Google | Aplicado | Se apagó el corrector que bajaba diccionarios |
| H‑039 La ayuda no cambia en pausa | Aplicado | |
| H‑040 Dos íconos | Aplicado | Uno solo en web, Android y computador |

**De arte:** el asfalto ya no es morado; con lluvia los charcos reflejan el cielo, sin franjas que parezcan carriles; en los duelos una flecha señala al rival; el público tiene hombros, cabeza y brazos; la zona verde del pique lleva rayas y bordes, no solo color. En la 1.0.1 entró «Letra grande» en los ajustes, para la campaña y el mundo abierto. **No hecho:** una ilustración clave a mano.
