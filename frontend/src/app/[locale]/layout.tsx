import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/Footer";
import { Header, SkipLink } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { fontVariables } from "@/lib/fonts";
import { routing, type Locale } from "@/i18n/routing";
import { getProfile, safe } from "@/lib/api";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

export const revalidate = 60;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#F4F1DE",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("defaultTitle"), template: `%s | ${SITE_NAME}` },
    description: t("description"),
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME }],
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const profile = await safe(getProfile(locale), null);
  const t = await getTranslations({ locale, namespace: "meta" });
  const brand = t("brand");
  const clientMessages = { nav: messages.nav, contact: messages.contact, article: messages.article, common: messages.common };

  return (
    <html lang={locale as Locale} className={fontVariables}>
      <body>
        <NextIntlClientProvider messages={clientMessages}>
          <SkipLink />
          <Header cvUrl={profile?.cv_url ?? null} brand={brand} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer brand={brand} owner={profile?.name ?? SITE_NAME} socials={profile?.socials ?? []} />
          <MobileNav cvUrl={profile?.cv_url ?? null} />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
