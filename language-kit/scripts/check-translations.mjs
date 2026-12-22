#!/usr/bin/env node
// Fails on missing or extra keys, empty values, wrong plural forms or changed placeholders.
//
// In an app:   npx check-languages src/locales      (checks the kit's shared words and the app's own text)
// In the kit:  node language-kit/scripts/check-translations.mjs locales
//
// Plain JavaScript with no imports from the kit, so it also runs from node_modules.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KIT = fileURLToPath(new URL('..', import.meta.url));
const DEFAULT_LANGUAGE = 'en';
const PLURAL = /_(zero|one|two|few|many|other)$/;
const PLACEHOLDER = /\{\{[^}]*\}\}|%(?:\d+\$)?[sdf@]|<\/?\w+\s*\/?>/g;

/** The language codes in config.ts, the kit's one list of languages. */
export const LANGUAGE_CODES = [...readFileSync(path.join(KIT, 'config.ts'), 'utf8').matchAll(/\bcode: '([^']+)'/g)].map((m) => m[1]);
export const COMMON_DIR = path.join(KIT, 'locales', 'common');

const placeholders = (s) => (s.match(PLACEHOLDER) ?? []).sort().join(' ');
const COUNT = /^\{\{\s*count\b/;
// "zero", "one" and "two" stand for one exact number, so languages often write a word instead of it:
// Arabic "منذ دقيقة" (a minute ago), French "un fichier". Those forms may leave out {{count}}.
const withoutCount = (s) => (s.match(PLACEHOLDER) ?? []).filter((p) => !COUNT.test(p)).sort().join(' ');
const EXACT_FORM = /_(zero|one|two)$/;

function flatten(tree, prefix = '') {
  return Object.entries(tree).flatMap(([key, value]) =>
    value && typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[prefix + key, value]],
  );
}

/**
 * Checks one folder holding <code>.json for every language. Returns a list of problems, each starting
 * with `label`. An empty list means every language is complete.
 */
export function checkFolder(dir, label) {
  const problems = [];
  const read = (code) => {
    const file = path.join(dir, `${code}.json`);
    if (!existsSync(file)) {
      problems.push(`${label}/${code}: file is missing`);
      return null;
    }
    try {
      return new Map(flatten(JSON.parse(readFileSync(file, 'utf8'))));
    } catch (error) {
      problems.push(`${label}/${code}: not valid JSON (${error.message})`);
      return null;
    }
  };

  if (!existsSync(dir)) return [`${label}: folder not found: ${dir}`];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    if (!LANGUAGE_CODES.includes(path.basename(file, '.json'))) problems.push(`${label}/${file}: not one of the kit's languages`);
  }

  const english = read(DEFAULT_LANGUAGE);
  if (!english) return problems;
  const isPlural = (key) => PLURAL.test(key) && english.has(key.replace(PLURAL, '_other'));

  for (const code of LANGUAGE_CODES) {
    const strings = code === DEFAULT_LANGUAGE ? english : read(code);
    if (!strings) continue;
    const forms = new Intl.PluralRules(code).resolvedOptions().pluralCategories;

    // Each expected key, with the English text it is compared against
    const expected = new Map();
    for (const [key, text] of english) {
      if (!isPlural(key)) expected.set(key, text);
      else if (key.endsWith('_other')) {
        for (const form of forms) expected.set(key.replace(PLURAL, `_${form}`), text);
      }
    }

    for (const [key, source] of expected) {
      const at = `${label}/${code}: ${key}`;
      const value = strings.get(key);
      if (!strings.has(key)) problems.push(`${at} is missing`);
      else if (typeof value !== 'string' || !value.trim()) problems.push(`${at} is empty or not text`);
      else if (
        placeholders(value) !== placeholders(String(source)) &&
        !(EXACT_FORM.test(key) && withoutCount(value) === withoutCount(String(source)))
      ) {
        problems.push(`${at} has changed placeholders: "${value}" (English: "${source}")`);
      }
    }
    for (const key of strings.keys()) {
      if (!expected.has(key)) problems.push(`${label}/${code}: ${key} is an extra key`);
    }
  }
  return problems;
}

/** The kit's shared words, plus the app's own text when its folder is given. */
export function checkTranslations(appDir) {
  return [...checkFolder(COMMON_DIR, 'common'), ...(appDir ? checkFolder(appDir, 'app') : [])];
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href || process.argv[1]?.match(/check-languages(\.cmd)?$/)) {
  const appDir = process.argv[2] ? path.resolve(process.argv[2]) : undefined;
  const problems = checkTranslations(appDir);
  for (const p of problems) console.error(p);
  if (problems.length) {
    console.error(`\n${problems.length} translation problem(s) found.`);
    process.exitCode = 1;
  } else {
    console.log(`All ${LANGUAGE_CODES.length} languages are complete${appDir ? '' : ' (shared words only: pass your locales folder to check your app text too)'}.`);
  }
}
