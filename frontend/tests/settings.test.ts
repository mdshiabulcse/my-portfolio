import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, clampLimit, normalizeSettings } from "@/lib/settings";

describe("normalizeSettings", () => {
  it("returns the defaults for missing or malformed input", () => {
    for (const raw of [undefined, null, "x", 5, [], {}, { home: "no" }]) {
      expect(normalizeSettings(raw)).toEqual(DEFAULT_SETTINGS);
    }
  });

  it("falls back to the land scene for unknown scenes and accepts valid ones", () => {
    expect(normalizeSettings({ hero_scene: "moon" }).hero_scene).toBe("land");
    expect(normalizeSettings({ hero_scene: "strip" }).hero_scene).toBe("land");
    expect(normalizeSettings({ hero_scene: "river" }).hero_scene).toBe("river");
  });

  it("clamps limits to 1-6 and keeps defaults for junk", () => {
    expect(clampLimit(0)).toBe(1);
    expect(clampLimit(99)).toBe(6);
    expect(clampLimit(4.9)).toBe(4);
    expect(clampLimit("2")).toBe(2);
    expect(clampLimit("abc")).toBe(3);
    expect(clampLimit(undefined)).toBe(3);
  });

  it("applies per-section visibility and limits", () => {
    const s = normalizeSettings({
      hero_scene: "pond",
      home: {
        latest_work: { show: false, limit: 10 },
        latest_writing: { show: true, limit: 2 },
        cta: { show: false },
        about: { show: "no" },
      },
    });
    expect(s.hero_scene).toBe("pond");
    expect(s.home.latest_work).toEqual({ show: false, limit: 6 });
    expect(s.home.latest_writing).toEqual({ show: true, limit: 2 });
    expect(s.home.latest_research).toEqual({ show: true, limit: 3 });
    expect(s.home.cta.show).toBe(false);
    expect(s.home.about.show).toBe(true);
    expect(s.home.experience.show).toBe(true);
  });
});
