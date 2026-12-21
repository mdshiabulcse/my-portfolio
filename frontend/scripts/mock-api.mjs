#!/usr/bin/env node
// Dependency-free stand-in for the Laravel API described in docs/API.md.
// Usage: node scripts/mock-api.mjs   (PORT=8000 by default)
import { createServer } from "node:http";

const PORT = Number(process.env.PORT ?? 8000);
const BASE = "/api/v1";
const UI_LOCALES = ["en", "bn", "fr", "es", "zh", "ja"];
const CONTENT_LOCALES = ["en", "bn"];
const NOW = "2026-12-19T08:00:00Z";

/** Pick the translated variant for a locale, falling back to English. */
function pick(entity, locale) {
  const has = CONTENT_LOCALES.includes(locale) && entity.bn !== undefined;
  const base = { ...entity.en };
  const localized = has && locale === "bn" ? { ...base, ...entity.bn } : base;
  const locales = entity.bn !== undefined ? ["en", "bn"] : ["en"];
  return { ...localized, locales, is_fallback: !locales.includes(locale), updated_at: entity.updated_at ?? NOW };
}

const profile = {
  en: {
    name: "Md. Shiabul Islam",
    headline: "Software Engineer (PHP, Python & JavaScript)",
    tagline: "I grow reliable web platforms",
    tagline_secondary: "গ্রামের মাটি থেকে ওয়েবের দুনিয়ায়",
    intro: "Software engineer from Dhaka working across PHP, Python and JavaScript. Raised in a village, I build software the way farmers grow rice: with patience, care and steady work.",
    summary:
      "Laravel & Vue engineer from Dhaka. Raised in a village, I build software the way farmers grow rice: with patience, care and steady work. Six years of building and looking after hospital, POS and e-commerce systems.",
    story:
      "<p>I grew up swimming in the pond, fishing in the river and planting rice with my family.</p><p>Those days taught me patience, care and respect for things that grow slowly. I build software the same way: plant carefully, tend it every day, and enjoy the harvest.</p>",
    location: "Dhaka, Bangladesh",
    email: "md.shiabul.cse@gmail.com",
    available_for_work: true,
    years_experience: 6,
    stats: [
      { value: "6+", label: "Years" },
      { value: "9+", label: "Products" },
      { value: "100%", label: "Uptime" },
    ],
    facts: [
      { value: "30%", label: "less manual work" },
      { value: "100%", label: "server uptime" },
    ],
    experiences: [
      { id: 1, company: "Vision Eye Hospital", role: "Executive IT Officer", location: "Dhaka", start: "2021-08", end: null, description: "ERP/HMIS, websites, Ubuntu/Nginx servers and automation." },
      { id: 2, company: "Agile Tech Solution", role: "Junior Software Engineer", location: "Dhaka", start: "2020-01", end: "2021-08", description: "Laravel backend and client web projects." },
    ],
    skills: [
      { group: "Backend", items: ["PHP", "Laravel", "MySQL", "Redis"] },
      { group: "Frontend", items: ["Vue.js", "Next.js", "Tailwind CSS"] },
      { group: "DevOps", items: ["Docker", "Nginx", "GitHub Actions", "Ubuntu"] },
    ],
    education: [{ degree: "B.Sc. in Computer Science & Engineering", institution: "Daffodil International University", period: "Aug 2022 – 2025" }],
    certifications: [{ title: "PHP & Laravel Development", issuer: "Creative IT", period: "Nov 2019 – 2020" }],
    languages: [
      { name: "Bengali", level: "Native" },
      { name: "English", level: "Fluent" },
    ],
    testimonials: [{ id: 1, name: "Philip Lungu", role: "Director, ugzambia.com", quote: "Reliable, communicative and fast. Our platform has been stable since day one." }],
  },
  bn: {
    headline: "সফটওয়্যার ইঞ্জিনিয়ার (PHP, Python ও JavaScript)",
    tagline: "আমি নির্ভরযোগ্য ওয়েব প্ল্যাটফর্ম গড়ি",
    summary: "ঢাকার Laravel ও Vue ইঞ্জিনিয়ার। গ্রামে বড় হওয়া আমি কৃষকের ধান ফলানোর মতোই ধৈর্য, যত্ন আর নিয়মিত কাজ দিয়ে সফটওয়্যার বানাই।",
    location: "ঢাকা, বাংলাদেশ",
    stats: [
      { value: "৬+", label: "বছর" },
      { value: "৯+", label: "প্রোডাক্ট" },
      { value: "১০০%", label: "আপটাইম" },
    ],
    facts: [
      { value: "৩০%", label: "কম হাতের কাজ" },
      { value: "১০০%", label: "সার্ভার আপটাইম" },
    ],
  },
  updated_at: NOW,
};

const socials = [
  { type: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/example" },
  { type: "github", label: "GitHub", url: "https://github.com/example" },
];

const categoriesProject = [
  { slug: "healthcare", name: "Healthcare" },
  { slug: "e-commerce", name: "E-commerce" },
  { slug: "non-profit", name: "Non-profit" },
];
const categoriesPost = [
  { slug: "laravel", name: "Laravel" },
  { slug: "devops", name: "DevOps" },
  { slug: "research", name: "Research" },
];

const projects = [
  { slug: "vision-eye-hospital", en: { title: "Vision Eye Hospital HMIS", summary: "HMIS, POS, HR and accounting for a hospital network.", role: "Lead developer", live_url: "https://example.com", steps: { problem: "Paper flows slowed patient care.", approach: "Modular Laravel + Vue, queues and roles.", result: "-30% manual work, 100% uptime." }, metrics: [{ value: "30%", label: "less manual work" }, { value: "100%", label: "uptime" }], body_html: "<p>A modular platform covering patient registration, billing, pharmacy and HR.</p>" }, bn: { title: "ভিশন আই হাসপাতাল HMIS", summary: "হাসপাতাল নেটওয়ার্কের জন্য HMIS, POS, এইচআর ও অ্যাকাউন্টিং।" }, status: "growing", category: categoriesProject[0], tags: ["Laravel", "Vue.js", "MySQL"], scene: "paddy", year: 2021, featured: true },
  { slug: "chasma-world", en: { title: "Chasma World", summary: "E-commerce with a point-of-sale.", role: "Full-stack developer", live_url: null, steps: { problem: "Online and in-store stock drifted apart.", approach: "One catalogue for web and POS.", result: "Stock accurate in real time." }, metrics: [{ value: "2x", label: "faster checkout" }] }, status: "growing", category: categoriesProject[1], tags: ["Laravel", "Vue.js"], scene: "river", year: 2022, featured: true },
  { slug: "vision-aid-foundation", en: { title: "Vision Aid Foundation", summary: "Donations & events for a non-profit.", role: "Developer", live_url: "https://example.org", steps: { problem: "Donations were handled by hand.", approach: "Online giving with receipts.", result: "Donations tripled in a year." }, metrics: [] }, status: "harvested", category: categoriesProject[2], tags: ["Laravel"], scene: "pond", year: 2020, featured: true },
  { slug: "bavis", en: { title: "BAVIS", summary: "Exam & student platform.", role: "Developer", live_url: null, steps: { problem: "Exams ran on spreadsheets.", approach: "Online exams with instant results.", result: "Results in minutes, not days." }, metrics: [] }, status: "harvested", category: categoriesProject[0], tags: ["Laravel", "Vue.js"], scene: "village", year: 2021, featured: false },
  { slug: "bgs-glaucoma-portal", en: { title: "BGS Glaucoma member portal", summary: "Member portal for the glaucoma society.", role: "Developer", live_url: null, steps: { problem: "Members were managed by email.", approach: "A secure portal with renewals.", result: "Launched December 2026." }, metrics: [] }, status: "growing", category: categoriesProject[0], tags: ["Laravel"], scene: "land", year: 2026, featured: false },
  { slug: "ugzambia", en: { title: "UG Zambia", summary: "Corporate website with CMS.", role: "Developer", live_url: "https://example.net", steps: { problem: "Outdated site.", approach: "Fast CMS-driven site.", result: "Traffic up 2x." }, metrics: [] }, status: "harvested", category: categoriesProject[1], tags: ["PHP"], scene: "paddy", year: 2019, featured: false },
];

const sampleBody = (title) => `<p>Deploying should never mean downtime. In this guide we build a pipeline that tests, builds assets and switches releases atomically, like a river that keeps flowing while the boat changes course.</p>
<h2 id="why">Why zero-downtime</h2><p>Every second of downtime costs trust. A <a href="https://example.com">release symlink</a> swap takes milliseconds.</p>
<h2 id="pipeline">The pipeline</h2><p>${title} starts with a workflow file.</p>
<pre><code># deploy.yml
- run: php artisan migrate --force
- run: php artisan config:cache</code></pre>
<h3 id="releases">Releases</h3><ul><li>Build into a new directory</li><li>Run migrations</li><li>Swap the symlink</li></ul>
<blockquote><p>Plant carefully, tend every day, enjoy the harvest.</p></blockquote>
<table><thead><tr><th>Step</th><th>Time</th></tr></thead><tbody><tr><td>Build</td><td>40s</td></tr><tr><td>Swap</td><td>1ms</td></tr></tbody></table>
<h2 id="rollback">Rollback</h2><p>Point the symlink back. That is all.</p>`;
const sampleToc = [
  { id: "why", text: "Why zero-downtime", level: 2 },
  { id: "pipeline", text: "The pipeline", level: 2 },
  { id: "releases", text: "Releases", level: 3 },
  { id: "rollback", text: "Rollback", level: 2 },
];

const postSeeds = [
  ["zero-downtime-deploys", "Zero-downtime deploys with GitHub Actions", "A pipeline from push to production on Ubuntu & Nginx.", "laravel", "river", 6, true, "2026-12-12T09:00:00Z", "জিরো-ডাউনটাইম ডিপ্লয় — GitHub Actions দিয়ে"],
  ["nginx-tuning-laravel", "Nginx tuning for Laravel", "Worker, buffer and cache settings that matter.", "devops", "pond", 8, false, "2026-12-01T09:00:00Z"],
  ["headless-laravel-nextjs", "Headless Laravel + Next.js", "Why and how I split the stack.", "research", "paddy", 5, false, "2026-11-20T09:00:00Z"],
  ["queues-for-reports", "Queue workers for HMIS reports", "Cutting a 40 second report to 6 seconds.", "laravel", "village", 7, false, "2026-11-10T09:00:00Z"],
  ["docker-for-small-teams", "Docker for small teams", "A simple compose setup that scales down.", "devops", "land", 9, false, "2026-10-28T09:00:00Z"],
  ["vue-composables", "Vue composables I reuse", "Small helpers that pay off.", "laravel", "river", 4, false, "2026-10-15T09:00:00Z"],
  ["laravel-testing-habits", "Laravel testing habits", "Tests that earn their keep.", "laravel", "pond", 6, false, "2026-10-01T09:00:00Z"],
  ["seo-for-spa-developers", "SEO for developers", "What I check before every launch.", "research", "paddy", 5, false, "2026-09-18T09:00:00Z"],
];
const posts = postSeeds.map(([slug, title, excerpt, cat, scene, minutes, featured, date, bnTitle]) => ({
  slug,
  en: { title, excerpt, body_html: sampleBody(title) },
  ...(bnTitle ? { bn: { title: bnTitle, excerpt: "পুশ থেকে প্রোডাকশন পর্যন্ত একটি পাইপলাইন।", body_html: sampleBody(bnTitle).replace("Deploying should never mean downtime.", "ডিপ্লয় মানেই ডাউনটাইম নয়।") } } : {}),
  category: categoriesPost.find((c) => c.slug === cat),
  published_at: date,
  reading_minutes: minutes,
  scene,
  featured,
}));

const research = [
  { slug: "headless-laravel-nextjs-seo", en: { title: "Headless Laravel + Next.js for multilingual SEO", summary: "ISR vs SSR, hreflang strategy, Core Web Vitals in 6 languages.", body_html: sampleBody("Headless SEO") }, bn: { title: "বহুভাষিক SEO-র জন্য হেডলেস Laravel + Next.js", summary: "ISR বনাম SSR, hreflang কৌশল।" }, status: "casting", progress: 60, tags: ["SEO", "Next.js"], published_at: "2026-12-05T09:00:00Z" },
  { slug: "queue-workers-hmis", en: { title: "Queue workers for HMIS reports: 40s → 6s", summary: "Benchmarks and final architecture.", body_html: sampleBody("Queue workers") }, status: "caught", progress: 100, tags: ["Laravel", "Queues"], published_at: "2026-11-02T09:00:00Z" },
  { slug: "ai-triage-forms", en: { title: "AI-assisted triage for hospital forms", summary: "An early idea worth exploring.", body_html: sampleBody("AI triage") }, status: "seed", progress: null, tags: ["AI"], published_at: "2026-12-15T09:00:00Z" },
];

const now = {
  en: {
    items: [
      { type: "building", text: "This portfolio" },
      { type: "learning", text: "Next.js App Router" },
      { type: "reading", text: "Designing Data-Intensive Applications" },
    ],
    timeline: [
      { date: "2026-12-01", title: "Launched BGS Glaucoma member portal", description: "Members can now renew online." },
      { date: "2026-11-15", title: "Moved HMIS reports to queue workers", description: "Reports went from 40s to 6s." },
    ],
  },
  bn: {
    items: [
      { type: "building", text: "এই পোর্টফোলিও" },
      { type: "learning", text: "Next.js App Router" },
      { type: "reading", text: "Designing Data-Intensive Applications" },
    ],
    timeline: [{ date: "2026-12-01", title: "BGS গ্লুকোমা সদস্য পোর্টাল চালু", description: "সদস্যরা এখন অনলাইনে নবায়ন করতে পারেন।" }],
  },
};

function summaryOf(project, locale) {
  const p = pick(project, locale);
  return {
    slug: project.slug, title: p.title, summary: p.summary, status: project.status, category: project.category, tags: project.tags,
    scene: project.scene, cover_url: null, year: project.year, featured: project.featured,
    locales: p.locales, is_fallback: p.is_fallback, updated_at: p.updated_at,
  };
}
function postSummary(post, locale) {
  const p = pick(post, locale);
  return {
    slug: post.slug, title: p.title, excerpt: p.excerpt, category: post.category, published_at: post.published_at,
    reading_minutes: post.reading_minutes, scene: post.scene, cover_url: null, featured: post.featured,
    locales: p.locales, is_fallback: p.is_fallback, updated_at: p.updated_at,
  };
}
function researchSummary(item, locale) {
  const p = pick(item, locale);
  return {
    slug: item.slug, title: p.title, summary: p.summary, status: item.status, progress: item.progress, tags: item.tags,
    published_at: item.published_at, locales: p.locales, is_fallback: p.is_fallback, updated_at: p.updated_at,
  };
}

/** Demo admin text overrides (only for `en`; every other locale answers an empty object). */
const textOverrides = {
  en: {
    "home.ctaTitle": "Let's build something together",
    "meta.defaultTitle": "Shiabul Islam | Demo override title",
  },
};

/** Default site settings; override with MOCK_SETTINGS='{"hero_scene":"river","home":{"cta":{"show":false}}}'. */
function siteSettings() {
  const section = (extra = {}) => ({ show: true, ...extra });
  const base = {
    hero_scene: "land",
    home: {
      latest_work: section({ limit: 3 }),
      latest_writing: section({ limit: 3 }),
      latest_research: section({ limit: 3 }),
      about: section(),
      experience: section(),
      testimonials: section(),
      cta: section(),
    },
    tracking: { google_tag_id: null, facebook_pixel_id: null, require_consent: true },
    updated_at: NOW,
  };
  let patch = {};
  try {
    patch = JSON.parse(process.env.MOCK_SETTINGS ?? "{}");
  } catch {
    console.warn("[mock-api] MOCK_SETTINGS is not valid JSON; using defaults");
  }
  const home = Object.fromEntries(Object.entries(base.home).map(([key, value]) => [key, { ...value, ...(patch.home?.[key] ?? {}) }]));
  return { ...base, tracking: { ...base.tracking, ...(patch.tracking ?? {}) }, ...(patch.hero_scene ? { hero_scene: patch.hero_scene } : {}), home };
}

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=60" });
  res.end(JSON.stringify(body));
}

// Detail-page seo object (docs/API.md). Demo: one noindex post, one post with a custom social image.
const DETAIL_SEO = {
  "docker-for-small-teams": { noindex: true },
  "nginx-tuning-laravel": { image_url: "https://example.com/seo/nginx.jpg", title: "Nginx tuning cheat sheet" },
};
const detailSeo = (slug, title, description) => ({ title, description, image_url: null, noindex: false, ...(DETAIL_SEO[slug] ?? {}) });

function handle(req, url, body) {
  const locale = UI_LOCALES.includes(url.searchParams.get("locale") ?? req.headers["x-locale"]) ? (url.searchParams.get("locale") ?? req.headers["x-locale"]) : "en";
  const path = url.pathname.replace(BASE, "").replace(/\/+$/, "") || "/";
  const q = (k) => url.searchParams.get(k);

  if (req.method === "POST" && path === "/contact") {
    const errors = {};
    const data = body ?? {};
    if (typeof data.name !== "string" || data.name.trim().length < 2 || data.name.length > 100) errors.name = ["The name must be between 2 and 100 characters."];
    if (typeof data.email !== "string" || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.email = ["The email must be a valid email address."];
    if (typeof data.message !== "string" || data.message.trim().length < 10 || data.message.length > 3000) errors.message = ["The message must be between 10 and 3000 characters."];
    if (data.website) errors.website = ["Invalid."];
    if (Object.keys(errors).length) return [422, { message: "The given data was invalid.", errors }];
    console.log(`[mock-api] contact message from ${data.email}`);
    return [201, { message: "Thanks! I'll reply within 24 hours." }];
  }
  if (req.method !== "GET") return [405, { message: "Method not allowed" }];

  if (path === "/texts") return [200, { data: textOverrides[locale] ?? {} }];
  if (path === "/settings") return [200, { data: siteSettings() }];
  if (path === "/health") return [200, { status: "ok" }];
  if (path === "/profile") {
    const p = pick(profile, locale);
    return [200, { data: { ...p, avatar_url: null, cv_url: process.env.MOCK_CV === "0" ? null : "https://example.com/cv.pdf", socials, counts: { projects: projects.length, posts: posts.length, research: research.length } } }];
  }
  if (path === "/seo") {
    let data = locale === "en" ? { projects: { title: "Custom Projects SEO Title", description: "Custom projects meta description from the admin.", image_url: "https://example.com/seo/projects.jpg", noindex: false } } : {};
    try {
      const o = JSON.parse(process.env.MOCK_SEO ?? "null");
      if (o) data = o[locale] ?? (Object.keys(o).some((k) => /^[a-z]{2}$/.test(k)) ? {} : o);
    } catch {
      /* ignore bad MOCK_SEO */
    }
    return [200, { data }];
  }
  if (path === "/projects") {
    let list = projects;
    if (q("featured") === "1") list = list.filter((p) => p.featured);
    if (q("category")) list = list.filter((p) => p.category.slug === q("category"));
    if (q("limit")) list = list.slice(0, Number(q("limit")));
    return [200, { data: list.map((p) => summaryOf(p, locale)) }];
  }
  const project = path.match(/^\/projects\/([^/]+)$/);
  if (project) {
    const item = projects.find((p) => p.slug === project[1]);
    if (!item) return [404, { message: "Not found." }];
    const p = pick(item, locale);
    return [200, { data: { ...summaryOf(item, locale), role: p.role, live_url: p.live_url, steps: p.steps, metrics: p.metrics, body_html: p.body_html ?? null, seo: detailSeo(item.slug, p.title, p.summary), gallery: [], related_posts: posts.slice(0, 2).map((x) => postSummary(x, locale)) } }];
  }
  if (path === "/categories") {
    const type = q("type") === "project" ? "project" : "post";
    const cats = type === "project" ? categoriesProject : categoriesPost;
    const source = type === "project" ? projects : posts;
    return [200, { data: cats.map((c) => ({ ...c, count: source.filter((s) => s.category.slug === c.slug).length })) }];
  }
  if (path === "/posts") {
    let list = [...posts].sort((a, b) => b.published_at.localeCompare(a.published_at));
    if (q("category")) list = list.filter((p) => p.category.slug === q("category"));
    if (q("q")) {
      const needle = q("q").toLowerCase();
      list = list.filter((p) => `${pick(p, locale).title} ${pick(p, locale).excerpt}`.toLowerCase().includes(needle));
    }
    const perPage = Math.min(50, Number(q("per_page") ?? 9) || 9);
    const page = Math.max(1, Number(q("page") ?? 1) || 1);
    const total = list.length;
    return [200, { data: list.slice((page - 1) * perPage, page * perPage).map((p) => postSummary(p, locale)), meta: { current_page: page, last_page: Math.max(1, Math.ceil(total / perPage)), per_page: perPage, total } }];
  }
  const post = path.match(/^\/posts\/([^/]+)$/);
  if (post) {
    const item = posts.find((p) => p.slug === post[1]);
    if (!item) return [404, { message: "Not found." }];
    const p = pick(item, locale);
    const related = posts.filter((x) => x.slug !== item.slug).sort((a) => (a.category.slug === item.category.slug ? -1 : 1)).slice(0, 3);
    return [200, { data: { ...postSummary(item, locale), body_html: p.body_html, toc: sampleToc, seo: detailSeo(item.slug, p.title, p.excerpt), author: { name: "Shiabul Islam" }, related: related.map((x) => postSummary(x, locale)) } }];
  }
  if (path === "/research") {
    let list = research;
    if (q("status")) list = list.filter((r) => r.status === q("status"));
    return [200, { data: list.map((r) => researchSummary(r, locale)) }];
  }
  const note = path.match(/^\/research\/([^/]+)$/);
  if (note) {
    const item = research.find((r) => r.slug === note[1]);
    if (!item) return [404, { message: "Not found." }];
    const p = pick(item, locale);
    return [200, { data: { ...researchSummary(item, locale), body_html: p.body_html, toc: sampleToc, seo: detailSeo(item.slug, p.title, p.summary) } }];
  }
  if (path === "/now") {
    const n = CONTENT_LOCALES.includes(locale) ? now[locale] : now.en;
    return [200, { data: { updated_at: NOW, ...n } }];
  }
  if (path === "/sitemap") {
    const stat = ["", "about", "projects", "blog", "research", "now", "contact"].map((p) => ({ type: "static", path: p, locales: UI_LOCALES, updated_at: NOW }));
    const mk = (type, list) => list.map((i) => ({ type, slug: i.slug, locales: i.bn ? ["en", "bn"] : ["en"], updated_at: NOW }));
    return [200, { data: [...stat, ...mk("project", projects), ...mk("post", posts), ...mk("research", research)] }];
  }
  return [404, { message: "Not found." }];
}

const server = createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://${req.headers.host}`);
  if (!url.pathname.startsWith(BASE)) return send(res, 404, { message: "Not found." });
  const chunks = [];
  req.on("data", (c) => chunks.push(c));
  req.on("end", () => {
    let body = null;
    try {
      body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : null;
    } catch {
      return send(res, 400, { message: "Invalid JSON" });
    }
    const [status, payload] = handle(req, url, body);
    send(res, status, payload);
  });
});

server.listen(PORT, "127.0.0.1", () => console.log(`[mock-api] listening on http://127.0.0.1:${PORT}${BASE}`));
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.close(() => process.exit(0)));
