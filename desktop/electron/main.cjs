const { app, BrowserWindow, ipcMain, protocol } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const APP_SCHEME = 'app';
const APP_HOST = 'folio';
const DIST_DIR = path.join(__dirname, '..', '..', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
};

const MAX_PDF_BYTES = 100 * 1024 * 1024; // 100 MB safety cap

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

/** @type {BrowserWindow | null} */
let mainWindow = null;
let rendererReady = false;
/** @type {string[]} */
const pendingFilePaths = [];

function isSafePdfPath(filePath) {
  if (typeof filePath !== 'string' || !filePath) return false;
  return filePath.toLowerCase().endsWith('.pdf');
}

function sendPdfToRenderer(filePath) {
  if (!isSafePdfPath(filePath)) return;
  if (!mainWindow || !rendererReady || mainWindow.isDestroyed()) {
    pendingFilePaths.push(filePath);
    return;
  }
  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile() || stat.size > MAX_PDF_BYTES) return;
    const buffer = fs.readFileSync(filePath);
    mainWindow.webContents.send('folio:open-pdf-file', {
      name: path.basename(filePath),
      bytes: new Uint8Array(buffer),
    });
  } catch {
    // Ignore unreadable file paths
  }
}

function flushPendingFiles() {
  if (!rendererReady || !mainWindow || mainWindow.isDestroyed()) return;
  while (pendingFilePaths.length > 0) {
    const nextPath = pendingFilePaths.shift();
    if (nextPath) sendPdfToRenderer(nextPath);
  }
}

function resolveDistFile(requestUrl) {
  const url = new URL(requestUrl);
  let reqPath = decodeURIComponent(url.pathname || '/');
  if (reqPath === '/') reqPath = '/index.html';

  const normalized = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  const candidate = path.resolve(DIST_DIR, '.' + normalized);
  if (!candidate.startsWith(DIST_DIR + path.sep) && candidate !== DIST_DIR) {
    return path.join(DIST_DIR, 'index.html');
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }
  return path.join(DIST_DIR, 'index.html');
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, (request) => {
    const filePath = resolveDistFile(request.url);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = fs.readFileSync(filePath);
    return new Response(data, {
      status: 200,
      headers: { 'content-type': contentType },
    });
  });
}

function createWindow() {
  rendererReady = false;
  mainWindow = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 900,
    minHeight: 620,
    title: 'Folio',
    backgroundColor: '#F3F4F6',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.on('did-finish-load', () => {
    rendererReady = true;
    flushPendingFiles();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
    rendererReady = false;
  });

  mainWindow.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`);
}

// Handle macOS Finder double-click / drag-to-dock .pdf launches
app.on('open-file', (event, filePath) => {
  event.preventDefault();
  if (!isSafePdfPath(filePath)) return;
  if (app.isReady()) {
    if (!mainWindow) {
      pendingFilePaths.push(filePath);
      createWindow();
    } else {
      sendPdfToRenderer(filePath);
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  } else {
    pendingFilePaths.push(filePath);
  }
});

// Capture CLI PDF argument if launched with a path
for (const arg of process.argv.slice(1)) {
  if (isSafePdfPath(arg) && fs.existsSync(arg)) {
    pendingFilePaths.push(arg);
  }
}

ipcMain.handle('folio:set-default-pdf-handler', async () => {
  // Packaged macOS apps register PDF document types via Info.plist (CFBundleDocumentTypes).
  return Boolean(app.isPackaged);
});

app.whenReady().then(() => {
  registerAppProtocol();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
