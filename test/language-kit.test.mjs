import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import i18next from 'i18next';

import { LANGUAGES, matchLanguage, pickDeviceLanguage, searchLanguages } from '../language-kit/config.ts';
import { checkTranslations } from '../language-kit/scripts/check-translations.mjs';

const LOCALES = fileURLToPath(new URL('../language-kit/locales', import.meta.url));
const load = (ns, code) => JSON.parse(readFileSync(path.join(LOCALES, ns, `${code}.json`), 'utf8'));
const codes = LANGUAGES.map((l) => l.code);

const NativePluralRules = Intl.PluralRules; // Kept for comparison: plurals.ts replaces the global one
const { PluralRules } = await import('../language-kit/plurals.ts');

test('20 languages, with only Arabic and Urdu RTL', () => {
  assert.equal(new Set(codes).size, 20);
  assert.deepEqual(LANGUAGES.filter((l) => l.rtl).map((l) => l.code), ['ur', 'ar']);
});

test('device language is matched, otherwise English', () => {
  assert.equal(pickDeviceLanguage(['ta-IN']), 'ta');
  assert.equal(pickDeviceLanguage(['pt-PT']), 'pt-BR');
  assert.equal(pickDeviceLanguage(['zh-Hans-CN']), 'zh-CN');
  assert.equal(pickDeviceLanguage(['in-ID']), 'id');
  assert.equal(pickDeviceLanguage(['sv-SE', 'de-AT']), 'de');
  assert.equal(pickDeviceLanguage(['sv-SE']), 'en');
  assert.equal(pickDeviceLanguage([]), 'en');
  assert.equal(matchLanguage(''), null);
});

test('search finds native names, English names and unaccented text', () => {
  const find = (q) => searchLanguages(q).map((l) => l.code);
  assert.deepEqual(find('தமி'), ['ta']);
  assert.deepEqual(find('GERMAN'), ['de']);
  assert.deepEqual(find('espanol'), ['es']);
  assert.deepEqual(find('turkce'), ['tr']);
  assert.equal(find('  ').length, 20);
  assert.deepEqual(find('klingon'), []);
});

test('every translation file is complete', () => {
  assert.deepEqual(checkTranslations(LOCALES), []);
});

test('the checker catches each kind of mistake', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'locales-'));
  try {
    cpSync(LOCALES, dir, { recursive: true });
    const edit = (code, change) => {
      const data = load('common', code);
      change(data);
      writeFileSync(path.join(dir, 'common', `${code}.json`), JSON.stringify(data));
    };
    edit('de', (d) => delete d.action.ok);
    edit('fr', (d) => (d.action.bogus = 'x'));
    edit('it', (d) => (d.action.ok = ' '));
    edit('es', (d) => (d.settings.version = 'Versión {{ver}}'));
    edit('ru', (d) => delete d.count.items_few);
    edit('ja', (d) => (d.count.items_one = '{{count, number}}件'));
    rmSync(path.join(dir, 'app', 'ko.json'));
    const found = checkTranslations(dir).join('\n');
    for (const text of [
      'common/de: action.ok is missing',
      'common/fr: action.bogus is an extra key',
      'common/it: action.ok is empty',
      'common/es: settings.version has changed placeholders',
      'common/ru: count.items_few is missing',
      'common/ja: count.items_one is an extra key',
      'app/ko: file is missing',
    ]) assert.ok(found.includes(text), `not reported: ${text}`);
    assert.equal(found.split('\n').length, 7);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the kit plural rules match the standard ones for every language', () => {
  const numbers = [...Array(205).keys(), 1000, 1000000, 2000000, 1.5];
  for (const code of codes) {
    const a = new NativePluralRules(code);
    const b = new PluralRules(code);
    for (const n of numbers) assert.equal(b.select(n), a.select(n), `${code} ${n}`);
  }
});

test('Arabic and Russian plurals are chosen correctly', async () => {
  const resources = Object.fromEntries(codes.map((c) => [c, { common: load('common', c) }]));
  await i18next.init({ resources, lng: 'en', fallbackLng: 'en', defaultNS: 'common' });
  const say = (lng, count) => i18next.getFixedT(lng)('count.items', { count }).replace(/^\S+\s/, '');
  assert.deepEqual([1, 2, 5, 21, 22, 25].map((n) => say('ru', n)), [
    'элемент', 'элемента', 'элементов', 'элемент', 'элемента', 'элементов',
  ]);
  assert.deepEqual([1, 2, 3, 11, 100].map((n) => say('ar', n)), [
    'عنصر', 'عنصران', 'عناصر', 'عنصرًا', 'عنصر',
  ]);
});
