import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/routing";
import { getSitemap } from "@/lib/api";
import { STATIC_PATHS, sitemapEntries } from "@/lib/sitemap";

export const revalidate = 60;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    return sitemapEntries(await getSitemap());
  } catch {
    // API unreachable (e.g. during a build): still publish the static pages.
    return sitemapEntries(
      STATIC_PATHS.map((path) => ({ type: "static", path, locales: [...LOCALES], updated_at: new Date().toISOString() })),
    );
  }
}
