import { useLocale, useTranslations } from "next-intl";
import { CoverMedia } from "@/components/ui/CoverMedia";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import type { PostSummary } from "@/lib/types";

interface Props {
  post: PostSummary;
  variant?: "card" | "featured" | "row";
}

function Meta({ post }: { post: PostSummary }) {
  const t = useTranslations("common");
  const locale = useLocale();
  return (
    <p className="kicker !text-[0.65rem]">
      {post.category && <span>{post.category.name} · </span>}
      <time dateTime={post.published_at}>{formatDate(post.published_at, locale, "short")}</time> ·{" "}
      {t("minRead", { minutes: post.reading_minutes })}
    </p>
  );
}

export function PostCard({ post, variant = "card" }: Props) {
  const t = useTranslations("blog");
  const common = useTranslations("common");
  const href = `/blog/${post.slug}`;
  const stretched = "after:absolute after:inset-0 after:content-['']";

  if (variant === "row") {
    return (
      <article className="card card-link relative !rounded-[20px] px-4 py-3">
        <Meta post={post} />
        <h3 className="mt-0.5 text-[0.95rem] leading-snug">
          <Link href={href} className={`${stretched} after:rounded-[20px]`}>
            {post.title}
          </Link>
        </h3>
      </article>
    );
  }

  if (variant === "featured") {
    return (
      <article className="card card-link relative flex flex-col gap-2 p-2 md:flex-row">
        <CoverMedia
          coverUrl={post.cover_url}
          scene={post.scene}
          fallbackScene="river"
          className="h-40 rounded-[20px] md:h-auto md:w-[280px] md:flex-none"
          priority
        />
        <div className="px-3 py-3 md:px-4">
          <p className="kicker !text-[0.65rem]">
            {t("featured")} · {post.category ? `${post.category.name} · ` : ""}
            {common("minRead", { minutes: post.reading_minutes })}
          </p>
          <h2 className="my-1.5 text-[1.25rem] leading-snug">
            <Link href={href} className={`${stretched} after:rounded-[28px]`}>
              {post.title}
            </Link>
          </h2>
          <p className="text-sm leading-relaxed text-muted">{post.excerpt}</p>
        </div>
      </article>
    );
  }

  return (
    <article className="card card-link relative p-2">
      <CoverMedia coverUrl={post.cover_url} scene={post.scene} fallbackScene="river" className="h-[120px] rounded-[18px]" />
      <div className="px-2 pb-2 pt-3">
        <Meta post={post} />
        <h3 className="mt-1 text-[0.95rem] leading-snug">
          <Link href={href} className={`${stretched} after:rounded-[28px]`}>
            {post.title}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-[0.8rem] leading-relaxed text-muted">{post.excerpt}</p>
      </div>
    </article>
  );
}
