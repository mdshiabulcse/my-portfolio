import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Hero } from "@/components/sections/Hero";
import { AboutBento, CtaBand, ExperienceAndWords, LatestJournal, LatestWork } from "@/components/sections/HomeSections";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { JsonLd } from "@/components/ui/JsonLd";
import type { Locale } from "@/i18n/routing";
import { getPosts, getProfile, getProjects, getResearchList, getSettings, safe } from "@/lib/api";
import { buildPageMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL, absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const profile = await safe(getProfile(locale), null);
  return buildPageMetadata("home", {
    locale: locale as Locale,
    path: "",
    title: profile ? `${profile.name} | ${profile.headline}` : t("defaultTitle"),
    description: profile?.intro?.trim() || profile?.summary.trim().slice(0, 160) || t("description"),
    locales: profile?.locales,
    noindex: profile?.is_fallback,
    type: "profile",
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);

  const settings = await getSettings();
  const { home } = settings;
  const [profile, latestWork, latestPosts, latestResearch] = await Promise.all([
    safe(getProfile(locale), null),
    home.latest_work.show ? safe(getProjects(locale, { limit: home.latest_work.limit }), []) : [],
    home.latest_writing.show ? safe(getPosts(locale, { per_page: home.latest_writing.limit }), null) : null,
    home.latest_research.show ? safe(getResearchList(locale), []) : [],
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
      name: profile.name.trim() || SITE_NAME,
      url,
      inLanguage: locale,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <Hero profile={profile} scene={settings.hero_scene} />
      {home.latest_work.show && (
        <LatestWork projects={latestWork.slice(0, home.latest_work.limit)} total={profile.counts.projects} />
      )}
      <LatestJournal
        posts={(latestPosts?.data ?? []).slice(0, home.latest_writing.limit)}
        research={latestResearch.slice(0, home.latest_research.limit)}
      />
      {home.about.show && <AboutBento profile={profile} />}
      <ExperienceAndWords
        experiences={profile.experiences}
        testimonials={profile.testimonials}
        showExperience={home.experience.show}
        showTestimonials={home.testimonials.show}
      />
      {home.cta.show && <CtaBand cvUrl={profile.cv_url} />}
    </>
  );
}
