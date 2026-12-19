import { useTranslations } from "next-intl";
import { Scene } from "@/components/scenes/Scene";

export function EmptyState({ message }: { message?: string }) {
  const t = useTranslations("common");
  return (
    <div className="card overflow-hidden p-2 text-center" role="status">
      <Scene name="pond" className="h-32 rounded-[20px]" />
      <p className="px-4 py-5 text-sm text-muted">{message ?? t("empty")}</p>
    </div>
  );
}

/** Shown in place of a page's main content when the API cannot be reached. */
export function ApiUnavailable() {
  const t = useTranslations("common");
  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center" role="alert">
      <Scene name="river" className="mx-auto mb-6 h-40 rounded-[32px]" />
      <h1 className="t-title">{t("unavailableTitle")}</h1>
      <p className="mt-3 text-muted">{t("unavailableBody")}</p>
    </div>
  );
}
