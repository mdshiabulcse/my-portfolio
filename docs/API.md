# Portfolio API contract (v1)

Backend: Laravel (`/backend`). Frontend: Next.js (`/frontend`). The frontend is the only API consumer;
the API is read-only except `POST /contact`. Base URL (dev): `http://127.0.0.1:8000/api/v1`.

## Conventions

- **Locales:** `en` (default), `bn`, `fr`, `es`, `zh`, `ja`. Pass `?locale=xx` (preferred) or header `X-Locale: xx`.
- **Localized fields** are returned as plain strings already resolved for the requested locale,
  falling back to `en`. Every translatable entity also returns:
  - `locales`: array of locales that have a real translation (title/name non-empty), always includes `en` when it exists.
  - `is_fallback`: `true` when the requested locale is not in `locales` (frontend then shows a notice and `noindex`).
- Dates: ISO-8601 strings (UTC). `updated_at` on every entity.
- Responses are wrapped: `{ "data": ... }`; lists with pagination add `"meta": {current_page,last_page,per_page,total}`.
- Errors: JSON `{ "message": "...", "errors": {field:[...]} }`; 404 for unknown slug; 422 validation; 429 throttle.
- Public cache headers: `Cache-Control: public, max-age=60` on GETs.
- Unpublished content (draft / future `published_at`) is never returned.
- **Scene** values (illustration chosen in admin): `land | paddy | river | pond | village`.

## Endpoints

### GET /health
`{ "status": "ok" }`

### GET /profile
```json
{ "data": {
  "name": "Md. Shiabul Islam",
  "headline": "Software Engineer (PHP Laravel & Vue.js)",
  "tagline": "I grow reliable web platforms",
  "tagline_secondary": "গ্রামের মাটি থেকে ওয়েবের দুনিয়ায়",
  "intro": "Short 1–2 sentence hero text…",
  "summary": "Career summary text…",
  "story": "<p>HTML village story…</p>",
  "location": "Dhaka, Bangladesh",
  "email": "md.shiabul.cse@gmail.com",
  "avatar_url": "https://…/storage/…png" ,
  "cv_url": null,
  "available_for_work": true,
  "years_experience": 6,
  "socials": [{"type":"linkedin","label":"LinkedIn","url":"https://…"}],
  "stats": [{"value":"6+","label":"Years"},{"value":"9+","label":"Products"},{"value":"100%","label":"Uptime"}],
  "facts": [{"value":"30%","label":"less manual work"}],
  "experiences": [{"id":1,"company":"…","role":"…","location":"…","start":"2021-08","end":null,"description":"…"}],
  "skills": [{"group":"Backend","items":["PHP","Laravel"]}],
  "education": [{"degree":"…","institution":"…","period":"Aug 2022 – 2025"}],
  "certifications": [{"title":"PHP & Laravel Development","issuer":"Creative IT","period":"Nov 2019 – 2020"}],
  "languages": [{"name":"English","level":"Fluent"}],
  "testimonials": [{"id":1,"name":"Philip Lungu","role":"Director, ugzambia.com","quote":"…"}],
  "counts": {"projects":9,"posts":3,"research":3},
  "locales": ["en","bn"], "is_fallback": false, "updated_at": "…"
}}
```

### GET /projects  (`?featured=1&category=slug&limit=n`)
List of **ProjectSummary**, ordered by the admin drag-order (`sort_order` ascending), then newest first. `year` may be `null`:
```json
{ "slug":"vision-eye-hospital","title":"…","summary":"…","status":"growing|harvested",
  "category":{"slug":"healthcare","name":"Healthcare"},"tags":["Laravel","Vue.js"],
  "scene":"paddy","cover_url":null,"year":2021,"featured":true,
  "locales":["en"],"is_fallback":false,"updated_at":"…" }
```
### GET /projects/{slug}
ProjectSummary plus `role`, `live_url`, `steps:{problem,approach,result}` (strings),
`metrics:[{value,label}]`, `body_html` (nullable), `gallery:[url]`, `related_posts:[PostSummary]`.

### GET /categories  (`?type=post|project`)
`[{ "slug":"laravel","name":"Laravel","count":3 }]` (count = published items; categories with 0 published items are omitted; `type` outside post|project -> 422).

### GET /posts  (`?page=1&per_page=9&category=slug&q=text`)
List of **PostSummary** with `meta`:
```json
{ "slug":"zero-downtime-deploys","title":"…","excerpt":"…","category":{"slug":"laravel","name":"Laravel"},
  "published_at":"2026-12-12T09:00:00Z","reading_minutes":6,"scene":"river","cover_url":null,
  "featured":true,"noindex":false,"locales":["en","bn"],"is_fallback":false,"updated_at":"…" }
```
`noindex` mirrors the admin's SEO flag so feeds can skip hidden posts. Content flagged noindex (and static pages flagged in Page SEO) is omitted from `GET /sitemap`.
### GET /posts/{slug}
PostSummary plus `body_html` (headings carry `id` attributes), `toc:[{id,text,level}]` (h2/h3),
`seo:{title,description}`, `author:{name}`, `related:[PostSummary]` (max 3, same category first).

### GET /research  (`?status=casting|caught|seed`)
```json
{ "slug":"headless-laravel-nextjs-seo","title":"…","summary":"…","status":"casting|caught|seed",
  "progress":60,"tags":["SEO"],"published_at":"…","locales":["en"],"is_fallback":false,"updated_at":"…" }
```
### GET /research/{slug}
Summary plus `body_html`, `toc`, `seo`.

### GET /now
```json
{ "data": { "updated_at":"…",
  "items":[{"type":"building|learning|reading","text":"This portfolio"}],
  "timeline":[{"date":"2026-12-01","title":"Launched …","description":"…"}] }}
```
### GET /sitemap
`{ "data": [ {"type":"static","path":"","locales":["en","bn","fr","es","zh","ja"],"updated_at":"…"},
{"type":"project","slug":"…","locales":["en"],"updated_at":"…"}, {"type":"post",…}, {"type":"research",…} ] }`
Static paths: `""`, `about`, `projects`, `blog`, `research`, `now`, `contact`.

### GET /texts  (`?locale=xx`)
Admin overrides of the website's interface texts (the strings that otherwise come from
`frontend/messages/{locale}.json`). Returns **only the overridden keys for exactly the requested locale**
(no cross-locale fallback; keys without an override keep the frontend's own default text):
```json
{ "data": { "home.ctaTitle": "Let's build something together", "footer.blurb": "…" } }
```
Keys are dotted paths into the messages file. Values are plain text (no HTML). ICU placeholders such as `{name}`
must be exactly the same set as in the default text (the backend validates this when saving; the frontend
also ignores any override whose placeholders differ or whose braces are unbalanced). Tag: `texts`.

### GET /settings
Home-page and layout settings managed in the admin ("Site settings", a singleton):
```json
{ "data": {
  "hero_scene": "land",
  "home": {
    "latest_work":     { "show": true, "limit": 3 },
    "latest_writing":  { "show": true, "limit": 3 },
    "latest_research": { "show": true, "limit": 3 },
    "about":           { "show": true },
    "experience":      { "show": true },
    "testimonials":    { "show": true },
    "cta":             { "show": true }
  },
  "tracking": {
    "google_tag_id": "G-XXXXXXXXXX",
    "facebook_pixel_id": "123456789012345",
    "require_consent": true
  },
  "updated_at": "…" } }
```
`tracking.google_tag_id` is a GA4 measurement id (`G-…`), a Google Tag Manager container (`GTM-…`) or a Google Ads id (`AW-…`); `facebook_pixel_id` is the numeric Meta Pixel id; either may be `null` (= off). `require_consent` (default `true`): when true the frontend loads
no tracking script until the visitor accepts in the cookie banner. The backend is the single source
of truth: a value saved in the admin wins, otherwise the backend `.env` defaults `GOOGLE_TAG_ID`, `FACEBOOK_PIXEL_ID` and
`TRACKING_REQUIRE_CONSENT` are served (invalid ids are returned as `null`). The frontend has **no** tracking settings of its own,
and must still validate ids against strict patterns before using them (never interpolate unvalidated text into scripts).
`limit` is 1–6. `hero_scene` is one of `land | paddy | river | pond | village`. Tag: `settings`.

### GET /seo  (`?locale=xx`)
Admin-managed SEO for the **static pages**, keyed by page: `home`, `about`, `projects`, `blog`, `research`, `now`, `contact`.
Only pages that have at least one filled field are returned; every field is optional and resolved for the requested
locale only (no cross-locale fallback — a missing value means "use the frontend default"):
```json
{ "data": {
  "home":  { "title": "Custom <title>", "description": "Custom meta description", "image_url": "https://…/storage/seo/home.jpg", "noindex": false },
  "about": { "title": null, "description": "…", "image_url": null, "noindex": false }
}}
```
`title` ≤ 70 and `description` ≤ 170 characters (validated in the admin). `noindex: true` makes the frontend emit
`robots: noindex, follow` for that page in that locale. An empty result is `{ "data": {} }`. Tag: `seo`.

### Detail-page `seo` object
`GET /posts/{slug}`, `GET /research/{slug}` and `GET /projects/{slug}` all return
`"seo": { "title": string, "description": string, "image_url": string|null, "noindex": boolean }`.
`title`/`description` are the admin's SEO values for the requested locale, falling back to the content's own
title and excerpt/summary (so they are never empty); `image_url` is the admin's social image or `null` (the frontend then
uses the cover, then the generated site card); `noindex` is the admin's flag.

### POST /contact
Body `{ "name","email","message","website" }` (`website` is a honeypot: must be empty).
Validation: name 2–100, email valid, message 10–3000. Rate limit 5/min/IP.
If the honeypot `website` is filled the API still answers `201` but stores/sends nothing (silent drop).
`201 {"message":"Thanks! I'll reply within 24 hours."}`. Stored in `messages`; optional mail to the owner.

## Cache invalidation (backend → frontend)

On create/update/delete of any content model, Laravel sends (queued, failure-tolerant, 3s timeout):

`POST {FRONTEND_URL}/api/revalidate`  `Authorization: Bearer {REVALIDATE_SECRET}`
`{ "tags": ["posts","post:zero-downtime-deploys","sitemap"] }`

Tags used by the frontend `fetch(..., { next: { tags } })`:
`profile`, `texts`, `settings`, `seo`, `projects`, `project:{slug}`, `posts`, `post:{slug}`, `categories`, `research`,
`research:{slug}`, `now`, `sitemap`.

## Admin (Laravel Filament) — `/admin`
CRUD for: Website texts (edit-only list of every interface string, per language, with the default shown and "reset"), Site settings (singleton), Profile (singleton), Experiences, Skills, Education, Certifications, Testimonials, Projects,
Categories, Posts, Research notes, Now items, Timeline entries, Messages (read-only + mark read).
Every translatable field has one tab per locale (en, bn, fr, es, zh, ja).
