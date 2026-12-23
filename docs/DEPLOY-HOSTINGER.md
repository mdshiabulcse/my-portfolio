# Deploy on Hostinger — step by step (frontend + API)

- **Part 1 — the frontend** (`/frontend`, the public website, a Node.js app). Its `.htaccess` is **`frontend/.htaccess`**.
- **Part 2 — the backend** (`/backend`, Laravel API + admin, a PHP app). Its `.htaccess` files are **`backend/public/.htaccess`** (already in place, used automatically) and **`backend/.htaccess`** (fallback).

The backend must be online first (Part 2), then deploy the frontend (Part 1). Each app keeps its own `.htaccess` inside its own folder — nothing lives in a separate location.

> Menu names in hPanel change from time to time. If a label below differs slightly, look for the closest one.
> This guide has not been run against a live Hostinger account — follow the verification steps (Step 8) after each deploy.

---

# PART 1 — Frontend (Next.js on Hostinger Node.js hosting)

## 0. Understand what you are deploying

| | |
|---|---|
| What it is | A **Node.js** application (Next.js 16, server-side rendering + cached pages). It is **not** a folder of static files. |
| Why not "upload to public_html" | The site fetches data from the backend, refreshes pages when you publish, and has a contact-form endpoint. A static export cannot do that. |
| What you need from Hostinger | A plan that can run **Node.js web apps** (in hPanel: *Websites → Add website → Node.js Apps*; usually Business/Cloud plans), or a **VPS** (see Step 11). Classic *Premium/Single shared hosting without Node.js* cannot run this site. |
| Where `.htaccess` fits | On Hostinger Node.js hosting, Apache/LiteSpeed sits in front of your app. `.htaccess` handles **HTTPS, www redirect, old-URL redirects, compression and blocking secret files**. The Node app does everything else. |

## 1. Before you start (checklist)

- [ ] The **backend is live** (Part 2 below) at its own address, e.g. `https://api.shiabul.com` (`https://api.shiabul.com/api/v1/health` must return `{"status":"ok"}`).
- [ ] The backend's `.env` has `APP_URL=https://api.shiabul.com`, `FRONTEND_URL=https://shiabul.com` and a strong `REVALIDATE_SECRET`.
- [ ] You own the domain and can edit its DNS (Hostinger DNS is fine).
- [ ] The code is pushed to GitHub (needed for Methods A and B).
- [ ] You have replaced the sample blog posts / research / story in the admin, and changed the admin password.

### Production values you will use (write them down)

| Name | Example | Where it is used |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://shiabul.com` | **Build time.** Canonical links, sitemap, share cards. No trailing slash. |
| `API_URL` | `https://api.shiabul.com/api/v1` | **Build time and run time.** Where the site reads its data. |
| `NEXT_PUBLIC_ASSET_ORIGIN` | `https://api.shiabul.com` | **Build time.** Allows images uploaded in the admin (covers, screenshots). |
| `REVALIDATE_SECRET` | a long random string | **Run time.** Must be identical in the backend `.env`. Generate: `openssl rand -hex 32`. |
| `NODE_ENV` | `production` | Run time. |

> **Important:** `NEXT_PUBLIC_SITE_URL`, `API_URL` and `NEXT_PUBLIC_ASSET_ORIGIN` are baked into the build (security headers and image rules are computed
> while building). If you change them, you must **rebuild and redeploy**. `REVALIDATE_SECRET` can be changed any time in hPanel (then restart).
> Never put tracking IDs here — Google tag / Meta Pixel are configured in the backend (admin → Site settings, or backend `.env`).

## 2. Choose a method

| Method | Best when | Effort |
|---|---|---|
| **A. Import from GitHub in hPanel** (Hostinger builds it) | Simplest. You have a Node.js plan with enough memory to build. | Low |
| **B. GitHub Actions builds, then uploads by FTP** | The build runs out of memory on Hostinger, or you want a one-click "Deploy" button. | Medium |
| **C. Build on your own computer and upload** | Only if your computer runs **Linux/WSL**. **Do not** upload a build made on Windows/macOS: it contains OS-specific image tools (`sharp`) that crash on Hostinger's Linux servers. | Medium |

---

## Method A — Import from GitHub (recommended)

1. **hPanel → Websites → Add website → Node.js Apps** (wording may vary) → **Import Git repository** → connect GitHub and choose this repository, branch `main`.
2. **Framework preset:** Next.js. **Node version:** 22 (or the newest LTS offered).
3. **Root directory:** `frontend`   ← important, the app is not at the repo root.
4. **Build command:** `npm install && npm run build`
5. **Start command / entry file:** `npm start`  (if only a file name is accepted, use `node_modules/next/dist/bin/next` with argument `start`).
6. **Environment variables** — add all five from the table above (`NEXT_PUBLIC_SITE_URL`, `API_URL`, `NEXT_PUBLIC_ASSET_ORIGIN`, `REVALIDATE_SECRET`, `NODE_ENV`) **before** the first build.
7. Click **Deploy**. Wait for the build log to finish without errors (first build takes a few minutes).
8. Continue with **Step 5 (domain)**, **Step 6 (.htaccess)** and **Step 8 (verify)**.

*If the build fails with "out of memory" or "killed":* use Method B.

## Method B — GitHub Actions builds, then FTP

The repo already contains `.github/workflows/deploy-frontend-hostinger.yml` (manual **Run workflow** button; it never deploys by accident).

1. **Create the Node.js app in hPanel first** (Websites → Add website → Node.js Apps → *Upload your website files* / empty app). Choose Node 22.
   Note the **application root folder** (File Manager path, e.g. `domains/shiabul.com/nodejs`) and set the **startup file** to `server.js`.
2. **Create an FTP account** (hPanel → Files → FTP Accounts) whose home folder can reach that app folder. Note host, username, password.
3. In GitHub: **Settings → Secrets and variables → Actions**:
   - *Secrets:* `HOSTINGER_FTP_HOST`, `HOSTINGER_FTP_USERNAME`, `HOSTINGER_FTP_PASSWORD`, `HOSTINGER_FRONTEND_DIR` (the app folder path **ending with `/`**, relative to the FTP home, e.g. `domains/shiabul.com/nodejs/`), `REVALIDATE_SECRET`.
   - *Variables:* `SITE_URL` (`https://shiabul.com`), `API_URL` (`https://api.shiabul.com/api/v1`), `ASSET_ORIGIN` (`https://api.shiabul.com`).
4. In hPanel, add the **runtime** environment variables to the app: `API_URL`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ASSET_ORIGIN`, `NODE_ENV=production`.
5. GitHub → **Actions → "Deploy frontend to Hostinger (Node.js)" → Run workflow.** It type-checks, tests, builds on Linux, packages
   (`frontend/scripts/package-hostinger.mjs`) and uploads. The bundle contains a `tmp/restart.txt` file that changes every deploy; Passenger restarts the app when it changes.
6. If the site does not pick up the new version, open the app in hPanel and press **Restart**.
7. Continue with **Steps 5, 6 and 8**.

## Method C — Build on Linux/WSL yourself

```bash
cd frontend
NEXT_PUBLIC_SITE_URL=https://shiabul.com API_URL=https://api.shiabul.com/api/v1 NEXT_PUBLIC_ASSET_ORIGIN=https://api.shiabul.com npm run build
node scripts/package-hostinger.mjs          # creates frontend/dist-hostinger/
```
Upload the **contents** of `dist-hostinger/` (not the folder itself) to the Node.js app folder with hPanel File Manager or FTP (zip it first for speed and
extract on the server). Set the startup file to `server.js`, add the runtime variables, and restart the app.

---

## 5. Connect the domain and HTTPS

1. hPanel → the Node.js app → **Domain**: attach `shiabul.com` (and `www.shiabul.com`).
2. DNS (Hostinger DNS zone): `A` record for `@` and `www` → the IP shown in hPanel. Remove any old record that points elsewhere.
3. **SSL**: hPanel → Security → SSL → install/enable the free SSL for both names. Wait until it shows *Active*.
4. Keep the backend on its own host name (`api.shiabul.com`) with its own SSL.

## 6. Add the `.htaccess` rules

File in this repo: **`frontend/.htaccess`**.

1. hPanel → **File Manager** → open the Node.js app's root folder (the one that contains `server.js`) → turn on *Show hidden files*.
2. Open the existing `.htaccess` (hPanel created it for the app). **It contains a block between `PASSENGER CONFIGURATION BEGIN` and `END` — do not remove it.**
3. Copy the rules from `frontend/.htaccess` and paste them **below** that block. Replace `shiabul.com` with your domain.
4. Save. (If you get a 500 error, remove the last block you added and re-add it piece by piece — usually a typo or a module your plan lacks.)

What the rules do: force **HTTPS**; redirect **www → non-www** (one canonical host for SEO); redirect old `index.php` URLs from your previous site to `/en`;
add **HSTS**; **compress** text files; **block** hidden/secret files (`.env`, logs, `.md`).

> Do not upload `.htaccess` through FTP/Actions — it would overwrite the Passenger block and stop the app. The workflow already excludes it.

## 7. Backend side (once)

In the backend `.env` on the server: `FRONTEND_URL=https://shiabul.com` and the same `REVALIDATE_SECRET` as the frontend, then `php artisan config:clear`.
In the admin: change texts, add tracking IDs (Site settings), upload the CV and your photo, check **Page SEO**. Run
`php artisan site-texts:import --path=/path/to/frontend/messages` after releases that add new interface texts.

## 8. Verify (do this after every deploy)

```bash
curl -I https://shiabul.com                       # 301 -> /en or 200, over HTTPS
curl -I http://www.shiabul.com                    # 301 -> https://shiabul.com
curl -s https://shiabul.com/en | grep -o "<title>[^<]*"      # your title
curl -s https://shiabul.com/sitemap.xml | head -20           # https://shiabul.com/... URLs, not localhost
curl -s https://shiabul.com/robots.txt                       # Sitemap: https://shiabul.com/sitemap.xml
# cache refresh from the backend (replace SECRET):
curl -s -X POST https://shiabul.com/api/revalidate -H "Authorization: Bearer SECRET" -H "Content-Type: application/json" -d '{"tags":["posts"]}'
#   -> {"revalidated":["posts"]}     (401 = secret mismatch)
```
Then in a browser: open `/en`, `/bn`, a project page (screenshot shows), a blog post, the contact form (send a test message and delete it in the admin inbox),
switch language, and test on a phone. Edit a text in the admin and confirm it appears on the site within a minute.
Finally submit `https://shiabul.com/sitemap.xml` in **Google Search Console** and check Page indexing after a few days.

## 9. Updating the site later

- **Method A:** push to `main`, then press **Redeploy** in hPanel (or enable auto-deploy).
- **Method B:** GitHub → Actions → *Run workflow*.
- Content changes (posts, projects, texts, SEO, settings) never need a redeploy — they refresh by themselves.
- **Rollback:** Method A: redeploy the previous commit. Method B: re-run the workflow on an older commit/tag.

## 10. Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| **503 / "Service unavailable"** right after deploy | App is not running. hPanel → Node.js app → check logs, startup file is `server.js` (Methods B/C) or `npm start` (A), then **Restart**. |
| **500 on every page** | Wrong `API_URL`, backend offline, or missing env vars. The site shows a friendly "pond is quiet" page when only the backend is down — a hard 500 means the app itself failed; read the app log. |
| Build "killed" / out of memory | Use Method B (build on GitHub). |
| Build fails at `globals.css` with "sandbox or firewall that blocks connections" / "workerThreads" | Hostinger's builder blocks the local socket Next.js uses for PostCSS/Tailwind. Fixed in `frontend/next.config.ts` (`experimental.turbopackPluginRuntimeStrategy: "workerThreads"`) — pull the latest code and redeploy. If it ever returns, set the build command to `npx next build --webpack`. |
| Images (covers/screenshots) broken | `NEXT_PUBLIC_ASSET_ORIGIN` / `API_URL` were not set **at build time**, or the backend `APP_URL` is wrong (image URLs must be `https://api…/storage/...`). Rebuild. |
| `sharp` / "Could not load the sharp module" errors | The build was made on Windows/macOS. Rebuild on Linux (Method A or B). |
| Pages show **old** content | Backend `FRONTEND_URL` or `REVALIDATE_SECRET` wrong. Test the `curl .../api/revalidate` command in Step 8; pages also self-refresh every 60 seconds. |
| Canonical / sitemap show `localhost` | `NEXT_PUBLIC_SITE_URL` missing at build time. Rebuild. |
| Redirect loop (too many redirects) | An HTTPS rule duplicated by Hostinger's own "Force HTTPS" toggle — disable one of them, or keep only the `.htaccess` rule. |
| `.htaccess` change breaks the site | Restore the Passenger block; add your rules back one by one. |
| Contact form returns an error | Backend unreachable from the host, or the backend rate limit (5 per minute) was hit. Check `API_URL` and the backend log. |
| Google/Meta tracking does not load | IDs are set in the **backend** (admin → Site settings → Tracking & analytics, or backend `.env`). With consent required, scripts load only after "Accept". |

## 11. If your plan has no Node.js (use a VPS instead)

Hostinger VPS (Ubuntu): the repository already contains a production stack — `docker-compose.yml` (MySQL, Laravel, queue worker, Next.js, nginx) and `deploy/nginx.conf`.
On the VPS: install Docker, clone the repo, `cp .env.example .env` and fill it, `docker compose up -d --build`, then put TLS in front (Cloudflare, Caddy or certbot).
On a VPS you use nginx, so `.htaccess` is not needed. `deploy/nginx.conf` only routes traffic: do the HTTPS redirect and the www → non-www redirect in your TLS layer (Cloudflare or Caddy) or add them to that file. The Docker files have not been run yet; read the first build's logs carefully.

---

# PART 2 — Backend (Laravel API + admin on Hostinger PHP hosting)

The backend is a normal PHP app, so it runs on standard Hostinger shared/Cloud hosting (PHP 8.2+; this project is tested on PHP 8.4) with MySQL.
Use its own sub-domain, e.g. `api.shiabul.com`. The admin panel is at `https://api.shiabul.com/admin`.

## B1. Create the sub-domain with the right document root

1. hPanel → **Domains → Subdomains** → create `api.shiabul.com`.
2. Set its **document root (custom folder) to the `public` folder of the backend**, e.g. `domains/shiabul.com/api/public`.
   The backend project folder (the one with `artisan`, `app/`, `vendor/`) is the folder **above** `public`.
   Keeping everything except `public/` outside the web root is what keeps `.env` and the code private.
3. **Advanced → PHP Configuration**: choose **PHP 8.4** (or 8.3), and enable the extensions `intl`, `gd`, `mbstring`, `pdo_mysql`, `fileinfo`, `zip`, `dom`, `curl`, `openssl`.
4. Enable the free **SSL** for `api.shiabul.com`.

## B2. The two `.htaccess` files (already in the project)

| File | What it does |
|---|---|
| **`backend/public/.htaccess`** | Used automatically when the document root is `public` (the setup above). Laravel's own routing rules, plus: force **HTTPS** (skipped for localhost/`*.test`), only `index.php` may run as PHP, hidden/secret files blocked, **HSTS** + basic security headers, compression, and browser caching for uploaded images. Nothing to edit. |
| **`backend/.htaccess`** | **Fallback only**, for the rare case you cannot change the document root and it stays at the project folder. It sends every request into `public/` and blocks `.env`, `vendor/`, `app/`… Do not use this as a substitute for setting the document root to `public` if you can avoid it. |

Both ship with the code, so uploading/cloning the project is enough. If the API shows a 500 error right after upload, rename `public/.htaccess`
temporarily: if the error disappears, a module your plan lacks is the cause — tell me the Hostinger error log line and remove that block.

## B3. Upload the code and install

- **Upload:** hPanel → Git (clone the repo) or File Manager/FTP. Only the `backend/` folder content is needed.
- **SSH** (hPanel → Advanced → SSH Access) in the backend folder:
  ```bash
  composer install --no-dev --optimize-autoloader
  cp .env.example .env && php artisan key:generate
  ```
- Edit `.env` (File Manager or `nano`): `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.shiabul.com`, the MySQL values from hPanel → Databases
  (`DB_HOST=localhost` on Hostinger, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`), `FRONTEND_URL=https://shiabul.com`, `REVALIDATE_SECRET` (same as the frontend),
  optional `GOOGLE_TAG_ID`, `FACEBOOK_PIXEL_ID`, `TRACKING_REQUIRE_CONSENT`, `CONTACT_MAIL_TO`, and mail settings if you want contact emails.
- Then:
  ```bash
  php artisan migrate --force
  php artisan db:seed --force          # first install only: your profile, projects, sample content
  php artisan storage:link             # makes /storage/... (uploaded images) public
  php artisan site-texts:import --path=/full/path/to/frontend/messages   # needs the frontend messages folder on the server
  php artisan optimize
  ```
  (`storage:link` must be run on the server; if symlinks are not allowed, ask Hostinger support or copy uploads to `public/storage`.)
- **Admin user:** create your own on the server and do not keep the demo login:
  `php artisan tinker --execute="App\Models\User::create(['name'=>'Your Name','email'=>'you@example.com','password'=>bcrypt('a-long-unique-password')]);"`
- **Scheduler/queue:** the default `QUEUE_CONNECTION=sync` needs no worker. Add a cron job (hPanel → Advanced → Cron Jobs, every minute) only if you later enable queues or scheduled tasks:
  `cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1`

## B4. Verify the API

```bash
curl -s https://api.shiabul.com/api/v1/health            # {"status":"ok"}
curl -I http://api.shiabul.com/api/v1/health             # 301 -> https
curl -s https://api.shiabul.com/api/v1/profile | head -c 200
curl -I https://api.shiabul.com/.env                     # must be 403 or 404, never 200
curl -I https://api.shiabul.com/composer.json            # 404 (outside public/)
```
Open `https://api.shiabul.com/admin/login`, sign in, check an image upload (a project cover) and that it opens at `https://api.shiabul.com/storage/...`.

## B5. Troubleshooting the API

| Symptom | Fix |
|---|---|
| 500 on every URL | Wrong PHP version or missing extension; read `storage/logs/laravel.log`; make sure `storage/` and `bootstrap/cache/` are writable (755/775). |
| `No application encryption key` | `php artisan key:generate`, then `php artisan config:clear`. |
| Admin loads but images are broken | `php artisan storage:link` not run, or `APP_URL` is wrong. |
| Infinite redirects | Hostinger "Force HTTPS" plus the `.htaccess` rule: keep only one. |
| `/.env` reachable | The document root is the project folder and `backend/.htaccess` is missing or ignored — set the document root to `public`. |
| Frontend cannot read data | `API_URL` in the frontend, CORS is not needed (server-side requests); check the API URL opens in a browser and SSL is valid. |

---

# বাংলায় সংক্ষিপ্ত নির্দেশিকা (Bangla summary)

> উপরের ইংরেজি গাইডটিই মূল গাইড। এটি তারই সংক্ষিপ্ত বাংলা রূপ, যাতে ধাপগুলো দ্রুত বোঝা যায়।

## ১. কী কোথায় চলবে

| অংশ | ফোল্ডার | ধরন | Hostinger-এ কোথায় |
|---|---|---|---|
| **ফ্রন্টএন্ড** (পাবলিক ওয়েবসাইট) | `frontend/` | Node.js অ্যাপ (Next.js) | Node.js অ্যাপ সাপোর্ট করে এমন প্ল্যান (সাধারণত Business/Cloud) অথবা VPS |
| **ব্যাকএন্ড** (API + অ্যাডমিন প্যানেল) | `backend/` | PHP অ্যাপ (Laravel) | সাধারণ PHP হোস্টিং + MySQL, আলাদা সাবডোমেইনে (যেমন `api.shiabul.com`) |

- সাধারণ শেয়ার্ড প্ল্যানে (Node.js ছাড়া) ফ্রন্টএন্ড চলবে না। ওয়েবসাইটটি শুধু কিছু ফাইলের ফোল্ডার নয়, এটি ব্যাকএন্ড থেকে ডেটা আনে এবং পোস্ট প্রকাশ করলে নিজে থেকে হালনাগাদ হয়।
- **আগে ব্যাকএন্ড অনলাইনে তুলুন, তারপর ফ্রন্টএন্ড।**

## ২. `.htaccess` ফাইল: প্রতিটি অ্যাপের নিজের ফোল্ডারে

| ফাইল | কখন কাজ করে | কী করে |
|---|---|---|
| `frontend/.htaccess` | হাত দিয়ে মার্জ করতে হয় (নিচে দেখুন) | HTTPS বাধ্যতামূলক; `www` থেকে `www`-ছাড়া ডোমেইনে রিডাইরেক্ট; পুরোনো `index.php` লিংক `/en`-এ; কম্প্রেশন; HSTS; `.env`/লগ ইত্যাদি গোপন ফাইল বন্ধ |
| `backend/public/.htaccess` | ডকুমেন্ট রুট `public` হলে নিজে থেকেই | Laravel-এর রাউটিং নিয়ম + HTTPS বাধ্যতামূলক (লোকালহোস্টে নয়); শুধু `index.php` PHP হিসেবে চলবে; গোপন ফাইল বন্ধ; নিরাপত্তা হেডার; কম্প্রেশন; ছবির জন্য ক্যাশ |
| `backend/.htaccess` | শুধু বিকল্প হিসেবে | ডকুমেন্ট রুট `public`-এ সেট করা না গেলে সব অনুরোধ `public/`-এ পাঠায় এবং `.env`, `vendor/`, `app/` ইত্যাদি আটকে দেয় |

### ফ্রন্টএন্ডের `.htaccess` যেভাবে বসাবেন

1. hPanel → **File Manager** → Node.js অ্যাপের মূল ফোল্ডার (যেখানে `server.js` আছে) খুলুন এবং *Show hidden files* চালু করুন।
2. সেখানে hPanel-এর তৈরি করা `.htaccess` খুলুন। এতে `PASSENGER CONFIGURATION BEGIN` থেকে `END` পর্যন্ত একটি অংশ আছে। **এটি কখনো মুছবেন বা বদলাবেন না**, এটিই আপনার অ্যাপ চালু রাখে।
3. `frontend/.htaccess`-এর নিয়মগুলো কপি করে ওই অংশের **নিচে** পেস্ট করুন। `shiabul.com` বদলে আপনার ডোমেইন লিখুন।
4. সেভ করুন। সাইটে 500 এরর এলে শেষে যোগ করা অংশটি সরিয়ে একটু একটু করে আবার যোগ করুন।

> **সতর্কতা:** `.htaccess` ফাইল FTP বা GitHub Actions দিয়ে আপলোড করবেন না। তাহলে Hostinger-এর `PASSENGER` অংশ মুছে যাবে এবং অ্যাপ বন্ধ হয়ে যাবে। তাই ডিপ্লয় স্ক্রিপ্ট ইচ্ছা করেই এটি বাদ দেয়।

### ব্যাকএন্ডের `.htaccess`

- সাবডোমেইনের **ডকুমেন্ট রুট `backend/public` ফোল্ডারে** সেট করুন (hPanel → Domains → Subdomains → কাস্টম ফোল্ডার)। তাহলে `backend/public/.htaccess` নিজে থেকেই কাজ করবে, আর কিছু করতে হবে না।
- এতে `.env` ও সোর্স কোড ওয়েব-রুটের বাইরে থাকে, যা সবচেয়ে নিরাপদ।
- `backend/.htaccess` শুধু তখনই কাজে লাগবে যখন কোনোভাবেই ডকুমেন্ট রুট বদলানো যায় না।

## ৩. ফ্রন্টএন্ড ডিপ্লয় (পার্ট ১): ধাপে ধাপে

1. **প্ল্যান দেখুন:** hPanel-এ *Websites → Add website → Node.js Apps* আছে কি না। না থাকলে প্ল্যান আপগ্রেড করুন অথবা VPS নিন।
2. **মান ঠিক করুন:**
   - `NEXT_PUBLIC_SITE_URL` = `https://shiabul.com`
   - `API_URL` = `https://api.shiabul.com/api/v1`
   - `NEXT_PUBLIC_ASSET_ORIGIN` = `https://api.shiabul.com`
   - `REVALIDATE_SECRET` = একটি লম্বা র‍্যান্ডম স্ট্রিং (ব্যাকএন্ডের `.env`-এর সাথে হুবহু এক)
   - `NODE_ENV` = `production`
3. **একটি পদ্ধতি বেছে নিন:**
   - **ক. GitHub থেকে ইমপোর্ট (সবচেয়ে সহজ):** Git রিপোজিটরি সংযুক্ত করুন, Root directory `frontend`, Build `npm install && npm run build`, Start `npm start`, Node 22। সব এনভায়রনমেন্ট ভ্যারিয়েবল **প্রথম বিল্ডের আগে** দিন।
   - **খ. GitHub Actions + FTP:** hPanel-এ খালি Node.js অ্যাপ বানান (স্টার্টআপ ফাইল `server.js`), FTP অ্যাকাউন্ট খুলুন, GitHub-এ secrets ও variables বসান, তারপর *Actions → Deploy frontend to Hostinger → Run workflow*। বিল্ড Linux-এ হয়, তাই ছবির টুল ঠিকভাবে চলে।
   - **গ. নিজের Linux/WSL-এ বিল্ড করে আপলোড:** `npm run build` তারপর `node scripts/package-hostinger.mjs`, এরপর `dist-hostinger/`-এর **ভেতরের সব কিছু** আপলোড করুন।
4. **ডোমেইন ও SSL:** অ্যাপে ডোমেইন যুক্ত করুন, DNS-এ `@` ও `www` রেকর্ড দিন, ফ্রি SSL চালু করুন।
5. **`.htaccess` মার্জ করুন** (উপরের ২ নম্বর অংশ)।
6. **যাচাই করুন:** `curl -I https://shiabul.com`, `/sitemap.xml`-এ `localhost` নেই কি না, `/robots.txt`, এবং `/api/revalidate` টেস্ট। ব্রাউজারে `/en`, `/bn`, প্রজেক্টের পাতা, ব্লগ পোস্ট ও কন্টাক্ট ফর্ম পরীক্ষা করুন।
7. **Google Search Console-এ** `https://shiabul.com/sitemap.xml` জমা দিন।

> **মনে রাখবেন:** `NEXT_PUBLIC_SITE_URL`, `API_URL` ও `NEXT_PUBLIC_ASSET_ORIGIN` বিল্ডের সময় ঢুকে যায়। এগুলো বদলালে আবার বিল্ড ও ডিপ্লয় করতে হবে। **Windows বা Mac-এ বিল্ড করা ফোল্ডার Hostinger-এ আপলোড করবেন না।** সেখানে ছবির টুল ভিন্ন সিস্টেমের জন্য বানানো, Hostinger-এর Linux-এ ছবি ভেঙে যাবে।

## ৪. ব্যাকএন্ড ডিপ্লয় (পার্ট ২): ধাপে ধাপে

1. সাবডোমেইন `api.shiabul.com` বানান, ডকুমেন্ট রুট `.../backend/public`, PHP **8.4** (বা 8.3), এক্সটেনশন: `intl`, `gd`, `mbstring`, `pdo_mysql`, `fileinfo`, `zip`, `dom`, `curl`, `openssl`। SSL চালু করুন।
2. কোড আপলোড করুন (Git ক্লোন বা FTP)। SSH-এ ব্যাকএন্ড ফোল্ডারে:
   ```bash
   composer install --no-dev --optimize-autoloader
   cp .env.example .env && php artisan key:generate
   ```
3. `.env` সম্পাদনা: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL=https://api.shiabul.com`, MySQL তথ্য (Hostinger-এ `DB_HOST=localhost`), `FRONTEND_URL=https://shiabul.com`, `REVALIDATE_SECRET` (ফ্রন্টএন্ডের সাথে এক), ইচ্ছামতো `GOOGLE_TAG_ID`, `FACEBOOK_PIXEL_ID`, `CONTACT_MAIL_TO`।
4. চালান:
   ```bash
   php artisan migrate --force
   php artisan db:seed --force       # শুধু প্রথমবার
   php artisan storage:link          # আপলোড করা ছবি পাবলিক করে
   php artisan optimize
   ```
5. **নিজের অ্যাডমিন ইউজার বানান** এবং ডেমো লগইন রাখবেন না। শক্তিশালী ও আলাদা পাসওয়ার্ড দিন।
6. **যাচাই:** `https://api.shiabul.com/api/v1/health` থেকে `{"status":"ok"}` আসা উচিত। `https://api.shiabul.com/.env` কখনো 200 দেবে না (403 বা 404 হতে হবে)। অ্যাডমিনে লগইন করে একটি ছবি আপলোড দিয়ে দেখুন।

## ৫. প্রচলিত সমস্যা

| সমস্যা | সম্ভাব্য সমাধান |
|---|---|
| ফ্রন্টএন্ডে 503 | অ্যাপ চালু নেই। hPanel-এ লগ দেখুন, স্টার্টআপ ফাইল ঠিক আছে কি না দেখুন, তারপর Restart দিন। |
| সব পাতায় 500 | `API_URL` ভুল বা ব্যাকএন্ড বন্ধ। শুধু ব্যাকএন্ড বন্ধ থাকলে সাইটে "pond is quiet" বার্তা দেখায়। |
| বিল্ড "killed"/মেমরি শেষ | পদ্ধতি **খ** (GitHub Actions) ব্যবহার করুন। |
| বিল্ড `globals.css`-এ ব্যর্থ, "sandbox or firewall that blocks connections" / "workerThreads" | Hostinger-এর বিল্ড সার্ভার Next.js-এর লোকাল সংযোগ আটকে দেয়। `frontend/next.config.ts`-এ `turbopackPluginRuntimeStrategy: "workerThreads"` যোগ করে ঠিক করা হয়েছে। সর্বশেষ কোড পুশ করে আবার ডিপ্লয় করুন। তবুও না হলে Build command দিন `npx next build --webpack`। |
| ছবি দেখা যাচ্ছে না | `NEXT_PUBLIC_ASSET_ORIGIN` বিল্ডের সময় দেওয়া হয়নি, `APP_URL` ভুল, বা `php artisan storage:link` চালানো হয়নি। |
| `sharp` মডিউল এরর | Windows বা Mac-এ বিল্ড হয়েছে। Linux-এ আবার বিল্ড করুন। |
| পুরোনো কনটেন্ট দেখাচ্ছে | ব্যাকএন্ডের `FRONTEND_URL` বা `REVALIDATE_SECRET` ভুল। ৬০ সেকেন্ড অপেক্ষা করুন বা revalidate কমান্ড পরীক্ষা করুন। |
| সাইটম্যাপে `localhost` | বিল্ডের সময় `NEXT_PUBLIC_SITE_URL` দেওয়া হয়নি। আবার বিল্ড করুন। |
| "Too many redirects" | Hostinger-এর "Force HTTPS" ও `.htaccess`-এর HTTPS নিয়ম দুটোই চালু। একটি বন্ধ করুন। |
| API-তে 500 | PHP ভার্সন বা এক্সটেনশন ঠিক নয়; `storage/logs/laravel.log` দেখুন; `storage/` ও `bootstrap/cache/` লেখার অনুমতি আছে কি না দেখুন। |

> আমি আসল Hostinger অ্যাকাউন্টে এই ধাপগুলো চালিয়ে দেখিনি। প্রথম ডিপ্লয়ের পর উপরের যাচাই-কমান্ডগুলো চালিয়ে নিশ্চিত হয়ে নিন।
