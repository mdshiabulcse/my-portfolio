# Portfolio backend (Laravel 13 + Filament 5)

Read-only JSON API for the Next.js frontend plus a Filament admin panel at `/admin`.
The API contract is in [`../docs/API.md`](../docs/API.md).

## Setup

```bash
cd backend
composer install
cp .env.example .env            # then edit DB_* (see below)
php artisan key:generate
php artisan migrate --seed      # creates tables + starter content + admin user
php artisan storage:link        # public uploads (avatar, covers, gallery)
php artisan serve --host=127.0.0.1 --port=8000
```

API: <http://127.0.0.1:8000/api/v1> - Admin: <http://127.0.0.1:8000/admin>

### Database

`.env.example` defaults to MySQL (`DB_CONNECTION=mysql`, database `portfolio`, utf8mb4). Create it first:

```sql
CREATE DATABASE portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

PostgreSQL works by setting `DB_CONNECTION=pgsql`. For SQLite: `DB_CONNECTION=sqlite`,
`touch database/database.sqlite`, and remove the other `DB_*` lines. Put real credentials only in `.env` (git-ignored).

### Environment variables

| Variable | Purpose |
| --- | --- |
| `APP_URL` | URL of this backend; used for absolute upload URLs (`avatar_url`, `cover_url`) |
| `FRONTEND_URL` | Next.js origin: allowed by CORS on `/api/*` and target of revalidation webhooks |
| `REVALIDATE_SECRET` | Bearer token sent to `{FRONTEND_URL}/api/revalidate` (must match the frontend). Empty = revalidation disabled |
| `CONTACT_MAIL_TO` | Where contact messages are emailed. Empty = store only. Mailer defaults to `log` |
| `QUEUE_CONNECTION` | `sync` in dev; use `database`/`redis` + a worker in production |
| `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin user created by `db:seed` (**dev defaults: `admin@example.test` / `password`**) |

**Change the admin password** (or the `ADMIN_*` values before seeding) on any shared or production server.
Create extra admins with `php artisan make:filament-user`.

## Admin

Log in at `/admin`. Sections: Content (Projects, Posts, Research notes, Categories, Now items, Timeline),
Profile (Profile singleton, Experiences, Skills, Education, Certifications, Languages, Testimonials), Inbox (Messages:
read-only, mark as read). Every translatable field has one tab per locale (en, bn, fr, es, zh, ja); English is
required, other locales optional - a missing locale falls back to English and the API flags it with `is_fallback`.
Projects, research and now-items can be drag-reordered. Dashboard shows content counts and unread messages.
Saving any content dispatches a cache revalidation to the frontend (failures are logged, never block the save).

Seeded content (profile story, three blog posts, research notes, timeline) is **sample copy** - edit it in the admin.
Seeders are idempotent and never overwrite existing rows.

## SEO (page-wise)

- **Posts, Research notes, Projects**: each edit form has a collapsible **SEO** section (SEO title max 70, description max 170 per language, social image 1200x630, "noindex" toggle). Empty = automatic (the content's own title and excerpt/summary). Returned as `seo` by the detail endpoints.
- **Static pages** (home, about, projects, blog, research, now, contact): **Website -> Page SEO** (edit-only list of the 7 pages, seeded by the migration). Served by `GET /api/v1/seo?locale=xx`, only pages with something filled in that language; revalidation tag `seo`.
- Contract: `docs/API.md` (`GET /seo`, "Detail-page `seo` object").

## Website texts and site settings

Everything the public site shows is editable in the admin, group **Website**.

- **Website texts** (`/admin/site-texts`): every interface string of the Next.js site, per language. The English
  default is shown for each key; an empty field means "use the default". Overrides must keep the same `{placeholders}`
  as the default (validated on save). Strings using ICU plural/select syntax are locked. "Reset to default" removes
  the overrides of a text (also available as a bulk action). Public API: `GET /api/v1/texts?locale=xx`
  (only overrides of exactly that locale; tag `texts`).
- **Site settings** (`/admin/site-settings`, singleton): hero illustration and, for the home page, which sections show
  and how many items the lists show (1-6), plus **Tracking & analytics**: Google tag ID (G-/GTM-/AW-), Meta Pixel ID and a consent toggle (default on).
  Ids are strictly validated (`App\Support\TrackingIds`) and invalid stored values are served as `null`.
  Public API: `GET /api/v1/settings` (tag `settings`).

```bash
php artisan site-texts:import [--path=/path/to/frontend/messages] [--force]
```

Reads `{en,bn,fr,es,zh,ja}.json` (default path `config('portfolio.messages_path')`, env `MESSAGES_PATH`, default
`../frontend/messages`), flattens them to dotted keys and upserts `site_texts`. It always refreshes the defaults, never
touches admin overrides (unless `--force`, which clears them), deletes vanished keys only when they have no override,
and is idempotent. `db:seed` runs it when the messages directory exists.

**Deployment:** after any deploy that adds or changes UI strings in the frontend, run
`php artisan site-texts:import --path=/path/to/frontend/messages` so the admin lists the new keys.

## API quick reference (prefix `/api/v1`, `?locale=` or `X-Locale`)

`GET /health`, `/profile`, `/projects[?featured=1&category=&limit=]`, `/projects/{slug}`, `/categories[?type=post|project]`,
`/posts[?page=&per_page=&category=&q=]`, `/posts/{slug}`, `/research[?status=]`, `/research/{slug}`, `/now`, `/sitemap`,
`POST /contact` (5/min/IP, honeypot field `website`). GET responses carry `Cache-Control: public, max-age=60`.
Rich HTML bodies are sanitized on output (allow-list), headings get ids and a `toc` is returned.

## Tests and code style

```bash
php artisan test      # PHPUnit; uses in-memory SQLite (never touches your MySQL database)
vendor/bin/pint       # code style
```

## Deployment notes

- PHP 8.3+ with php-fpm behind Nginx; document root `public/`; `try_files $uri $uri/ /index.php?$query_string;`.
- `composer install --no-dev --optimize-autoloader`, set `APP_ENV=production`, `APP_DEBUG=false`, real `APP_URL`, DB and mail settings.
- `php artisan migrate --force`, `php artisan storage:link`, then `php artisan optimize` (config/route/view/event cache) and
  `php artisan filament:optimize`.
- Queue worker (supervisor/systemd): `php artisan queue:work --tries=1`, restart on deploy with `php artisan queue:restart`.
  Use `QUEUE_CONNECTION=database` (the jobs table migration is included) or redis.
- Scheduler (if you add scheduled tasks): cron `* * * * * php /path/artisan schedule:run`.
- Make `storage/` and `bootstrap/cache/` writable by the web user; serve `/storage` (the symlink) via Nginx.
- Set `FRONTEND_URL` and `REVALIDATE_SECRET` identically to the frontend's settings.
