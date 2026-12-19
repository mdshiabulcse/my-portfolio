import { useTranslations } from "next-intl";

/** Small notice shown when the requested translation does not exist and English content is displayed. */
export function FallbackNotice() {
  const t = useTranslations("common");
  return (
    <p role="note" className="mb-6 rounded-2xl bg-terra-light px-4 py-2.5 text-sm text-olive">
      {t("fallbackNotice")}
    </p>
  );
}
