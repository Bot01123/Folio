export type DesktopRuntime = 'tauri' | 'electron' | 'pwa-file-handler' | 'browser';

interface LaunchParams {
  files?: Array<{
    getFile?: () => Promise<File>;
  }>;
}

interface LaunchQueue {
  setConsumer: (consumer: (params: LaunchParams) => void | Promise<void>) => void;
}

interface FolioWindow extends Window {
  __TAURI__?: {
    core?: {
      invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
    };
  };
  electronAPI?: {
    setDefaultPdfHandler?: () => Promise<boolean>;
    onOpenPdfFile?: (cb: (payload: { name: string; bytes: Uint8Array }) => void) => () => void;
  };
  launchQueue?: LaunchQueue;
}

function getFolioWindow(): FolioWindow | null {
  if (typeof window === 'undefined') return null;
  return window as FolioWindow;
}

export function detectDesktopRuntime(): DesktopRuntime {
  const win = getFolioWindow();
  if (!win) return 'browser';
  if (win.__TAURI__) return 'tauri';
  if (win.electronAPI) return 'electron';
  if (win.launchQueue && typeof win.launchQueue.setConsumer === 'function') {
    return 'pwa-file-handler';
  }
  return 'browser';
}

export function getRuntimeLabel(runtime: DesktopRuntime): string {
  switch (runtime) {
    case 'tauri':
      return 'macOS Masaüstü Uygulaması (Tauri)';
    case 'electron':
      return 'macOS Masaüstü Uygulaması (Electron)';
    case 'pwa-file-handler':
      return 'Desteklenen Tarayıcı / Masaüstü Uygulaması';
    default:
      return 'Web Önizleme (macOS paketlemeye hazır)';
  }
}

export async function requestDefaultPdfHandler(): Promise<{
  runtime: DesktopRuntime;
  osRegistered: boolean;
}> {
  const runtime = detectDesktopRuntime();
  const win = getFolioWindow();

  if (runtime === 'tauri' && win?.__TAURI__?.core?.invoke) {
    try {
      const ok = await win.__TAURI__.core.invoke<boolean>('set_default_pdf_handler');
      return { runtime, osRegistered: Boolean(ok) };
    } catch {
      return { runtime, osRegistered: false };
    }
  }

  if (runtime === 'electron' && win?.electronAPI?.setDefaultPdfHandler) {
    try {
      const ok = await win.electronAPI.setDefaultPdfHandler();
      return { runtime, osRegistered: Boolean(ok) };
    } catch {
      return { runtime, osRegistered: false };
    }
  }

  return { runtime, osRegistered: false };
}

/**
 * Registers W3C File Handling API (`window.launchQueue`) and Electron file-open hook
 * so double-clicked .pdf files open directly inside Folio when installed.
 */
export function registerPdfLaunchConsumer(
  onOpenFile: (name: string, bytes: Uint8Array) => void | Promise<void>,
): () => void {
  const win = getFolioWindow();
  if (!win) return () => {};

  const cleanups: Array<() => void> = [];

  if (win.launchQueue && typeof win.launchQueue.setConsumer === 'function') {
    try {
      win.launchQueue.setConsumer(async (launchParams) => {
        const handles = launchParams?.files;
        if (!Array.isArray(handles) || handles.length === 0) return;
        for (const handle of handles) {
          if (typeof handle?.getFile === 'function') {
            try {
              const file = await handle.getFile();
              const isPdf =
                file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
              if (!isPdf) continue;
              const buf = await file.arrayBuffer();
              await onOpenFile(file.name, new Uint8Array(buf));
            } catch {
              // ignore unreadable launch handle
            }
          }
        }
      });
    } catch {
      // ignore unsupported launchQueue implementation
    }
  }

  if (win.electronAPI?.onOpenPdfFile) {
    try {
      const unsub = win.electronAPI.onOpenPdfFile((payload) => {
        if (payload?.name && payload?.bytes) {
          void onOpenFile(payload.name, payload.bytes);
        }
      });
      if (typeof unsub === 'function') cleanups.push(unsub);
    } catch {
      // ignore
    }
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}
