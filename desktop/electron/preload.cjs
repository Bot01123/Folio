const { contextBridge, ipcRenderer } = require('electron');

const earlyFiles = [];
let activeListener = null;

ipcRenderer.on('folio:open-pdf-file', (_event, payload) => {
  if (!payload || typeof payload.name !== 'string' || !payload.bytes) return;
  const normalized = {
    name: payload.name,
    bytes: payload.bytes instanceof Uint8Array ? payload.bytes : new Uint8Array(payload.bytes),
  };
  if (activeListener) {
    activeListener(normalized);
  } else {
    earlyFiles.push(normalized);
  }
});

contextBridge.exposeInMainWorld('electronAPI', {
  setDefaultPdfHandler: () => ipcRenderer.invoke('folio:set-default-pdf-handler'),
  onOpenPdfFile: (callback) => {
    if (typeof callback !== 'function') return () => {};
    activeListener = callback;
    while (earlyFiles.length > 0) {
      const next = earlyFiles.shift();
      if (next) callback(next);
    }
    return () => {
      if (activeListener === callback) activeListener = null;
    };
  },
});
