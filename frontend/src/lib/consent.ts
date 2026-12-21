export const CONSENT_KEY = "site_consent";
export const CONSENT_DAYS = 180;
const DAY_MS = 86_400_000;

export type ConsentChoice = "granted" | "denied";

const isChoice = (value: unknown): value is ConsentChoice => value === "granted" || value === "denied";

export function parseConsentCookie(header: string): ConsentChoice | null {
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === CONSENT_KEY) {
      const value = rest.join("=");
      return isChoice(value) ? value : null;
    }
  }
  return null;
}

export function serializeConsentCookie(choice: ConsentChoice, secure = false): string {
  return `${CONSENT_KEY}=${choice}; Max-Age=${CONSENT_DAYS * 86_400}; Path=/; SameSite=Lax${secure ? "; Secure" : ""}`;
}

export function serializeStoredConsent(choice: ConsentChoice, now: number = Date.now()): string {
  return JSON.stringify({ choice, expires: now + CONSENT_DAYS * DAY_MS });
}

/** Returns null for malformed or expired values. */
export function parseStoredConsent(raw: string | null, now: number = Date.now()): ConsentChoice | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as { choice?: unknown; expires?: unknown };
    if (!isChoice(data.choice) || typeof data.expires !== "number" || data.expires <= now) return null;
    return data.choice;
  } catch {
    return null;
  }
}
