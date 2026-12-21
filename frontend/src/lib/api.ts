import { notFound } from "next/navigation";
import type {
  Category,
  ContactPayload,
  NowData,
  PageKey,
  PageSeo,
  Paginated,
  PostSummary,
  Post,
  Profile,
  Project,
  ProjectSummary,
  Research,
  ResearchStatus,
  ResearchSummary,
  SitemapEntry,
} from "./types";
import { DEFAULT_SETTINGS, normalizeSettings, type SiteSettings } from "./settings";

export const API_URL = (process.env.API_URL ?? "http://127.0.0.1:8000/api/v1").replace(/\/+$/, "");
const REVALIDATE_SECONDS = 60;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

export function buildUrl(path: string, query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, value === true ? "1" : String(value));
  }
  const qs = params.toString();
  return `${API_URL}${path}${qs ? `?${qs}` : ""}`;
}

interface Envelope<T> {
  data: T;
  meta?: Paginated<unknown>["meta"];
}

async function request<T>(path: string, query: Query, tags: string[]): Promise<Envelope<T>> {
  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags },
    });
  } catch {
    throw new ApiError("API unreachable", 503);
  }
  if (!response.ok) {
    throw new ApiError(`API responded with ${response.status}`, response.status);
  }
  return (await response.json()) as Envelope<T>;
}

/** Fetches a single record; an unknown slug (404) triggers the themed not-found page. */
async function requestOrNotFound<T>(path: string, query: Query, tags: string[]): Promise<T> {
  try {
    return (await request<T>(path, query, tags)).data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
}

/**
 * For detail pages: a missing record still triggers the themed 404 (thrown by `requestOrNotFound`),
 * but an unreachable or failing API resolves to `null` so the page can show a friendly message.
 */
export async function safeDetail<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
}

/** Resolves to `fallback` when the API is down or errors, so non-critical blocks degrade quietly. */
export async function safe<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) throw error;
    return fallback;
  }
}

export const getProfile = (locale: string) =>
  request<Profile>("/profile", { locale }, ["profile"]).then((r) => r.data);

/** Admin text overrides for one locale. Never throws: an unreachable or older API simply means no overrides. */
export async function getTexts(locale: string): Promise<Record<string, string>> {
  try {
    const { data } = await request<Record<string, unknown>>("/texts", { locale }, ["texts"]);
    if (!data || typeof data !== "object" || Array.isArray(data)) return {};
    return Object.fromEntries(Object.entries(data).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
  } catch {
    return {};
  }
}

/** Home-page settings from the admin. Never throws: falls back to the defaults (everything shown). */
export async function getSettings(): Promise<SiteSettings> {
  try {
    return normalizeSettings((await request<unknown>("/settings", {}, ["settings"])).data);
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** Admin-managed SEO of the static pages for a locale. Never throws: `{}` means "use the defaults". */
export async function getSeoPages(locale: string): Promise<Partial<Record<PageKey, PageSeo>>> {
  try {
    const data = (await request<unknown>("/seo", { locale }, ["seo"])).data;
    return data && typeof data === "object" && !Array.isArray(data) ? (data as Partial<Record<PageKey, PageSeo>>) : {};
  } catch {
    return {};
  }
}

export const getProjects = (locale: string, opts: { featured?: boolean; category?: string; limit?: number } = {}) =>
  request<ProjectSummary[]>("/projects", { locale, ...opts }, ["projects"]).then((r) => r.data);

export const getProject = (locale: string, slug: string) =>
  requestOrNotFound<Project>(`/projects/${encodeURIComponent(slug)}`, { locale }, ["projects", `project:${slug}`]);

export const getCategories = (locale: string, type: "post" | "project") =>
  request<Category[]>("/categories", { locale, type }, ["categories"]).then((r) => r.data);

export async function getPosts(
  locale: string,
  opts: { page?: number; per_page?: number; category?: string; q?: string } = {},
): Promise<Paginated<PostSummary>> {
  const r = await request<PostSummary[]>("/posts", { locale, ...opts }, ["posts"]);
  return {
    data: r.data,
    meta: r.meta ?? { current_page: 1, last_page: 1, per_page: r.data.length, total: r.data.length },
  };
}

export const getPost = (locale: string, slug: string) =>
  requestOrNotFound<Post>(`/posts/${encodeURIComponent(slug)}`, { locale }, ["posts", `post:${slug}`]);

export const getResearchList = (locale: string, status?: ResearchStatus) =>
  request<ResearchSummary[]>("/research", { locale, status }, ["research"]).then((r) => r.data);

export const getResearch = (locale: string, slug: string) =>
  requestOrNotFound<Research>(`/research/${encodeURIComponent(slug)}`, { locale }, [
    "research",
    `research:${slug}`,
  ]);

export const getNow = (locale: string) => request<NowData>("/now", { locale }, ["now"]).then((r) => r.data);

export const getSitemap = () => request<SitemapEntry[]>("/sitemap", {}, ["sitemap"]).then((r) => r.data);

export async function postContact(payload: ContactPayload): Promise<{ message: string }> {
  let response: Response;
  try {
    response = await fetch(buildUrl("/contact"), {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    throw new ApiError("API unreachable", 503);
  }
  const body = (await response.json().catch(() => ({}))) as {
    message?: string;
    errors?: Record<string, string[]>;
  };
  if (!response.ok) throw new ApiError(body.message ?? "Request failed", response.status, body.errors);
  return { message: body.message ?? "" };
}
