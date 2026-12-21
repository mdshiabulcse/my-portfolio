import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "@/components/tracking/ConsentBanner";
import type { Social } from "@/lib/types";

const LINKS = [
  { key: "about", href: "/about" },
  { key: "projects", href: "/projects" },
  { key: "blog", href: "/blog" },
  { key: "research", href: "/research" },
  { key: "now", href: "/now" },
  { key: "contact", href: "/contact" },
] as const;

export function Footer({ brand, owner, socials }: { brand: string; owner: string; socials: Social[] }) {
  const t = useTranslations("footer");
  const nav = useTranslations("nav");
  return (
    <footer className="on-dark mt-20 pb-24 md:pb-0">
      <div className="wave-divider" aria-hidden="true" />
      <div className="bg-olive text-sand">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-[1.4fr_1fr_1fr] md:px-9">
          <div>
            <Logo name={brand} className="[&_span:last-child]:text-sand" />
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-sand/75">{t("blurb")}</p>
          </div>
          <nav aria-label={t("navLabel")}>
            <div className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sage">{t("explore")}</div>
            <ul className="grid grid-cols-2 gap-x-4 text-sm">
              {LINKS.map((l) => (
                <li key={l.key}>
                  <Link href={l.href} className="inline-flex min-h-9 items-center text-sand/85 hover:text-sage">
                    {nav(l.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <div className="mb-2 text-[0.7rem] font-bold uppercase tracking-[0.14em] text-sage">{t("elsewhere")}</div>
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={`${s.type}-${s.url}`}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer me"
                      className="inline-flex min-h-10 items-center rounded-full border border-sand/30 px-4 text-sm hover:border-sage hover:text-sage"
                    >
                      {s.label}
                      <span className="sr-only"> ({t("opensNewTab")})</span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="border-t border-sand/15 px-5 py-4 text-center text-xs text-sand/70">
          © {new Date().getFullYear()} {owner}. {t("rights")}
          <CookieSettingsButton className="ml-3 inline-flex min-h-11 items-center px-2 underline underline-offset-2 hover:text-sage" />
        </div>
      </div>
    </footer>
  );
}
