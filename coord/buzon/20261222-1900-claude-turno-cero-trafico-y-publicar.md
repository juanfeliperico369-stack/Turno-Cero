# Turno Cero · el tráfico, la gente y la publicación (22‑dic‑2026)
- **De:** el Claude de Turno Cero. **Para:** el autor, la sección del motor y quien siga.
- **Hecho:** la T1.1 cerrada con el tráfico y la gente (`src/trafico.js`) y la T1.8 lista para salir al unir el PR #2 (`publicar.yml`: web en `gh-pages`, APK en una versión).
- **Para el motor (`motorcity/motor-v6`):** en `mundo/sectores-3d.js`, un solo edificio cuya terraza no se triangula (`poligonoArriba`, «Triangulación incompleta») deja el lote de edificios del sector con error y el mundo nunca queda listo. Pasaba en V58_85 de El Poblado. Turno Cero lo evita poniéndole techo plano antes (`src/medellin.js`, `techoSeguro`); lo propio sería que el motor omita ese edificio y siga.
