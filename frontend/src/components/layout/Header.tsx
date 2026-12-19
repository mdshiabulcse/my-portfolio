import { useTranslations } from "next-intl";
import { Logo } from "./Logo";
import { LanguageDropdown, LanguageSheet } from "./LanguageSwitcher";
import { ActiveNavLink } from "./ActiveNavLink";

const LINKS = [
  { key: "about", href: "/about" },
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "research", href: "/research" },
  { key: "now", href: "/now" },
] as const;

export function Header({ cvUrl, brand }: { cvUrl: string | null; brand: string }) {
  const t = useTranslations("nav");
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-9">
      {/* Desktop: floating pill */}
      <div className="mx-auto hidden max-w-6xl items-center gap-6 rounded-full border border-line bg-paper/95 py-2 pl-5 pr-3 text-[0.8125rem] font-medium shadow-[0_10px_30px_-18px_rgba(27,38,33,0.5)] backdrop-blur md:flex">
        <Logo name={brand} className="mr-auto" />
        <nav aria-label={t("primary")}>
          <ul className="flex items-center gap-1">
            {LINKS.map((l) => (
              <li key={l.key}>
                <ActiveNavLink href={l.href}>{t(l.key)}</ActiveNavLink>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageDropdown />
        {cvUrl && (
          <a href={cvUrl} className="btn btn-sm" download>
            {t("downloadCv")}
          </a>
        )}
      </div>
      {/* Mobile: slim top bar (primary navigation lives in the bottom tab bar) */}
      <div className="flex items-center justify-between md:hidden">
        <Logo name={brand} />
        <LanguageSheet />
      </div>
    </header>
  );
}

export function SkipLink() {
  const t = useTranslations("nav");
  return (
    <a
      href="#main"
      className="sr-only z-[70] rounded-full bg-forest px-5 py-3 font-bold text-sand focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
    >
      {t("skip")}
    </a>
  );
}

