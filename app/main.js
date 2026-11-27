// Pocketbook desktop app: opens the window, owns the SQLite database and keeps the app offline.
const { app, BrowserWindow, ipcMain, Menu, shell, session } = require('electron');
const path = require('path');
const Store = require('./store');
let store, win;

app.setName('Pocketbook');
const single = app.requestSingleInstanceLock();
if (!single) app.quit();
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 500, title: 'Pocketbook', backgroundColor: '#f4f8fb', show: false, icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: process.platform !== 'darwin',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false },
  });
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) e.preventDefault(); });
  win.loadFile(path.join(__dirname, 'index.html'));
}

function buildMenu() {
  const send = ch => () => win && win.webContents.send(ch);
  const mac = process.platform === 'darwin';
  const filer = mac ? 'Finder' : process.platform === 'win32' ? 'File Explorer' : 'Files';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [
      { label: 'Add Transaction', accelerator: 'CmdOrCtrl+N', click: send('menu:add') },
      { type: 'separator' },
      { label: 'Export Backup…', accelerator: 'CmdOrCtrl+E', click: send('menu:export') },
      { label: 'Show Database in ' + filer, click: () => shell.showItemInFolder(store.file) },
      { type: 'separator' }, mac ? { role: 'close' } : { role: 'quit' } ] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
  ]));
}

app.whenReady().then(async () => {
  // Totally offline: the app never talks to the internet.
  session.defaultSession.webRequest.onBeforeRequest({ urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] }, (d, cb) => cb({ cancel: true }));
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(false));
  store = await new Store(app.getPath('userData')).open();
  ipcMain.handle('store:load', () => store.load());
  ipcMain.handle('store:save', (e, json) => { store.save(JSON.parse(json)); return true; });
  ipcMain.handle('store:where', () => store.file);
  ipcMain.handle('store:reveal', () => shell.showItemInFolder(store.file));
  buildMenu();
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
