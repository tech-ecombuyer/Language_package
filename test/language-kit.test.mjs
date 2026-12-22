import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import i18next from 'i18next';

import { LANGUAGES, matchLanguage, pickDeviceLanguage, searchLanguages } from '../language-kit/config.ts';
import {
  checkFolder,
  checkTranslations,
  COMMON_DIR,
  LANGUAGE_CODES,
} from '../language-kit/scripts/check-translations.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const APP_DIR = path.join(ROOT, 'locales'); // the demo app's own text
const load = (ns, code) => JSON.parse(readFileSync(path.join(ns === 'common' ? COMMON_DIR : APP_DIR, `${code}.json`), 'utf8'));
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
  assert.deepEqual(checkTranslations(APP_DIR), []);
  assert.deepEqual(LANGUAGE_CODES, codes, 'the checker reads the same list as config.ts');
});

test('the checker catches each kind of mistake', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'locales-'));
  try {
    cpSync(COMMON_DIR, path.join(dir, 'common'), { recursive: true });
    cpSync(APP_DIR, path.join(dir, 'app'), { recursive: true });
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
    edit('pt-BR', (d) => (d.count.items_one = 'Um item')); // allowed: an exact form may name its number
    edit('ar', (d) => (d.count.items_two = 'عنصران {{name}}')); // not allowed: a new placeholder
    rmSync(path.join(dir, 'app', 'ko.json'));
    const found = [...checkFolder(path.join(dir, 'common'), 'common'), ...checkFolder(path.join(dir, 'app'), 'app')].join('\n');
    for (const text of [
      'common/de: action.ok is missing',
      'common/fr: action.bogus is an extra key',
      'common/it: action.ok is empty',
      'common/es: settings.version has changed placeholders',
      'common/ru: count.items_few is missing',
      'common/ja: count.items_one is an extra key',
      'app/ko: file is missing',
      'common/ar: count.items_two has changed placeholders',
    ]) assert.ok(found.includes(text), `not reported: ${text}`);
    assert.ok(!found.includes('items_one has changed'), 'an exact form may leave out {{count}}');
    assert.equal(found.split('\n').length, 8);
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

test('the package holds only the kit, and its entry points exist', () => {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const [packed] = JSON.parse(execFileSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', shell: true }));
  const files = packed.files.map((f) => f.path);
  assert.ok(files.every((f) => f === 'package.json' || f === 'README.md' || f.startsWith('language-kit/')), files.join(' '));
  for (const f of [pkg.exports['.'].default, pkg['react-native'], pkg.bin['check-languages']]) {
    assert.ok(files.includes(f.replace(/^\.\//, '')), `${f} is not in the package`);
  }
  assert.ok(!files.some((f) => f.includes('locales/app')), 'no app text in the package');
  assert.ok(!pkg.dependencies, 'everything an app needs is a peer dependency, so nothing is installed twice');
  assert.ok(!['prepare', 'install', 'postinstall'].some((s) => pkg.scripts[s]), 'installing from GitHub must not run a build');
});

test('the checker runs from an installed copy, with an app folder', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'installed-'));
  try {
    const kit = path.join(dir, 'node_modules', '@ecombuyer', 'language-kit');
    cpSync(path.join(ROOT, 'language-kit'), path.join(kit, 'language-kit'), { recursive: true });
    cpSync(APP_DIR, path.join(dir, 'src', 'locales'), { recursive: true });
    const run = (...args) => spawnSync(process.execPath, [path.join(kit, 'language-kit', 'scripts', 'check-translations.mjs'), ...args], { cwd: dir, encoding: 'utf8' });
    const good = run('src/locales');
    assert.equal(good.status, 0, good.stderr);
    assert.match(good.stdout, /All 20 languages are complete\./);
    rmSync(path.join(dir, 'src', 'locales', 'ta.json'));
    const bad = run('src/locales');
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /app\/ta: file is missing/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the Android kit lists the same 20 languages as config.ts', () => {
  const kotlin = readFileSync(path.join(ROOT, 'android-kit/src/main/java/com/ecombuyer/languagekit/Languages.kt'), 'utf8');
  const rows = [...kotlin.matchAll(/KitLanguage\("([^"]+)", "([^"]+)", "([^"]+)"(, isRtl = true)?\)/g)].map((m) => ({
    code: m[1],
    nativeName: m[2],
    englishName: m[3],
    rtl: Boolean(m[4]),
  }));
  assert.deepEqual(rows, LANGUAGES.map(({ code, nativeName, englishName, rtl }) => ({ code, nativeName, englishName, rtl })));
});

test('the Android kit texts are up to date with the shared JSON', async () => {
  const { buildAll } = await import('../language-kit/scripts/build-android-strings.mjs');
  for (const { file, xml } of buildAll()) {
    assert.equal(readFileSync(file, 'utf8'), xml, `${path.relative(ROOT, file)} is out of date: run npm run build:android-strings`);
    assert.doesNotMatch(xml, /\{\{/, `${file} still has an i18next placeholder`);
  }
});
