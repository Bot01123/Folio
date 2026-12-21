import type {
  BatesConfig,
  DiffLine,
  DocumentBookmark,
  DocumentMetadata,
  FormField,
  HeaderFooterConfig,
  HistorySnapshot,
  PageInfo,
  PdfAnnotation,
  PreflightIssue,
} from '../types/pdf';

export const MIN_ZOOM = 0.4;
export const MAX_ZOOM = 3.0;
export const MM_TO_PT = 2.83464567;
export const PT_TO_MM = 0.35277778;

export function clampZoom(zoom: number): number {
  return Math.round(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom)) * 100) / 100;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function formatDateTr(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

/**
 * Parses human page range expressions such as "1-3, 5, 7-9" into sorted, unique 0-based page indices.
 * Empty input selects all pages.
 */
export function parsePageRange(input: string, pageCount: number): number[] {
  if (pageCount <= 0) return [];
  const trimmed = input.trim();
  if (!trimmed) {
    return Array.from({ length: pageCount }, (_, i) => i);
  }

  const indices = new Set<number>();
  const parts = trimmed.split(/[,;\s]+/).filter(Boolean);

  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*-\s*(\d+)$/);
    if (rangeMatch) {
      let start = parseInt(rangeMatch[1], 10);
      let end = parseInt(rangeMatch[2], 10);
      if (start > end) [start, end] = [end, start];
      for (let p = start; p <= end; p++) {
        if (p >= 1 && p <= pageCount) indices.add(p - 1);
      }
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= pageCount) indices.add(p - 1);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export function formatBatesNumber(config: BatesConfig, pageOffset: number): string {
  const num = config.startNumber + pageOffset;
  const digits = Math.max(1, Math.min(12, Math.floor(config.digits || 6)));
  const padded = String(Math.max(0, num)).padStart(digits, '0');
  return `${config.prefix || ''}${padded}${config.suffix || ''}`;
}

export function replaceDynamicTokens(
  template: string,
  context: { page: number; total: number; fileName: string; dateStr?: string }
): string {
  const dateVal =
    context.dateStr ??
    new Date().toLocaleDateString('tr-TR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  return template
    .replaceAll('{sayfa}', String(context.page))
    .replaceAll('{toplam}', String(context.total))
    .replaceAll('{dosya}', context.fileName)
    .replaceAll('{tarih}', dateVal);
}

/**
 * Converts normalized top-left rectangle coordinates (0..1) into PDF bottom-left point coordinates.
 */
export function normalizedRectToPdfBox(
  rect: { x: number; y: number; width: number; height: number },
  pageWidthPt: number,
  pageHeightPt: number
): { x: number; y: number; width: number; height: number } {
  const width = Math.max(0, rect.width) * pageWidthPt;
  const height = Math.max(0, rect.height) * pageHeightPt;
  const x = rect.x * pageWidthPt;
  const y = pageHeightPt - (rect.y + Math.max(0, rect.height)) * pageHeightPt;
  return { x, y, width, height };
}

/**
 * Computes physical distance between two normalized points on a PDF page.
 */
export function computeMeasurement(
  p1: { x: number; y: number },
  p2: { x: number; y: number },
  pageWidthPt: number,
  pageHeightPt: number,
  unit: 'mm' | 'cm' | 'in' | 'pt' = 'mm',
  scaleFactor = 1
): { distancePt: number; display: string } {
  const dx = (p2.x - p1.x) * pageWidthPt;
  const dy = (p2.y - p1.y) * pageHeightPt;
  const distancePt = Math.hypot(dx, dy) * scaleFactor;
  let value = distancePt;
  if (unit === 'mm') value = distancePt * PT_TO_MM;
  else if (unit === 'cm') value = (distancePt * PT_TO_MM) / 10;
  else if (unit === 'in') value = distancePt / 72;
  return {
    distancePt,
    display: `${value.toFixed(unit === 'pt' ? 0 : 1)} ${unit}`,
  };
}

/**
 * Transliterates non-WinAnsi Turkish letters only when a raw WinAnsi font stream is mandatory
 * (e.g. invisible PDF text layer or AcroForm field internal fallback).
 */
export function toWinAnsiSafe(text: string): string {
  return text
    .replaceAll('ğ', 'g')
    .replaceAll('Ğ', 'G')
    .replaceAll('ı', 'i')
    .replaceAll('İ', 'I')
    .replaceAll('ş', 's')
    .replaceAll('Ş', 'S')
    .replaceAll('₺', 'TL')
    .replaceAll('—', '-')
    .replaceAll('–', '-')
    .replaceAll('“', '"')
    .replaceAll('”', '"')
    .replaceAll('‘', "'")
    .replaceAll('’', "'")
    .replaceAll('…', '...')
    .replace(/[^\x20-\x7E\xA0-\xFF\n\r\t]/g, '');
}

export function normalizeForSearch(text: string): string {
  return text
    .toLocaleLowerCase('tr-TR')
    .replaceAll('ğ', 'g')
    .replaceAll('ı', 'i')
    .replaceAll('ş', 's')
    .replaceAll('ö', 'o')
    .replaceAll('ü', 'u')
    .replaceAll('ç', 'c');
}

export function computeHexRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0.1, g: 0.1, b: 0.1 };
  return {
    r: ((num >> 16) & 255) / 255,
    g: ((num >> 8) & 255) / 255,
    b: (num & 255) / 255,
  };
}

/**
 * Simple LCS-based line diff used by the Compare PDF view.
 */
export function diffTextLines(leftText: string, rightText: string): DiffLine[] {
  const left = leftText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const right = rightText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const m = left.length;
  const n = right.length;
  // Cap DP table for very large docs
  if (m * n > 200000) {
    const out: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    for (let i = 0; i < maxLen; i++) {
      if (i < m && i < n && left[i] === right[i]) {
        out.push({ type: 'same', text: left[i], leftLine: i + 1, rightLine: i + 1 });
      } else {
        if (i < m) out.push({ type: 'removed', text: left[i], leftLine: i + 1 });
        if (i < n) out.push({ type: 'added', text: right[i], rightLine: i + 1 });
      }
    }
    return out;
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (left[i] === right[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const result: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (left[i] === right[j]) {
      result.push({ type: 'same', text: left[i], leftLine: i + 1, rightLine: j + 1 });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      result.push({ type: 'removed', text: left[i], leftLine: i + 1 });
      i++;
    } else {
      result.push({ type: 'added', text: right[j], rightLine: j + 1 });
      j++;
    }
  }
  while (i < m) {
    result.push({ type: 'removed', text: left[i], leftLine: i + 1 });
    i++;
  }
  while (j < n) {
    result.push({ type: 'added', text: right[j], rightLine: j + 1 });
    j++;
  }
  return result;
}

export function computeCompressionSavings(
  originalBytes: number,
  compressedBytes: number
): { deltaBytes: number; percentSaved: number } {
  const deltaBytes = Math.max(0, originalBytes - compressedBytes);
  const percentSaved =
    originalBytes > 0 ? Math.round(((originalBytes - compressedBytes) / originalBytes) * 100) : 0;
  return { deltaBytes, percentSaved };
}

export function evaluateAccessibilityAndPreflight(params: {
  metadata: DocumentMetadata;
  pages: PageInfo[];
  bookmarks: DocumentBookmark[];
  annotations: PdfAnnotation[];
  formFields: FormField[];
}): PreflightIssue[] {
  const issues: PreflightIssue[] = [];
  const { metadata, pages, bookmarks, annotations, formFields } = params;

  if (!metadata.title?.trim()) {
    issues.push({
      id: 'meta-title',
      severity: 'error',
      category: 'Erişilebilirlik',
      title: 'Belge başlığı eksik',
      detail: 'Ekran okuyucular ve arama dizinleri için belge başlığı tanımlanmalı.',
      fixAction: 'metadata',
    });
  } else {
    issues.push({
      id: 'meta-title-ok',
      severity: 'ok',
      category: 'Erişilebilirlik',
      title: 'Belge başlığı tanımlı',
      detail: `"${metadata.title}"`,
    });
  }

  if (!metadata.language?.trim()) {
    issues.push({
      id: 'meta-lang',
      severity: 'warning',
      category: 'Erişilebilirlik',
      title: 'Belge dili belirtilmemiş',
      detail: 'Sesli okuma motoru için dil kodu (örn. tr-TR) önerilir.',
      fixAction: 'metadata',
    });
  }

  if (!metadata.author?.trim()) {
    issues.push({
      id: 'meta-author',
      severity: 'warning',
      category: 'Üstveri',
      title: 'Yazar bilgisi boş',
      detail: 'Kurumsal arşivleme için yazar alanı doldurulabilir.',
      fixAction: 'metadata',
    });
  }

  const pagesWithoutText = pages.filter((p) => p.text.trim().length < 5);
  if (pagesWithoutText.length > 0) {
    issues.push({
      id: 'ocr-missing',
      severity: 'warning',
      category: 'Metin Katmanı',
      title: `${pagesWithoutText.length} sayfada aranabilir metin düşük`,
      detail: `Sayfalar: ${pagesWithoutText.map((p) => p.index + 1).join(', ')}. Tara & İyileştir aracını kullanabilirsiniz.`,
    });
  } else if (pages.length > 0) {
    issues.push({
      id: 'ocr-ok',
      severity: 'ok',
      category: 'Metin Katmanı',
      title: 'Tüm sayfalarda metin katmanı mevcut',
      detail: `${pages.length} sayfanın tamamı aranabilir durumda.`,
    });
  }

  if (pages.length >= 2 && bookmarks.length === 0) {
    issues.push({
      id: 'bookmarks-missing',
      severity: 'warning',
      category: 'Gezinme',
      title: 'Yer imi (içindekiler) yok',
      detail: 'Çok sayfalı belgelerde hızlı erişim için yer imleri eklenmesi önerilir.',
      fixAction: 'bookmarks',
    });
  }

  if (pages.length > 1) {
    const first = pages[0];
    const mixed = pages.some(
      (p) => Math.abs(p.widthPt - first.widthPt) > 4 || Math.abs(p.heightPt - first.heightPt) > 4
    );
    if (mixed) {
      issues.push({
        id: 'mixed-size',
        severity: 'warning',
        category: 'Baskı Üretimi',
        title: 'Karışık sayfa boyutları tespit edildi',
        detail: 'Baskı öncesi ölçekleme ve kırpma ayarlarını kontrol edin.',
      });
    } else {
      issues.push({
        id: 'size-ok',
        severity: 'ok',
        category: 'Baskı Üretimi',
        title: 'Sayfa boyutları tutarlı',
        detail: `${Math.round(first.widthPt * PT_TO_MM)} × ${Math.round(first.heightPt * PT_TO_MM)} mm`,
      });
    }
  }

  const pendingRedactions = annotations.filter((a) => a.kind === 'redact' && !a.redactionApplied);
  if (pendingRedactions.length > 0) {
    issues.push({
      id: 'pending-redact',
      severity: 'error',
      category: 'Güvenlik',
      title: `${pendingRedactions.length} uygulanmamış sansür işareti`,
      detail: 'Belgeyi paylaşmadan önce Sansürleri Uygula işlemini tamamlayın.',
    });
  }

  if (annotations.length > 0 || formFields.length > 0) {
    issues.push({
      id: 'live-objects',
      severity: 'warning',
      category: 'Baskı Üretimi',
      title: `${annotations.length} açıklama · ${formFields.length} form alanı mevcut`,
      detail: 'Matbaa baskısı veya değiştirilemez arşiv için Düzleştir (Flatten) önerilir.',
      fixAction: 'flatten',
    });
  }

  return issues;
}

export function reorderArray<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= items.length || toIndex >= items.length) {
    return items.slice();
  }
  const copy = items.slice();
  const [moved] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, moved);
  return copy;
}

export function createHistoryState(initial: HistorySnapshot) {
  return {
    past: [] as HistorySnapshot[],
    present: initial,
    future: [] as HistorySnapshot[],
  };
}

export function pushHistory(
  state: ReturnType<typeof createHistoryState>,
  next: HistorySnapshot,
  limit = 40
) {
  const past = [...state.past, state.present].slice(-limit);
  return { past, present: next, future: [] as HistorySnapshot[] };
}

export function undoHistory(state: ReturnType<typeof createHistoryState>) {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoHistory(state: ReturnType<typeof createHistoryState>) {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present],
    present: next,
    future: state.future.slice(1),
  };
}

export function defaultHeaderFooter(): HeaderFooterConfig {
  return {
    enabled: false,
    headerLeft: '{dosya}',
    headerCenter: '',
    headerRight: '{tarih}',
    footerLeft: '',
    footerCenter: 'Sayfa {sayfa} / {toplam}',
    footerRight: '',
    fontSize: 9,
    color: '#525866',
    marginPt: 26,
    pageRange: '',
  };
}
