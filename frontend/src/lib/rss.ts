export interface RssItem {
  title: string;
  link: string;
  description: string;
  date: string;
  category?: string;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function buildRss(feed: {
  title: string;
  link: string;
  feedUrl: string;
  language: string;
  posts: RssItem[];
}): string {
  const items = feed.posts
    .map(
      (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(p.link)}</link>
      <guid isPermaLink="true">${escapeXml(p.link)}</guid>
      <pubDate>${new Date(p.date).toUTCString()}</pubDate>
      <description>${escapeXml(p.description)}</description>${p.category ? `\n      <category>${escapeXml(p.category)}</category>` : ""}
    </item>`,
    )
    .join("\n");
  const last = feed.posts[0] ? new Date(feed.posts[0].date).toUTCString() : new Date().toUTCString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(feed.title)}</title>
    <link>${escapeXml(feed.link)}</link>
    <description>${escapeXml(feed.title)}</description>
    <language>${feed.language}</language>
    <lastBuildDate>${last}</lastBuildDate>
    <atom:link href="${escapeXml(feed.feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
}
