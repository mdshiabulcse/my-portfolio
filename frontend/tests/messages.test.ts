import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/routing";

const dir = join(process.cwd(), "messages");
const load = (locale: string) => JSON.parse(readFileSync(join(dir, `${locale}.json`), "utf8")) as Record<string, unknown>;

function flatten(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  return Object.entries(obj).reduce<Record<string, string>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") Object.assign(acc, flatten(value as Record<string, unknown>, path));
    else acc[path] = String(value);
    return acc;
  }, {});
}

/** ICU argument names used by a message, e.g. {count, plural, ...} -> count. */
const args = (msg: string) => [...new Set([...msg.matchAll(/\{(\w+)[,}]/g)].map((m) => m[1]))].sort();

describe("message files", () => {
  const en = flatten(load("en"));

  it("exist for every configured locale and nothing else", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => f.replace(".json", "")).sort();
    expect(files).toEqual([...LOCALES].sort());
  });

  for (const locale of LOCALES.filter((l) => l !== "en")) {
    const messages = flatten(load(locale));
    it(`${locale} has exactly the same keys as en`, () => {
      expect(Object.keys(messages).sort()).toEqual(Object.keys(en).sort());
    });
    it(`${locale} has no empty strings and uses the same placeholders`, () => {
      for (const [key, value] of Object.entries(messages)) {
        expect(value.trim(), `${locale}:${key} is empty`).not.toBe("");
        expect(args(value), `${locale}:${key} placeholders`).toEqual(args(en[key]));
      }
    });
  }
});
