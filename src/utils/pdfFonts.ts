import fontkit from '@pdf-lib/fontkit';
import type { PDFDocument, PDFFont } from 'pdf-lib';
import type { AppLanguage } from '../types/pdf';

let regularFontCache: Uint8Array | null = null;
let boldFontCache: Uint8Array | null = null;

/**
 * Detects CJK (Chinese, Japanese, Korean) or fullwidth characters that are not
 * covered by DejaVu Sans and should be rendered via system canvas glyphs.
 */
export function hasCjkText(text: string): boolean {
  return /[\u2E80-\u2FFF\u3000-\u303F\u3040-\u309F\u30A0-\u30FF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF\uFF00-\uFFEF]/.test(
    text
  );
}

/**
 * Maps app UI language codes to Tesseract.js OCR language packs.
 */
export function getOcrLangCode(lang: AppLanguage): string {
  switch (lang) {
    case 'tr':
      return 'tur';
    case 'en':
      return 'eng';
    case 'es':
      return 'spa';
    case 'fr':
      return 'fra';
    case 'de':
      return 'deu';
    case 'pt':
      return 'por';
    case 'ru':
      return 'rus';
    case 'zh':
      return 'chi_sim';
    case 'ja':
      return 'jpn';
    default:
      return 'eng';
  }
}

/**
 * Validates user-supplied PDF encryption passwords on client & mirrors server checks.
 */
export function validateEncryptPassword(password: string): { valid: boolean; reason?: string } {
  if (typeof password !== 'string' || password.trim().length === 0) {
    return { valid: false, reason: 'empty' };
  }
  if (password.length < 3) {
    return { valid: false, reason: 'too_short' };
  }
  if (password.length > 128) {
    return { valid: false, reason: 'too_long' };
  }
  if (password.includes('\0')) {
    return { valid: false, reason: 'invalid_char' };
  }
  return { valid: true };
}

/**
 * Reorders an array of items identified by `id` when dragging `fromId` onto `toId`.
 */
export function reorderTabsById<T extends { id: string }>(
  items: T[],
  fromId: string,
  toId: string
): T[] {
  if (!fromId || !toId || fromId === toId) return items.slice();
  const fromIdx = items.findIndex((i) => i.id === fromId);
  const toIdx = items.findIndex((i) => i.id === toId);
  if (fromIdx === -1 || toIdx === -1) return items.slice();
  const copy = items.slice();
  const [moved] = copy.splice(fromIdx, 1);
  copy.splice(toIdx, 0, moved);
  return copy;
}

/**
 * Wraps plain text lines cleanly for canvas rendering, handling both space-delimited
 * Latin/Cyrillic text and character-by-character wrapping for CJK scripts.
 */
export function wrapTextForWidth(
  text: string,
  maxWidth: number,
  measureWidth: (sample: string) => number
): string[] {
  const result: string[] = [];
  const rawParagraphs = text.split('\n');

  for (const para of rawParagraphs) {
    if (!para.trim()) {
      result.push('');
      continue;
    }

    if (hasCjkText(para)) {
      let line = '';
      for (const ch of para) {
        const next = line + ch;
        if (measureWidth(next) > maxWidth && line) {
          result.push(line);
          line = ch;
        } else {
          line = next;
        }
      }
      if (line) result.push(line);
    } else {
      const words = para.split(' ');
      let line = '';
      for (const word of words) {
        const candidate = line ? `${line} ${word}` : word;
        if (measureWidth(candidate) > maxWidth && line) {
          result.push(line);
          line = word;
        } else {
          line = candidate;
        }
      }
      if (line) result.push(line);
    }
  }

  return result.length > 0 ? result : [''];
}

async function fetchFontBytes(url: string): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Font fetch failed: ${url} (${res.status})`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

export interface EmbeddedUnicodeFonts {
  regular: PDFFont;
  bold: PDFFont;
  isUnicode: true;
}

/**
 * Registers fontkit on a pdf-lib PDFDocument and embeds DejaVu Sans (Regular & Bold),
 * covering Latin, Turkish (ğ, Ğ, ı, İ, ş, Ş), Spanish, French, German, Portuguese,
 * and Russian (Cyrillic) glyphs with full fidelity.
 */
export async function loadUnicodeFonts(
  pdfDoc: PDFDocument
): Promise<EmbeddedUnicodeFonts | null> {
  try {
    pdfDoc.registerFontkit(fontkit);
    if (!regularFontCache) {
      regularFontCache = await fetchFontBytes('/fonts/DejaVuSans.ttf');
    }
    if (!boldFontCache) {
      boldFontCache = await fetchFontBytes('/fonts/DejaVuSans-Bold.ttf');
    }
    const [regular, bold] = await Promise.all([
      pdfDoc.embedFont(regularFontCache, { subset: true }),
      pdfDoc.embedFont(boldFontCache, { subset: true }),
    ]);
    return { regular, bold, isUnicode: true };
  } catch (err) {
    console.warn('[Folio Fonts] Unicode TTF embed fallback:', err);
    return null;
  }
}
