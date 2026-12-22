# Turno Cero · instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…)

> **Arranque (20‑dic‑2026). Esto manda.**
> 1. **Quién eres:** la sección de **Turno Cero**, el juego de carreras 3D de Medellín (nombre preliminar) sobre Motor City 6. Tu prompt y lo último: `docs/RELEVO-TURNO-CERO.md`.
> 2. **Lee, en orden:** `docs/RELEVO-TURNO-CERO.md` → `docs/PLAN-T1.md` (el plan vivo, con el estado de cada cosa) → `docs/BIBLIA-TURNO-CERO.md` (el juego entero) → `docs/MUSICA-200.md`. La skill `turno-cero` (`.claude/skills/` y `.agents/skills/`) resume cómo se trabaja.
> 3. **Los otros repositorios:** el motor vive en `motorcity` (`motor-v6/`; aquí solo hay su copia en `motor/`). El mundo del valle sale de `Run-City` (solo lectura; aquí, su copia en `mundo/valle/`). Lo que haga falta de otra sección se pide por su `coord/buzon/`.
> 4. **Cómo se trabaja (el autor, 19 y 20‑dic):** versiones profesionales y completas, nunca demos a medias; diseño original (las referencias inspiran, nada ajeno entra al juego); divertido, atractivo, intuitivo y profundo. Se verifica con la sintaxis y la conexión de los archivos (`node herramientas/revisar.mjs`); las pruebas largas, solo cuando el autor lo pida o en la auditoría final. Poco chat y nada de capturas. Cada pedido se anota en `docs/PLAN-T1.md` con su estado (Completado · En proceso · No completado · Espera al autor).
> 5. **Reglas que no se negocian:** de los juegos de referencia solo se toman mecánicas (ningún nombre, arte, música, logo ni nivel); ninguna marca real, ninguna persona real, nada de narcotráfico, armas ni drogas; español de Colombia (las letras, en spanglish); el guardado `turnocero.v1` no se rompe; 30 fps en un Android de gama media; no se recogen datos personales; nunca se suben llaves; nadie sube directo a `main` (rama + PR); nunca `push --force`.

> 6. **Copias de origen:** los documentos de `docs/` vienen de `motorcity/docs/turno-cero/` (15 y 20‑dic) y desde hoy se mantienen aquí.

## Comandos
- `node herramientas/revisar.mjs`: la revisión rápida (sintaxis, imports, ids, copias exactas). La corre la CI.
- `node herramientas/traer-motor.mjs [--desde ../motorcity]`: trae el motor (`--comprobar` lo verifica). `motor/` nunca se edita a mano.
- `node herramientas/traer-mundo.mjs [--desde ../Run-City]`: trae El Poblado y Las Palmas (`--comprobar` lo verifica).
- Jugar en local: `python3 -m http.server 8080` en la raíz y `http://localhost:8080/`.

## Al terminar
Los estados en `docs/PLAN-T1.md`, una entrada en `BITACORA.md`, un aviso en `coord/buzon/AAAAMMDD-HHMM-<agente>-<tema>.md`, el relevo al día y un informe al autor de 5 a 10 líneas.
