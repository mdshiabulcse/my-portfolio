import { useTranslations } from "next-intl";
import { ResearchStatusBadge } from "@/components/ui/StatusBadge";
import { Link } from "@/i18n/navigation";
import type { ResearchSummary } from "@/lib/types";

export function ResearchCard({ item, compact = false }: { item: ResearchSummary; compact?: boolean }) {
  const t = useTranslations("research");
  const seed = item.status === "seed";
  const Heading = compact ? "h3" : "h2";
  return (
    <article className={`card card-link relative ${compact ? "!rounded-[20px] px-4 py-3.5" : "p-5"} ${seed ? "border-dashed" : ""}`}>
      <ResearchStatusBadge status={item.status} />
      <Heading className={`mb-1 leading-snug ${compact ? "mt-2 text-[0.95rem]" : "mt-2.5 text-base"}`}>
        <Link
          href={`/research/${item.slug}`}
          className={`after:absolute after:inset-0 after:content-[''] ${compact ? "after:rounded-[20px]" : "after:rounded-[28px]"}`}
        >
          {item.title}
        </Link>
      </Heading>
      {!compact && <p className="text-[0.85rem] leading-relaxed text-muted">{item.summary}</p>}
      {item.status === "casting" && item.progress !== null && (
        <div
          role="progressbar"
          aria-label={t("progress")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={item.progress}
          className="mt-3 h-1.5 rounded-full bg-sage-light"
        >
          <div className="h-1.5 rounded-full bg-forest" style={{ width: `${item.progress}%` }} />
        </div>
      )}
    </article>
  );
}
