import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EmptyState, ApiUnavailable } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/sections/ProjectCard";
import type { Locale } from "@/i18n/routing";
import { getCategories, getProjects, safe } from "@/lib/api";
import { firstParam } from "@/lib/format";
import { breadcrumbLd, buildPageMetadata } from "@/lib/seo";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/projects">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "projects" });
  return buildPageMetadata("projects", { locale: locale as Locale, path: "projects", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ProjectsPage({ params, searchParams }: PageProps<"/[locale]/projects">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "projects" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const query = await searchParams;
  const category = firstParam(query.category);

  const [projects, categories] = await Promise.all([
    safe(getProjects(locale, { category }), null),
    safe(getCategories(locale, "project"), []),
  ]);
  if (!projects) return <ApiUnavailable />;

  const chips = [
    { key: "all", label: t("all"), query: {}, active: !category },
    ...categories.map((c) => ({ key: c.slug, label: c.name, query: { category: c.slug }, active: category === c.slug })),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: projects.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(locale as Locale, `projects/${p.slug}`),
        name: p.title,
      })),
    },
    breadcrumbLd(locale as Locale, [
      { name: nav("home"), path: "" },
      { name: nav("projects"), path: "projects" },
    ]),
  ];

  return (
    <PageContainer>
      <JsonLd data={jsonLd} />
      <SectionHeading as="h1" title={nav("projects")} subtitle={t("subtitle")} />
      <p className="mb-5 max-w-xl text-muted">{t("intro")}</p>
      <FilterChips label={t("filterLabel")} pathname="/projects" items={chips} />
      <div className="mt-6">
        {projects.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p, i) => (
              <li key={p.slug}>
                <ProjectCard project={p} priority={i < 3} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageContainer>
  );
}
