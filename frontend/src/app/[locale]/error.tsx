"use client";

import { useTranslations } from "next-intl";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("errors");
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center" role="alert">
      <h1 className="t-title">{t("errorTitle")}</h1>
      <p className="mt-3 text-muted">{t("errorBody")}</p>
      <button type="button" className="btn mt-6" onClick={reset}>
        {t("retry")}
      </button>
    </div>
  );
}
