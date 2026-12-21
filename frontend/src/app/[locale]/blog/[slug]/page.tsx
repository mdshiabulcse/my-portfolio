import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArticleLanguages, ShareLinks, Toc } from "@/components/sections/ArticleParts";
import { CodeCopyButtons } from "@/components/sections/CodeCopyButtons";
import { PostCard } from "@/components/sections/PostCard";
import { ReadingProgress } from "@/components/sections/ReadingProgress";
import { Scene, isSceneName } from "@/components/scenes/Scene";
import { Avatar } from "@/components/ui/Avatar";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CoverMedia } from "@/components/ui/CoverMedia";
import { FallbackNotice } from "@/components/ui/FallbackNotice";
import { JsonLd } from "@/components/ui/JsonLd";
import { Prose } from "@/components/ui/Prose";
import type { Locale } from "@/i18n/routing";
import { getPost, safeDetail } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { applyDetailSeo, breadcrumbLd, buildMetadata } from "@/lib/seo";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import { getSiteName } from "@/lib/site-name";

export const revalidate = 60;
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await safeDetail(getPost(locale, slug));
  if (!post) return {};
  const seo = applyDetailSeo(post.seo, { title: post.title, description: post.excerpt, cover: post.cover_url });
  return buildMetadata({
    locale: locale as Locale,
    path: `blog/${slug}`,
    title: seo.title,
    description: seo.description,
    locales: post.locales,
    noindex: seo.noindex || post.is_fallback,
    type: "article",
    image: seo.image,
    seoImage: seo.seoImage,
    publishedTime: post.published_at,
    modifiedTime: post.updated_at,
  });
}

export default async function PostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const [post, t, c, nav] = await Promise.all([
    safeDetail(getPost(locale, slug)),
    getTranslations({ locale, namespace: "article" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "nav" }),
  ]);
  if (!post) return <ApiUnavailable />;
  const siteName = await getSiteName(locale);
  const loc = locale as Locale;
  const url = absoluteUrl(loc, `blog/${slug}`);
  const seo = applyDetailSeo(post.seo, { title: post.title, description: post.excerpt, cover: post.cover_url });

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: seo.description,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      inLanguage: locale,
      mainEntityOfPage: url,
      image: seo.seoImage ?? post.cover_url ?? `${SITE_URL}/${locale}/opengraph-image`,
      articleSection: post.category?.name,
      author: { "@type": "Person", name: post.author.name },
      publisher: { "@type": "Person", name: siteName },
    },
    breadcrumbLd(loc, [
      { name: nav("home"), path: "" },
      { name: nav("blog"), path: "blog" },
      { name: post.title, path: `blog/${slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <ReadingProgress targetId="article-body" />
      <CodeCopyButtons targetId="article-body" />
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-6 md:px-9 md:pt-10">
        {post.is_fallback && <FallbackNotice />}
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]">
          <article className="min-w-0">
            <header>
              <Breadcrumbs
                items={[
                  { label: nav("blog"), href: "/blog" },
                  ...(post.category ? [{ label: post.category.name }] : []),
                ]}
              />
              <h1 className="t-title mb-3 mt-1 max-w-[30ch] md:max-w-none">{post.title}</h1>
              <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.8rem] text-muted">
                <Avatar name={post.author.name} url={null} size={32} className="!border-0" />
                <span>
                  {post.author.name} ·{" "}
                  <time dateTime={post.published_at}>{formatDate(post.published_at, locale)}</time> ·{" "}
                  {c("minRead", { minutes: post.reading_minutes })}
                </span>
                <span className="md:ml-auto">
                  <ArticleLanguages locales={post.locales} current={locale} href={`/blog/${slug}`} />
                </span>
              </div>
              {post.cover_url ? (
                <CoverMedia
                  coverUrl={post.cover_url}
                  scene={post.scene}
                  fallbackScene="river"
                  className="mb-6 h-[200px] rounded-[26px] md:h-[300px]"
                  sizes="(min-width: 1152px) 800px, 100vw"
                  priority
                />
              ) : (
                <Scene
                  name={isSceneName(post.scene) ? post.scene : "river"}
                  className="mb-6 h-[130px] rounded-[26px] md:h-[200px]"
                />
              )}
            </header>
            <Prose id="article-body" html={post.body_html} className="max-w-[70ch]" />
            <div className="mt-10 max-w-[70ch] border-t-2 border-dashed border-forest/25 pt-6">
              <ShareLinks url={url} title={post.title} />
            </div>
          </article>
          <aside className="hidden lg:block" aria-label={t("toc")}>
            <div className="sticky top-24">
              <Toc items={post.toc} />
            </div>
          </aside>
        </div>

        {post.toc.length > 0 && (
          <details className="card mt-6 px-5 py-3 lg:hidden">
            <summary className="label min-h-11 cursor-pointer py-3">{t("toc")}</summary>
            <Toc items={post.toc} />
          </details>
        )}

        {post.related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-12">
            <h2 id="related-title" className="t-section mb-4">
              {t("related")}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {post.related.map((p) => (
                <li key={p.slug}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
