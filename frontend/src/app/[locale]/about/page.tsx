import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ExperienceTimeline } from "@/components/sections/HomeSections";
import { Scene } from "@/components/scenes/Scene";
import { Avatar } from "@/components/ui/Avatar";
import { ExternalButton, LinkButton } from "@/components/ui/Button";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { Prose } from "@/components/ui/Prose";
import type { Locale } from "@/i18n/routing";
import { getProfile, safe } from "@/lib/api";
import { breadcrumbLd, buildMetadata } from "@/lib/seo";
import { SITE_URL, absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "about" });
  const profile = await safe(getProfile(locale), null);
  return buildMetadata({
    locale: locale as Locale,
    path: "about",
    title: t("metaTitle"),
    description: profile?.summary.slice(0, 160) ?? t("metaDescription"),
    locales: profile?.locales,
    noindex: profile?.is_fallback,
    type: "profile",
  });
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-12">
      <h2 id={id} className="t-section mb-4">
        {title}
      </h2>
      {children}
    </section>
  );
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "about" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const profile = await safe(getProfile(locale), null);
  if (!profile) return <ApiUnavailable />;

  const loc = locale as Locale;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url: absoluteUrl(loc, "about"),
      inLanguage: locale,
      dateModified: profile.updated_at,
      mainEntity: {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        name: profile.name,
        jobTitle: profile.headline,
        description: profile.summary,
        image: profile.avatar_url ?? undefined,
        address: { "@type": "PostalAddress", addressLocality: profile.location },
        sameAs: profile.socials.map((s) => s.url),
        knowsAbout: profile.skills.flatMap((g) => g.items),
        knowsLanguage: profile.languages.map((l) => l.name),
        alumniOf: profile.education.map((e) => ({ "@type": "EducationalOrganization", name: e.institution })),
      },
    },
    breadcrumbLd(loc, [
      { name: nav("home"), path: "" },
      { name: nav("about"), path: "about" },
    ]),
  ];

  return (
    <PageContainer>
      <JsonLd data={jsonLd} />
      <header className="flex flex-col gap-6 md:flex-row md:items-center">
        <Avatar name={profile.name} url={profile.avatar_url} size={112} priority />
        <div>
          <h1 className="t-title">{profile.name}</h1>
          <p className="mt-1 font-semibold text-forest">{profile.headline}</p>
          <p className="mt-1 text-sm text-muted">{profile.location}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {profile.cv_url && (
              <ExternalButton href={profile.cv_url} download>
                {t("downloadCv")} <span aria-hidden="true">↓</span>
              </ExternalButton>
            )}
            <LinkButton href="/contact" variant="ghost">
              {t("contact")}
            </LinkButton>
          </div>
        </div>
      </header>

      <Section id="summary" title={t("summary")}>
        <p className="max-w-[70ch] leading-[1.8] text-[#2f3d35]">{profile.summary}</p>
        {profile.stats.length > 0 && (
          <dl className="mt-5 flex flex-wrap gap-x-9 gap-y-3">
            {profile.stats.map((s) => (
              <div key={s.label} className="flex flex-col">
                <dd className="font-heading order-first text-[1.4rem] font-semibold leading-none text-forest">{s.value}</dd>
                <dt className="mt-1 text-[0.75rem] text-muted">{s.label}</dt>
              </div>
            ))}
          </dl>
        )}
      </Section>

      {profile.story && (
        <Section id="story" title={t("story")}>
          <div className="grid gap-6 md:grid-cols-[1fr_260px]">
            <Prose html={profile.story} className="max-w-[70ch]" />
            <Scene name="village" className="h-48 rounded-[28px] md:h-64" />
          </div>
        </Section>
      )}

      <Section id="experience" title={t("experience")}>
        <ExperienceTimeline items={profile.experiences} />
      </Section>

      <Section id="skills" title={t("skills")}>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.skills.map((g) => (
            <div key={g.group} className="card p-5">
              <h3 className="mb-2 text-[0.95rem]">{g.group}</h3>
              <ul className="flex flex-wrap">
                {g.items.map((item) => (
                  <li key={item} className="tag">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <div className="grid gap-x-10 md:grid-cols-2">
        <Section id="education" title={t("education")}>
          <ul className="grid gap-3">
            {profile.education.map((e) => (
              <li key={`${e.degree}-${e.institution}`} className="card !rounded-[20px] px-5 py-3.5">
                <b className="font-heading text-[0.95rem]">{e.degree}</b>
                <p className="text-[0.85rem] text-muted">{e.institution}</p>
                <p className="kicker !text-[0.65rem]">{e.period}</p>
              </li>
            ))}
          </ul>
        </Section>
        <Section id="certifications" title={t("certifications")}>
          <ul className="grid gap-3">
            {profile.certifications.map((c) => (
              <li key={`${c.title}-${c.issuer}`} className="card !rounded-[20px] px-5 py-3.5">
                <b className="font-heading text-[0.95rem]">{c.title}</b>
                <p className="text-[0.85rem] text-muted">{c.issuer}</p>
                <p className="kicker !text-[0.65rem]">{c.period}</p>
              </li>
            ))}
          </ul>
        </Section>
      </div>

      {profile.languages.length > 0 && (
        <Section id="languages" title={t("languages")}>
          <ul className="flex flex-wrap gap-2">
            {profile.languages.map((l) => (
              <li key={l.name} className="vtag !px-4 !py-1.5 !text-[0.8rem]">
                <b>{l.name}</b> · {l.level}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {profile.testimonials.length > 0 && (
        <Section id="testimonials" title={t("testimonials")}>
          <ul className="grid gap-4 md:grid-cols-2">
            {profile.testimonials.map((q) => (
              <li key={q.id} className="card p-6">
                <blockquote>
                  <p className="leading-relaxed">“{q.quote}”</p>
                  <footer className="mt-3 text-sm">
                    <b>{q.name}</b>
                    <span className="text-muted"> · {q.role}</span>
                  </footer>
                </blockquote>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </PageContainer>
  );
}
