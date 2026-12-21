import { describe, expect, it } from "vitest";
import { applyDetailSeo, applyPageSeo, combineNoindex, pickShareImage, shouldDropSuffix } from "@/lib/seo";

describe("static page SEO", () => {
  const defaults = { title: "Projects", description: "Default description" };

  it("uses defaults when no admin SEO exists", () => {
    expect(applyPageSeo(defaults, undefined)).toEqual({
      title: "Projects",
      description: "Default description",
      seoImage: undefined,
      noindex: false,
    });
  });

  it("lets admin values replace defaults field by field", () => {
    const r = applyPageSeo(defaults, { title: "Custom", description: null, image_url: "https://x/i.jpg", noindex: true });
    expect(r).toMatchObject({ title: "Custom", description: "Default description", seoImage: "https://x/i.jpg", noindex: true });
  });

  it("ignores blank admin strings", () => {
    expect(applyPageSeo(defaults, { title: "  ", description: "" }).title).toBe("Projects");
  });
});

describe("detail page SEO", () => {
  const content = { title: "Post", description: "Excerpt", cover: "https://x/cover.jpg" };

  it("falls back to content when the old backend sends only title/description", () => {
    const r = applyDetailSeo({ title: null, description: null }, content);
    expect(r).toMatchObject({ title: "Post", description: "Excerpt", seoImage: undefined, image: content.cover, noindex: false });
  });

  it("uses admin values and noindex", () => {
    const r = applyDetailSeo({ title: "T", description: "D", image_url: "https://x/s.jpg", noindex: true }, content);
    expect(r).toMatchObject({ title: "T", description: "D", seoImage: "https://x/s.jpg", noindex: true });
  });
});

describe("share image precedence", () => {
  it("prefers admin image, then cover, then the generated card", () => {
    expect(pickShareImage("https://a", "https://b")).toBe("https://a");
    expect(pickShareImage(null, "https://b")).toBe("https://b");
    expect(pickShareImage(undefined, null)).toBeUndefined();
  });
});

describe("noindex and title suffix", () => {
  it("combines admin noindex with the fallback noindex", () => {
    expect(combineNoindex(false, false)).toBe(false);
    expect(combineNoindex(true, false)).toBe(true);
    expect(combineNoindex(false, true)).toBe(true);
    expect(combineNoindex(undefined, undefined)).toBe(false);
  });

  it("drops the suffix for long titles or absolute titles only", () => {
    expect(shouldDropSuffix("Short", "Site")).toBe(false);
    expect(shouldDropSuffix("x".repeat(60), "Site")).toBe(true);
    expect(shouldDropSuffix("Short", "Site", true)).toBe(true);
  });
});
