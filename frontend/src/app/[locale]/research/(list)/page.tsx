import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ResearchCard } from "@/components/sections/ResearchCard";
import { ApiUnavailable, EmptyState } from "@/components/ui/EmptyState";
import { FilterChips } from "@/components/ui/FilterChips";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { Locale } from "@/i18n/routing";
import { getResearchList, safe } from "@/lib/api";
import { firstParam } from "@/lib/format";
import { breadcrumbLd, buildPageMetadata } from "@/lib/seo";
import type { ResearchStatus } from "@/lib/types";

export const revalidate = 60;

const STATUSES: ResearchStatus[] = ["casting", "caught", "seed"];

export async function generateMetadata({ params }: PageProps<"/[locale]/research">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "research" });
  return buildPageMetadata("research", { locale: locale as Locale, path: "research", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ResearchPage({ params, searchParams }: PageProps<"/[locale]/research">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "research" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const status = await getTranslations({ locale, namespace: "status" });
  const raw = firstParam((await searchParams).status);
  const active = STATUSES.find((s) => s === raw);

  const items = await safe(getResearchList(locale, active), null);
  if (!items) return <ApiUnavailable />;

  const chips = [
    { key: "all", label: t("all"), query: {}, active: !active },
    ...STATUSES.map((s) => ({ key: s, label: status(`${s}Plural`), query: { status: s }, active: active === s })),
  ];

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbLd(locale as Locale, [
          { name: nav("home"), path: "" },
          { name: nav("research"), path: "research" },
        ])}
      />
      <SectionHeading as="h1" title={nav("research")} subtitle={t("subtitle")} />
      <p className="mb-5 max-w-xl text-muted">{t("intro")}</p>
      <FilterChips label={t("filterLabel")} pathname="/research" items={chips} />
      <div className="mt-6">
        {items.length === 0 ? (
          <EmptyState />
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.slug}>
                <ResearchCard item={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageContainer>
  );
}
