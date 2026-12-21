import 'i18next';

import type app from './locales/app/en.json';
import type common from './locales/common/en.json';

// Makes t('...') keys type-checked against the English files.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'app';
    resources: { app: typeof app; common: typeof common };
  }
}
