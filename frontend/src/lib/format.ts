import type { Locale } from "@/i18n/routing";

const INTL_LOCALES: Record<Locale, string> = {
  en: "en-GB",
  bn: "bn-BD",
  fr: "fr-FR",
  es: "es-ES",
  zh: "zh-CN",
  ja: "ja-JP",
};

function parse(value: string): Date | null {
  // "2021-08" style month values are valid for display but not for Date parsing in every engine.
  const normalised = /^\d{4}-\d{2}$/.test(value) ? `${value}-01T00:00:00Z` : value;
  const date = new Date(normalised);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: string, locale: string, style: "long" | "short" | "month" = "long"): string {
  const date = parse(value);
  if (!date) return value;
  const options: Intl.DateTimeFormatOptions =
    style === "month"
      ? { month: "short", year: "numeric", timeZone: "UTC" }
      : style === "short"
        ? { day: "numeric", month: "short", timeZone: "UTC" }
        : { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
  return new Intl.DateTimeFormat(INTL_LOCALES[locale as Locale] ?? "en-GB", options).format(date);
}

/** Splits a tagline so its last words can be underlined; CJK text (no spaces) is kept whole. */
export function splitTagline(text: string, highlightWords = 3): { lead: string; highlight: string } {
  const words = text.trim().split(/\s+/);
  if (words.length <= 1) return { lead: "", highlight: text.trim() };
  const count = Math.min(highlightWords, words.length - 1);
  return {
    lead: words.slice(0, words.length - count).join(" ") + " ",
    highlight: words.slice(words.length - count).join(" "),
  };
}

export function initials(name: string): string {
  const parts = name.replace(/^(md\.?|mr\.?)\s+/i, "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  const first = Array.from(parts[0])[0] ?? "";
  const last = parts.length > 1 ? (Array.from(parts[parts.length - 1])[0] ?? "") : "";
  return (first + last).toUpperCase();
}

export function clampPage(value: string | undefined): number {
  const n = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 1000) : 1;
}

export function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
