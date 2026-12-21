import { getTranslations } from "next-intl/server";
import Link from "next/link";
import "./globals.css";

// Fallback for URLs outside any locale segment (e.g. files that do not exist); always rendered in English.
export default async function GlobalNotFound() {
  const t = await getTranslations({ locale: "en", namespace: "errors" });
  return (
    <html lang="en">
      <body>
        <main className="mx-auto max-w-xl px-4 py-24 text-center">
          <p className="kicker">404</p>
          <h1 className="t-title mt-1">{t("notFoundTitle")}</h1>
          <p className="mt-3 text-muted">{t("notFoundBody")}</p>
          <Link href="/en" className="btn mt-6">
            {t("home")}
          </Link>
        </main>
      </body>
    </html>
  );
}
