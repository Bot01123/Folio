import type { SpellIssue, SpellIssueKind } from '../types/pdf';

interface DictRule {
  suggestion: string;
  reason: string;
  kind: SpellIssueKind;
}

const SINGLE_WORD_RULES: Record<string, DictRule> = {
  // Common Turkish spelling & character mistakes
  yanliş: { suggestion: 'yanlış', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  yanlız: { suggestion: 'yalnız', reason: 'Yazım hatası (l-n sırası)', kind: 'spelling' },
  yalnış: { suggestion: 'yanlış', reason: 'Yazım hatası (n-l sırası)', kind: 'spelling' },
  yanlişlık: { suggestion: 'yanlışlık', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  herkez: { suggestion: 'herkes', reason: 'Doğru yazımı "herkes"tir', kind: 'spelling' },
  profosyonel: { suggestion: 'profesyonel', reason: 'TDK yazımı "profesyonel"dir', kind: 'spelling' },
  orjinal: { suggestion: 'orijinal', reason: 'TDK yazımı "orijinal"dir', kind: 'spelling' },
  proğram: { suggestion: 'program', reason: 'Yumuşak g (ğ) kullanılmaz', kind: 'spelling' },
  döküman: { suggestion: 'doküman', reason: 'TDK yazımı "doküman"dır', kind: 'spelling' },
  şarz: { suggestion: 'şarj', reason: 'Doğru yazımı "şarj"dır', kind: 'spelling' },
  süpriz: { suggestion: 'sürpriz', reason: 'Doğru yazımı "sürpriz"dir', kind: 'spelling' },
  seyehat: { suggestion: 'seyahat', reason: 'Doğru yazımı "seyahat"tir', kind: 'spelling' },
  traş: { suggestion: 'tıraş', reason: 'TDK yazımı "tıraş"tır', kind: 'spelling' },
  kıravat: { suggestion: 'kravat', reason: 'TDK yazımı "kravat"tır', kind: 'spelling' },
  kiprik: { suggestion: 'kirpik', reason: 'Doğru yazımı "kirpik"tir', kind: 'spelling' },
  sandiviç: { suggestion: 'sandviç', reason: 'Doğru yazımı "sandviç"tir', kind: 'spelling' },
  espiri: { suggestion: 'espri', reason: 'Doğru yazımı "espri"dir', kind: 'spelling' },
  antreman: { suggestion: 'antrenman', reason: 'Doğru yazımı "antrenman"dır', kind: 'spelling' },
  rasgele: { suggestion: 'rastgele', reason: 'Doğru yazımı "rastgele"dir', kind: 'spelling' },
  taktir: { suggestion: 'takdir', reason: 'TDK yazımı "takdir"dir', kind: 'spelling' },
  egzos: { suggestion: 'egzoz', reason: 'Doğru yazımı "egzoz"dur', kind: 'spelling' },
  şöför: { suggestion: 'şoför', reason: 'TDK yazımı "şoför"dür', kind: 'spelling' },
  soför: { suggestion: 'şoför', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  şofor: { suggestion: 'şoför', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  ahçı: { suggestion: 'aşçı', reason: 'Doğru yazımı "aşçı"dır', kind: 'spelling' },
  muhattap: { suggestion: 'muhatap', reason: 'Tek "t" ile yazılır', kind: 'spelling' },
  insiyatif: { suggestion: 'inisiyatif', reason: 'Doğru yazımı "inisiyatif"tir', kind: 'spelling' },
  entellektüel: { suggestion: 'entelektüel', reason: 'Tek "l" ile yazılır', kind: 'spelling' },
  kollektif: { suggestion: 'kolektif', reason: 'Tek "l" ile yazılır', kind: 'spelling' },
  labaratuvar: { suggestion: 'laboratuvar', reason: 'Doğru yazımı "laboratuvar"dır', kind: 'spelling' },
  matamatik: { suggestion: 'matematik', reason: 'Doğru yazımı "matematik"tir', kind: 'spelling' },
  maydonoz: { suggestion: 'maydanoz', reason: 'Doğru yazımı "maydanoz"dur', kind: 'spelling' },
  vejeteryan: { suggestion: 'vejetaryen', reason: 'Doğru yazımı "vejetaryen"dir', kind: 'spelling' },
  çukulata: { suggestion: 'çikolata', reason: 'Doğru yazımı "çikolata"dır', kind: 'spelling' },
  poğça: { suggestion: 'poğaça', reason: 'Doğru yazımı "poğaça"dır', kind: 'spelling' },
  bilgisiyar: { suggestion: 'bilgisayar', reason: 'Doğru yazımı "bilgisayar"dır', kind: 'spelling' },
  tesekkur: { suggestion: 'teşekkür', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  tesekkür: { suggestion: 'teşekkür', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  teşekür: { suggestion: 'teşekkür', reason: 'Çift "k" ile yazılır', kind: 'spelling' },
  tesekkurler: { suggestion: 'teşekkürler', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  tesekkürler: { suggestion: 'teşekkürler', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  teşekürler: { suggestion: 'teşekkürler', reason: 'Çift "k" ile yazılır', kind: 'spelling' },
  sözlesme: { suggestion: 'sözleşme', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  sozlesme: { suggestion: 'sözleşme', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  sozlesmenin: { suggestion: 'sözleşmenin', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  sozlesmeye: { suggestion: 'sözleşmeye', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  farkli: { suggestion: 'farklı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  guncel: { suggestion: 'güncel', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  onemli: { suggestion: 'önemli', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  calisma: { suggestion: 'çalışma', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  çalisma: { suggestion: 'çalışma', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  calisan: { suggestion: 'çalışan', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  baslik: { suggestion: 'başlık', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  ozet: { suggestion: 'özet', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  sirket: { suggestion: 'şirket', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  kurulus: { suggestion: 'kuruluş', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  yonetim: { suggestion: 'yönetim', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  gorusme: { suggestion: 'görüşme', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  toplanti: { suggestion: 'toplantı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  aciklama: { suggestion: 'açıklama', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  açiklama: { suggestion: 'açıklama', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  yapilacak: { suggestion: 'yapılacak', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  yapılcak: { suggestion: 'yapılacak', reason: 'Eksik harf (a)', kind: 'spelling' },
  duzenleme: { suggestion: 'düzenleme', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  duzeltme: { suggestion: 'düzeltme', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  hazirlama: { suggestion: 'hazırlama', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  ozellikle: { suggestion: 'özellikle', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  dolayisiyla: { suggestion: 'dolayısıyla', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  lutfen: { suggestion: 'lütfen', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  merhba: { suggestion: 'merhaba', reason: 'Eksik harf (a)', kind: 'spelling' },
  yardim: { suggestion: 'yardım', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  yapildi: { suggestion: 'yapıldı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  gonderildi: { suggestion: 'gönderildi', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  gonder: { suggestion: 'gönder', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  numarasi: { suggestion: 'numarası', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  sayfasi: { suggestion: 'sayfası', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  dosyasi: { suggestion: 'dosyası', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  imzali: { suggestion: 'imzalı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  onayli: { suggestion: 'onaylı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  gecerli: { suggestion: 'geçerli', reason: 'Türkçe karakter (ç) eksik', kind: 'spelling' },
  cozum: { suggestion: 'çözüm', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  çozum: { suggestion: 'çözüm', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  hizli: { suggestion: 'hızlı', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  kucuk: { suggestion: 'küçük', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  buyuk: { suggestion: 'büyük', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  kisa: { suggestion: 'kısa', reason: 'Türkçe karakter (ı) eksik', kind: 'spelling' },
  basari: { suggestion: 'başarı', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  basarili: { suggestion: 'başarılı', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  musteri: { suggestion: 'müşteri', reason: 'Türkçe karakterler eksik', kind: 'spelling' },
  müsteri: { suggestion: 'müşteri', reason: 'Türkçe karakter (ş) eksik', kind: 'spelling' },
  odeme: { suggestion: 'ödeme', reason: 'Türkçe karakter (ö) eksik', kind: 'spelling' },
  ucret: { suggestion: 'ücret', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  hakinda: { suggestion: 'hakkında', reason: 'Çift "k" ve "ı" ile yazılır', kind: 'spelling' },
  mudur: { suggestion: 'müdür', reason: 'Türkçe karakter (ü) eksik', kind: 'spelling' },
  ünvan: { suggestion: 'unvan', reason: 'TDK yazımı "unvan"dır', kind: 'spelling' },

  // Joined words that must be written separately in Turkish
  birşey: { suggestion: 'bir şey', reason: '"şey" her zaman ayrı yazılır', kind: 'spacing' },
  herşey: { suggestion: 'her şey', reason: '"şey" her zaman ayrı yazılır', kind: 'spacing' },
  hiçbirşey: { suggestion: 'hiçbir şey', reason: '"şey" her zaman ayrı yazılır', kind: 'spacing' },
  yada: { suggestion: 'ya da', reason: '"ya da" bağlacı ayrı yazılır', kind: 'spacing' },
  bide: { suggestion: 'bir de', reason: 'Doğru yazımı "bir de"dir', kind: 'spacing' },
  değilmi: { suggestion: 'değil mi', reason: 'Soru eki "mi" ayrı yazılır', kind: 'spacing' },
  şöyleki: { suggestion: 'şöyle ki', reason: '"ki" bağlacı ayrı yazılır', kind: 'spacing' },
  öyleki: { suggestion: 'öyle ki', reason: '"ki" bağlacı ayrı yazılır', kind: 'spacing' },
  sağol: { suggestion: 'sağ ol', reason: '"sağ ol" ayrı yazılır', kind: 'spacing' },
  hoşgeldiniz: { suggestion: 'hoş geldiniz', reason: '"hoş geldiniz" ayrı yazılır', kind: 'spacing' },
  hosgeldiniz: { suggestion: 'hoş geldiniz', reason: '"hoş geldiniz" ayrı yazılır', kind: 'spacing' },
  haftasonu: { suggestion: 'hafta sonu', reason: '"hafta sonu" ayrı yazılır', kind: 'spacing' },
  haftaiçi: { suggestion: 'hafta içi', reason: '"hafta içi" ayrı yazılır', kind: 'spacing' },
  farketmek: { suggestion: 'fark etmek', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  farketti: { suggestion: 'fark etti', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  haketmek: { suggestion: 'hak etmek', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  haketti: { suggestion: 'hak etti', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  terketmek: { suggestion: 'terk etmek', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  terketti: { suggestion: 'terk etti', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  arzetmek: { suggestion: 'arz etmek', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },
  arzetti: { suggestion: 'arz etti', reason: 'Yardımcı fiil ayrı yazılır', kind: 'spacing' },

  // Proper nouns missing capitalization or diacritics
  turkce: { suggestion: 'Türkçe', reason: 'Özel isim büyük harfle ve Türkçe karakterle yazılır', kind: 'spelling' },
  turkiye: { suggestion: 'Türkiye', reason: 'Özel isim büyük harfle ve Türkçe karakterle yazılır', kind: 'spelling' },
  istanbul: { suggestion: 'İstanbul', reason: 'Özel isim büyük harfle (İ) yazılır', kind: 'spelling' },
  ankara: { suggestion: 'Ankara', reason: 'Özel isim büyük harfle yazılır', kind: 'spelling' },
  izmir: { suggestion: 'İzmir', reason: 'Özel isim büyük harfle (İ) yazılır', kind: 'spelling' },
};

const MULTI_WORD_RULES: Array<{ pattern: RegExp; suggestion: string; reason: string; kind: SpellIssueKind }> = [
  { pattern: /\bbir çok\b/gi, suggestion: 'birçok', reason: '"birçok" bitişik yazılır', kind: 'spacing' },
  { pattern: /\bbir kaç\b/gi, suggestion: 'birkaç', reason: '"birkaç" bitişik yazılır', kind: 'spacing' },
  { pattern: /\bhiç bir\b/gi, suggestion: 'hiçbir', reason: '"hiçbir" bitişik yazılır', kind: 'spacing' },
  { pattern: /\bher hangi\b/gi, suggestion: 'herhangi', reason: '"herhangi" bitişik yazılır', kind: 'spacing' },
  { pattern: /\bhalbu ki\b/gi, suggestion: 'halbuki', reason: '"halbuki" bitişik yazılır', kind: 'spacing' },
  { pattern: /\boysa ki\b/gi, suggestion: 'oysaki', reason: '"oysaki" bitişik yazılır', kind: 'spacing' },
];

const WORD_REGEX = /[A-Za-zÇĞİÖŞÜçğıöşü]+/g;
const DUPLICATE_WORD_REGEX = /\b([A-Za-zÇĞİÖŞÜçğıöşü]{2,})\s+\1\b/gi;

function matchTurkishCase(original: string, suggestion: string): string {
  // Respect already capitalized proper-noun suggestions like "Türkçe" / "İstanbul"
  const suggestionFirst = suggestion[0];
  if (suggestionFirst && suggestionFirst === suggestionFirst.toLocaleUpperCase('tr-TR') && suggestionFirst !== suggestionFirst.toLocaleLowerCase('tr-TR')) {
    if (original === original.toLocaleUpperCase('tr-TR') && original.length > 1) {
      return suggestion.toLocaleUpperCase('tr-TR');
    }
    return suggestion;
  }

  if (original === original.toLocaleUpperCase('tr-TR') && original.length > 1) {
    return suggestion.toLocaleUpperCase('tr-TR');
  }
  const origFirst = original[0];
  if (origFirst && origFirst === origFirst.toLocaleUpperCase('tr-TR') && origFirst !== origFirst.toLocaleLowerCase('tr-TR')) {
    return suggestion[0].toLocaleUpperCase('tr-TR') + suggestion.slice(1);
  }
  return suggestion;
}

function overlaps(start: number, end: number, existing: SpellIssue[]): boolean {
  return existing.some((item) => start < item.end && end > item.start);
}

export function findSpellIssues(text: string): SpellIssue[] {
  if (!text) return [];
  const issues: SpellIssue[] = [];

  // 1. Multi-word spacing rules
  for (const rule of MULTI_WORD_RULES) {
    rule.pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.pattern.exec(text)) !== null) {
      const wrong = match[0];
      const start = match.index;
      const end = start + wrong.length;
      if (overlaps(start, end, issues)) continue;
      issues.push({
        id: `local-mw-${start}-${end}`,
        start,
        end,
        wrong,
        suggestion: matchTurkishCase(wrong, rule.suggestion),
        reason: rule.reason,
        kind: rule.kind,
        source: 'local',
      });
    }
  }

  // 2. Single-word dictionary checks
  WORD_REGEX.lastIndex = 0;
  let wordMatch: RegExpExecArray | null;
  while ((wordMatch = WORD_REGEX.exec(text)) !== null) {
    const wrong = wordMatch[0];
    const start = wordMatch.index;
    const end = start + wrong.length;
    if (overlaps(start, end, issues)) continue;
    const lower = wrong.toLocaleLowerCase('tr-TR');
    const rule = SINGLE_WORD_RULES[lower];
    if (!rule) continue;
    const suggestion = matchTurkishCase(wrong, rule.suggestion);
    if (suggestion === wrong) continue;
    issues.push({
      id: `local-w-${start}-${end}`,
      start,
      end,
      wrong,
      suggestion,
      reason: rule.reason,
      kind: rule.kind,
      source: 'local',
    });
  }

  // 3. Consecutive duplicate words (e.g. "ve ve")
  DUPLICATE_WORD_REGEX.lastIndex = 0;
  let dupMatch: RegExpExecArray | null;
  while ((dupMatch = DUPLICATE_WORD_REGEX.exec(text)) !== null) {
    const wrong = dupMatch[0];
    const firstWord = dupMatch[1];
    const start = dupMatch.index;
    const end = start + wrong.length;
    if (overlaps(start, end, issues)) continue;
    issues.push({
      id: `local-dup-${start}-${end}`,
      start,
      end,
      wrong,
      suggestion: firstWord,
      reason: 'Yinelenen kelime',
      kind: 'duplicate',
      source: 'local',
    });
  }

  issues.sort((a, b) => a.start - b.start);
  return issues;
}

export function resolveAiIssuesToSpans(
  text: string,
  aiIssues: Array<{ wrong: string; suggestion: string; reason: string; kind?: string }>,
  existing: SpellIssue[] = [],
): SpellIssue[] {
  const merged = [...existing];
  const cursorMap = new Map<string, number>();

  for (let i = 0; i < aiIssues.length; i++) {
    const item = aiIssues[i];
    if (!item.wrong || !item.suggestion || item.wrong === item.suggestion) continue;
    const fromIndex = cursorMap.get(item.wrong) ?? 0;
    const idx = text.indexOf(item.wrong, fromIndex);
    if (idx === -1) continue;
    cursorMap.set(item.wrong, idx + item.wrong.length);
    const start = idx;
    const end = idx + item.wrong.length;
    if (overlaps(start, end, merged)) continue;

    const kind: SpellIssueKind =
      item.kind === 'spacing' || item.kind === 'grammar' || item.kind === 'punctuation'
        ? item.kind
        : 'spelling';

    merged.push({
      id: `ai-${i}-${start}-${end}`,
      start,
      end,
      wrong: item.wrong,
      suggestion: item.suggestion,
      reason: item.reason,
      kind,
      source: 'ai',
    });
  }

  merged.sort((a, b) => a.start - b.start);
  return merged;
}

export function applySpellFix(text: string, issue: SpellIssue): string {
  if (issue.start < 0 || issue.end > text.length || issue.start > issue.end) return text;
  if (text.slice(issue.start, issue.end) !== issue.wrong) {
    const fallbackIdx = text.indexOf(issue.wrong);
    if (fallbackIdx === -1) return text;
    return text.slice(0, fallbackIdx) + issue.suggestion + text.slice(fallbackIdx + issue.wrong.length);
  }
  return text.slice(0, issue.start) + issue.suggestion + text.slice(issue.end);
}

export function applyAllSpellFixes(text: string, issues: SpellIssue[]): string {
  if (!issues.length) return text;
  const sortedDesc = [...issues].sort((a, b) => b.start - a.start);
  let next = text;
  for (const issue of sortedDesc) {
    if (issue.start >= 0 && issue.end <= next.length && next.slice(issue.start, issue.end) === issue.wrong) {
      next = next.slice(0, issue.start) + issue.suggestion + next.slice(issue.end);
    }
  }
  return next;
}

export interface TextHighlightSegment {
  text: string;
  issue?: SpellIssue;
}

export function splitTextWithHighlights(text: string, issues: SpellIssue[]): TextHighlightSegment[] {
  if (!text) return [];
  if (!issues.length) return [{ text }];

  const sorted = [...issues].sort((a, b) => a.start - b.start);
  const segments: TextHighlightSegment[] = [];
  let cursor = 0;

  for (const issue of sorted) {
    if (issue.start < cursor || issue.end > text.length) continue;
    if (issue.start > cursor) {
      segments.push({ text: text.slice(cursor, issue.start) });
    }
    segments.push({ text: text.slice(issue.start, issue.end), issue });
    cursor = issue.end;
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }
  return segments;
}
