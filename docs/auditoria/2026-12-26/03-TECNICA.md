# Errores, rendimiento, código y técnica

Equipo: Linux, 2 núcleos, 7 GB, Node 22, Chromium con `swiftshader` (sin tarjeta gráfica).

## 4. Errores — **6/10**
No encontré nada que tumbe el juego: cero errores de consola en mis recorridos. Los fallos están en el guardado y en los bordes. La física aguanta cuadros lentos.

- **Cuadros lentos:** las 100 noches con piloto automático. A 60, 30, 15 y 10 cuadros ganan 94, 94, 96 y 95. A 5 cuadros, 81. Sin `NaN`. El juego además parte cada cuadro en pasos de 1/60 (`principal.js`, `mover`).
- **El caso `fuera`:** sigue con dos sentidos en `corrida.js` (rival eliminado y fuera de vía). Hoy está bien resuelto. Conviene renombrar `o.fuera` a `o.eliminado`.
- **Temporizadores:** el anuncio y el video limpian los suyos. El reloj de la música se limpia al cambiar de emisora.
- **Error dentro de un cuadro:** se anota solo el primero y el bucle sigue (`principal.js`). El jugador no se entera.
- Ver H-007, H-008, H-011, H-026.

## 5. Rendimiento — **5/10**
El peso es excelente. El dibujo hace mucho trabajo por cuadro y nadie lo ha medido en un teléfono. Sin ese dato no puedo poner más.

**Medido:** `node herramientas/medir-cuadro.mjs 4 1 57 71` (procesador frenado 4 veces):

| Noche | Código | Interfaz | Llamadas de dibujo | Triángulos | Memoria JS |
|---|---|---|---|---|---|
| 1 | 9,7 ms | 1,2 ms | 189 | 172 mil | 22 MB |
| 57 | 6,2 ms | 0,9 ms | 84 | 270 mil | 10 MB |
| 71 | 9,9 ms | 1,3 ms | 264 | 223 mil | 18 MB |

**Qué mide:** el procesador. **Qué no mide:** la tarjeta gráfica, que en este juego es lo pesado (sombra, reflejo, resplandor, bruma, suavizado de bordes, contornos). No tuve teléfono: **no sé si llega a 30 cuadros** ni en la 1, 33, 57 o 71.

- **Peso:** la campaña es un HTML de 1,4 MB (597 KB comprimido). Con el mundo abierto, 12 MB; 7,8 son datos del valle.
- **Carga:** el mundo abierto estuvo jugable en 5,7 s en local. En un celular con datos será más.
- **Programas de dibujo:** 34 al empezar la noche 1 y ninguno nuevo en los 6 s siguientes. Entre carreras se rehacen (H-020).
- **Lo que se dibuja de más:** cada sólido va dos veces (cuerpo y contorno). Con sombra y reflejo, la escena se repite. El tráfico, los conos y los trenes no se recortan por cámara (`frustumCulled = false`).

**Cinco mejoras, de más a menos ganancia por hora (estimación mía, sin medir):**
1. Arrancar en `lujo` 1 en teléfonos y subir si sobra (H-021). Una hora.
2. Bajar el suavizado de bordes de 4 a 2 muestras en `luz.js`. Diez minutos.
3. No dibujar contornos de lo lejano. Dos horas.
4. Guardar materiales entre carreras (H-020). Medio día.
5. Copiar solo el motor que se usa (H-031). Dos horas; mejora la descarga.

## 6. Código — **5/10**
Funciona, pesa poco y tiene comentarios que explican el porqué. Pero está tan apretado que cuesta revisarlo. Las pruebas cuidan que arranque, no que las reglas estén bien.

- **Sintaxis:** `revisar.mjs` pasa (70 archivos). También pasan `revisar-ciudad`, `simular-campana`, `humo-pantallas`, `humo-campana`, `humo-final`, `humo-sonido`, `humo-lenguas`, `humo.mjs` y `humo-noches` (las cien noches abren sin errores; la más cargada es la 57, con 226.940 triángulos).
- **Mantener:** líneas de hasta 1.700 caracteres, nombres como `J`, `C`, `q`, `o`. Ejemplo: `vista.js`, función `humos`. Lo primero por cambiar: `corrida.js` y `vista.js`, porque ahí están las reglas.
- **Arquitectura:** buena separación entre reglas (`corrida.js`, sin dibujo), vista y pantallas. Por eso pude simular las 100 noches en Node.
- **Código sin uso:** restos de Manhattan (H-032).
- **Dependencias:** una en la raíz (`esbuild`). Alertas en las de armado (H-023).
- **Pruebas, con tres fallas a propósito en una copia (no la subí):**

| Falla | `revisar` | `simular-campana` | `revisar-ciudad` |
|---|---|---|---|
| Repetir paga 3× en vez de 0,3× | pasa | pasa | pasa |
| El tráfico no quita vida | pasa | pasa | pasa |
| Carro invisible lejos del eje | pasa | pasa | pasa |

Después corrí las pruebas de navegador (`humo-campana`, `humo-pantallas carreras` y `humo-final`) contra una copia con las tres fallas juntas: **las tres pasaron**. H-010 queda reforzado.
- **Seguridad y privacidad:** no encontré llaves en el código ni en la historia de git (busqué patrones de Google, GitHub, llaves privadas y Slack). No hay servidores ni analítica. La app pide solo `INTERNET`. `allowBackup` está prendido. Ver H-004, H-011, H-018. El programa de escritorio está bien cerrado (`sandbox`, sin Node en la página).
- **Motor (Motor City 6, `bf9e865`):** 74 archivos, copia exacta. La campaña usa casi solo Three.js; el mundo abierto usa sectores, cámara, controles, tráfico y luz. Se publica entero (H-031). Si el motor cambia, aquí no se rompe hasta que alguien lo traiga: bien.
- **Mapa:** 353 sectores, copia exacta de Run City `b1850325`. Trae atribución de OpenStreetMap, Overture, SRTM y Catastro. La pantalla de créditos de la campaña no menciona Catastro. No comparé el mapa calle por calle con la ciudad.
- **Archivos:** 18 MB en 621 archivos. El peso está en el mapa y los íconos.

## 11. Técnica que vale — **8/10**
Hay cosas difíciles hechas con muy poco peso. Un estilo propio entero en código, sin una sola imagen de textura grande. Falta que alguien más lo pueda mantener.

- **Ingenioso:** la sombra tallada a gubia en el sombreador (`comic.js`, `trama`); las viñetas y el elenco dibujados en SVG; la música sintetizada; 34 pistas decoradas desde una semilla.
- **Difícil de copiar:** el conjunto del estilo y `revisar-ciudad.mjs`, que comprueba que 17.923 volúmenes no floten ni se monten.
- **Se puede reutilizar o vender:** el sombreador de grabado, el generador de ciudad de ladera, las viñetas SVG, el armador de un solo HTML.
- **Trabajo que nadie ve:** vertical y horizontal en seis tamaños; diez idiomas en orden; sin internet; sin datos.
