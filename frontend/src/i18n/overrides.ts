/**
 * Admin text overrides. The API returns `{ "home.ctaTitle": "…" }` (dotted paths into the messages file);
 * this module merges the safe ones over the bundled defaults.
 */

export type Messages = { [key: string]: string | Messages };

/**
 * Returns the sorted, de-duplicated ICU argument names of a simple message, or `null` when the message is
 * not a plain-argument message (unbalanced braces, or typed arguments such as plural/select/number/date).
 */
export function simpleArguments(message: string): string[] | null {
  const names = new Set<string>();
  let i = 0;
  while (i < message.length) {
    const char = message[i];
    if (char === "}") return null;
    if (char === "{") {
      const end = message.indexOf("}", i + 1);
      if (end === -1) return null;
      const inner = message.slice(i + 1, end);
      if (!/^\s*[\w-]+\s*$/.test(inner)) return null;
      names.add(inner.trim());
      i = end;
    }
    i += 1;
  }
  return [...names].sort();
}

/** An override is acceptable only if it is a non-empty string with exactly the default's placeholders. */
export function isSafeOverride(defaultText: string, candidate: unknown): candidate is string {
  if (typeof candidate !== "string" || candidate.trim() === "") return false;
  const expected = simpleArguments(defaultText);
  if (expected === null) return false;
  const actual = simpleArguments(candidate);
  return actual !== null && actual.length === expected.length && actual.every((name, index) => name === expected[index]);
}

function clone<T extends Messages>(messages: T): T {
  return structuredClone(messages);
}

/** Applies overrides by dotted key path onto a deep copy of `messages`; unsafe or unknown entries are skipped. */
export function applyOverrides<T extends Messages>(messages: T, overrides: Record<string, unknown> | null | undefined): T {
  const result = clone(messages);
  if (!overrides) return result;
  for (const [path, value] of Object.entries(overrides)) {
    const keys = path.split(".");
    const last = keys.pop();
    if (!last || keys.some((k) => k === "")) continue;
    let node: unknown = result;
    for (const key of keys) {
      node = node && typeof node === "object" && Object.hasOwn(node, key) ? (node as Messages)[key] : undefined;
    }
    if (!node || typeof node !== "object" || !Object.hasOwn(node, last)) continue;
    const container = node as Messages;
    const current = container[last];
    if (typeof current === "string" && isSafeOverride(current, value)) container[last] = value;
  }
  return result;
}
