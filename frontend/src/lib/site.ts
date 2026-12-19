import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/routing";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
export const SITE_NAME = "Shiabul Islam";

/** Absolute URL for a locale-prefixed path ("" is the home page). */
export function absoluteUrl(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return `${SITE_URL}/${locale}${clean ? `/${clean}` : ""}`;
}

export function languageAlternates(path: string, locales: readonly string[] = LOCALES): Record<string, string> {
  const result: Record<string, string> = {};
  for (const l of locales) {
    if ((LOCALES as readonly string[]).includes(l)) result[l] = absoluteUrl(l as Locale, path);
  }
  const base = locales.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : (locales[0] as Locale | undefined);
  if (base && (LOCALES as readonly string[]).includes(base)) result["x-default"] = absoluteUrl(base, path);
  return result;
}
