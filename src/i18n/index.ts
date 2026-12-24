import { ru, type Ru } from './ru';
import { en } from './en';

export const locales = ['ru', 'en'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ru';

export const localeConfig: Record<Locale, { lang: string; ogLocale: string; dateLocale: string; label: string }> = {
  ru: {
    lang: 'ru',
    ogLocale: 'ru_RU',
    dateLocale: 'ru-RU',
    label: 'Русский',
  },
  en: {
    lang: 'en',
    ogLocale: 'en_US',
    dateLocale: 'en-US',
    label: 'English',
  },
};

export const ui: Record<Locale, Ru> = { ru, en };
export type Ui = (typeof ui)[Locale];
export type { Ru } from './ru';

export function getUi(locale: Locale = defaultLocale): Ui {
  return ui[locale];
}

export function isLocale(value: string | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

export function getLocaleFromLang(lang: string): Locale {
  return lang.toLowerCase().startsWith('en') ? 'en' : 'ru';
}

export function formatDate(date: Date, locale: Locale = defaultLocale): string {
  return date.toLocaleDateString(localeConfig[locale].dateLocale);
}
