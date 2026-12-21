import { normalizeTracking, type TrackingConfig } from "./tracking";

export const HERO_SCENES = ["land", "paddy", "river", "pond", "village"] as const;
export type HeroScene = (typeof HERO_SCENES)[number];

export const HOME_LIST_SECTIONS = ["latest_work", "latest_writing", "latest_research"] as const;
export const HOME_PLAIN_SECTIONS = ["about", "experience", "testimonials", "cta"] as const;

export const MIN_LIMIT = 1;
export const MAX_LIMIT = 6;
export const DEFAULT_LIMIT = 3;

export interface ListSection {
  show: boolean;
  limit: number;
}
export interface PlainSection {
  show: boolean;
}

export interface SiteSettings {
  hero_scene: HeroScene;
  home: {
    latest_work: ListSection;
    latest_writing: ListSection;
    latest_research: ListSection;
    about: PlainSection;
    experience: PlainSection;
    testimonials: PlainSection;
    cta: PlainSection;
  };
  tracking: TrackingConfig;
}

export const DEFAULT_SETTINGS: SiteSettings = {
  hero_scene: "land",
  home: {
    latest_work: { show: true, limit: DEFAULT_LIMIT },
    latest_writing: { show: true, limit: DEFAULT_LIMIT },
    latest_research: { show: true, limit: DEFAULT_LIMIT },
    about: { show: true },
    experience: { show: true },
    testimonials: { show: true },
    cta: { show: true },
  },
  tracking: { googleTagId: null, facebookPixelId: null, requireConsent: true },
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function clampLimit(value: unknown): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n)) return DEFAULT_LIMIT;
  return Math.min(MAX_LIMIT, Math.max(MIN_LIMIT, Math.trunc(n)));
}

/** Turns whatever the API returned into complete, valid settings; anything missing or invalid uses the default. */
export function normalizeSettings(raw: unknown): SiteSettings {
  const source = isRecord(raw) ? raw : {};
  const home = isRecord(source.home) ? source.home : {};
  const show = (key: string): boolean => {
    const section = home[key];
    return isRecord(section) && typeof section.show === "boolean" ? section.show : true;
  };
  const list = (key: (typeof HOME_LIST_SECTIONS)[number]): ListSection => {
    const section = home[key];
    return { show: show(key), limit: clampLimit(isRecord(section) ? section.limit : undefined) };
  };
  const scene = source.hero_scene;
  return {
    hero_scene: (HERO_SCENES as readonly unknown[]).includes(scene) ? (scene as HeroScene) : DEFAULT_SETTINGS.hero_scene,
    home: {
      latest_work: list("latest_work"),
      latest_writing: list("latest_writing"),
      latest_research: list("latest_research"),
      about: { show: show("about") },
      experience: { show: show("experience") },
      testimonials: { show: show("testimonials") },
      cta: { show: show("cta") },
    },
    tracking: normalizeTracking(source.tracking),
  };
}
