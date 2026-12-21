import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Footer } from "@/components/layout/Footer";
import { Header, SkipLink } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { fontVariables } from "@/lib/fonts";
import { routing, type Locale } from "@/i18n/routing";
import { getProfile, getSettings, safe } from "@/lib/api";
import { ConsentProvider } from "@/components/tracking/ConsentProvider";
import { ConsentBanner } from "@/components/tracking/ConsentBanner";
import { TrackingScripts } from "@/components/tracking/TrackingScripts";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getSiteName } from "@/lib/site-name";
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
  const siteName = await getSiteName(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t("defaultTitle"), template: `%s | ${siteName}` },
    description: t("description"),
    applicationName: siteName,
    authors: [{ name: siteName }],
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const messages = await getMessages();
  const settings = await getSettings();
  const profile = await safe(getProfile(locale), null);
  const t = await getTranslations({ locale, namespace: "meta" });
  const brand = t("brand");
  const clientMessages = { nav: messages.nav, contact: messages.contact, article: messages.article, common: messages.common, consent: messages.consent };

  return (
    <html lang={locale as Locale} className={fontVariables}>
      {/* Browser extensions (e.g. Commitizen's cz-shortcut-listen) inject attributes into <body> before React hydrates. */}
      <body suppressHydrationWarning>
        <NextIntlClientProvider messages={clientMessages}>
          <ConsentProvider config={settings.tracking}>
          <SkipLink />
          <Header cvUrl={profile?.cv_url ?? null} brand={brand} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer brand={brand} owner={profile?.name ?? SITE_NAME} socials={profile?.socials ?? []} />
          <MobileNav cvUrl={profile?.cv_url ?? null} />
          <ConsentBanner />
          <TrackingScripts />
          </ConsentProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
