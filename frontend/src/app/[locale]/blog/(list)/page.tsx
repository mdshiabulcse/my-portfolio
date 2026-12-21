import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PostCard } from "@/components/sections/PostCard";
import { ApiUnavailable, EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { Pagination } from "@/components/ui/Pagination";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Locale } from "@/i18n/routing";
import { getCategories, getPosts, safe } from "@/lib/api";
import { clampPage, firstParam } from "@/lib/format";
import { breadcrumbLd, buildPageMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/blog">): Promise<Metadata> {
  const { locale } = await params;
  const query = await searchParams;
  const t = await getTranslations({ locale, namespace: "blog" });
  const filtered = Boolean(firstParam(query.q) || firstParam(query.category) || firstParam(query.page));
  return buildPageMetadata("blog", {
    locale: locale as Locale,
    path: "blog",
    title: t("metaTitle"),
    description: t("metaDescription"),
    // Filtered / paginated variants canonicalise to the main index and stay out of the index.
    noindex: filtered,
  });
}

export default async function BlogPage({ params, searchParams }: PageProps<"/[locale]/blog">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const query = await searchParams;
  const q = firstParam(query.q)?.trim().slice(0, 100) || undefined;
  const category = firstParam(query.category);
  const page = clampPage(firstParam(query.page));

  const [result, categories] = await Promise.all([
    safe(getPosts(locale, { page, per_page: 6, category, q }), null),
    safe(getCategories(locale, "post"), []),
  ]);
  if (!result) return <ApiUnavailable />;

  const keep: Record<string, string> = q ? { q } : {};
  const chips = [
    { key: "all", label: t("all"), query: { ...keep }, active: !category },
    ...categories.map((c) => ({
      key: c.slug,
      label: c.name,
      query: { ...keep, category: c.slug },
      active: category === c.slug,
    })),
  ];

  const showFeatured = page === 1 && !q && !category;
  const featured = showFeatured ? result.data.find((p) => p.featured) : undefined;
  const rest = featured ? result.data.filter((p) => p.slug !== featured.slug) : result.data;

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbLd(locale as Locale, [
          { name: nav("home"), path: "" },
          { name: nav("blog"), path: "blog" },
        ])}
      />
      <SectionHeading as="h1" title={nav("blog")} subtitle={t("subtitle")} />
      <form role="search" action={`/${locale}/blog`} className="mb-4 flex flex-wrap items-center gap-2">
        <label htmlFor="blog-q" className="sr-only">
          {t("searchLabel")}
        </label>
        <input
          id="blog-q"
          name="q"
          type="search"
          defaultValue={q}
          placeholder={t("searchPlaceholder")}
          className="input max-w-sm flex-1"
          maxLength={100}
        />
        {category && <input type="hidden" name="category" value={category} />}
        <button type="submit" className="btn btn-sm">
          {t("search")}
        </button>
      </form>
      <FilterChips label={t("filterLabel")} pathname="/blog" items={chips} />

      <div className="mt-6" aria-live="polite">
        {q && (
          <p className="mb-4 text-sm text-muted">{t("resultsFor", { count: result.meta.total, q })}</p>
        )}
        {result.data.length === 0 ? (
          <EmptyState message={t("noPosts")} />
        ) : (
          <>
            {featured && (
              <div className="mb-4">
                <PostCard post={featured} variant="featured" />
              </div>
            )}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p) => (
                <li key={p.slug}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <Pagination page={result.meta.current_page} lastPage={result.meta.last_page} pathname="/blog" query={{ q, category }} />
    </PageContainer>
  );
}
