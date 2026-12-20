---
name: turno-cero
description: Trabajar en Turno Cero, el juego de carreras de Medellín sobre Motor City 6 (repositorio Turno-Cero; el motor en motorcity/motor-v6/). Qué leer, dónde va cada cosa, las reglas (solo mecánicas de las referencias, sin marcas reales, nada de narcotráfico), la forma de trabajar del autor (profesional, original, ahorro, pruebas cortas) y cómo dejar el relevo. Úsala antes de tocar Turno Cero o sus documentos.
---
# Turno Cero

## Leer, en orden
1. `docs/PLAN-VIVO.md` (estado, pedidos, lo siguiente).
2. `docs/BIBLIA-TURNO-CERO.md` (el juego).
3. Si toca música: `MUSICA-200.md` y `canciones.json` (se regeneran en motorcity: `node motor.mjs canciones`).

## Dónde va cada cosa
- El juego: este repositorio, `Turno-Cero` (página, `src/`, `datos/`, `pruebas/`). El motor viene de `motorcity/motor-v6/src/` (cómo se trae: se decide en el bloque B1).
- Lo genérico (vistas, grabado, motos, vuelo, emisoras): en `motorcity/motor-v6/src/` con su prueba, por PR en `motorcity`. **Run City usa `motor-v6/`: nada puede romperla.** Cambios grandes: aviso en `motorcity/coord/buzon/`.
- No se tocan `motorcity/juegos/getaway/` ni `motorcity/juegos/turno-cero/` (las demos viejas).
- Guardado: `turnocero.v1`, con migraciones (`motor-v6/src/nucleo/guardado.js`).

## Cómo trabaja el autor
- Cada versión profesional y completa; lo inconcluso no se muestra.
- Diseño original: de las referencias solo la mecánica.
- Pruebas cortas (`node --check`, carga de `import`, unitarias). Largas solo si el autor lo pide o en la auditoría final.
- Poco chat, casi sin capturas. Esfuerzo según la tarea.
- Documentos en corto: pedido → qué se hará → estado (✅ 🔄 ⏳ ❌ 💡) en el plan vivo.

## Reglas
Sin marcas, personas ni lugares acusados; nada de narcotráfico, armas ni drogas; español de Colombia; 412 × 860; 30 fps en gama media; nadie sube a `main`; nunca forzar push; nunca subir llaves.

## Al terminar
Plan vivo al día, entrada en `BITACORA.md`, aviso en `motorcity/coord/buzon/` si toca el motor, informe al autor de 5 a 10 líneas.
