import type { PdfTabDocument } from '../types/pdf';

const DB_NAME = 'folio_session_db';
const DB_VERSION = 1;
const STORE_NAME = 'session';
const SESSION_KEY = 'active_workspace';

export interface SavedSessionPayload {
  version: 1;
  savedAt: string;
  activeTabId: string | null;
  currentPage: number;
  tabs: PdfTabDocument[];
}

function openSessionDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open failed'));
  });
}

/**
 * Persists open PDF tabs (including binary bytes, annotations, form fields, and settings)
 * into browser IndexedDB for seamless reload/crash recovery.
 */
export async function saveSessionTabs(
  tabs: PdfTabDocument[],
  activeTabId: string | null,
  currentPage: number
): Promise<void> {
  try {
    const db = await openSessionDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (tabs.length === 0) {
        store.delete(SESSION_KEY);
      } else {
        const clonedTabs = tabs.map((tab) => ({
          ...tab,
          bytes: new Uint8Array(tab.bytes),
        }));
        const payload: SavedSessionPayload = {
          version: 1,
          savedAt: new Date().toISOString(),
          activeTabId,
          currentPage,
          tabs: clonedTabs,
        };
        store.put(payload, SESSION_KEY);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful no-op in restricted/private storage modes
  }
}

export async function loadSessionTabs(): Promise<SavedSessionPayload | null> {
  try {
    const db = await openSessionDb();
    const result = await new Promise<SavedSessionPayload | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(SESSION_KEY);
      req.onsuccess = () => resolve((req.result as SavedSessionPayload) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (!result || !Array.isArray(result.tabs) || result.tabs.length === 0) {
      return null;
    }
    // Re-wrap ArrayBuffer/Uint8Array across structured clone boundaries
    const normalizedTabs = result.tabs.map((tab) => ({
      ...tab,
      bytes: tab.bytes instanceof Uint8Array ? tab.bytes : new Uint8Array(tab.bytes as ArrayBuffer),
    }));
    return { ...result, tabs: normalizedTabs };
  } catch {
    return null;
  }
}

export async function clearSessionTabs(): Promise<void> {
  try {
    const db = await openSessionDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(SESSION_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}
