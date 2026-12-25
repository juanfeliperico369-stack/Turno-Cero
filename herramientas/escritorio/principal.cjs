/* Turno Cero · el juego de escritorio: una ventana con la campaña empaquetada, sin internet y sin acceso al computador. */
const { app, BrowserWindow, Menu, shell } = require('electron'), path = require('node:path');
if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required'); Menu.setApplicationMenu(null);
function abrir() {
  const v = new BrowserWindow({ width: 1280, height: 760, minWidth: 420, minHeight: 420, backgroundColor: '#17131c', title: 'Turno Cero', icon: path.join(__dirname, 'icono.png'), webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: true } });
  v.loadFile(path.join(__dirname, 'turno-cero.html'));
  v.webContents.on('before-input-event', (e, t) => { if (t.type === 'keyDown' && (t.key === 'F11' || (t.alt && t.key === 'Enter'))) { v.setFullScreen(!v.isFullScreen()); e.preventDefault(); } });
  /* los enlaces de afuera van al navegador; la ventana nunca sale del juego */
  v.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  v.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
  if (process.env.TC_PRUEBA) v.webContents.once('did-finish-load', () => setTimeout(async () => { console.log('PRUEBA ' + await v.webContents.executeJavaScript('JSON.stringify({que:TURNO_CERO.que,ed:TURNO_CERO.J.ed.id})')); app.quit(); }, 4000));
}
app.whenReady().then(abrir); app.on('second-instance', () => { const v = BrowserWindow.getAllWindows()[0]; if (v) { if (v.isMinimized()) v.restore(); v.focus(); } }); app.on('window-all-closed', () => app.quit());
