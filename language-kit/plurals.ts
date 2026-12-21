// Uses the same plural rules on every phone. Built-in rules differ by engine version, and a form that
// is not in the translation files would show English text.
import BasePluralRules from 'intl-pluralrules/plural-rules';

const EXACT_MILLIONS = /^(es|fr|it|pt)\b/; // "1.000.000 de archivos"

export class PluralRules extends BasePluralRules {
  select(n: number): Intl.LDMLPluralRule {
    const form = super.select(n);
    const { locale, type } = this.resolvedOptions();
    const millions = type === 'cardinal' && n !== 0 && n % 1_000_000 === 0;
    return millions && form === 'other' && EXACT_MILLIONS.test(locale) ? 'many' : form;
  }
}

Object.defineProperty(Intl, 'PluralRules', { value: PluralRules, configurable: true, writable: true });
