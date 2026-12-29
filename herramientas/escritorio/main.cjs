/* Turno Cero · la ventana de escritorio. Sirve los archivos de juego/ por un protocolo propio (juego://) y nada más: sin acceso
   de la página al computador, sin internet; los enlaces de afuera se abren en el navegador de la persona. */
const { app, BrowserWindow, protocol, net, shell, Menu } = require('electron');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const RAIZ = path.join(__dirname, 'juego'), BASE = 'juego://turnocero/';
protocol.registerSchemesAsPrivileged([{ scheme: 'juego', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
if (!app.requestSingleInstanceLock()) app.quit();
app.whenReady().then(() => {
  protocol.handle('juego', q => {
    const u = new URL(q.url), f = path.normalize(path.join(RAIZ, decodeURIComponent(u.pathname === '/' ? '/index.html' : u.pathname)));
    return f.startsWith(RAIZ + path.sep) && u.host === 'turnocero' ? net.fetch(pathToFileURL(f).href) : new Response('', { status: 404 });
  });
  Menu.setApplicationMenu(process.platform === 'darwin' ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'windowMenu' }]) : null);
  const v = new BrowserWindow({ width: 1280, height: 760, minWidth: 412, minHeight: 412, backgroundColor: '#17131c', title: 'Turno Cero', icon: path.join(RAIZ, "src/web/icono-512.png"), webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false } });
  v.webContents.on('before-input-event', (_, e) => { if (e.type === 'keyDown' && (e.key === 'F11' || (e.alt && e.key === 'Enter'))) v.setFullScreen(!v.isFullScreen()); });
  v.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  v.webContents.on('will-navigate', (e, url) => { if (!url.startsWith(BASE)) e.preventDefault(); });
  if (process.argv.includes('--prueba')) v.webContents.once('did-finish-load', () => setTimeout(async () => { const e = await v.webContents.executeJavaScript('JSON.stringify(window.TURNO_CERO?.estado?.() || null)').catch(String); console.log('PRUEBA ' + e); app.exit(/"pantalla":"portada"/.test(e) ? 0 : 1); }, 6000));
  v.loadURL(BASE);
});
app.on('window-all-closed', () => app.quit());
