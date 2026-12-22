// Demo app: makes t('...') keys type-checked. Each app keeps a file like this next to its own texts.
import 'i18next';

import type { CommonTexts } from './language-kit';
import type app from './locales/en.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'app';
    resources: { app: typeof app; common: CommonTexts };
  }
}
