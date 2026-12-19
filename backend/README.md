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
