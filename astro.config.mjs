// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Сайт сейчас опубликован на GitHub Pages по адресу https://chuckis.github.io/portfolio/
// base нужен, потому что сайт лежит в подпапке репозитория: без него CSS/JS/картинки
// ищутся по корневому пути /_astro/... и не загружаются.
const site = 'https://chuckis.github.io';
const base = '/portfolio';

// После привязки собственного домена к корню замените на:
// const site = 'https://ваш-домен';
// const base = undefined;

export default defineConfig({
  site,
  base,
  integrations: [sitemap()],
  image: {
    // Сжимать и отдавать изображения нужных размеров через Astro.
    layout: 'constrained',
  },
});
