"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT, type Locale } from "@/i18n/routing";
import { Dialog } from "./Dialog";

function LocaleLink({ locale, current, onNavigate, className }: {
  locale: Locale;
  current: boolean;
  onNavigate: () => void;
  className: string;
}) {
  const pathname = usePathname();
  return (
    <Link
      href={pathname}
      locale={locale}
      hrefLang={locale}
      lang={locale}
      aria-current={current ? "true" : undefined}
      onClick={onNavigate}
      className={className}
    >
      <span>{LOCALE_NAMES[locale]}</span>
      {current && <span aria-hidden="true">✓</span>}
    </Link>
  );
}

/** Desktop dropdown. Keeps the visitor on the same page in the new language. */
export function LanguageDropdown() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointer(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        rootRef.current?.querySelector("button")?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="chip gap-1"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t("language")}
        onClick={() => setOpen((v) => !v)}
      >
        {LOCALE_SHORT[locale]} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div id={menuId} className="card absolute right-0 top-full z-50 mt-2 w-44 p-1.5 text-sm">
          {LOCALES.map((l) => (
            <LocaleLink
              key={l}
              locale={l}
              current={l === locale}
              onNavigate={() => setOpen(false)}
              className={`flex min-h-10 items-center justify-between rounded-full px-3.5 ${
                l === locale ? "bg-forest font-bold text-sand" : "hover:bg-sage-light"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** Mobile: chip in the top bar that opens a bottom sheet listing languages in their own script. */
export function LanguageSheet() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="chip gap-1"
        aria-haspopup="dialog"
        aria-label={t("language")}
        onClick={() => setOpen(true)}
      >
        {LOCALE_SHORT[locale]} <span aria-hidden="true">▾</span>
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label={t("chooseLanguage")}
        backdropClassName="bg-olive/50"
        panelClassName="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto rounded-t-[32px] bg-paper px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_50px_rgba(27,38,33,0.35)]"
      >
        <div className="mx-auto mb-3 h-[5px] w-10 rounded-full bg-sand-dark" aria-hidden="true" />
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base">{t("chooseLanguage")}</h2>
          <button type="button" className="chip" onClick={() => setOpen(false)} aria-label={t("close")}>
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <div className="grid gap-1.5">
          {LOCALES.map((l) => (
            <LocaleLink
              key={l}
              locale={l}
              current={l === locale}
              onNavigate={() => setOpen(false)}
              className={`flex min-h-12 items-center justify-between rounded-full border px-5 text-[0.95rem] ${
                l === locale ? "border-forest bg-forest font-bold text-sand" : "card shadow-none"
              }`}
            />
          ))}
        </div>
      </Dialog>
    </>
  );
}
