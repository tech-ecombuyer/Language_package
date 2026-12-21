// The one list of supported languages. This file imports nothing, so scripts and tests can load it too.

export const LANGUAGES = [
  { code: 'en', nativeName: 'English', englishName: 'English', rtl: false },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi', rtl: false },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil', rtl: false },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu', rtl: false },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali', rtl: false },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu', rtl: true },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', rtl: true },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish', rtl: false },
  { code: 'pt-BR', nativeName: 'Português (Brasil)', englishName: 'Portuguese (Brazil)', rtl: false },
  { code: 'fr', nativeName: 'Français', englishName: 'French', rtl: false },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German', rtl: false },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian', rtl: false },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian', rtl: false },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish', rtl: false },
  { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', rtl: false },
  { code: 'vi', nativeName: 'Tiếng Việt', englishName: 'Vietnamese', rtl: false },
  { code: 'th', nativeName: 'ไทย', englishName: 'Thai', rtl: false },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese', rtl: false },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean', rtl: false },
  { code: 'zh-CN', nativeName: '简体中文', englishName: 'Chinese (Simplified)', rtl: false },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]['code'];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function isLanguageCode(value: unknown): value is LanguageCode {
  return LANGUAGES.some((l) => l.code === value);
}

export function isRtlLanguage(code: LanguageCode): boolean {
  return LANGUAGES.some((l) => l.code === code && l.rtl);
}

const baseOf = (tag: string) => {
  const base = tag.toLowerCase().split(/[-_]/)[0];
  return base === 'in' ? 'id' : base; // Older Android versions report Indonesian as "in"
};

/** The supported language for one device tag such as "ta-IN", or null. Any region matches: pt-PT gives pt-BR. */
export function matchLanguage(tag: string): LanguageCode | null {
  return LANGUAGES.find((l) => baseOf(l.code) === baseOf(tag))?.code ?? null;
}

/** The first supported language in the phone's own order, otherwise English. */
export function pickDeviceLanguage(tags: readonly string[]): LanguageCode {
  for (const tag of tags) {
    const code = matchLanguage(tag);
    if (code) return code;
  }
  return DEFAULT_LANGUAGE;
}

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/** Finds languages by native name, English name or code. Accents and case are ignored. */
export function searchLanguages(query: string): (typeof LANGUAGES)[number][] {
  const q = fold(query);
  return LANGUAGES.filter((l) => [l.nativeName, l.englishName, l.code].some((s) => fold(s).includes(q)));
}
