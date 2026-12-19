import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { AboutBento, CtaBand, ExperienceAndWords, LatestJournal, LatestWork } from "@/components/sections/HomeSections";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { JsonLd } from "@/components/ui/JsonLd";
import type { Locale } from "@/i18n/routing";
import { getPosts, getProfile, getProjects, getResearchList, safe } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const profile = await safe(getProfile(locale), null);
  return buildMetadata({
    locale: locale as Locale,
    path: "",
    title: profile ? `${profile.name} | ${profile.headline}` : t("defaultTitle"),
    description: profile?.summary.slice(0, 160) ?? t("description"),
    locales: profile?.locales,
    noindex: profile?.is_fallback,
    type: "profile",
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [profile, latestWork, latestPosts, latestResearch] = await Promise.all([
    safe(getProfile(locale), null),
    safe(getProjects(locale, { limit: 3 }), []),
    safe(getPosts(locale, { per_page: 3 }), null),
    safe(getResearchList(locale), []),
  ]);
  if (!profile) return <ApiUnavailable />;

  const url = absoluteUrl(locale as Locale);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: profile.name,
      jobTitle: profile.headline,
      description: profile.summary,
      email: `mailto:${profile.email}`,
      url,
      image: profile.avatar_url ?? undefined,
      address: { "@type": "PostalAddress", addressLocality: profile.location },
      sameAs: profile.socials.map((s) => s.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url,
      inLanguage: locale,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero profile={profile} />
      <LatestWork projects={latestWork} total={profile.counts.projects} />
      <LatestJournal posts={latestPosts?.data ?? []} research={latestResearch} />
      <AboutBento profile={profile} />
      <ExperienceAndWords experiences={profile.experiences} testimonials={profile.testimonials} />
      <CtaBand cvUrl={profile.cv_url} />
    </>
  );
}
