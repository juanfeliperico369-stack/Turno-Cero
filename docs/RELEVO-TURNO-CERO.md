# Turno Cero · el relevo (al día: 22‑dic‑2026)

## 1. El prompt para quien siga
> Eres el Claude a cargo de **Turno Cero**, el juego de carreras 3D de Medellín sobre Motor City 6. Tu repositorio es `juanfeliperico369-stack/Turno-Cero` (el juego en `index.html` y `src/`, el motor copiado en `motor/`, el mundo en `mundo/valle/`). El motor se cambia en `juanfeliperico369-stack/motorcity` (`motor-v6/`, por PR, sin romper Run City) y se trae con `node herramientas/traer-motor.mjs`; `Run-City` es de solo lectura y de ahí sale el mundo. Lee `CLAUDE.md`, la skill `turno-cero`, este relevo, `docs/PLAN-T1.md` y `docs/BIBLIA-TURNO-CERO.md`, y sigue con la primera fase del plan que no esté **Completado**. Trabaja el código a fondo y verifícalo por la sintaxis y la conexión de los archivos (`node herramientas/revisar.mjs`) y, si tocas la escena, la prueba de humo de 30 s (`node herramientas/humo.mjs`); las pruebas largas, solo cuando el autor las pida. Nada de chat de avance ni capturas. Cada versión, profesional y completa, con diseño original y divertida. Al cerrar, actualiza los estados del plan, `BITACORA.md`, `coord/buzon/` y este relevo.

## 2. Lo último (20‑dic‑2026, el Claude de Turno Cero)
| Lo pedido | Estado |
|---|---|
| Tomar el mando de Turno Cero y comprender el proyecto | Completado |
| Estabilizar: el motor sano (`dist/` reconstruido en 5.10.0; 146 de 146 en `node motor.mjs prueba`; las 36 de Node de `motor-v6` en verde, y las 4 de Orbe corren en la CI con los datos de Run City) | Completado |
| El mundo de la T1 en `mundo/valle/` (353 sectores, 7,3 MB), validado con el cargador del motor | Completado |
| Las preguntas T‑1 a T‑7: el autor dijo «haz lo que mejor convenga»; las propuestas quedan adoptadas (`PLAN-T1.md` § 1) | Completado |
| El plan vivo de la T1 y la skill `turno-cero` (también en `.agents/skills/`) | Completado |
| Compartir las skills a los demás repositorios (lo hace la sección del motor, `docs/PLAN-FASES.md` fase E) e investigar juegos parecidos | En proceso · No completado |
| El repositorio propio `Turno-Cero`: el juego, el motor (`motor/`), el mundo, los documentos, la skill y la CI | Completado (20‑dic) |
| La T1.1, la escena jugable en El Poblado, con el tráfico y la gente (`src/trafico.js`) | Completado (22‑dic) |
| Dos fallos que impedían arrancar el juego: el techo de V58_85 (`medellin.js`, techo plano donde la terraza no se triangula) y las vías del borde del recorte (`escena.js`, `mundoJugable`) | Completado (22‑dic) |
| La T1.8: la web en `gh-pages` y el APK por la CI (`publicar.yml`), versión 0.1.0 | En proceso: sale al unir el PR #2 a `main` |
| 22‑dic: unir los PR #2, #3 y #4 en una rama, un solo plan (`PLAN-T1.md`), el arreglo de la carga que no terminaba y la prueba de humo | Completado |

## 3. Lo siguiente, en orden
1. **T1.8, cerrar:** comprobar que la web y el APK salieron al unir el PR #2 (Actions → «Turno Cero · publicar la web y el APK»). Si la web no aparece, el autor activa Pages desde la rama `gh-pages` en Settings → Pages.
2. **T1.2:** las cuatro vistas como perfiles nuevos de la cámara en `motorcity/motor-v6/src/camara/perfiles-*.js`, por PR, sin cambiar la cámara única de Run City.
3. **T1.3:** las carreras (pique, sprint, circuito y derrape) con `motor/src/fisica/manejo-carrera.js` y el tráfico de `src/trafico.js` como obstáculo.
4. **Para el motor (por su buzón):** que un edificio que no se triangula se omita solo, sin dejar el sector entero sin listo (`sectores-3d.js`, `poligonoArriba`).
5. Lo demás del `PLAN-T1.md` § 3.
