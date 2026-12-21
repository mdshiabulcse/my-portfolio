import type { Metadata } from "next";
import { LOCALES, OG_LOCALES, type Locale } from "@/i18n/routing";
import { absoluteUrl, languageAlternates } from "./site";
import { getSeoPages } from "./api";
import { getSiteName } from "./site-name";
import type { DetailSeo, PageKey, PageSeo } from "./types";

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
  /** Content cover image. */
  image?: string | null;
  /** Admin-set social image; wins over `image`. */
  seoImage?: string | null;
  publishedTime?: string;
  modifiedTime?: string;
  /** Title is already the full title (home page), so skip the template. */
  absoluteTitle?: boolean;
}

const MAX_TITLE_WITH_SUFFIX = 65;

const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : undefined);

/** Social image precedence: admin SEO image, then content cover, otherwise undefined (generated site card). */
export function pickShareImage(seoImage?: string | null, cover?: string | null): string | undefined {
  return clean(seoImage) ?? clean(cover);
}

/** True when the title should be shown without the " | Site name" suffix. */
export function shouldDropSuffix(title: string, siteName: string, absoluteTitle?: boolean): boolean {
  return Boolean(absoluteTitle) || `${title} | ${siteName}`.length > MAX_TITLE_WITH_SUFFIX;
}

export const combineNoindex = (admin?: boolean | null, fallback?: boolean | null) => Boolean(admin) || Boolean(fallback);

/** Admin values for a static page override the defaults field by field. */
export function applyPageSeo(defaults: { title: string; description?: string | null }, admin?: PageSeo | null) {
  return {
    title: clean(admin?.title) ?? defaults.title,
    description: clean(admin?.description) ?? defaults.description ?? undefined,
    seoImage: clean(admin?.image_url),
    noindex: Boolean(admin?.noindex),
  };
}

/** Effective SEO of a detail page: admin values (never empty per the API) else the content's own. */
export function applyDetailSeo(
  seo: DetailSeo | null | undefined,
  content: { title: string; description?: string | null; cover?: string | null },
) {
  return {
    title: clean(seo?.title) ?? content.title,
    description: clean(seo?.description) ?? content.description ?? undefined,
    seoImage: clean(seo?.image_url),
    image: content.cover ?? null,
    noindex: Boolean(seo?.noindex),
  };
}

/** Metadata for a static page: loads the admin SEO for `key` and layers it over the given defaults. */
export async function buildPageMetadata(key: PageKey, input: Omit<PageMetaInput, "seoImage">): Promise<Metadata> {
  const r = applyPageSeo(input, (await getSeoPages(input.locale))[key]);
  return buildMetadata({
    ...input,
    title: r.title,
    description: r.description,
    seoImage: r.seoImage,
    noindex: combineNoindex(r.noindex, input.noindex),
  });
}

export async function buildMetadata(input: PageMetaInput): Promise<Metadata> {
  const { locale, path, title, description, locales = LOCALES, type = "website" } = input;
  const noindex = combineNoindex(input.noindex);
  const image = pickShareImage(input.seoImage, input.image);
  const url = absoluteUrl(locale, path);
  const siteName = await getSiteName(locale);
  // A page-specific image wins; otherwise use the generated site card. (The opengraph-image file convention is not
  // merged into pages that define their own `openGraph`, so the default has to be set explicitly.)
  const shareImage = image ?? absoluteUrl(locale, "opengraph-image");
  const images = [image ? { url: image } : { url: shareImage, width: 1200, height: 630, alt: siteName }];
  // Search results cut titles at roughly 60 characters, so a long title drops the "| Site name" suffix instead of growing.
  const dropSuffix = shouldDropSuffix(title, siteName, input.absoluteTitle);
  return {
    title: dropSuffix ? { absolute: title } : title,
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
      siteName,
      title,
      description: description ?? undefined,
      locale: OG_LOCALES[locale],
      alternateLocale: locales.filter((l) => l !== locale && l in OG_LOCALES).map((l) => OG_LOCALES[l as Locale]),
      images,
      ...(type === "article" ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description: description ?? undefined, images: [shareImage] },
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
