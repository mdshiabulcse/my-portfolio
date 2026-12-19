import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LOCALE_NAMES, isLocale } from "@/i18n/routing";
import type { TocItem } from "@/lib/types";

export function Toc({ items }: { items: TocItem[] }) {
  const t = useTranslations("article");
  if (items.length === 0) return null;
  return (
    <nav aria-label={t("toc")}>
      <div className="label mb-2.5">{t("toc")}</div>
      <ol className="border-l-2 border-dashed border-forest/35 pl-3 text-[0.85rem] leading-snug">
        {items.map((item) => (
          <li key={item.id} className={item.level >= 3 ? "ml-3" : ""}>
            <a href={`#${item.id}`} className="block py-1.5 text-muted hover:text-forest hover:underline">
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Only languages the item really exists in are listed. */
export function ArticleLanguages({ locales, current, href }: { locales: string[]; current: string; href: string }) {
  const t = useTranslations("article");
  const available = locales.filter(isLocale);
  if (available.length < 2) return null;
  return (
    <nav aria-label={t("languages")} className="flex flex-wrap items-center gap-1.5">
      <span className="sr-only">{t("languages")}</span>
      {available.map((l) => (
        <Link
          key={l}
          href={href}
          locale={l}
          hrefLang={l}
          lang={l}
          className="chip !min-h-9 !px-3 !text-xs"
          aria-current={l === current ? "true" : undefined}
        >
          {LOCALE_NAMES[l]}
        </Link>
      ))}
    </nav>
  );
}

export function ShareLinks({ url, title }: { url: string; title: string }) {
  const t = useTranslations("article");
  const u = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const targets = [
    { name: "X", href: `https://twitter.com/intent/tweet?url=${u}&text=${text}` },
    { name: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
    { name: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "Email", href: `mailto:?subject=${text}&body=${u}` },
  ];
  return (
    <div>
      <div className="label mb-2.5">{t("share")}</div>
      <ul className="flex flex-wrap gap-2">
        {targets.map((s) => (
          <li key={s.name}>
            <a
              href={s.href}
              target={s.name === "Email" ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="chip"
              aria-label={t("shareOn", { network: s.name })}
            >
              {s.name}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
