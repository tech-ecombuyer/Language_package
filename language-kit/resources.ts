// Every file is bundled with the app, so all languages work offline.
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
import app_en from './locales/app/en.json';
import app_hi from './locales/app/hi.json';
import app_ta from './locales/app/ta.json';
import app_te from './locales/app/te.json';
import app_bn from './locales/app/bn.json';
import app_ur from './locales/app/ur.json';
import app_ar from './locales/app/ar.json';
import app_es from './locales/app/es.json';
import app_ptBR from './locales/app/pt-BR.json';
import app_fr from './locales/app/fr.json';
import app_de from './locales/app/de.json';
import app_it from './locales/app/it.json';
import app_ru from './locales/app/ru.json';
import app_tr from './locales/app/tr.json';
import app_id from './locales/app/id.json';
import app_vi from './locales/app/vi.json';
import app_th from './locales/app/th.json';
import app_ja from './locales/app/ja.json';
import app_ko from './locales/app/ko.json';
import app_zhCN from './locales/app/zh-CN.json';

export const resources = {
  en: { common: common_en, app: app_en },
  hi: { common: common_hi, app: app_hi },
  ta: { common: common_ta, app: app_ta },
  te: { common: common_te, app: app_te },
  bn: { common: common_bn, app: app_bn },
  ur: { common: common_ur, app: app_ur },
  ar: { common: common_ar, app: app_ar },
  es: { common: common_es, app: app_es },
  'pt-BR': { common: common_ptBR, app: app_ptBR },
  fr: { common: common_fr, app: app_fr },
  de: { common: common_de, app: app_de },
  it: { common: common_it, app: app_it },
  ru: { common: common_ru, app: app_ru },
  tr: { common: common_tr, app: app_tr },
  id: { common: common_id, app: app_id },
  vi: { common: common_vi, app: app_vi },
  th: { common: common_th, app: app_th },
  ja: { common: common_ja, app: app_ja },
  ko: { common: common_ko, app: app_ko },
  'zh-CN': { common: common_zhCN, app: app_zhCN },
} satisfies Record<LanguageCode, { common: object; app: object }>;
