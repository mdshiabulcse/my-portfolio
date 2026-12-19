import { useTranslations } from "next-intl";
import { Icon } from "@/components/scenes/Icon";
import type { ProjectStatus, ResearchStatus } from "@/lib/types";

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  const t = useTranslations("status");
  const growing = status === "growing";
  return (
    <span className={`vtag ${growing ? "vtag-warm" : ""}`}>
      <Icon name={growing ? "seed" : "sun"} />
      {t(status)}
    </span>
  );
}

export function ResearchStatusBadge({ status }: { status: ResearchStatus }) {
  const t = useTranslations("status");
  if (status === "seed") {
    return <span className="chip !min-h-0 border-dashed !py-0.5 !text-[0.7rem]">{t("seed")}</span>;
  }
  return (
    <span className={`vtag ${status === "casting" ? "vtag-warm" : ""}`}>
      <Icon name="fish" />
      {t(status)}
    </span>
  );
}
