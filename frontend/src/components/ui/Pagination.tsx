import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

interface Props {
  page: number;
  lastPage: number;
  pathname: "/blog";
  query: Record<string, string | undefined>;
}

function pagesToShow(page: number, last: number): (number | "gap")[] {
  const set = new Set([1, last, page - 1, page, page + 1]);
  const sorted = [...set].filter((n) => n >= 1 && n <= last).sort((a, b) => a - b);
  const out: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    if (i > 0 && n - sorted[i - 1] > 1) out.push("gap");
    out.push(n);
  });
  return out;
}

export function Pagination({ page, lastPage, pathname, query }: Props) {
  const t = useTranslations("common");
  if (lastPage <= 1) return null;
  const base = Object.fromEntries(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1])));
  const href = (n: number) => ({ pathname, query: { ...base, ...(n > 1 ? { page: String(n) } : {}) } });
  return (
    <nav aria-label={t("pagination")} className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={href(page - 1)} className="chip" rel="prev" aria-label={t("previous")}>
          ‹
        </Link>
      ) : (
        <span className="chip opacity-40" aria-hidden="true">
          ‹
        </span>
      )}
      {pagesToShow(page, lastPage).map((n, i) =>
        n === "gap" ? (
          <span key={`g${i}`} aria-hidden="true" className="px-1 text-muted">
            …
          </span>
        ) : (
          <Link
            key={n}
            href={href(n)}
            className="chip min-w-11 justify-center"
            aria-current={n === page ? "page" : undefined}
            aria-label={t("pageN", { n })}
          >
            {n}
          </Link>
        ),
      )}
      {page < lastPage ? (
        <Link href={href(page + 1)} className="chip" rel="next" aria-label={t("next")}>
          ›
        </Link>
      ) : (
        <span className="chip opacity-40" aria-hidden="true">
          ›
        </span>
      )}
    </nav>
  );
}
