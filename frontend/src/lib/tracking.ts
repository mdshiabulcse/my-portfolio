export const GOOGLE_TAG_RE = /^(G-[A-Z0-9]{6,12}|GTM-[A-Z0-9]{5,10}|AW-[0-9]{6,12})$/;
export const PIXEL_RE = /^[0-9]{10,20}$/;

export interface TrackingConfig {
  googleTagId: string | null;
  facebookPixelId: string | null;
  requireConsent: boolean;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function validId(candidate: unknown, re: RegExp): string | null {
  if (typeof candidate !== "string") return null;
  const value = candidate.trim();
  return re.test(value) ? value : null;
}

/**
 * Tracking comes entirely from the backend (`GET /settings` → `tracking`, which already merges the admin's values with the
 * server's .env defaults). Anything that is not a well-formed id is dropped so it can never reach a script.
 */
export function normalizeTracking(apiTracking: unknown): TrackingConfig {
  const api = isRecord(apiTracking) ? apiTracking : {};
  return {
    googleTagId: validId(api.google_tag_id, GOOGLE_TAG_RE),
    facebookPixelId: validId(api.facebook_pixel_id, PIXEL_RE),
    requireConsent: typeof api.require_consent === "boolean" ? api.require_consent : true,
  };
}

export const hasTracking = (config: TrackingConfig): boolean => config.googleTagId !== null || config.facebookPixelId !== null;
