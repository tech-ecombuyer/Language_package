// The shared words (buttons, errors, settings) for every language. Bundled, so they work offline.
// Each app's own text is passed to <LanguageProvider appTexts={...}>.
import type { LanguageCode } from './config';
import common_en from './locales/common/en.json';
import common_hi from './locales/common/hi.json';
import common_ta from './locales/common/ta.json';
import common_te from './locales/common/te.json';
import common_bn from './locales/common/bn.json';
import common_ur from './locales/common/ur.json';
import common_ar from './locales/common/ar.json';
import common_es from './locales/common/es.json';
import common_ptBR from './locales/common/pt-BR.json';
import common_fr from './locales/common/fr.json';
import common_de from './locales/common/de.json';
import common_it from './locales/common/it.json';
import common_ru from './locales/common/ru.json';
import common_tr from './locales/common/tr.json';
import common_id from './locales/common/id.json';
import common_vi from './locales/common/vi.json';
import common_th from './locales/common/th.json';
import common_ja from './locales/common/ja.json';
import common_ko from './locales/common/ko.json';
import common_zhCN from './locales/common/zh-CN.json';

export type CommonTexts = typeof common_en;

export const commonTexts = {
  en: common_en,
  hi: common_hi,
  ta: common_ta,
  te: common_te,
  bn: common_bn,
  ur: common_ur,
  ar: common_ar,
  es: common_es,
  'pt-BR': common_ptBR,
  fr: common_fr,
  de: common_de,
  it: common_it,
  ru: common_ru,
  tr: common_tr,
  id: common_id,
  vi: common_vi,
  th: common_th,
  ja: common_ja,
  ko: common_ko,
  'zh-CN': common_zhCN,
} satisfies Record<LanguageCode, object>; // Plural forms differ by language, so only English has the exact shape
