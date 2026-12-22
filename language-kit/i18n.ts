import './plurals'; // Must come first: i18next reads plural rules during setup

import AsyncStorage from '@react-native-async-storage/async-storage';
import { reloadAppAsync } from 'expo';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { I18nManager } from 'react-native';
import { initReactI18next } from 'react-i18next';

import { DEFAULT_LANGUAGE, isLanguageCode, isRtlLanguage, pickDeviceLanguage, type LanguageCode } from './config';
import { formatNumber } from './format';
import { commonTexts } from './resources';

const STORAGE_KEY = 'language-kit.language';

const deviceLanguage = () => pickDeviceLanguage(getLocales().map((l) => l.languageTag));

const resources = Object.fromEntries(Object.entries(commonTexts).map(([code, common]) => [code, { common }]));

void i18n.use(initReactI18next).init({
  resources,
  lng: deviceLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  defaultNS: 'app',
  ns: ['app', 'common'],
  initAsync: false, // Everything is bundled, so text is ready before the first render
  interpolation: { escapeValue: false }, // React escapes already
  returnNull: false,
});

// {{count, number}} follows the same locale rules as formatNumber()
i18n.services.formatter?.add('number', (value: number) => formatNumber(value));

/** One app's own text: one object per language, each read from that language's JSON file. */
export type AppTexts = Record<LanguageCode, object>;

let registered: AppTexts | null = null;

/**
 * Adds the app's own text (the "app" namespace). LanguageProvider calls this for you; call it
 * yourself only where the provider does not run, such as in tests or a background task.
 */
export function registerAppTexts(texts: AppTexts): void {
  if (texts === registered) return;
  for (const [code, app] of Object.entries(texts)) i18n.addResourceBundle(code, 'app', app, true, true);
  registered = texts;
}

export const currentLanguage = (): LanguageCode =>
  isLanguageCode(i18n.language) ? i18n.language : DEFAULT_LANGUAGE;

/** The language saved on this phone, or null if the user has not chosen one yet. */
async function loadLanguage(): Promise<LanguageCode | null> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    return isLanguageCode(saved) ? saved : null;
  } catch {
    return null; // Unreadable storage: ask again instead of blocking the app
  }
}

function setLayoutDirection(code: LanguageCode) {
  const rtl = isRtlLanguage(code);
  I18nManager.allowRTL(rtl); // Without this, English on an Arabic phone would stay mirrored
  I18nManager.forceRTL(rtl);
}

/** Applies the saved language at startup. Resolves to false on first launch, when nothing is saved. */
export async function restoreLanguage(): Promise<boolean> {
  const saved = await loadLanguage();
  if (!saved) return false;
  if (saved !== i18n.language) await i18n.changeLanguage(saved);
  setLayoutDirection(saved);
  return true;
}

/** Shows a language without saving it. Used by the first-launch picker. */
export async function previewLanguage(code: LanguageCode): Promise<void> {
  await i18n.changeLanguage(code);
}

/** React Native mirrors layouts only at startup, so moving between LTR and RTL needs a restart. */
export const needsRestart = (code: LanguageCode) => isRtlLanguage(code) !== I18nManager.isRTL;

/**
 * Saves the language and applies it, restarting the app if the layout direction changes.
 * Throws if the choice could not be saved. Resolves to false if the app could not restart itself.
 */
export async function applyLanguage(code: LanguageCode): Promise<boolean> {
  await AsyncStorage.setItem(STORAGE_KEY, code);
  setLayoutDirection(code);
  if (needsRestart(code)) {
    try {
      await reloadAppAsync('Layout direction changed');
      return true;
    } catch {
      await i18n.changeLanguage(code);
      return false;
    }
  }
  await i18n.changeLanguage(code);
  return true;
}

export default i18n;
