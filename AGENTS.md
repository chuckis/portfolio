# AGENTS.md

Instructions for AI agents and future maintainers of this repository. Project documentation for the site owner is in `README.md` (Russian).

## Project overview

Static Russian-language jewelry portfolio built with Astro (static output, no server runtime). Content is edited through hosted Pages CMS (`app.pagescms.org`) using the root `.pages.yml`; GitHub Actions builds and deploys to GitHub Pages on every push to `master`. Contact form submissions go to Web3Forms (Formspree is supported as an alternative). No cart, checkout, backend, or framework hydration beyond small module scripts.

Default branch: `master`. Deployment workflow: `.github/workflows/deploy.yml` (`branches: [master]`). Connect Pages CMS to the same branch.

## Commands

Requires Node.js >= 22.12.0 (`package.json` `engines`). On Windows/PowerShell, use `npm.cmd`, `npx.cmd`, and `node`.

- `npm install` / `npm ci` — install dependencies.
- `npm run dev` — local dev server at `http://localhost:4321`.
- `npm run build` — **the required check**: `astro check && astro build`. Must pass with 0 errors, 0 warnings, 0 hints.
- `npm run check` — `astro check` only.
- `npm run preview` — preview `dist/` locally.

Always run `npm run build` after changing content schemas, components, pages, `.pages.yml`, or content files.

## Repository layout

```text
.pages.yml                    Pages CMS config (Russian labels, field types, media mapping)
.github/workflows/deploy.yml  GitHub Actions deploy to Pages (push to master)
astro.config.mjs              site URL, i18n routing, sitemap integration, Astro image layout
src/
  site.config.ts              siteUrl, Web3Forms access key, form endpoint
  content.config.ts           Zod schemas for works/blog/pages collections
  content/
    works/*.md                jewelry pieces (frontmatter + description body)
    blog/*.md                 blog posts (code ready, disabled by default)
    pages/about.md            "About the maker" page
    settings/site.json        CMS-editable site texts and blogEnabled flag
    uploads/                  images managed by Pages CMS
  i18n/
    ru.ts, en.ts              UI dictionaries (en.ts typed against Ru keys)
    index.ts                  locales, localeConfig, getUi(), formatDate(), getLocaleFromLang()
  lib/
    ijewel.ts                 iJewel URL/iframe validation and normalization
    categories.ts             stable category keys and label lookup
    content.ts                localized content/selection helpers and static paths
    paths.ts                  withBase()/stripBase(), localizedPath(), stripLocale(), alternateUrls()
    settings.ts               typed loader + getSettings(locale) with RU fallback
    slug.ts                   Cyrillic-to-Latin slug transliteration
  layouts/BaseLayout.astro    HTML shell, SEO/OG, hreflang, canonical, JSON-LD, theme colors
  components/
    Header.astro, Footer.astro, LanguageSwitcher.astro, LocalizedBody.astro
    WorkCard.astro            catalog card (image only, no iframe)
    JewelViewer.astro         click-to-create iJewel iframe
    OrderForm.astro           Web3Forms/Formspree form with honeypot and prefill
    pages/                    shared page bodies (HomePage, WorkPage, AboutPage, ...)
  pages/
    index.astro, about.astro, order.astro, 404.astro
    en/                       English route wrappers (same page bodies, locale="en")
    works/[slug].astro        product page
    blog/index.astro, blog/[slug].astro  (disabled unless settings.blogEnabled)
  styles/global.css           plain CSS, light/dark via prefers-color-scheme
public/                       CNAME, robots.txt, favicon.svg, og-default.svg
README.md                     Russian owner setup guide and placeholder checklist
AGENTS.md                     this file
```

## Content model and invariants

- `src/content.config.ts` defines `works`, `blog`, `pages` with `glob` loaders and Zod schemas. `date` uses `z.coerce.date()`, `draft` defaults to `false`, `gallery` defaults to `[]`.
- Works are sorted by `date` descending; drafts are excluded from all pages and static paths.
- `cover` and `gallery` use Astro's `image()`, so images must live inside `src/content/` and be referenced by relative paths from the Markdown file (e.g. `../uploads/photo.jpg`).
- Keep `.pages.yml` media mapping aligned: `media.input: src/content/uploads`, `media.output: ../uploads`. Collections `works` and `blog` sit at the same depth (`src/content/<collection>`), so relative paths resolve correctly for Astro `image()`.
- Category values are stable keys (`rings`, `earrings`, `pendants`, `bracelets`, `other`) defined in `src/lib/categories.ts`. Legacy Russian values (`кольца`, etc.) are still accepted and normalized for backward compatibility. CMS displays Russian labels and saves keys.
- `slugify()` in `src/lib/slug.ts` transliterates Cyrillic entry IDs to Latin slugs. Use it everywhere a work or post URL is built (`getStaticPaths`, `WorkCard`, order link, blog links) so CMS-created Cyrillic filenames still produce clean URLs.
- CMS field names in `.pages.yml` must match Zod schema keys; `body` maps to the Markdown content below front matter.
- Deployment now uses a custom domain root (`site: 'https://isnovazasvoe.site'`, no `base`). If deployed to a GitHub Pages subpath (e.g. `/portfolio`), Astro auto-prefixes generated CSS/JS/optimized image URLs and canonical URLs, but **not hardcoded links in templates**. Always wrap internal paths with `withBase()` from `src/lib/paths.ts` (hrefs, favicon, default OG image, `orderUrl` query params) and use `stripBase(Astro.url.pathname)` when comparing active nav links; on a root domain `withBase()` is a no-op. When changing domains, update `astro.config.mjs` `site`, `src/site.config.ts` `siteUrl`, `public/robots.txt`, and `public/CNAME` together.

## iJewel 3D viewer rules (do not break)

- Catalog (`WorkCard.astro`) shows images only. No iframe or iJewel request on `/` or in static HTML.
- `src/lib/ijewel.ts` `normalizeIjewelEmbed()` accepts either:
  - a full standard iJewel `<iframe ...>` snippet (extracts `src`), or
  - a plain HTTPS URL.
- Only `https:` and hosts `ijewel.design` / `ijewel3d.com` (including subdomains) are allowed. Non-iJewel HTML, `<script>` or other tags, multiple iframes, missing `src`, bad protocol, or foreign hosts must fail the build with a clear Russian error message via `src/content.config.ts`.
- `embedSchema` transforms the value to the clean normalized URL, so the rendered page never contains raw embed HTML.
- `JewelViewer.astro` renders only when `work.data.embed` is non-empty. It renders a button (`data-viewer-toggle`) and a hidden empty wrapper; the `<iframe>` is created by the click handler only. Keep `title`, `allow="camera; autoplay; clipboard-write; fullscreen; xr-spatial-tracking; web-share"`, `allowfullscreen` (+ webkit/moz variants), and iJewel's `xr-spatial-tracking` / `execution-while-*` attributes. Do **not** copy fixed `width="1280px" height="720px"`; responsive CSS sets iframe height >= 320px on mobile.
- Verify in `dist/**/*.html` that no `<iframe` or `ijewel` appears before click.

## Order form rules

- `src/components/OrderForm.astro` submits `FormData` with `fetch` to `siteConfig.formEndpoint`. Web3Forms default: `https://api.web3forms.com/submit` + hidden `access_key` from `siteConfig.web3formsAccessKey`.
- The form renders a hidden honeypot (`name="botcheck"`), hidden `language` (`ru`/`en`) and localized `subject`, localized success/error/status messages from `src/i18n/{ru,en}.ts` (chosen by `document.documentElement.lang`), and preserves user input on error (only resets on success).
- Query params `?item=...&url=...` prefill the readonly "interested item" field; build those from the work page's `orderUrl` via `localizedPath()`.
- When the Web3Forms key still contains `ЗАМЕНИТЕ` (or is empty for Web3Forms), the form shows `ui.order.configError` and does not submit. Do not remove this guard.
- For Formspree: set `formEndpoint` to `https://formspree.io/f/<id>`, leave `web3formsAccessKey: ''`; the hidden `access_key` input and key guard are skipped automatically.

## UI, SEO, accessibility

- All UI labels live in `src/i18n/ru.ts` and `src/i18n/en.ts` (`en.ts` is typed as `Ru`, so both dictionaries must have identical keys). Do not hardcode user-facing strings in templates except CMS-controlled content and descriptions.
- `BaseLayout.astro` handles `<html lang>`, canonical URL, `hreflang` (`ru`, `en`, `x-default`), `og:*`, Twitter cards, per-page `title`/`description`/OG image, skip link, light/dark theme meta, and JSON-LD (`ProfessionalService` + `WebSite` on every page plus optional `jsonLd` prop). Pages pass `title`, `description`, `image`, `type`, `noindex`, `locale`, `jsonLd`.
- `/order/` is `noindex,nofollow`; `astro.config.mjs` sitemap `filter` normalizes the `/en` prefix and excludes `/order/`, `/404/`, `/about/` while `src/content/pages/about.md` contains `ЗАМЕНИТЕ`, and `/blog/` while `blogEnabled` is false or no published posts exist. Keep the sitemap filter aligned with `noindex` flags.
- Mobile-first plain CSS in `src/styles/global.css`; must work at 360px width with no horizontal overflow and visible focus styles. Use semantic landmarks, `aria-label` on icon controls, and real alt text on images.
- `blogEnabled` in `src/content/settings/site.json` controls both the nav/footer links and `/blog/` routes in both locales.

## Localization (i18n) — implemented

- Astro i18n routing in `astro.config.mjs`: `defaultLocale: 'ru'`, `locales: ['ru', 'en']`, `prefixDefaultLocale: false`. Russian stays at `/`, English is at `/en/`. `@astrojs/sitemap` gets `i18n` matching this so RU/EN pairs get `xhtml:link hreflang` alternates.
- `src/i18n/index.ts` centralizes `locales`, `defaultLocale`, `localeConfig` (`lang`, `ogLocale`, `dateLocale`, `label`), `getUi()`, `formatDate()`, `getLocaleFromLang()` (for client scripts, which read `document.documentElement.lang`).
- Page bodies live once under `src/components/pages/` and are wrapped by thin routes in `src/pages/` (`locale="ru"`) and `src/pages/en/` (`locale="en"`). When adding a new page, add both wrappers. Use `localizedPath(path, locale)` for all internal links and `stripLocale(Astro.url.pathname)` for active nav checks.
- CMS content uses optional `*_en` fields (`title_en`, `materials_en`, `description_en`, `body_en`, `coverAlt_en`, and `*_en` keys in `src/content/settings/site.json`). `getSettings(locale)` and `src/lib/content.ts` helpers fall back to Russian when an English field is empty. `body_en` is plain text with blank-line-separated paragraphs rendered by `LocalizedBody.astro`; the Russian Markdown body is rendered with `<Content />`.
- Keep `.pages.yml` field names aligned with `src/content.config.ts` schemas. Media uploads are shared between locales.
- `LanguageSwitcher.astro` swaps only the locale prefix of the current path, so slugs stay identical across locales. Categories use stable keys, so `categoryLabel(key, ui)` translates them automatically.
- English pages are indexed even when content falls back to Russian; `/about/` and `/en/about/` stay `noindex` while `ЗАМЕНИТЕ` remains in either locale, and `/blog/` and `/en/blog/` stay `noindex` while the blog is disabled or has no published posts.

## Owner-only configuration / placeholders

Do not invent real names, texts, domains, keys, or 3D model links. Operational values live in:

- `src/site.config.ts` — `siteUrl`, `web3formsAccessKey` (currently populated with the owner's real Web3Forms key; treat as public static-form key, do not log it in docs), `formEndpoint`.
- `astro.config.mjs` (`site`), `src/site.config.ts` (`siteUrl`), `public/CNAME`, `public/robots.txt` — currently `https://isnovazasvoe.site`.
- `src/content/settings/site.json` — owner-filled Russian texts plus translated `*_en` fields (including a provisional `siteName_en` translation of the brand) and `blogEnabled: true`.
- `src/content/pages/about.md` is filled in Russian and English; English versions of works/blog entries are optional `*_en` fields in the same Markdown files. If `ЗАМЕНИТЕ` is ever added back to `about.md`, `/about/` and `/en/about/` automatically become `noindex` and drop out of the sitemap.
- `public/favicon.svg` and `public/og-default.svg` are placeholders; the owner replaces the favicon and OG preview (prefer PNG/JPG 1200x630 for social previews).

GitHub Pages, DNS, Web3Forms account, and Pages CMS connection are owner-only steps documented in `README.md`.

## Safety and encoding notes

- On Windows PowerShell, piping non-ASCII text into `node` stdin (`@'...'@ | node`) or using here-strings can corrupt Cyrillic into `???` or mojibake. Prefer dedicated file-write tools (UTF-8) for files containing Russian text. Verify with `npm run build` and check files for `???` after shell edits.
- Never commit private credentials or tokens; the Web3Forms access key is intentionally public for a static form.
- Keep `.gitignore` excluding `dist/`, `.astro/`, `node_modules/`, `.env*`.
