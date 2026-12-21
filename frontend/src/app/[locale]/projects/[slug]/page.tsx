import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/sections/PostCard";
import { Scene, isSceneName } from "@/components/scenes/Scene";
import { BrowserFrame } from "@/components/ui/BrowserFrame";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FallbackNotice } from "@/components/ui/FallbackNotice";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { Prose } from "@/components/ui/Prose";
import { ProjectStatusBadge } from "@/components/ui/StatusBadge";
import type { Locale } from "@/i18n/routing";
import { getProject, safeDetail } from "@/lib/api";
import { applyDetailSeo, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { absoluteUrl } from "@/lib/site";
import { getSiteName } from "@/lib/site-name";

export const revalidate = 60;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await safeDetail(getProject(locale, slug));
  if (!p) return {};
  const seo = applyDetailSeo(p.seo, { title: p.title, description: p.summary, cover: p.cover_url });
  return buildMetadata({
    locale: locale as Locale,
    path: `projects/${slug}`,
    title: seo.title,
    description: seo.description,
    locales: p.locales,
    noindex: seo.noindex || p.is_fallback,
    image: seo.image,
    seoImage: seo.seoImage,
  });
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [project, t, nav] = await Promise.all([
    safeDetail(getProject(locale, slug)),
    getTranslations({ locale, namespace: "projects" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  if (!project) return <ApiUnavailable />;
  const siteName = await getSiteName(locale);
  const loc = locale as Locale;
  const seo = applyDetailSeo(project.seo, { title: project.title, description: project.summary, cover: project.cover_url });
  const steps = [
    { key: "planting", text: project.steps.problem, tone: "bg-sage-light text-forest", body: "" },
    { key: "tending", text: project.steps.approach, tone: "bg-sage-light text-forest", body: "" },
    { key: "harvest", text: project.steps.result, tone: "bg-forest text-sage", body: "text-sand" },
  ] as const;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.title,
      description: seo.description,
      url: absoluteUrl(loc, `projects/${slug}`),
      inLanguage: locale,
      dateModified: project.updated_at,
      datePublished: project.year ? String(project.year) : undefined,
      keywords: project.tags.join(", "),
      image: seo.seoImage ?? project.cover_url ?? undefined,
      author: { "@type": "Person", name: siteName },
      ...(project.live_url ? { sameAs: [project.live_url] } : {}),
    },
    breadcrumbLd(loc, [
      { name: nav("home"), path: "" },
      { name: nav("projects"), path: "projects" },
      { name: project.title, path: `projects/${slug}` },
    ]),
  ];

  const facts = [
    project.role && { label: t("role"), value: project.role },
    project.year && { label: t("year"), value: String(project.year) },
    project.tags.length > 0 && { label: t("stack"), value: project.tags.slice(0, 3).join(" · ") },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <PageContainer>
      <JsonLd data={jsonLd} />
      {project.is_fallback && <FallbackNotice />}
      <Breadcrumbs
        items={[
          { label: nav("projects"), href: "/projects" },
          ...(project.category ? [{ label: project.category.name }] : []),
        ]}
      />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="t-title">{project.title}</h1>
        <ProjectStatusBadge status={project.status} />
      </div>
      <p className="mb-5 max-w-2xl text-muted">{project.summary}</p>

      {project.cover_url ? (
        <div className="mb-5">
          <BrowserFrame
            src={project.cover_url}
            url={project.live_url}
            alt={t("previewAlt", { title: project.title })}
            visitLabel={t("visit")}
            newTabLabel={t("opensNewTab")}
            priority
          />
        </div>
      ) : (
        <Scene
          name={isSceneName(project.scene) ? project.scene : "paddy"}
          className="mb-4 h-[170px] rounded-[26px] md:h-[280px]"
        />
      )}

      <dl className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label} className="card !rounded-[18px] px-4 py-2.5">
            <dt className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-muted">{f.label}</dt>
            <dd className="text-[0.85rem] font-bold">{f.value}</dd>
          </div>
        ))}
        {project.live_url && (
          <div className="card !rounded-[18px] !border-none bg-terra-light px-4 py-2.5">
            <dt className="text-[0.65rem] font-bold uppercase tracking-[0.1em] text-olive">{t("live")}</dt>
            <dd className="text-[0.85rem] font-bold">
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-8 items-center underline underline-offset-4"
              >
                {t("visit")} ↗<span className="sr-only"> ({t("opensNewTab")})</span>
              </a>
            </dd>
          </div>
        )}
      </dl>

      <section aria-labelledby="story-title">
        <h2 id="story-title" className="sr-only">
          {t("storyTitle")}
        </h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.key} className={`card !border-none p-5 ${s.tone}`}>
              <b className="text-[0.7rem] tracking-[0.1em]">
                {i + 1} · {t(`step.${s.key}`).toUpperCase()}
              </b>
              <p className={`mt-2 text-[0.9rem] leading-relaxed ${s.body || "text-olive"}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {project.metrics.length > 0 && (
        <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {project.metrics.map((m) => (
            <li key={m.label} className="card px-5 py-4">
              <b className="font-heading text-[1.5rem] text-forest">{m.value}</b>
              <p className="text-[0.8rem] text-muted">{m.label}</p>
            </li>
          ))}
        </ul>
      )}

      {project.body_html && <Prose html={project.body_html} className="mt-8 max-w-[70ch]" />}

      {project.gallery.length > 0 && (
        <section aria-labelledby="gallery-title" className="mt-10">
          <h2 id="gallery-title" className="t-section mb-4">
            {t("gallery")}
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {project.gallery.map((src) => (
              <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-[22px]">
                <Image src={src} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {project.related_posts.length > 0 && (
        <section aria-labelledby="related-title" className="mt-10">
          <h2 id="related-title" className="t-section mb-4">
            {t("relatedPosts")}
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {project.related_posts.map((p) => (
              <li key={p.slug}>
                <PostCard post={p} />
              </li>
            ))}
          </ul>
        </section>
      )}

    </PageContainer>
  );
}
