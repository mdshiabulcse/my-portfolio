import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "./site";
import type { SitemapEntry } from "./types";

export const STATIC_PATHS = ["", "about", "projects", "blog", "research", "now", "contact"];

export function pathFor(entry: SitemapEntry): string {
  switch (entry.type) {
    case "project":
      return `projects/${entry.slug}`;
    case "post":
      return `blog/${entry.slug}`;
    case "research":
      return `research/${entry.slug}`;
    default:
      return entry.path ?? "";
  }
}

export function sitemapEntries(entries: SitemapEntry[]): MetadataRoute.Sitemap {
  return entries.flatMap((entry) => {
    const path = pathFor(entry);
    const locales = entry.locales.filter((l) => (LOCALES as readonly string[]).includes(l));
    const languages = languageAlternates(path, locales);
    return locales.map((locale) => ({
      url: absoluteUrl(locale as (typeof LOCALES)[number], path),
      lastModified: entry.updated_at,
      alternates: { languages },
    }));
  });
}
