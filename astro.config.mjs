// @ts-check
import { readFileSync, readdirSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const site = 'https://isnovazasvoe.site';

const settings = JSON.parse(readFileSync('src/content/settings/site.json', 'utf8'));
const aboutHasPlaceholder = readFileSync('src/content/pages/about.md', 'utf8').includes('ЗАМЕНИТЕ');
const hasPublishedPosts = readdirSync('src/content/blog').some(
  (file) =>
    file.endsWith('.md') &&
    !readFileSync('src/content/blog/' + file, 'utf8').includes('draft: true'),
);

export default defineConfig({
  site,
  i18n: {
    defaultLocale: 'ru',
    locales: ['ru', 'en'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      // В sitemap только страницы, разрешённые к индексации (без noindex), для обеих локалей.
      filter: (page) => {
        const path = page.replace(/^\/en(?=\/|$)/, '') || '/';
        if (path.includes('/order/') || path.includes('/404/')) return false;
        if (path.includes('/about/') && aboutHasPlaceholder) return false;
        if (path.includes('/blog/') && (!settings.blogEnabled || !hasPublishedPosts)) return false;
        return true;
      },
      // Автоматические hreflang-альтернаты для RU/EN пар.
      i18n: {
        defaultLocale: 'ru',
        locales: { ru: 'ru', en: 'en' },
      },
    }),
  ],
  image: {
    // Сжимать и отдавать изображения нужных размеров через Astro.
    layout: 'constrained',
  },
});
