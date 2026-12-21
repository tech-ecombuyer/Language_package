// Fails on missing or extra keys, empty values, wrong plural forms or changed placeholders.
// Run: node language-kit/scripts/check-translations.mjs   (Node 22.18 or newer)
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { DEFAULT_LANGUAGE, LANGUAGES } from '../config.ts';

const PLURAL = /_(zero|one|two|few|many|other)$/;
const PLACEHOLDER = /\{\{[^}]*\}\}|%(?:\d+\$)?[sdf@]|<\/?\w+\s*\/?>/g;

const placeholders = (s) => (s.match(PLACEHOLDER) ?? []).sort().join(' ');

function flatten(tree, prefix = '') {
  return Object.entries(tree).flatMap(([key, value]) =>
    value && typeof value === 'object' ? flatten(value, `${prefix}${key}.`) : [[prefix + key, value]],
  );
}

/** Returns a list of problems. An empty list means every language is complete. */
export function checkTranslations(localesDir) {
  const problems = [];
  const codes = LANGUAGES.map((l) => l.code);

  const read = (namespace, code) => {
    const file = path.join(localesDir, namespace, `${code}.json`);
    if (!existsSync(file)) {
      problems.push(`${namespace}/${code}: file is missing`);
      return null;
    }
    try {
      return new Map(flatten(JSON.parse(readFileSync(file, 'utf8'))));
    } catch (error) {
      problems.push(`${namespace}/${code}: not valid JSON (${error.message})`);
      return null;
    }
  };

  for (const namespace of ['common', 'app']) {
    const dir = path.join(localesDir, namespace);
    for (const file of existsSync(dir) ? readdirSync(dir) : []) {
      if (!codes.includes(path.basename(file, '.json'))) problems.push(`${namespace}/${file}: not in config.ts`);
    }

    const english = read(namespace, DEFAULT_LANGUAGE);
    if (!english) continue;
    const isPlural = (key) => PLURAL.test(key) && english.has(key.replace(PLURAL, '_other'));

    for (const code of codes) {
      const strings = code === DEFAULT_LANGUAGE ? english : read(namespace, code);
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
        const at = `${namespace}/${code}: ${key}`;
        const value = strings.get(key);
        if (!strings.has(key)) problems.push(`${at} is missing`);
        else if (typeof value !== 'string' || !value.trim()) problems.push(`${at} is empty or not text`);
        else if (placeholders(value) !== placeholders(String(source))) {
          problems.push(`${at} has changed placeholders: "${value}" (English: "${source}")`);
        }
      }
      for (const key of strings.keys()) {
        if (!expected.has(key)) problems.push(`${namespace}/${code}: ${key} is an extra key`);
      }
    }
  }
  return problems;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkTranslations(fileURLToPath(new URL('../locales', import.meta.url)));
  for (const p of problems) console.error(p);
  if (problems.length) {
    console.error(`\n${problems.length} translation problem(s) found.`);
    process.exitCode = 1;
  } else {
    console.log(`All ${LANGUAGES.length} languages are complete.`);
  }
}
