# Turno Cero · el lanzamiento escalonado (al día: 29‑dic‑2026)

> Cada escalón se abre cuando el anterior cumple su **puerta**. Las fechas son una propuesta; las puertas, no: si algo no cumple, se arregla antes de seguir. El detalle del dinero: `NEGOCIO.md`. La gente: `COMUNIDAD.md`.

| Escalón | Cuándo | Qué sale | La puerta para seguir |
|---|---|---|---|
| **0 · En casa** | Fin de diciembre | La campaña completa en web, APK y computador (ya está) | Tú juegas las diez primeras noches en tu celular y lo apruebas; cinco conocidos la juegan sin que les expliques |
| **1 · La loma** | Enero de 2027 | Página oficial abierta y grupo de probadores | 30 personas la prueban; 4 de cada 10 pasan de la noche 5; nada se cierra solo |
| **2 · Prueba cerrada** | Febrero | Google Play con al menos 12 probadores durante 14 días seguidos | La prueba completa, los anuncios y las compras funcionando de verdad |
| **3 · Colombia** | Marzo | Google Play solo en Colombia; página de Steam para listas de deseos | 30 fps en gama media; menos del 1 % de sesiones con cierre; 4,3 estrellas o más |
| **4 · América Latina y Brasil** | Abril y mayo | Los demás países de la región; gamescom latam (22 al 25 de abril) | 15 % vuelve al día siguiente; 2 000 listas de deseos |
| **5 · El mundo y App Store** | Junio | Todos los idiomas; demo en el Steam Next Fest (14 al 21 de junio) | Traducciones revisadas por nativos; 5 000 listas de deseos |
| **6 · Computador de pago** | Septiembre u octubre | Steam, Epic y Microsoft Store el mismo día | — |

**Por qué así:** tu competencia ya tiene público, así que lo gratis sale primero y rápido. Lo de pago espera a juntar listas de deseos, que es lo que decide cómo le va en Steam.

## Las ediciones
| Edición | Dónde | Qué trae | Datos personales |
|---|---|---|---|
| `web` | Página oficial | Todo se puede abrir gratis; descargas y donación | Ninguno |
| `descarga` | Windows, macOS, Linux y el APK de la página | Gratis, sin internet; anuncios inventados de la casa | Ninguno |
| `movil` | Google Play y App Store | Gratis; anuncios de verdad (uno por noche ganada) y compras | Los usa la red de anuncios: pide consentimiento y otra política |
| `pago` | Steam, Epic, Microsoft Store | Todo abierto, sin anuncios | Ninguno |

## La privacidad
- La política está en `privacidad.html` y dice la verdad de hoy: no se recoge ningún dato y la partida vive en el aparato.
- **La edición `movil` la cambia:** la red de anuncios usa el identificador del teléfono. Antes de publicarla hacen falta una política nueva, el consentimiento y la ficha de datos de cada tienda.
- El juego es para mayores de 12: así se declara la edad en las tiendas.

## Lo que solo puedes hacer tú
| Qué | Para qué | Cuesta |
|---|---|---|
| Activar Pages: Settings → Pages → rama `gh-pages` | Que abra la página oficial | Gratis |
| Verificar tu identidad de desarrollador de Android | Que la APK se siga instalando en 2027 | Gratis |
| La llave de firma en *Secrets* (`FIRMA_LLAVE`, `FIRMA_CLAVE`, `FIRMA_ALIAS`) | Que el flujo arme el paquete de Google Play | Gratis |
| Cuenta de Google Play | Escalón 2 | US$ 25, una vez |
| Cuenta de AdMob y sus dos identificadores | Que los anuncios paguen | Gratis |
| Enlace de donación | El botón «Donar» de la web | Según el servicio |
| Steam | Escalón 3 | US$ 100 por juego |
| App Store | Escalón 5; además hace falta un Mac | US$ 99 al año |
| Epic Games Store | Escalón 6 | US$ 100 por juego |
| Registro de la obra (DNDA) y de la marca (SIC) | Antes del escalón 3 | Consultar tarifas |
| Contador | Antes de la primera venta | — |

Verifica los precios al abrir cada cuenta: cambian.

## Amazon
Amazon **cerró su tienda para celulares Android el 20 de agosto de 2025**. Solo queda para sus aparatos Fire, así que va al final, si vale la pena. [Fuente](https://techcrunch.com/2025/02/20/amazon-is-shutting-down-its-app-store-on-android/).

## La ficha de la tienda
- **Nombre:** Turno Cero
- **Frase corta (es):** Cien noches de carreras en Medellín, en estilo cómic. Gratis y sin conexión.
- **Frase corta (en):** A hundred nights of comic-style racing in Medellín. Free and offline.
- **Texto largo (es):** Una noche, el carro de un cliente amaneció con un rayón. Ahora el taller tiene cien noches para pagar la deuda y encontrar las diez piezas de La Cero, el carro que armó tu mamá antes de desaparecer. Corre piques, derrapes, fugas y contrarrelojes por las lomas, la autopista, el túnel, el óvalo y el cielo. Maneja carros, motos, monoplazas y aviones. Gana 150 premios jugando: nadie compra la victoria. Tu partida se queda en tu aparato.
- **Texto largo (en):** One night, a customer’s car woke up with a scratch. Now the garage has a hundred nights to pay the debt and find the ten parts of La Cero, the car your mother built before she disappeared. Run drag races, drifts, getaways and time trials through hillsides, freeways, a tunnel, an oval and the open sky. Drive cars, bikes, formula racers and planes. Win 150 prizes by playing: nobody buys a victory. Your save stays on your device.
- **Edad:** 12 o más. **Categoría:** carreras. **Declarar:** contiene anuncios y compras.
- **Los productos para copiar en la consola:** `node herramientas/productos-tienda.mjs > productos.csv` (154).

## El día de cada salida
1. Las pruebas en verde y una hora de juego en un celular modesto.
2. Subir primero al 10 % de la gente, y al 100 % a los tres días si no hay cierres.
3. Un video nuevo ese día, no una captura.
4. Contestar todos los comentarios las primeras 48 horas.
5. Arreglo grave: versión nueva el mismo día. Lo demás, el viernes.
