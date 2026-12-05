const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

const APP_URL = 'https://script.google.com/macros/s/AKfycbyCVSX9-mmv6LxvAKt1UOVhNXZEWLbaZUves0LNvfw8mRT0SPddSrJI5o_ZM-LmoE3wdA/exec';
let win;

if (!app.requestSingleInstanceLock()) { app.quit(); }
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });

function createWindow() {
  Menu.setApplicationMenu(null);
  win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 900, minHeight: 600,
    title: 'Cash Register', backgroundColor: '#0e1f5e',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.maximize();
  win.loadURL(APP_URL);

  // Internet na ho ya page na khule to offline screen
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });
  // Bahar ke links default browser me khulein (Google/WhatsApp/tel)
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file://')) return;
    const ok = url.startsWith('https://script.google.com') || url.startsWith('https://script.googleusercontent.com');
    if (!ok) { e.preventDefault(); shell.openExternal(url); }
  });
}

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
ipcRetry();
function ipcRetry() {
  // offline.html me "Dobara try karein" button page reload karta hai
  app.on('web-contents-created', (_, wc) => {
    wc.on('console-message', (_e, _l, msg) => { if (msg === 'CR_RETRY' && win) win.loadURL(APP_URL); });
  });
}
