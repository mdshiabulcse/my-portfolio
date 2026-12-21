"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { useConsent } from "./ConsentProvider";

export function ConsentBanner() {
  const consent = useConsent();
  const t = useTranslations("consent");
  const acceptRef = useRef<HTMLButtonElement>(null);
  const open = consent?.bannerOpen ?? false;
  const reopened = consent?.choice != null;

  // Only move focus when the visitor explicitly reopened the banner; never steal it on first paint.
  useEffect(() => {
    if (open && reopened) acceptRef.current?.focus();
  }, [open, reopened]);

  if (!consent || !open) return null;
  return (
    <div
      role="dialog"
      aria-label={t("regionLabel")}
      aria-describedby="consent-body"
      className="consent-banner card fixed inset-x-3 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[60] p-5 md:inset-x-auto md:bottom-4 md:left-4 md:max-w-md"
    >
      <h2 className="text-base font-bold text-olive">{t("title")}</h2>
      <p id="consent-body" className="mt-1.5 text-sm leading-relaxed text-muted">
        {t("body")}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button ref={acceptRef} type="button" className="btn" onClick={consent.accept}>
          {t("accept")}
        </button>
        <button type="button" className="btn" onClick={consent.decline}>
          {t("decline")}
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const consent = useConsent();
  const t = useTranslations("consent");
  if (!consent || !consent.ready || !consent.configured || !consent.config.requireConsent) return null;
  return (
    <button id="cookie-settings" type="button" className={className} onClick={consent.reopen}>
      {t("settings")}
    </button>
  );
}
