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
astro.config.mjs              site URL, sitemap integration, Astro image layout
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
    ru.ts                     all Russian UI strings
    index.ts                  locale config, getUi(), formatDate()
  lib/
    ijewel.ts                 iJewel URL/iframe validation and normalization
    categories.ts             stable category keys and label lookup
    paths.ts                  withBase()/stripBase() for GitHub Pages subpath deployment
    settings.ts               typed loader for settings/site.json
    slug.ts                   Cyrillic-to-Latin slug transliteration
  layouts/BaseLayout.astro    HTML shell, SEO/OG, canonical, theme colors
  components/
    Header.astro, Footer.astro
    WorkCard.astro            catalog card (image only, no iframe)
    JewelViewer.astro         click-to-create iJewel iframe
    OrderForm.astro           Web3Forms/Formspree form with honeypot and prefill
  pages/
    index.astro, about.astro, order.astro, 404.astro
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
- Deployment on GitHub Pages uses a repo subpath (`base: '/portfolio'` in `astro.config.mjs`, `site: 'https://chuckis.github.io'`). Astro auto-prefixes generated CSS/JS/optimized image URLs and canonical URLs, but **not hardcoded links in templates**. Always wrap internal paths with `withBase()` from `src/lib/paths.ts` (hrefs, favicon, default OG image, `orderUrl` query params) and use `stripBase(Astro.url.pathname)` when comparing active nav links. When switching to a custom domain root, remove `base` and update `site`, `src/site.config.ts` `siteUrl`, `public/robots.txt`, and create `public/CNAME`; `withBase()` then becomes a no-op.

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
- The form renders a hidden honeypot (`name="botcheck"`), Russian success/error/status messages from `src/i18n/ru.ts`, and preserves user input on error (only resets on success).
- Query params `?item=...&url=...` prefill the readonly "interested item" field; build those from the work page's `orderUrl`.
- When the Web3Forms key still contains `ЗАМЕНИТЕ` (or is empty for Web3Forms), the form shows `ru.order.configError` and does not submit. Do not remove this guard.
- For Formspree: set `formEndpoint` to `https://formspree.io/f/<id>`, leave `web3formsAccessKey: ''`; the hidden `access_key` input and key guard are skipped automatically.

## UI, SEO, accessibility

- All UI labels live in `src/i18n/ru.ts`. Do not hardcode user-facing strings in templates except CMS-controlled content and descriptions.
- `BaseLayout.astro` handles `<html lang>`, canonical URL, `og:*`, Twitter cards, per-page `title`/`description`/OG image, skip link, and light/dark theme meta. Pages pass `title`, `description`, `image`, `type`, `noindex`.
- Mobile-first plain CSS in `src/styles/global.css`; must work at 360px width with no horizontal overflow and visible focus styles. Use semantic landmarks, `aria-label` on icon controls, and real alt text on images.
- `blogEnabled` in `src/content/settings/site.json` controls both the nav/footer links and `/blog/` routes. Blog content is kept in code and CMS but disabled by default.

## Localization (i18n) direction

Prepared for future English/international launch without changing current Russian URLs:

- `src/i18n/index.ts` centralizes `locales`, `defaultLocale`, `localeConfig` (`lang`, `ogLocale`, `dateLocale`, `label`), `getUi()`, `formatDate()`. `src/i18n/ru.ts` is the only UI dictionary today.
- Categories use stable keys, not Russian strings, so labels can be translated independently.
- To add English later: add `src/i18n/en.ts`, extend `locales`/`localeConfig`/`ui`, enable Astro i18n routing with `defaultLocale: 'ru'` and `prefixDefaultLocale: false` (RU stays at `/`, EN at `/en/`), split content/settings by locale or configure Pages CMS i18n, add a language switcher, `hreflang`/canonical per locale, and a `language` field on the order form.

## Owner-only configuration / placeholders

Do not invent real names, texts, domains, keys, or 3D model links. Operational values live in:

- `src/site.config.ts` — `siteUrl`, `web3formsAccessKey` (currently populated with the owner's real Web3Forms key; treat as public static-form key, do not log it in docs), `formEndpoint`.
- `astro.config.mjs` (`site`), `public/CNAME`, `public/robots.txt` — currently `https://example.com` / `example.com`; owner replaces with the real domain.
- `src/content/settings/site.json`, `src/content/pages/about.md`, `src/content/works/*.md` — `ЗАМЕНИТЕ_...` placeholders for names, texts, materials, photos; sample uploads in `src/content/uploads/placeholder-*.jpg`.

GitHub Pages, DNS, Web3Forms account, and Pages CMS connection are owner-only steps documented in `README.md`.

## Safety and encoding notes

- On Windows PowerShell, piping non-ASCII text into `node` stdin (`@'...'@ | node`) or using here-strings can corrupt Cyrillic into `???` or mojibake. Prefer dedicated file-write tools (UTF-8) for files containing Russian text. Verify with `npm run build` and check files for `???` after shell edits.
- Never commit private credentials or tokens; the Web3Forms access key is intentionally public for a static form.
- Keep `.gitignore` excluding `dist/`, `.astro/`, `node_modules/`, `.env*`.
