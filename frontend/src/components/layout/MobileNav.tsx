"use client";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { LOCALES, LOCALE_SHORT, type Locale } from "@/i18n/routing";
import { Dialog } from "./Dialog";

type TabKey = "home" | "work" | "blog" | "notes";

const ICONS: Record<TabKey | "more", ReactNode> = {
  home: <path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />,
  work: <path d="M4 7h16v12H4zM9 7V5h6v2M4 12h16" />,
  blog: <path d="M5 19l1-4L16 5l3 3L9 18zM14 7l3 3" />,
  notes: <path d="M12 20c-5 0-8-3-9-7 4 0 7 1 9 4 2-3 5-4 9-4-1 4-4 7-9 7zM12 17c-3-2-4-6 0-12 4 6 3 10 0 12z" />,
  more: <path d="M4 7h16M4 12h16M4 17h16" />,
};

function TabIcon({ name }: { name: TabKey | "more" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

const TABS: { key: TabKey; href: string; match: (p: string) => boolean }[] = [
  { key: "home", href: "/", match: (p) => p === "/" },
  { key: "work", href: "/projects", match: (p) => p.startsWith("/projects") },
  { key: "blog", href: "/blog", match: (p) => p.startsWith("/blog") },
  { key: "notes", href: "/research", match: (p) => p.startsWith("/research") || p.startsWith("/now") },
];

const MENU_LINKS = [
  { key: "about", href: "/about" },
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "research", href: "/research" },
  { key: "now", href: "/now" },
  { key: "contact", href: "/contact" },
] as const;

export function MobileNav({ cvUrl }: { cvUrl: string | null }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const locale = useLocale() as Locale;
  const [open, setOpen] = useState(false);
  const itemBase =
    "flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-full px-3 py-1 text-[0.65rem] font-medium";

  return (
    <>
      <nav
        aria-label={t("tabs")}
        className="fixed inset-x-2.5 bottom-[max(0.625rem,env(safe-area-inset-bottom))] z-50 flex h-[60px] items-center justify-around rounded-full border border-line bg-paper text-muted shadow-[0_14px_26px_-10px_rgba(27,38,33,0.45)] md:hidden"
      >
        {TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`${itemBase} ${active ? "bg-forest font-bold text-sand" : ""}`}
            >
              <TabIcon name={tab.key} />
              {t(`tab.${tab.key}`)}
            </Link>
          );
        })}
        <button type="button" className={itemBase} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <TabIcon name="more" />
          {t("tab.more")}
        </button>
      </nav>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        label={t("menu")}
        panelClassName="on-dark absolute inset-0 flex flex-col overflow-y-auto bg-forest px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] text-sand"
      >
        <div className="flex items-center justify-between py-1">
          <span className="font-heading text-base font-semibold">{t("menu")}</span>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] border-sand/40"
            onClick={() => setOpen(false)}
            aria-label={t("close")}
          >
            <span aria-hidden="true">✕</span>
          </button>
        </div>
        <nav aria-label={t("menu")} className="mt-3">
          <ul className="font-heading text-[1.55rem] font-semibold leading-[1.75]">
            {MENU_LINKS.map((l) => {
              const active = pathname.startsWith(l.href);
              return (
                <li key={l.key}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center ${active ? "squiggle text-sage" : ""}`}
                  >
                    {t(l.key)}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="mt-6">
          <div className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sage">{t("languageLabel")}</div>
          <ul className="flex flex-wrap gap-2">
            {LOCALES.map((l) => (
              <li key={l}>
                <Link
                  href={pathname}
                  locale={l}
                  hrefLang={l}
                  lang={l}
                  onClick={() => setOpen(false)}
                  aria-current={l === locale ? "true" : undefined}
                  className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-[1.5px] px-3.5 text-sm ${
                    l === locale
                      ? "border-sand bg-sand font-bold text-forest"
                      : "border-sand/40 text-sand"
                  }`}
                >
                  {LOCALE_SHORT[l]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        {cvUrl && (
          <a href={cvUrl} className="btn btn-accent mt-auto w-full" download>
            {t("downloadCv")} <span aria-hidden="true">↓</span>
          </a>
        )}
      </Dialog>
    </>
  );
}
