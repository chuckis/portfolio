// При публикации в подпапке GitHub Pages (например /portfolio) все внутренние
// ссылки в шаблонах должны учитывать import.meta.env.BASE_URL.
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
