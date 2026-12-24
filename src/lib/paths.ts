// При публикации в подпапке GitHub Pages (например /portfolio) все внутренние
// ссылки в шаблонах должны учитывать import.meta.env.BASE_URL.
import { defaultLocale, locales, localeConfig, type Locale } from '../i18n';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Добавляет базовый путь к внутреннему пути вида '/order/'. */
export function withBase(path: string): string {
  if (!path.startsWith('/') || path.startsWith('//')) return path;
  return base + path;
}

/** Убирает базовый путь из Astro.url.pathname для сравнения с «чистыми» путями. */
export function stripBase(pathname: string): string {
  if (base && (pathname === base || pathname.startsWith(base + '/'))) {
    return pathname.slice(base.length) || '/';
  }
  return pathname;
}

/** Возвращает путь конкретной локали: RU остаётся на '/', EN получает префикс '/en'. */
export function localizedPath(path: string, locale: Locale = defaultLocale): string {
  const clean = path.startsWith('/') ? path : '/' + path;
  const localized = locale === 'ru' ? clean : '/en' + (clean === '/' ? '/' : clean);
  return withBase(localized);
}

/** Разбирает Astro.url.pathname на локаль и «чистый» путь без языкового префикса. */
export function stripLocale(pathname: string): { locale: Locale; path: string } {
  const clean = stripBase(pathname);
  if (clean === '/en' || clean.startsWith('/en/')) {
    return { locale: 'en', path: clean.slice(3) || '/' };
  }
  return { locale: 'ru', path: clean };
}

/** Парные URL для hreflang и переключателя языка. */
export function alternateUrls(pathname: string, site: URL | string): { locale: Locale; lang: string; url: string }[] {
  const { path } = stripLocale(pathname);
  const originSite = typeof site === 'string' ? new URL(site) : site;
  return locales.map((locale) => ({
    locale,
    lang: localeConfig[locale].lang,
    url: new URL(localizedPath(path, locale), originSite).toString(),
  }));
}
