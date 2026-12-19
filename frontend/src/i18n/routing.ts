import { defineRouting } from "next-intl/routing";

export const LOCALES = ["en", "bn", "fr", "es", "zh", "ja"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  bn: "বাংলা",
  fr: "Français",
  es: "Español",
  zh: "中文",
  ja: "日本語",
};

export const LOCALE_SHORT: Record<Locale, string> = {
  en: "EN",
  bn: "বাং",
  fr: "FR",
  es: "ES",
  zh: "中文",
  ja: "日本語",
};

export const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  bn: "bn_BD",
  fr: "fr_FR",
  es: "es_ES",
  zh: "zh_CN",
  ja: "ja_JP",
};

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: "always",
  localeDetection: true,
});
