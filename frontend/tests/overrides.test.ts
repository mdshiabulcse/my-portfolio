import { describe, expect, it } from "vitest";
import enMessages from "../messages/en.json";
import { applyOverrides, isSafeOverride, simpleArguments, type Messages } from "@/i18n/overrides";

const defaults: Messages = {
  home: { ctaTitle: "Let's grow", greeting: "Hello, I'm {name}.", nested: { deep: "Deep" } },
  search: { results: "{count, plural, one {# result} other {# results}} for “{q}”" },
  count: 3 as unknown as string,
};

describe("simpleArguments", () => {
  it("collects unique sorted names and rejects typed or unbalanced messages", () => {
    expect(simpleArguments("Hi {b} and {a} and {b}")).toEqual(["a", "b"]);
    expect(simpleArguments("No arguments")).toEqual([]);
    expect(simpleArguments("{n, plural, one {#} other {#}}")).toBeNull();
    expect(simpleArguments("Open {name")).toBeNull();
    expect(simpleArguments("Stray } brace")).toBeNull();
  });
});

describe("isSafeOverride", () => {
  it("requires a non-empty string with the same placeholders", () => {
    expect(isSafeOverride("Hi {name}", "Hello {name}!")).toBe(true);
    expect(isSafeOverride("Hi {name}", "  ")).toBe(false);
    expect(isSafeOverride("Hi {name}", "Hi")).toBe(false);
    expect(isSafeOverride("Hi {name}", "Hi {user}")).toBe(false);
    expect(isSafeOverride("Hi {name}", "Hi {name} {extra}")).toBe(false);
    expect(isSafeOverride("Hi", 5)).toBe(false);
  });
});

describe("applyOverrides", () => {
  it("applies valid overrides by dotted path", () => {
    const result = applyOverrides(defaults, {
      "home.ctaTitle": "Let's build",
      "home.greeting": "Welcome, {name}!",
      "home.nested.deep": "Deeper",
    });
    expect(result).toMatchObject({ home: { ctaTitle: "Let's build", greeting: "Welcome, {name}!", nested: { deep: "Deeper" } } });
  });

  it("ignores placeholder mismatches, unbalanced braces, unknown keys, non-strings and empty values", () => {
    const result = applyOverrides(defaults, {
      "home.greeting": "Welcome, {user}!",
      "home.ctaTitle": "Broken {",
      "home.missing": "x",
      "missing.section": "x",
      "home.nested": "replace a branch",
      "home.nested.deep": "",
      "count": "not a string default",
      "__proto__.polluted": "x",
      "home..ctaTitle": "x",
    } as Record<string, unknown>);
    expect(result).toEqual(defaults);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
  });

  it("never overrides plural/select defaults", () => {
    const result = applyOverrides(defaults, { "search.results": "{count} results for “{q}”" });
    expect(result).toEqual(defaults);
  });

  it("ignores non-string override values", () => {
    expect(applyOverrides(defaults, { "home.ctaTitle": 5, "home.greeting": null } as Record<string, unknown>)).toEqual(defaults);
  });

  it("does not mutate its input and tolerates empty overrides", () => {
    const snapshot = structuredClone(defaults);
    const result = applyOverrides(defaults, { "home.ctaTitle": "Changed" });
    expect(defaults).toEqual(snapshot);
    expect(result).not.toBe(defaults);
    expect(applyOverrides(defaults, null)).toEqual(defaults);
    expect(applyOverrides(defaults, {})).not.toBe(defaults);
  });

  it("works against the real English messages", () => {
    const result = applyOverrides(enMessages as Messages, { "meta.defaultTitle": "Custom title", "meta.ogLineOne": "Hi" });
    expect((result.meta as Messages).defaultTitle).toBe("Custom title");
    expect((enMessages.meta as Messages).defaultTitle).not.toBe("Custom title");
  });
});
