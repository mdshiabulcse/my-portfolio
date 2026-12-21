import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Scene } from "@/components/scenes/Scene";
import { ApiUnavailable } from "@/components/ui/EmptyState";
import { JsonLd } from "@/components/ui/JsonLd";
import { PageContainer } from "@/components/ui/PageContainer";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { LinkButton } from "@/components/ui/Button";
import type { Locale } from "@/i18n/routing";
import { getNow, safe } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { breadcrumbLd, buildPageMetadata } from "@/lib/seo";
import type { NowData } from "@/lib/types";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/[locale]/now">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "now" });
  return buildPageMetadata("now", { locale: locale as Locale, path: "now", title: t("metaTitle"), description: t("metaDescription") });
}

const TONES: Record<NowData["items"][number]["type"], string> = {
  building: "bg-sage-light text-forest",
  learning: "bg-terra-light text-olive",
  reading: "bg-paper text-forest border border-line",
};

export default async function NowPage({ params }: PageProps<"/[locale]/now">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "now" });
  const nav = await getTranslations({ locale, namespace: "nav" });
  const now = await safe(getNow(locale), null);
  if (!now) return <ApiUnavailable />;

  return (
    <PageContainer>
      <JsonLd
        data={breadcrumbLd(locale as Locale, [
          { name: nav("home"), path: "" },
          { name: nav("now"), path: "now" },
        ])}
      />
      <SectionHeading as="h1" title={nav("now")} subtitle={t("subtitle")} />
      <p className="mb-5 text-sm text-muted">
        {t("updated", { date: formatDate(now.updated_at, locale) })}
      </p>
      <Scene name="pond" className="mb-6 h-[110px] rounded-[26px] md:h-[170px]" />

      <section aria-labelledby="now-items" className="mb-10">
        <h2 id="now-items" className="sr-only">
          {t("itemsTitle")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {now.items.map((item) => (
            <li key={`${item.type}-${item.text}`} className={`card !rounded-[22px] !border-0 p-4 ${TONES[item.type]}`}>
              <div className="text-[0.7rem] font-bold uppercase tracking-[0.1em]">{t(`type.${item.type}`)}</div>
              <p className="mt-1 text-olive">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      {now.timeline.length > 0 && (
        <section aria-labelledby="now-timeline">
          <h2 id="now-timeline" className="t-section mb-4">
            {t("timelineTitle")}
          </h2>
          <ol>
            {now.timeline.map((entry) => (
              <li key={`${entry.date}-${entry.title}`} className="timeline-item">
                <h3 className="text-[0.95rem]">{entry.title}</h3>
                <p className="kicker my-0.5 !text-[0.65rem]">
                  <time dateTime={entry.date}>{formatDate(entry.date, locale, "month")}</time>
                </p>
                {entry.description && <p className="text-[0.85rem] text-muted">{entry.description}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}

      <div className="mt-10">
        <LinkButton href="/contact">{t("sayHello")}</LinkButton>
      </div>
    </PageContainer>
  );
}
