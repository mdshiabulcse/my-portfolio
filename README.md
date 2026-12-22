# shiabul.com — portfolio, blog & research journal

A multilingual, SEO-first personal platform inspired by village life — the pond, the river, fishing and planting rice.

| Part | Folder | Stack |
|---|---|---|
| Public website | [`frontend/`](frontend) | Next.js 16 (App Router), React, TypeScript, Tailwind 4, next-intl |
| Backend + admin panel | [`backend/`](backend) | Laravel 13, Filament 5, MySQL (SQLite for tests) |
| API contract | [`docs/API.md`](docs/API.md) | JSON over HTTP, read-only + contact form |
| Previous static site | [`html/`](html) | Plain PHP/HTML — still deployed by `.github/workflows/deploy.yml` until you switch over |

Languages: English, বাংলা, Français, Español, 中文, 日本語 (locale-prefixed URLs, `hreflang`, per-language content in the admin).

## How it fits together

```
Visitor / Google → Next.js (SSR/ISR, cached) ──JSON──> Laravel API ──> MySQL
                         ▲                                  │
                         └── POST /api/revalidate ◄─────────┘  (on every admin save)
```

You write in the Laravel admin (`/admin`). On save, Laravel tells Next.js which cache tags changed, and the public page updates within seconds — no rebuild.

## Run locally

Prerequisites: PHP 8.4 (with `intl`, `gd`, `mbstring`, `pdo_mysql`), Composer, Node 22+, MySQL 8 (or SQLite).

```bash
# 1. Backend
cd backend
composer install
cp .env.example .env && php artisan key:generate   # then set DB_* and REVALIDATE_SECRET in .env
php artisan migrate --seed
php artisan storage:link
php artisan serve --host=127.0.0.1 --port=8000      # API: /api/v1, admin: /admin

# 2. Frontend (new terminal)
cd frontend
npm install
cp .env.example .env.local     # API_URL=http://127.0.0.1:8000/api/v1, REVALIDATE_SECRET must match the backend
npm run dev                    # http://localhost:3000
```

Admin login after seeding: `admin@example.test` / `password` (**development only — change it before any real deployment**).
`REVALIDATE_SECRET` must be identical in `backend/.env` and `frontend/.env.local`; `FRONTEND_URL` in the backend `.env` must point at the frontend.

No backend handy? `npm run mock-api` in `frontend/` starts a stand-in API on port 8000 with sample content.

## Quality checks

```bash
cd backend  && php artisan test && vendor/bin/pint --test
cd frontend && npm run typecheck && npm run lint && npm test && npm run build
```

CI (`.github/workflows/ci.yml`) runs the same checks on every push/PR that touches `backend/`, `frontend/` or `docs/`.

## Deploy

- **Docker (single server):** copy `.env.example` → `.env`, fill the values, then `docker compose up -d --build`. `deploy/nginx.conf` routes `example.com` → Next.js and `api.example.com` (also the admin) → Laravel. Put TLS in front (Cloudflare, Caddy, certbot). *The Docker files have not been built in this repository's CI yet — run a first build on the server and check the logs.*
- **Hostinger (shared/Cloud Node.js hosting):** step-by-step guide with `.htaccess`, GitHub import or FTP deploy: [`docs/DEPLOY-HOSTINGER.md`](docs/DEPLOY-HOSTINGER.md).
- **Without Docker:** Laravel on php-fpm + Nginx (run `php artisan optimize`, a `queue:work` service, and `storage:link`); Next.js with `node .next/standalone/server.js` behind Nginx, or on Vercel. See `backend/README.md` and `frontend/README.md`.
- **Go-live checklist:** set real `APP_URL`, `FRONTEND_URL`, `NEXT_PUBLIC_SITE_URL`; strong `REVALIDATE_SECRET`; change the admin password; replace the sample blog posts, research notes and village story with your own words; fill in project years; upload your photo and CV in *Profile*; add 301 redirects from old URLs if the domain changes; submit `/sitemap.xml` to Google Search Console.

## Design

The final UI design (PDF + HTML source) lives outside this repo at `C:\shiab\portfolio-redesign\`. Palette: forest `#2D6A4F`, sage `#95D5B2`, terracotta `#E07A5F` (`#B4502F` for text), sand `#F4F1DE`, olive `#1B2621`. Fonts: Fraunces + DM Sans (+ Noto Sans per script).
