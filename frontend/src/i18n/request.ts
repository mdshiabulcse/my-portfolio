import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { getTexts } from "@/lib/api";
import { applyOverrides, type Messages } from "./overrides";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const defaults = (await import(`../../messages/${locale}.json`)).default as Messages;
  return {
    locale,
    messages: applyOverrides(defaults, await getTexts(locale)),
  };
});
