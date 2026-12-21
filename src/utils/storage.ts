import type { ActionPipeline, AppPreferences, RecentDocEntry, SavedSignature, UserProfile } from '../types/pdf';

const KEYS = {
  theme: 'kagit_studio_theme_v1',
  signatures: 'kagit_studio_signatures_v1',
  recents: 'kagit_studio_recents_v1',
  actions: 'kagit_studio_actions_v1',
  profile: 'kagit_studio_profile_v1',
  prefs: 'kagit_studio_prefs_v1',
};

export const DEFAULT_APP_PREFS: AppPreferences = {
  aiEnabled: true,
  spellCheckEnabled: true,
  defaultPdfHandlerStatus: 'unset',
};

export const EMPTY_USER_PROFILE: UserProfile = {
  fullName: '',
  title: '',
  company: '',
  email: '',
  phone: '',
  address: '',
};

export const DEFAULT_ACTION_PIPELINES: ActionPipeline[] = [
  {
    id: 'contract-ready',
    name: 'Sözleşme Hazırlama',
    description: 'Altbilgi sayfa numarası ekler, Bates numarası uygular ve üstveriyi düzenler.',
    steps: [
      { id: 's1', type: 'header-footer', enabled: true, label: 'Sayfa numarası altbilgisi ekle' },
      { id: 's2', type: 'bates', enabled: true, label: 'Hukuki Bates numarası ekle', param: 'SOZ-' },
      { id: 's3', type: 'set-metadata', enabled: true, label: 'Başlık ve dil bilgisini güncelle', param: 'tr-TR' },
    ],
  },
  {
    id: 'print-ready',
    name: 'Baskıya Hazırlık',
    description: 'Açıklamaları ve formları düzleştirir, isteğe bağlı gri tonlamaya çevirir.',
    steps: [
      { id: 'p1', type: 'flatten', enabled: true, label: 'Açıklamaları ve formları düzleştir' },
      { id: 'p2', type: 'grayscale', enabled: false, label: 'Gri tonlamaya dönüştür' },
      { id: 'p3', type: 'header-footer', enabled: true, label: 'Baskı tarihi ve sayfa numarası' },
    ],
  },
  {
    id: 'confidential-archive',
    name: 'Gizli Belge Arşivleme',
    description: 'GİZLİ filigranı uygular, üstveriyi temizler ve PDF çıktısını düzleştirir.',
    steps: [
      { id: 'c1', type: 'watermark', enabled: true, label: 'GİZLİ filigranı ekle', param: 'GİZLİ' },
      { id: 'c2', type: 'sanitize', enabled: true, label: 'Gizli üstveriyi ve yazar bilgisini temizle' },
      { id: 'c3', type: 'flatten', enabled: true, label: 'Güvenli arşiv için düzleştir' },
    ],
  },
];

export function loadTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(KEYS.theme);
    if (val === 'dark' || val === 'light') return val;
    return 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(KEYS.theme, theme);
  } catch {
    // ignore storage quota errors
  }
}

export function loadUserProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return { ...EMPTY_USER_PROFILE };
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      title: typeof parsed.title === 'string' ? parsed.title : '',
      company: typeof parsed.company === 'string' ? parsed.company : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      address: typeof parsed.address === 'string' ? parsed.address : '',
    };
  } catch {
    return { ...EMPTY_USER_PROFILE };
  }
}

export function saveUserProfile(profile: UserProfile): void {
  try {
    localStorage.setItem(KEYS.profile, JSON.stringify(profile));
  } catch {
    // ignore
  }
}

export function loadSavedSignatures(): SavedSignature[] {
  try {
    const raw = localStorage.getItem(KEYS.signatures);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSignatures(signatures: SavedSignature[]): void {
  try {
    localStorage.setItem(KEYS.signatures, JSON.stringify(signatures));
  } catch {
    // ignore
  }
}

export function loadRecentDocs(): RecentDocEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.recents);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRecentDocs(entries: RecentDocEntry[]): void {
  try {
    localStorage.setItem(KEYS.recents, JSON.stringify(entries.slice(0, 12)));
  } catch {
    // ignore
  }
}

export function loadActionPipelines(): ActionPipeline[] {
  try {
    const raw = localStorage.getItem(KEYS.actions);
    if (!raw) return DEFAULT_ACTION_PIPELINES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ACTION_PIPELINES;
  } catch {
    return DEFAULT_ACTION_PIPELINES;
  }
}

export function saveActionPipelines(pipelines: ActionPipeline[]): void {
  try {
    localStorage.setItem(KEYS.actions, JSON.stringify(pipelines));
  } catch {
    // ignore
  }
}

export function loadAppPrefs(): AppPreferences {
  try {
    const raw = localStorage.getItem(KEYS.prefs);
    if (!raw) return { ...DEFAULT_APP_PREFS };
    const parsed = JSON.parse(raw) as Partial<AppPreferences>;
    const status =
      parsed.defaultPdfHandlerStatus === 'granted' || parsed.defaultPdfHandlerStatus === 'dismissed'
        ? parsed.defaultPdfHandlerStatus
        : 'unset';
    return {
      aiEnabled: typeof parsed.aiEnabled === 'boolean' ? parsed.aiEnabled : true,
      spellCheckEnabled: typeof parsed.spellCheckEnabled === 'boolean' ? parsed.spellCheckEnabled : true,
      defaultPdfHandlerStatus: status,
    };
  } catch {
    return { ...DEFAULT_APP_PREFS };
  }
}

export function saveAppPrefs(prefs: AppPreferences): void {
  try {
    localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // ignore
  }
}

/**
 * Triggers a clean file download in browser (ready to swap for Tauri save dialog / Electron ipcRenderer later).
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadBytes(bytes: Uint8Array, filename: string, mime = 'application/pdf'): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  downloadBlob(new Blob([copy], { type: mime }), filename);
}
