import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getOcrLangCode,
  hasCjkText,
  reorderTabsById,
  validateEncryptPassword,
  wrapTextForWidth,
} from './pdfFonts.ts';

describe('pdfFonts pure helpers', () => {
  it('detects CJK text accurately without false positives on Latin/Turkish/Cyrillic', () => {
    assert.equal(hasCjkText('Şirket Çağrısı Iğdır İstanbul'), false);
    assert.equal(hasCjkText('Привет мир, это тест'), false);
    assert.equal(hasCjkText('Résumé café naïve über'), false);
    assert.equal(hasCjkText('你好世界'), true);
    assert.equal(hasCjkText('こんにちは、Folioです'), true);
    assert.equal(hasCjkText('Report 中文'), true);
  });

  it('maps all 9 app languages to valid Tesseract OCR language codes', () => {
    assert.equal(getOcrLangCode('tr'), 'tur');
    assert.equal(getOcrLangCode('en'), 'eng');
    assert.equal(getOcrLangCode('es'), 'spa');
    assert.equal(getOcrLangCode('fr'), 'fra');
    assert.equal(getOcrLangCode('de'), 'deu');
    assert.equal(getOcrLangCode('pt'), 'por');
    assert.equal(getOcrLangCode('ru'), 'rus');
    assert.equal(getOcrLangCode('zh'), 'chi_sim');
    assert.equal(getOcrLangCode('ja'), 'jpn');
  });

  it('validates PDF encryption passwords safely', () => {
    assert.deepEqual(validateEncryptPassword(''), { valid: false, reason: 'empty' });
    assert.deepEqual(validateEncryptPassword('ab'), { valid: false, reason: 'too_short' });
    assert.deepEqual(validateEncryptPassword('a'.repeat(129)), { valid: false, reason: 'too_long' });
    assert.deepEqual(validateEncryptPassword('abc\0def'), { valid: false, reason: 'invalid_char' });
    assert.equal(validateEncryptPassword('Secret123!').valid, true);
  });

  it('reorders tabs cleanly by drag-and-drop id', () => {
    const tabs = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    assert.deepEqual(
      reorderTabsById(tabs, 'a', 'c').map((t) => t.id),
      ['b', 'c', 'a', 'd']
    );
    assert.deepEqual(
      reorderTabsById(tabs, 'd', 'b').map((t) => t.id),
      ['a', 'd', 'b', 'c']
    );
    assert.deepEqual(
      reorderTabsById(tabs, 'missing', 'b').map((t) => t.id),
      ['a', 'b', 'c', 'd']
    );
    assert.deepEqual(
      reorderTabsById(tabs, 'b', 'b').map((t) => t.id),
      ['a', 'b', 'c', 'd']
    );
  });

  it('wraps both Latin and CJK paragraphs to width', () => {
    const monoMeasure = (s: string) => s.length * 10;
    const latin = wrapTextForWidth('one two three four five', 90, monoMeasure);
    assert.deepEqual(latin, ['one two', 'three', 'four five']);

    const cjk = wrapTextForWidth('你好世界测试文本', 30, monoMeasure);
    assert.deepEqual(cjk, ['你好世', '界测试', '文本']);
  });
});
