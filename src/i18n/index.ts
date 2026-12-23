import { ru } from './ru';

export const locales = ['ru'] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ru';

export const localeConfig: Record<Locale, { lang: string; ogLocale: string; dateLocale: string; label: string }> = {
  ru: {
    lang: 'ru',
    ogLocale: 'ru_RU',
    dateLocale: 'ru-RU',
    label: 'Русский',
  },
};

export const ui = { ru } as const;
export type Ui = (typeof ui)[Locale];

export function getUi(locale: Locale = defaultLocale): Ui {
  return ui[locale];
}

export function formatDate(date: Date, locale: Locale = defaultLocale): string {
  return date.toLocaleDateString(localeConfig[locale].dateLocale);
}
