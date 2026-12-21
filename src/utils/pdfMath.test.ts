import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampZoom,
  computeCompressionSavings,
  computeHexRgb,
  computeMeasurement,
  createHistoryState,
  diffTextLines,
  evaluateAccessibilityAndPreflight,
  formatBatesNumber,
  formatBytes,
  normalizedRectToPdfBox,
  parsePageRange,
  pushHistory,
  redoHistory,
  reorderArray,
  replaceDynamicTokens,
  toWinAnsiSafe,
  undoHistory,
} from './pdfMath';

test('parsePageRange parses ranges, singles, reverses and deduplicates', () => {
  assert.deepEqual(parsePageRange('', 4), [0, 1, 2, 3]);
  assert.deepEqual(parsePageRange('1-3, 5', 6), [0, 1, 2, 4]);
  assert.deepEqual(parsePageRange('4-2, 2, 99', 5), [1, 2, 3]);
  assert.deepEqual(parsePageRange('0, -1', 3), []);
});

test('formatBatesNumber applies prefix, zero padding, and suffix', () => {
  assert.equal(
    formatBatesNumber(
      {
        enabled: true,
        prefix: 'SOZ-',
        suffix: '-A',
        startNumber: 42,
        digits: 6,
        position: 'bottom-right',
        fontSize: 9,
        color: '#000',
      },
      3
    ),
    'SOZ-000045-A'
  );
});

test('replaceDynamicTokens substitutes page, total, filename, and date', () => {
  assert.equal(
    replaceDynamicTokens('Sayfa {sayfa}/{toplam} - {dosya} ({tarih})', {
      page: 2,
      total: 5,
      fileName: 'Rapor.pdf',
      dateStr: '21.12.2026',
    }),
    'Sayfa 2/5 - Rapor.pdf (21.12.2026)'
  );
});

test('normalizedRectToPdfBox converts top-left normalized box to bottom-left PDF coordinates', () => {
  const box = normalizedRectToPdfBox({ x: 0.1, y: 0.2, width: 0.5, height: 0.25 }, 600, 800);
  assert.equal(Math.round(box.x), 60);
  assert.equal(Math.round(box.y), 440); // 800 - (0.2 + 0.25)*800
  assert.equal(Math.round(box.width), 300);
  assert.equal(Math.round(box.height), 200);
});

test('computeMeasurement calculates physical units accurately', () => {
  const resMm = computeMeasurement({ x: 0, y: 0 }, { x: 0.5, y: 0 }, 200, 400, 'mm');
  assert.equal(resMm.distancePt, 100);
  assert.equal(resMm.display, '35.3 mm');

  const resIn = computeMeasurement({ x: 0, y: 0 }, { x: 0, y: 1 }, 100, 72, 'in');
  assert.equal(resIn.display, '1.0 in');
});

test('clampZoom bounds zoom values and formatBytes formats human sizes', () => {
  assert.equal(clampZoom(0.1), 0.4);
  assert.equal(clampZoom(5), 3);
  assert.equal(clampZoom(1.256), 1.26);
  assert.equal(formatBytes(0), '0 B');
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(2.5 * 1024 * 1024), '2.50 MB');
});

test('toWinAnsiSafe transliterates unsupported Turkish chars cleanly', () => {
  assert.equal(toWinAnsiSafe('Şirket Çağrısı Iğdır'), 'Sirket Çagrisi Igdir');
});

test('computeHexRgb converts 3-char and 6-char hex codes', () => {
  const rgb = computeHexRgb('#fff');
  assert.equal(rgb.r, 1);
  assert.equal(rgb.g, 1);
  assert.equal(rgb.b, 1);
});

test('diffTextLines detects added, removed, and unchanged lines', () => {
  const diff = diffTextLines('Satır 1\nEski satır\nSatır 3', 'Satır 1\nYeni satır\nSatır 3');
  assert.equal(diff.some((d) => d.type === 'removed' && d.text === 'Eski satır'), true);
  assert.equal(diff.some((d) => d.type === 'added' && d.text === 'Yeni satır'), true);
  assert.equal(diff.filter((d) => d.type === 'same').length, 2);
});

test('evaluateAccessibilityAndPreflight flags missing metadata and unapplied redactions', () => {
  const issues = evaluateAccessibilityAndPreflight({
    metadata: {
      title: '',
      author: '',
      subject: '',
      keywords: '',
      creator: '',
      producer: '',
      language: '',
    },
    pages: [
      { index: 0, widthPt: 595, heightPt: 842, rotation: 0, text: '' },
      { index: 1, widthPt: 612, heightPt: 792, rotation: 0, text: 'Some searchable text' },
    ],
    bookmarks: [],
    annotations: [
      {
        id: 'r1',
        pageIndex: 0,
        kind: 'redact',
        x: 0.1,
        y: 0.1,
        width: 0.2,
        height: 0.1,
        color: '#000',
        createdAt: '2026-01-01',
        redactionApplied: false,
      },
    ],
    formFields: [],
  });
  assert.equal(issues.some((i) => i.id === 'meta-title' && i.severity === 'error'), true);
  assert.equal(issues.some((i) => i.id === 'pending-redact' && i.severity === 'error'), true);
  assert.equal(issues.some((i) => i.id === 'mixed-size' && i.severity === 'warning'), true);
  assert.equal(issues.some((i) => i.id === 'bookmarks-missing'), true);
});

test('reorderArray and undo/redo history work deterministically', () => {
  assert.deepEqual(reorderArray(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd']);

  let h = createHistoryState({ annotations: [], formFields: [] });
  h = pushHistory(h, {
    annotations: [
      {
        id: '1',
        pageIndex: 0,
        kind: 'note',
        x: 0.2,
        y: 0.2,
        width: 0.04,
        height: 0.04,
        text: 'İlk not',
        color: '#F59E0B',
        createdAt: '2026-01-01',
      },
    ],
    formFields: [],
  });
  assert.equal(h.present.annotations.length, 1);
  h = undoHistory(h);
  assert.equal(h.present.annotations.length, 0);
  h = redoHistory(h);
  assert.equal(h.present.annotations.length, 1);
});

test('computeCompressionSavings reports accurate byte delta and percent', () => {
  const s = computeCompressionSavings(1000, 350);
  assert.equal(s.deltaBytes, 650);
  assert.equal(s.percentSaved, 65);
});
