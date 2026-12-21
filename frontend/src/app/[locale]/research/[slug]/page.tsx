import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleLanguages, ShareLinks, Toc } from "@/components/sections/ArticleParts";
import { CodeCopyButtons } from "@/components/sections/CodeCopyButtons";
import { ReadingProgress } from "@/components/sections/ReadingProgress";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { FallbackNotice } from "@/components/ui/FallbackNotice";
import { JsonLd } from "@/components/ui/JsonLd";
import { Prose } from "@/components/ui/Prose";
import { ResearchStatusBadge } from "@/components/ui/StatusBadge";
import type { Locale } from "@/i18n/routing";
import { getResearch, safeDetail } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { applyDetailSeo, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { getSiteName } from "@/lib/site-name";

export const revalidate = 60;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/research/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const note = await safeDetail(getResearch(locale, slug));
  if (!note) return {};
  const seo = applyDetailSeo(note.seo, { title: note.title, description: note.summary });
  return buildMetadata({
    locale: locale as Locale,
    path: `research/${slug}`,
    title: seo.title,
    description: seo.description,
    locales: note.locales,
    noindex: seo.noindex || note.is_fallback,
    type: "article",
    seoImage: seo.seoImage,
    publishedTime: note.published_at,
    modifiedTime: note.updated_at,
  });
}

export default async function ResearchNotePage({ params }: PageProps<"/[locale]/research/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [note, t, nav] = await Promise.all([
    safeDetail(getResearch(locale, slug)),
    getTranslations({ locale, namespace: "article" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  if (!note) return <ApiUnavailable />;
  const siteName = await getSiteName(locale);
  const loc = locale as Locale;
  const url = absoluteUrl(loc, `research/${slug}`);
  const seo = applyDetailSeo(note.seo, { title: note.title, description: note.summary });

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: note.title,
      description: seo.description,
      image: seo.seoImage ?? `${SITE_URL}/${locale}/opengraph-image`,
      datePublished: note.published_at,
      dateModified: note.updated_at,
      inLanguage: locale,
      mainEntityOfPage: url,
      keywords: note.tags.join(", "),
      author: { "@type": "Person", name: siteName },
    },
    breadcrumbLd(loc, [
      { name: nav("home"), path: "" },
      { name: nav("research"), path: "research" },
      { name: note.title, path: `research/${slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <ReadingProgress targetId="article-body" />
      <CodeCopyButtons targetId="article-body" />
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-6 md:px-9 md:pt-10">
        {note.is_fallback && <FallbackNotice />}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
          <article className="min-w-0">
            <header>
              <Breadcrumbs items={[{ label: nav("research"), href: "/research" }, { label: note.title }]} />
              <h1 className="t-title mb-3 mt-1">{note.title}</h1>
              <div className="mb-5 flex flex-wrap items-center gap-3 text-[0.8rem] text-muted">
                <ResearchStatusBadge status={note.status} />
                <time dateTime={note.published_at}>{formatDate(note.published_at, locale)}</time>
                <span className="md:ml-auto">
                  <ArticleLanguages locales={note.locales} current={locale} href={`/research/${slug}`} />
                </span>
              </div>
              <p className="mb-6 max-w-[70ch] text-lg leading-relaxed text-muted">{note.summary}</p>
            </header>
            <Prose id="article-body" html={note.body_html} className="max-w-[70ch]" />
            <div className="mt-10 max-w-[70ch] border-t-2 border-dashed border-forest/25 pt-6">
              <ShareLinks url={url} title={note.title} />
            </div>
          </article>
          <aside className="hidden lg:block" aria-label={t("toc")}>
            <div className="sticky top-24">
              <Toc items={note.toc} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
