import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactForm } from "@/components/sections/ContactForm";
import { Scene } from "@/components/scenes/Scene";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import type { Locale } from "@/i18n/routing";
import { getProfile, safe } from "@/lib/api";
import { breadcrumbLd, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "contact" });
  return buildPageMetadata("contact", { locale: locale as Locale, path: "contact", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "contact" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const profile = await safe(getProfile(locale), null);

  return (
    <PageContainer>
      <JsonLd
        data={[
          breadcrumbLd(locale as Locale, [
            { name: nav("home"), path: "" },
            { name: nav("contact"), path: "contact" },
          ]),
          { "@context": "https://schema.org", "@type": "ContactPage", name: t("metaTitle"), inLanguage: locale },
        ]}
      />
      <div className="grid gap-8 md:grid-cols-[1fr_1.2fr] md:gap-12">
        <div>
          <h1 className="t-title">
            {t("title")} <span className="squiggle text-forest">{t("titleHighlight")}</span>
          </h1>
          <p className="mb-6 mt-3 text-muted">{t("intro")}</p>
          <Scene name="village" className="hidden h-52 rounded-[32px] md:block" />
          {profile && (
            <ul className="mt-6 space-y-2 text-sm">
              <li>
                <span className="label mr-2">{t("emailLabel")}</span>
                <a href={`mailto:${profile.email}`} className="font-semibold text-forest underline underline-offset-4">
                  {profile.email}
                </a>
              </li>
              <li>
                <span className="label mr-2">{t("locationLabel")}</span>
                {profile.location}
              </li>
            </ul>
          )}
        </div>
        <ContactForm />
      </div>
    </PageContainer>
  );
}
