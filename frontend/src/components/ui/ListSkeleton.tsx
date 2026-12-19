import { useTranslations } from "next-intl";

export function ListSkeleton() {
  const t = useTranslations("common");
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 md:px-9" aria-busy="true" role="status">
      <span className="sr-only">{t("loading")}</span>
      <div className="skeleton mb-4 h-9 w-56" />
      <div className="skeleton mb-8 h-4 w-80 max-w-full" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="skeleton h-56" />
        ))}
      </div>
    </div>
  );
}
