#!/usr/bin/env node
// Builds the Android kit's texts (android-kit/src/main/res/values-*/lk_strings.xml) from the shared
// JSON files in language-kit/locales/common, so Expo and Android apps use the same words.
// Run after changing a common JSON file:  npm run build:android-strings
// `npm test` fails if the Android files are out of date.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LANGUAGE_CODES, COMMON_DIR } from './check-translations.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const ANDROID_RES = path.join(ROOT, 'android-kit', 'src', 'main', 'res');

/** Android resource folder for a kit language code. */
export function androidFolder(code) {
  if (code === 'en') return 'values';
  if (code === 'id') return 'values-in'; // Android's folder name for Indonesian
  const [lang, region] = code.split('-');
  return region ? `values-${lang}-r${region}` : `values-${lang}`;
}

const escape = (s) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, "\\'")
    .replace(/"/g, '\\"')
    .replace(/\n/g, '\\n')
    .replace(/%/g, '%%')
    .replace(/^([@?])/, '\\$1');

/** {{name}} becomes %1$s, %2$s… in order of first use. */
function toAndroid(text) {
  const names = [];
  return escape(text).replace(/\{\{\s*([\w.]+)[^}]*\}\}/g, (_, name) => {
    if (!names.includes(name)) names.push(name);
    return `%${names.indexOf(name) + 1}$s`;
  });
}

function flatten(obj, prefix, out) {
  for (const [key, value] of Object.entries(obj)) {
    const name = `${prefix}_${key}`;
    if (typeof value === 'string') out.push([name, value]);
    else flatten(value, name, out);
  }
  return out;
}

export function buildXml(code) {
  const json = JSON.parse(fs.readFileSync(path.join(COMMON_DIR, `${code}.json`), 'utf8'));
  delete json.count; // plural counts stay in each app's own texts on Android
  const lines = flatten(json, 'lk', []).map(([name, value]) => `    <string name="${name}">${toAndroid(value)}</string>`);
  return [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<!-- Generated from language-kit/locales/common/' + code + '.json by build-android-strings.mjs. Do not edit. -->',
    '<resources>',
    ...lines,
    '</resources>',
    '',
  ].join('\n');
}

export function buildAll() {
  return LANGUAGE_CODES.map((code) => ({
    file: path.join(ANDROID_RES, androidFolder(code), 'lk_strings.xml'),
    xml: buildXml(code),
  }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const { file, xml } of buildAll()) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, xml);
  }
  console.log(`Wrote ${LANGUAGE_CODES.length} Android text files to android-kit/src/main/res.`);
}
