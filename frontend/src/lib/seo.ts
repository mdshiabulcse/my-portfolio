import type { Metadata } from "next";
import { LOCALES, OG_LOCALES, type Locale } from "@/i18n/routing";
import { SITE_NAME, absoluteUrl, languageAlternates } from "./site";

interface PageMetaInput {
  locale: Locale;
  /** Path without locale, e.g. "blog/my-post"; "" for home. */
  path: string;
  title: string;
  description?: string | null;
  /** Locales that have real content for this page. Defaults to all UI locales. */
  locales?: readonly string[];
  noindex?: boolean;
  type?: "website" | "article" | "profile";
  image?: string | null;
  publishedTime?: string;
  modifiedTime?: string;
  /** Title is already the full title (home page), so skip the template. */
  absoluteTitle?: boolean;
}

export function buildMetadata(input: PageMetaInput): Metadata {
  const { locale, path, title, description, locales = LOCALES, noindex, type = "website", image } = input;
  const url = absoluteUrl(locale, path);
  // Without an explicit image the app/[locale]/opengraph-image convention file supplies the default.
  const images = image ? [{ url: image }] : undefined;
  return {
    title: input.absoluteTitle ? { absolute: title } : title,
    description: description ?? undefined,
    alternates: {
      canonical: url,
      languages: languageAlternates(path, locales),
      types: { "application/rss+xml": absoluteUrl(locale, "rss.xml") },
    },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type,
      url,
      siteName: SITE_NAME,
      title,
      description: description ?? undefined,
      locale: OG_LOCALES[locale],
      alternateLocale: locales.filter((l) => l !== locale && l in OG_LOCALES).map((l) => OG_LOCALES[l as Locale]),
      ...(images ? { images } : {}),
      ...(type === "article" ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description: description ?? undefined, ...(images ? { images: [image as string] } : {}) },
  };
}

export function breadcrumbLd(locale: Locale, crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(locale, c.path),
    })),
  };
}
