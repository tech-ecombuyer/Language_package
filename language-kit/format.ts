import { getLocales } from 'expo-localization';
import i18n from 'i18next';

import { matchLanguage } from './config';

/** The app language, with the phone's region when they agree: English on an Indian phone gives en-IN. */
function formatLocale(): string {
  const code = i18n.language;
  if (code.includes('-')) return code; // pt-BR and zh-CN already name their region
  return getLocales().find((l) => matchLanguage(l.languageTag) === code)?.languageTag ?? code;
}

export function formatNumber(value: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(formatLocale(), options).format(value);
}

/** `currency` is an ISO code such as "INR". The amount is only formatted, never converted. */
export function formatCurrency(amount: number, currency: string): string {
  return formatNumber(amount, { style: 'currency', currency });
}

export function formatDate(
  date: Date | number,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' },
): string {
  return new Intl.DateTimeFormat(formatLocale(), options).format(date);
}
