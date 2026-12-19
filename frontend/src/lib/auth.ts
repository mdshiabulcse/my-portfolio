import { timingSafeEqual } from "node:crypto";

/** Constant-time string comparison that does not leak the secret's length. */
export function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  const length = Math.max(a.length, b.length, 1);
  const pa = Buffer.alloc(length);
  const pb = Buffer.alloc(length);
  a.copy(pa);
  b.copy(pb);
  return timingSafeEqual(pa, pb) && a.length === b.length;
}

export function bearerToken(header: string | null): string {
  const match = /^Bearer\s+(.+)$/i.exec(header ?? "");
  return match ? match[1].trim() : "";
}
