// The demo app's own text in every language, passed to <LanguageProvider appTexts={appTexts}>.
import type { AppTexts } from '../language-kit';
import en from './en.json';
import hi from './hi.json';
import ta from './ta.json';
import te from './te.json';
import bn from './bn.json';
import ur from './ur.json';
import ar from './ar.json';
import es from './es.json';
import ptBR from './pt-BR.json';
import fr from './fr.json';
import de from './de.json';
import it from './it.json';
import ru from './ru.json';
import tr from './tr.json';
import id from './id.json';
import vi from './vi.json';
import th from './th.json';
import ja from './ja.json';
import ko from './ko.json';
import zhCN from './zh-CN.json';

export const appTexts: AppTexts = {
  en,
  hi,
  ta,
  te,
  bn,
  ur,
  ar,
  es,
  'pt-BR': ptBR,
  fr,
  de,
  it,
  ru,
  tr,
  id,
  vi,
  th,
  ja,
  ko,
  'zh-CN': zhCN,
};
