# Turno Cero · el plan por fases (20‑dic‑2026)

> Lo dejó el Claude central (el motor) para la sección de Turno Cero. Es flexible: las ideas nuevas y los fallos entran en la fase que toque. El detalle de la T1 está en `docs/PLAN-T1.md`; si choca con este, manda `PLAN-T1.md`.

> **25‑dic‑2026:** el autor pidió una campaña de 100 niveles, gratis y para todas las tiendas. Lo vigente y su orden: `docs/RELEVO-TURNO-CERO.md`, § 0.

| Pedido del 25‑dic | Estado |
|---|---|
| Campaña de 100 noches, 150 premios, historia y estilo de cómic | Completado; falta que la juegue gente |
| Web, APK, HTML único, macOS y Linux; Windows desde la 0.3.0 | Completado; falta activar Pages |
| Idiomas: inglés, portugués, francés, ruso, chino y japonés | Completado; falta la revisión de nativos |
| Más idiomas: alemán, italiano y coreano | No completado |
| Anuncios y compras de Google Play | En proceso: escritos y con su armado (`herramientas/android/tienda.mjs`); faltan las cuentas del autor y probarlos en un celular |
| App Store, Steam, Epic y Microsoft Store | No completado: necesitan las cuentas del autor |
| Negocio, lanzamiento y comunidad | Completado (`NEGOCIO.md`, `LANZAMIENTO.md`, `COMUNIDAD.md`) |

| Fase | Qué | Estado |
|---|---|---|
| **0 · Bases** | Biblia, 200 canciones, mercado y este repositorio | Completado (15 y 19‑dic) |
| **1 · El motor** (lo hace el Claude del motor en `motorcity/motor-v6/`) | Las 4 vistas (panorámica, cenital, general y tercera persona), el grabado cenital de la carrera, las motos que se inclinan, el vuelo, y la música por emisoras para las 200 canciones. Ya están: manejo de carreras, derrape, nitro, rebufo y pits | En proceso |
| **2 · T1, la rebanada vertical** | El Poblado y Las Palmas; 3 carros y 1 moto; pique, sprint, circuito y derrape; el taller y el grabado; una emisora de 10 canciones y 3 temas del festival; web y APK. Antes, las respuestas del autor a T‑1 a T‑7 (si no llegan, se sigue con lo propuesto y se anota) | No completado |
| **3 · Profundidad** | La trama ruda pero simpática, en capítulos; la colección de autos; las ligas de óvalo y de fórmula; el mundo abierto a pie; el festival a las afueras | No completado |
| **4 · Pulido y arte** | Identidad gráfica propia (HUD, menús y minimapa en 2D y pixel sobre el 3D), 30 fps en un Android de gama media y accesibilidad | No completado |
| **5 · Cierre y publicación** | Prueba completa, APK con firma estable, web, documentos y enlaces | No completado |

**Lo que necesita del motor:** se pide por el buzón de `motorcity` (`coord/buzon/`). Cada gancho llega con su prueba y su commit fijo.

## El modo de trabajo del autor (20‑dic‑2026, vale para todas las IA)
- **Rápido y preciso:**
  - lee el código a fondo y verifica la sintaxis y las conexiones entre archivos;
  - pruebas cortas; las largas, solo cuando el autor las pida o al cierre;
  - el autor juega y dice qué está bien o mal, y se corrige de inmediato.
- **Sin gastar de más:**
  - pocos mensajes, sin capturas obvias;
  - si algo necesita más esfuerzo o cambiar de modelo, se dice antes;
  - no se audita lo que hacen las otras IA: se integra.
- **Los tres propósitos de cada versión:**
  1. profesional y completa, nunca una demo a medias;
  2. diseño gráfico original: el documento de estética del autor y los proyectos parecidos inspiran, no se copian (de otros, ni código, ni arte, ni música, ni nombres);
  3. divertido, atractivo, intuitivo y profundo.
- **Plan por fases flexible:** las ideas nuevas y los fallos entran en la fase que toque; nada queda atrás sin pulir.
- **Registro corto:**
  - cada pedido en una línea, con su estado: Completado, En proceso o No completado;
  - el prompt de relevo, siempre al día;
  - las skills y plugins del proyecto, compartidas: `node motor-city/motor.mjs skills --integrar --agente <tu-agente>` (guía: `motor-city/docs/PROMPT-SKILLS.md`).
- **El cierre es aparte:** cuando el juego esté casi completo, prueba completa de todo (documentos, HTML, APK y enlaces) y después la publicación.
