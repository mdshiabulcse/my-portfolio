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

`dev`, `build`, `start`, `lint`, `typecheck`, `test` (vitest: message key parity, API client, pure helpers), `mock-api`.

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
