import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyAllSpellFixes,
  applySpellFix,
  findSpellIssues,
  resolveAiIssuesToSpans,
  splitTextWithHighlights,
} from './spellCheck';

test('findSpellIssues detects Turkish typos and spacing errors with exact offsets', () => {
  const text = 'Bu yanliş birşey oldu ve ve tesekkur ederim.';
  const issues = findSpellIssues(text);
  assert.equal(issues.length, 4);
  assert.equal(issues[0].wrong, 'yanliş');
  assert.equal(issues[0].suggestion, 'yanlış');
  assert.equal(text.slice(issues[0].start, issues[0].end), 'yanliş');
  assert.equal(issues[1].wrong, 'birşey');
  assert.equal(issues[1].suggestion, 'bir şey');
  assert.equal(issues[2].wrong, 've ve');
  assert.equal(issues[2].suggestion, 've');
  assert.equal(issues[3].wrong, 'tesekkur');
  assert.equal(issues[3].suggestion, 'teşekkür');
});

test('findSpellIssues preserves Turkish uppercase and title case', () => {
  const text = 'Yanliş HERŞEY turkiye istanbul';
  const issues = findSpellIssues(text);
  assert.deepEqual(
    issues.map((i) => i.suggestion),
    ['Yanlış', 'HER ŞEY', 'Türkiye', 'İstanbul'],
  );
});

test('findSpellIssues detects multi-word joined errors without false overlap', () => {
  const text = 'Bir çok kişi hiç bir zaman her hangi bir sorun yaşamadı.';
  const issues = findSpellIssues(text);
  assert.deepEqual(
    issues.map((i) => ({ wrong: i.wrong, suggestion: i.suggestion })),
    [
      { wrong: 'Bir çok', suggestion: 'Birçok' },
      { wrong: 'hiç bir', suggestion: 'hiçbir' },
      { wrong: 'her hangi', suggestion: 'herhangi' },
    ],
  );
});

test('applySpellFix and applyAllSpellFixes fix without index drift', () => {
  const text = 'Birşey söylemek istiyorum, yanliş yazdım yada unuttum.';
  const issues = findSpellIssues(text);
  assert.equal(
    applySpellFix(text, issues[0]),
    'Bir şey söylemek istiyorum, yanliş yazdım yada unuttum.',
  );
  assert.equal(
    applyAllSpellFixes(text, issues),
    'Bir şey söylemek istiyorum, yanlış yazdım ya da unuttum.',
  );
});

test('splitTextWithHighlights round-trips original text identically', () => {
  const text = 'Merhaba, bu bir yanliş ve birşey denemesi.';
  const issues = findSpellIssues(text);
  const segments = splitTextWithHighlights(text, issues);
  assert.equal(segments.map((s) => s.text).join(''), text);
  assert.equal(segments.filter((s) => s.issue).length, 2);
});

test('resolveAiIssuesToSpans maps AI findings without overlapping local spans', () => {
  const text = 'Bu yanliş bir metn oldu.';
  const local = findSpellIssues(text);
  const merged = resolveAiIssuesToSpans(
    text,
    [
      { wrong: 'yanliş', suggestion: 'yanlış', reason: 'dup', kind: 'spelling' },
      { wrong: 'metn', suggestion: 'metin', reason: 'Eksik harf', kind: 'spelling' },
    ],
    local,
  );
  assert.equal(merged.length, 2);
  assert.equal(merged[0].source, 'local');
  assert.equal(merged[1].wrong, 'metn');
  assert.equal(merged[1].source, 'ai');
  assert.equal(applyAllSpellFixes(text, merged), 'Bu yanlış bir metin oldu.');
});
