import { ImageResponse } from "next/og";
import { getTranslations } from "next-intl/server";
import { getSiteName } from "@/lib/site-name";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The bundled OG font only covers Latin scripts, so other locales render their text from the English messages.
const OG_TEXT_LOCALES = ["en", "fr", "es"];

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const textLocale = OG_TEXT_LOCALES.includes(locale) ? locale : "en";
  const [t, siteName] = await Promise.all([
    getTranslations({ locale: textLocale, namespace: "meta" }),
    getSiteName(textLocale),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(160deg,#F4F1DE 0%,#F8E2D9 100%)",
          color: "#1B2621",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 36, fontWeight: 700 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: "#2D6A4F", display: "flex" }} />
          {siteName}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, color: "#1B2621" }}>{t("ogLineOne")}</div>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.05, color: "#2D6A4F" }}>{t("ogLineTwo")}</div>
          <div style={{ fontSize: 34, marginTop: 24, color: "#5b6b60" }}>{t("ogTagline")}</div>
        </div>
        <div style={{ display: "flex", height: 28, borderRadius: 14, background: "#95D5B2" }} />
      </div>
    ),
    size,
  );
}
