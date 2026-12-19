import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

import { ApiError, buildUrl, getPost, getPosts, getProfile, safe } from "@/lib/api";

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("buildUrl", () => {
  it("drops empty values and encodes booleans as 1", () => {
    const url = buildUrl("/projects", { locale: "bn", featured: true, category: "", limit: undefined, q: "a b" });
    expect(url).toBe("http://127.0.0.1:8000/api/v1/projects?locale=bn&featured=1&q=a+b");
  });
});

describe("api client", () => {
  it("sends locale and cache tags and unwraps data", async () => {
    const fetchMock = mockFetch(200, { data: { name: "X" } });
    await expect(getProfile("fr")).resolves.toEqual({ name: "X" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit & { next: { revalidate: number; tags: string[] } }];
    expect(url).toContain("/profile?locale=fr");
    expect(init.next).toEqual({ revalidate: 60, tags: ["profile"] });
  });

  it("returns pagination meta for posts", async () => {
    mockFetch(200, { data: [{ slug: "a" }], meta: { current_page: 2, last_page: 3, per_page: 6, total: 14 } });
    const result = await getPosts("en", { page: 2, per_page: 6 });
    expect(result.meta.last_page).toBe(3);
    expect(result.data).toHaveLength(1);
  });

  it("tags single posts with posts and post:{slug}", async () => {
    const fetchMock = mockFetch(200, { data: { slug: "hello" } });
    await getPost("en", "hello");
    const init = (fetchMock.mock.calls[0] as unknown as [string, { next: { tags: string[] } }])[1];
    expect(init.next.tags).toEqual(["posts", "post:hello"]);
  });

  it("maps 404 to notFound()", async () => {
    mockFetch(404, { message: "Not found." });
    await expect(getPost("en", "missing")).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("maps 5xx and network failures to ApiError", async () => {
    mockFetch(500, {});
    await expect(getProfile("en")).rejects.toMatchObject({ status: 500 });
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new TypeError("fetch failed"))));
    await expect(getProfile("en")).rejects.toBeInstanceOf(ApiError);
  });
});

describe("safe", () => {
  it("falls back on failure but rethrows 404", async () => {
    await expect(safe(Promise.reject(new ApiError("boom", 503)), [])).resolves.toEqual([]);
    await expect(safe(Promise.reject(new ApiError("nope", 404)), [])).rejects.toMatchObject({ status: 404 });
  });
});
