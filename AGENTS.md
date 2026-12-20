# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Turno Cero

**Turno Cero** (nombre preliminar) es el juego de carreras de Medellín sobre el motor **Motor City 6** (`juanfeliperico369-stack/motorcity`, carpeta `motor-v6/`).

**Lee, en este orden:**
1. `docs/PLAN-VIVO.md`: el estado, la forma de trabajar del autor, los pedidos y lo siguiente;
2. `docs/BIBLIA-TURNO-CERO.md`: el juego entero;
3. `docs/PROMPT-SECCION-TURNO-CERO.md`: el prompt y las reglas de la sección;
4. si toca música, `docs/MUSICA-200.md` y `docs/canciones.json`.

**La skill:** `turno-cero` (`.claude/skills/` y, para Codex, Antigravity, Gemini CLI y Cursor, `.agents/skills/`). Síguela aunque no seas Claude. Las skills del motor están en `motorcity/.claude/skills/`; para otra IA: `node ../motorcity/motor.mjs skills --integrar --agente <agente>`.

**Reglas que no se negocian:**
- de los juegos de referencia solo se toman mecánicas;
- ninguna marca, persona real ni lugar acusado;
- nada de narcotráfico, armas ni drogas;
- nadie sube directo a `main`, nunca se fuerza un push;
- 412 × 860 y 30 fps en un Android de gama media;
- español de Colombia;
- no se recogen datos personales y nunca se suben llaves (`SECURITY.md`).

**Los cambios al motor** van por PR en `motorcity/motor-v6/`, con su prueba y sin romper Run City.

**Al terminar:**
- el plan vivo al día;
- tu entrada en `BITACORA.md`;
- si tocaste el motor, un aviso en `motorcity/coord/buzon/`;
- un informe al autor de 5 a 10 líneas.
