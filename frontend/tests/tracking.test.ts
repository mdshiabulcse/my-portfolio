import { describe, expect, it } from "vitest";
import { normalizeSettings, DEFAULT_SETTINGS } from "@/lib/settings";
import { GOOGLE_TAG_RE, PIXEL_RE, normalizeTracking } from "@/lib/tracking";
import {
  CONSENT_DAYS,
  parseConsentCookie,
  parseStoredConsent,
  serializeConsentCookie,
  serializeStoredConsent,
} from "@/lib/consent";

describe("id patterns", () => {
  it("accepts GA4, GTM and Ads ids", () => {
    for (const id of ["G-ABC123XYZ9", "G-TEST123456", "GTM-ABCD123", "AW-123456789"]) expect(GOOGLE_TAG_RE.test(id)).toBe(true);
    for (const id of ["123456789012345", "1234567890"]) expect(PIXEL_RE.test(id)).toBe(true);
  });
  it("rejects everything else", () => {
    for (const id of ["g-abc123xyz9", "G-AB", "GTM-", "AW-ABC", "G-ABC123'); alert(1)//", "UA-123-1", " G-ABC123XYZ9", "G-ABC123\n"])
      expect(GOOGLE_TAG_RE.test(id)).toBe(false);
    for (const id of ["12345", "123456789012345678901", "12345abcde1234", "1234567890; x"]) expect(PIXEL_RE.test(id)).toBe(false);
  });
});

describe("normalizeTracking", () => {
  it("falls back to everything off, consent required", () => {
    for (const raw of [undefined, null, {}, [], "x", 42]) {
      expect(normalizeTracking(raw)).toEqual({ googleTagId: null, facebookPixelId: null, requireConsent: true });
    }
  });
  it("reads valid ids and the consent flag from the backend", () => {
    expect(normalizeTracking({ google_tag_id: "G-ABC123XYZ9", facebook_pixel_id: "123456789012345", require_consent: false })).toEqual({
      googleTagId: "G-ABC123XYZ9",
      facebookPixelId: "123456789012345",
      requireConsent: false,
    });
  });
  it("trims whitespace and drops anything malformed (never reaches a script)", () => {
    expect(normalizeTracking({ google_tag_id: " G-ABC123XYZ9 " }).googleTagId).toBe("G-ABC123XYZ9");
    expect(normalizeTracking({ google_tag_id: "G-1\");alert(1);//", facebook_pixel_id: "abc" })).toMatchObject({
      googleTagId: null,
      facebookPixelId: null,
    });
    expect(normalizeTracking({ google_tag_id: 123, facebook_pixel_id: ["1"] })).toMatchObject({ googleTagId: null, facebookPixelId: null });
  });
  it("only accepts a real boolean for require_consent, otherwise asks for consent", () => {
    expect(normalizeTracking({ require_consent: "false" }).requireConsent).toBe(true);
    expect(normalizeTracking({ require_consent: 0 }).requireConsent).toBe(true);
    expect(normalizeTracking({ require_consent: false }).requireConsent).toBe(false);
  });
  it("is part of normalizeSettings", () => {
    expect(DEFAULT_SETTINGS.tracking.requireConsent).toBe(true);
    expect(normalizeSettings({ tracking: { google_tag_id: "G-ABC123XYZ9", require_consent: false } }).tracking).toMatchObject({
      googleTagId: "G-ABC123XYZ9",
      requireConsent: false,
    });
  });
});

describe("consent state helpers", () => {
  it("round-trips the cookie", () => {
    const cookie = serializeConsentCookie("granted", true);
    expect(cookie).toContain(`Max-Age=${CONSENT_DAYS * 86400}`);
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Secure");
    expect(serializeConsentCookie("denied")).not.toContain("Secure");
    expect(parseConsentCookie(`a=1; ${cookie.split(";")[0]}; b=2`)).toBe("granted");
    expect(parseConsentCookie("site_consent=maybe")).toBeNull();
    expect(parseConsentCookie("")).toBeNull();
  });
  it("expires stored consent after 180 days", () => {
    const now = 1_000_000;
    const raw = serializeStoredConsent("denied", now);
    expect(parseStoredConsent(raw, now + 179 * 86_400_000)).toBe("denied");
    expect(parseStoredConsent(raw, now + 180 * 86_400_000)).toBeNull();
    expect(parseStoredConsent("not json", now)).toBeNull();
    expect(parseStoredConsent(null, now)).toBeNull();
    expect(parseStoredConsent(JSON.stringify({ choice: "x", expires: now + 5 }), now)).toBeNull();
  });
});
