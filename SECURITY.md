# Seguridad · Turno Cero

> Al día: 29‑dic‑2026.

## Cómo avisar una falla
- **No abras un issue público** con el detalle. Usa **«Report a vulnerability»** en la pestaña *Security* (si el titular ya la activó). Si no aparece, abre un issue que diga solo «tengo una falla de seguridad que reportar» y el titular te contacta.
- Se responde en 7 días y se cuenta en `BITACORA.md` cuando el arreglo ya esté publicado.

## Cómo está hecho
- **El juego** no tiene servidores ni cuentas, no recoge datos personales y no carga nada de otros sitios. La partida vive en el aparato. Un archivo de partida trae el avance, nunca lo comprado (`herramientas/probar-partida.mjs`).
- **Android:** `TurnoCero.apk` es la variante *release*, que no se puede depurar. La firma vive en la caché de GitHub Actions para que cada APK se instale encima del anterior; si esa caché se pierde, el siguiente pide desinstalar. El paquete de Google Play se firma con la llave del titular, que solo existe en *Secrets* (`FIRMA_LLAVE` en base64, `FIRMA_CLAVE`, `FIRMA_ALIAS`).
- **Computador:** la ventana corre aislada (*sandbox*, sin Node en la página), sirve los archivos por un protocolo propio, abre los enlaces de afuera en el navegador y no llama a internet. No lleva firma de tienda: Windows y macOS piden confirmar.
- **Los flujos** (`.github/workflows/`): solo lectura por defecto; escriben únicamente los trabajos `web` y `publicar`, desde `main`. Las acciones van fijadas a un commit. Ninguno usa `pull_request_target`.
- **Lo que se usa para armar:** `npm audit` sin alertas en la raíz, `herramientas/android` y `herramientas/escritorio`.

## Lo que solo puede hacer el titular
1. *Settings → Actions → General*: aprobar a mano los flujos de colaboradores externos y dejar los permisos en solo lectura.
2. *Settings → Code security*: **Dependabot alerts**, **Private vulnerability reporting** y el escaneo de secretos.
3. *Settings → Rules*: en `main`, exigir PR y pruebas en verde; bloquear el push forzado y el borrado.
4. Verificación en dos pasos en GitHub, Google Play y el correo.
5. Guardar la llave de firma y su clave en dos lugares propios. Si se pierden, no se puede actualizar el juego en la tienda sin ayuda de Google.

## Reglas para quien trabaje aquí (personas e IA)
- Nunca subas una llave, una contraseña, un token ni un `.env`. Si pasa, avisa en el acto: se cambia la llave. Está prohibido reescribir la historia.
- Lo secreto va en *Secrets*, por variable de entorno, y nunca se imprime.
- Las acciones de terceros, fijadas a un commit (`uses: dueño/accion@<sha de 40 caracteres>`).
