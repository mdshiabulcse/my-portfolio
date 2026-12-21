# Portfolio frontend

Next.js 16 (App Router, TypeScript strict) + Tailwind CSS 4 + next-intl. Consumes the Laravel API described in `../docs/API.md`.

## Setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run mock-api     # optional: fake API on http://127.0.0.1:8000 (PORT=8010 to change)
npm run dev          # http://localhost:3000  (redirects to /en)
```

### Environment

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin; used for canonicals, hreflang, sitemap, RSS, JSON-LD (build-time). |
| `API_URL` | Laravel API base (server-only). Default `http://127.0.0.1:8000/api/v1`. |
| `REVALIDATE_SECRET` | Bearer secret accepted by `POST /api/revalidate`. |
| `NEXT_PUBLIC_ASSET_ORIGIN` | Optional extra origin allowed for `next/image` and CSP `img-src`. |

## Scripts

`dev`, `build`, `start`, `lint`, `typecheck`, `test` (vitest: message key parity, API client, text overrides, settings, pure helpers), `mock-api`.

## Structure

```
messages/            UI strings per locale (identical keys; enforced by tests)
scripts/mock-api.mjs Dependency-free mock of every endpoint in docs/API.md
src/app/[locale]/    Pages (home, about, projects, blog, research, now, contact), rss.xml, OG image
src/app/api/         contact (zod + rate limit, proxies to the API) and revalidate (tag webhook)
src/components/      layout/ (header, footer, mobile nav, dialogs), ui/, scenes/ (SVG art), sections/
src/i18n/            routing, navigation helpers, request config
src/lib/             typed API client, types, SEO helpers, formatting, sitemap/RSS builders
src/proxy.ts         next-intl locale routing (Next 16 "proxy", formerly middleware)
```

Rendering: every content fetch uses `next: { revalidate: 60, tags }`; pages export `revalidate = 60`.
Detail pages (`/blog/[slug]` etc.) are generated on demand. The build never needs the API: if it is down,
pages render a themed "unavailable" state that is replaced within 60 seconds.
The backend invalidates caches by calling `POST /api/revalidate` with `{ "tags": [...] }`.

## Admin-managed texts and home settings

Everything on the site is editable from the admin panel:

- **Text overrides** (`GET /texts?locale=xx`, tag `texts`): `src/i18n/request.ts` merges them over `messages/{locale}.json`
  with `applyOverrides` (`src/i18n/overrides.ts`). Keys are dotted paths; an override is applied only if the key exists,
  the default is a plain string (plural/select messages are never overridden), the override is non-empty, its `{placeholder}`
  names equal the default's and its braces are balanced. Anything else is ignored silently. Because the merge happens in
  the request config, `getTranslations` (including `generateMetadata`), server components and the client messages passed
  to `NextIntlClientProvider` all see the overrides.
- **Site settings** (`GET /settings`, tag `settings`): hero scene, plus show/hide and item limit (1-6) for the home page
  sections. `normalizeSettings` (`src/lib/settings.ts`) fills defaults and clamps values, so the page works against an older
  backend. Site name in titles/structured data comes from the profile name (fallback `SITE_NAME`).
- Both fetchers (`getTexts`, `getSettings`) never throw: on failure they return no overrides / default settings.
- Both are cached for 60 s and revalidated immediately when the backend posts the `texts` / `settings` tags to `/api/revalidate`.
  Note the data cache lives in `.next/cache`, so a rebuild against a changed API can serve the previous value for up to a minute.

The mock API serves demo overrides for `en` and reads settings from `MOCK_SETTINGS`, e.g.
`MOCK_SETTINGS='{"hero_scene":"river","home":{"cta":{"show":false},"latest_work":{"limit":2}}}' PORT=8010 npm run mock-api`.

## Page SEO

Titles, descriptions, social images and `noindex` come from the admin:

- Static pages (home, about, projects, blog, research, now, contact): `GET /seo?locale=xx` (`getSeoPages`, tag `seo`).
  Each page's `generateMetadata` calls `buildPageMetadata(key, defaults)`; admin values replace the defaults field by
  field. Defaults: home uses the profile name + headline, `profile.intro` as the description; the other pages use the
  translated `*.metaTitle` / `*.metaDescription` messages. An admin home title is used as-is, others get " | Site name"
  (dropped when the title would exceed 65 characters).
- Detail pages (post, research note, project): the `seo` object of the detail response (`applyDetailSeo`).
- Social image: admin SEO image, else the content cover, else the generated site card.
- `noindex`: the admin flag OR the translation-fallback flag. Filtered/paginated blog lists stay noindex.
- The sitemap and RSS feed cannot see `noindex`; the backend should leave noindex content out of `/sitemap`.
- Locally: `MOCK_SEO='{"home":{"title":"X"}}'` (or keyed by locale) overrides `/seo` in `npm run mock-api`.

## Tracking and cookie consent

Google tag (GA4 `G-…`, Tag Manager `GTM-…`, Ads `AW-…`) and the Meta Pixel come **only from the backend** (`GET /settings` →
`tracking`). The backend serves the value saved in the admin (Site settings → Tracking & analytics) or, when that is empty, its own
`.env` defaults (`GOOGLE_TAG_ID`, `FACEBOOK_PIXEL_ID`, `TRACKING_REQUIRE_CONSENT`) — the frontend has no tracking env variables. Ids are validated with strict patterns
(`src/lib/tracking.ts`); anything invalid is dropped and never reaches a script.

- Nothing configured: no banner, no scripts. Consent required (default): a non-modal banner (`ConsentBanner`) is shown; no
  Google/Meta script is requested until the visitor accepts. The choice is stored 180 days in a first-party cookie plus
  localStorage (`src/lib/consent.ts`). On accept, Google Consent Mode v2 defaults are set to denied, then updated to granted,
  and the Pixel loads. A "Cookie settings" link in the footer reopens the banner; declining later updates Google consent to denied
  and calls `fbq('consent','revoke')`, and `track()` becomes a no-op. Consent not required: scripts load immediately.
- `track({ google, meta })` (`src/lib/track.ts`) is a safe no-op without consent/ids; the contact form fires `generate_lead` / `Lead`.
- The CSP in `next.config.ts` allows only googletagmanager.com, google-analytics.com, analytics.google.com and facebook.com/connect.facebook.net.
- Mock: `MOCK_SETTINGS='{"tracking":{"google_tag_id":"G-TEST123456","facebook_pixel_id":"123456789012345","require_consent":true}}'`.

## Adding a language

1. Add the code to `LOCALES`, `LOCALE_NAMES`, `LOCALE_SHORT` and `OG_LOCALES` in `src/i18n/routing.ts`
   (and to `INTL_LOCALES` in `src/lib/format.ts`, plus the proxy matcher in `src/proxy.ts`).
2. Copy `messages/en.json` to `messages/<code>.json` and translate; `npm test` fails on missing keys or placeholders.
3. For a new script, add a `next/font` entry in `src/lib/fonts.ts` and a `html[lang="<code>"]` rule in `globals.css`.
4. Add the locale to the backend (`locales` in the API) so content translations can be entered.

## Deployment

`output: "standalone"`: `npm run build`, then run `node .next/standalone/server.js` (copy `.next/static` and `public`
next to it) behind Nginx or in Docker. Set `API_URL`, `REVALIDATE_SECRET` at runtime and `NEXT_PUBLIC_SITE_URL`
at build time. Security headers (CSP, frame-ancestors, nosniff, referrer policy) are set in `next.config.ts`.
Set `ALLOW_LOCAL_IMAGES=1` only if the backend storage host resolves to a private IP.
