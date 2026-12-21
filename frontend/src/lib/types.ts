/** Types mirroring docs/API.md (v1). */

export type SceneValue = "land" | "paddy" | "river" | "pond" | "village";

export interface Localized {
  locales: string[];
  is_fallback: boolean;
  updated_at: string;
}

export interface Social {
  type: string;
  label: string;
  url: string;
}
export interface StatItem {
  value: string;
  label: string;
}
export interface Experience {
  id: number;
  company: string;
  role: string;
  location: string | null;
  start: string;
  end: string | null;
  description: string | null;
}
export interface SkillGroup {
  group: string;
  items: string[];
}
export interface Education {
  degree: string;
  institution: string;
  period: string;
}
export interface Certification {
  title: string;
  issuer: string;
  period: string;
}
export interface LanguageSkill {
  name: string;
  level: string;
}
export interface Testimonial {
  id: number;
  name: string;
  role: string;
  quote: string;
}

export interface Profile extends Localized {
  name: string;
  headline: string;
  tagline: string;
  tagline_secondary: string | null;
  intro: string;
  summary: string;
  story: string | null;
  location: string;
  email: string;
  avatar_url: string | null;
  cv_url: string | null;
  available_for_work: boolean;
  years_experience: number;
  socials: Social[];
  stats: StatItem[];
  facts: StatItem[];
  experiences: Experience[];
  skills: SkillGroup[];
  education: Education[];
  certifications: Certification[];
  languages: LanguageSkill[];
  testimonials: Testimonial[];
  counts: { projects: number; posts: number; research: number };
}

export interface CategoryRef {
  slug: string;
  name: string;
}
export interface Category extends CategoryRef {
  count: number;
}

export type ProjectStatus = "growing" | "harvested";

export interface ProjectSummary extends Localized {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: CategoryRef | null;
  tags: string[];
  scene: SceneValue | null;
  cover_url: string | null;
  year: number | null;
  featured: boolean;
}

export interface PostSummary extends Localized {
  slug: string;
  title: string;
  excerpt: string;
  category: CategoryRef | null;
  published_at: string;
  reading_minutes: number;
  scene: SceneValue | null;
  cover_url: string | null;
  featured: boolean;
  /** Admin SEO flag: such posts are left out of feeds (and the sitemap). */
  noindex?: boolean;
}

export interface Project extends ProjectSummary {
  seo?: DetailSeo;
  role: string | null;
  live_url: string | null;
  steps: { problem: string; approach: string; result: string };
  metrics: StatItem[];
  body_html: string | null;
  gallery: string[];
  related_posts: PostSummary[];
}

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

/** Detail-page SEO (docs/API.md). `image_url`/`noindex` may be absent on an older backend. */
export interface DetailSeo {
  title?: string | null;
  description?: string | null;
  image_url?: string | null;
  noindex?: boolean;
}

export type PageKey = "home" | "about" | "projects" | "blog" | "research" | "now" | "contact";

export interface PageSeo {
  title?: string | null;
  description?: string | null;
  image_url?: string | null;
  noindex?: boolean;
}

export interface Post extends PostSummary {
  body_html: string;
  toc: TocItem[];
  seo: DetailSeo;
  author: { name: string };
  related: PostSummary[];
}

export type ResearchStatus = "casting" | "caught" | "seed";

export interface ResearchSummary extends Localized {
  slug: string;
  title: string;
  summary: string;
  status: ResearchStatus;
  progress: number | null;
  tags: string[];
  published_at: string;
}

export interface Research extends ResearchSummary {
  body_html: string;
  toc: TocItem[];
  seo: DetailSeo;
}

export interface NowData {
  updated_at: string;
  items: { type: "building" | "learning" | "reading"; text: string }[];
  timeline: { date: string; title: string; description: string | null }[];
}

export interface SitemapEntry {
  type: "static" | "project" | "post" | "research";
  path?: string;
  slug?: string;
  locales: string[];
  updated_at: string;
}

export interface PageMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface ContactPayload {
  name: string;
  email: string;
  message: string;
  website: string;
}

export type { HeroScene, SiteSettings } from "./settings";
