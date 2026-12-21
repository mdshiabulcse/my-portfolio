import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";
import { getProfile, safe } from "@/lib/api";
import { SITE_NAME } from "@/lib/site";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [t, profile] = await Promise.all([getTranslations({ locale: "en", namespace: "meta" }), safe(getProfile("en"), null)]);
  return {
    name: profile ? `${profile.name} — ${profile.headline}` : t("defaultTitle"),
    short_name: t("brand") || SITE_NAME,
    description: t("description"),
    start_url: "/en",
    display: "standalone",
    background_color: "#F4F1DE",
    theme_color: "#2D6A4F",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
