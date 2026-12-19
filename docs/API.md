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
  "featured":true,"locales":["en","bn"],"is_fallback":false,"updated_at":"…" }
```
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
`profile`, `projects`, `project:{slug}`, `posts`, `post:{slug}`, `categories`, `research`,
`research:{slug}`, `now`, `sitemap`.

## Admin (Laravel Filament) — `/admin`
CRUD for: Profile (singleton), Experiences, Skills, Education, Certifications, Testimonials, Projects,
Categories, Posts, Research notes, Now items, Timeline entries, Messages (read-only + mark read).
Every translatable field has one tab per locale (en, bn, fr, es, zh, ja).
