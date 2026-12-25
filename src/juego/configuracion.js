/* Turno Cero · src/juego/configuracion.js — lo único que hay que llenar para publicar en las tiendas. Nada de aquí es secreto:
   los identificadores de anuncios y productos son públicos dentro de cualquier app. Las llaves de verdad (firma, cuentas)
   nunca van en el repositorio. */
export const CONFIG = {
  /* AdMob: estos son los identificadores de PRUEBA de Google (no pagan). Se cambian por los del titular antes de publicar. */
  admob: { prueba: true, android: 'ca-app-pub-3940256099942544/1033173712', ios: 'ca-app-pub-3940256099942544/4411468910' },
  /* enlaces de la página oficial; vacíos, el botón dice «Pronto» y no abre nada */
  donar: '', privacidad: 'privacidad.html',
  tiendas: { 'Google Play': '', 'App Store': '', Steam: '', 'Epic Games': '', 'Microsoft Store': '', 'Amazon (Fire)': '' },
  descargas: { Windows: 'https://github.com/juanfeliperico369-stack/Turno-Cero/releases/latest/download/TurnoCero-Windows.zip', macOS: 'https://github.com/juanfeliperico369-stack/Turno-Cero/releases/latest/download/TurnoCero-macOS.zip', Linux: 'https://github.com/juanfeliperico369-stack/Turno-Cero/releases/latest/download/TurnoCero-Linux.zip', Android: 'https://github.com/juanfeliperico369-stack/Turno-Cero/releases/latest/download/TurnoCero.apk' },
};
