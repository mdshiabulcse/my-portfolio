import { describe, expect, it } from "vitest";
import { bearerToken, secretsMatch } from "@/lib/auth";
import { contactSchema, fieldErrors } from "@/lib/contact-schema";
import { clampPage, formatDate, initials, splitTagline } from "@/lib/format";
import { isRateLimited, resetRateLimit } from "@/lib/rate-limit";
import { buildRss, escapeXml } from "@/lib/rss";
import { pathFor, sitemapEntries } from "@/lib/sitemap";
import { absoluteUrl, languageAlternates } from "@/lib/site";

describe("auth helpers", () => {
  it("compares secrets in a length-safe way", () => {
    expect(secretsMatch("s3cret", "s3cret")).toBe(true);
    expect(secretsMatch("s3cret", "s3cre")).toBe(false);
    expect(secretsMatch("", "s3cret")).toBe(false);
  });
  it("extracts bearer tokens", () => {
    expect(bearerToken("Bearer abc")).toBe("abc");
    expect(bearerToken("bearer  abc ")).toBe("abc");
    expect(bearerToken("Basic abc")).toBe("");
    expect(bearerToken(null)).toBe("");
  });
});

describe("format helpers", () => {
  it("splits taglines for the underline highlight", () => {
    expect(splitTagline("I grow reliable web platforms")).toEqual({ lead: "I grow ", highlight: "reliable web platforms" });
    expect(splitTagline("可靠的网络平台")).toEqual({ lead: "", highlight: "可靠的网络平台" });
  });
  it("derives initials", () => {
    expect(initials("Md. Shiabul Islam")).toBe("SI");
    expect(initials("শিয়াবুল")).toBe("শ");
  });
  it("formats month and long dates in UTC", () => {
    expect(formatDate("2021-08", "en", "month")).toBe("Aug 2021");
    expect(formatDate("2026-12-12T09:00:00Z", "en")).toBe("12 December 2026");
    expect(formatDate("not a date", "en")).toBe("not a date");
  });
  it("clamps page numbers", () => {
    expect(clampPage("3")).toBe(3);
    expect(clampPage("-2")).toBe(1);
    expect(clampPage("abc")).toBe(1);
    expect(clampPage(undefined)).toBe(1);
  });
});

describe("contact validation", () => {
  const valid = { name: "Ada", email: "ada@example.com", message: "Hello there, nice site!", website: "" };
  it("accepts valid input", () => expect(contactSchema.safeParse(valid).success).toBe(true));
  it("reports per-field error codes", () => {
    expect(fieldErrors({ ...valid, name: "A", email: "nope", message: "short" })).toEqual({
      name: "name",
      email: "email",
      message: "message",
    });
  });
  it("rate limits after five hits per window", () => {
    resetRateLimit();
    const now = 1_000_000;
    const results = Array.from({ length: 6 }, () => isRateLimited("ip", 5, 60_000, now));
    expect(results).toEqual([false, false, false, false, false, true]);
    expect(isRateLimited("ip", 5, 60_000, now + 61_000)).toBe(false);
  });
});

describe("site + sitemap", () => {
  it("builds absolute urls and hreflang alternates", () => {
    expect(absoluteUrl("bn", "blog/x")).toBe("http://localhost:3000/bn/blog/x");
    expect(languageAlternates("blog/x", ["en", "bn"])).toEqual({
      en: "http://localhost:3000/en/blog/x",
      bn: "http://localhost:3000/bn/blog/x",
      "x-default": "http://localhost:3000/en/blog/x",
    });
  });
  it("maps API entries to per-locale sitemap urls with alternates", () => {
    const entries = sitemapEntries([
      { type: "post", slug: "hello", locales: ["en", "bn"], updated_at: "2026-01-01T00:00:00Z" },
      { type: "static", path: "", locales: ["en"], updated_at: "2026-01-01T00:00:00Z" },
    ]);
    expect(entries.map((e) => e.url)).toEqual([
      "http://localhost:3000/en/blog/hello",
      "http://localhost:3000/bn/blog/hello",
      "http://localhost:3000/en",
    ]);
    expect(entries[0].alternates?.languages).toHaveProperty("bn");
    expect(pathFor({ type: "research", slug: "r", locales: [], updated_at: "" })).toBe("research/r");
  });
});

describe("rss", () => {
  it("escapes xml and renders items", () => {
    expect(escapeXml(`<a href="x">&</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
    const xml = buildRss({
      title: "T",
      link: "http://x/blog",
      feedUrl: "http://x/rss.xml",
      language: "en",
      posts: [{ title: "A & B", link: "http://x/blog/a", description: "d", date: "2026-12-12T09:00:00Z" }],
    });
    expect(xml).toContain("<title>A &amp; B</title>");
    expect(xml).toContain("<pubDate>Sat, 12 Dec 2026 09:00:00 GMT</pubDate>");
  });
});
