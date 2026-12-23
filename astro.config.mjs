// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Replace with the real site domain, e.g. "https://example-jewelry.com".
const site = 'https://example.com';

export default defineConfig({
  site,
  integrations: [sitemap()],
  image: {
    // Compress and serve images at the right sizes via Astro.
    layout: 'constrained',
  },
});
