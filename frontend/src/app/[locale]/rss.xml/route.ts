import { isLocale } from "@/i18n/routing";
import { getPosts } from "@/lib/api";
import { buildRss } from "@/lib/rss";
import { absoluteUrl } from "@/lib/site";
import { getSiteName } from "@/lib/site-name";

export const revalidate = 60;
export const generateStaticParams = () => [];

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });

  let posts: Awaited<ReturnType<typeof getPosts>>["data"] = [];
  try {
    posts = (await getPosts(locale, { per_page: 50 })).data.filter((p) => !p.is_fallback && !p.noindex);
  } catch {
    return new Response("Feed temporarily unavailable", { status: 503, headers: { "Retry-After": "60" } });
  }

  const xml = buildRss({
    title: `${await getSiteName(locale)} — Blog`,
    link: absoluteUrl(locale, "blog"),
    feedUrl: absoluteUrl(locale, "rss.xml"),
    language: locale,
    posts: posts.map((p) => ({
      title: p.title,
      link: absoluteUrl(locale, `blog/${p.slug}`),
      description: p.excerpt,
      date: p.published_at,
      category: p.category?.name,
    })),
  });
  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60, stale-while-revalidate=600",
    },
  });
}
