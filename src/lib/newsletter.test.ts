import { afterEach, describe, expect, it, vi } from "vitest";
import { isValidEmail, subscribeToNewsletter } from "./newsletter";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

type FakeResponse = { status?: number; type?: string; ok?: boolean; bodyText?: string };

/** Stub fetch to return the given responses in order (last one repeats). */
function mockFetch(responses: FakeResponse[]) {
  let call = 0;
  const spy = vi.fn(async () => {
    const r = responses[Math.min(call, responses.length - 1)];
    call++;
    const status = r.status ?? 200;
    return {
      status,
      type: r.type ?? "basic",
      ok: r.ok ?? (status >= 200 && status < 300),
      text: async () => r.bodyText ?? "",
    } as Response;
  });
  vi.stubGlobal("fetch", spy);
  return spy;
}

describe("isValidEmail", () => {
  it("accepts well-formed addresses (trimming first)", () => {
    expect(isValidEmail("ian@example.com")).toBe(true);
    expect(isValidEmail("  a.b@sub.example.co  ")).toBe(true);
  });
  it("rejects malformed addresses", () => {
    expect(isValidEmail("nope")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false); // no TLD
    expect(isValidEmail("a@b.c")).toBe(false); // 1-char TLD
    expect(isValidEmail("a @b.com")).toBe(false);
    expect(isValidEmail("")).toBe(false);
  });
});

describe("subscribeToNewsletter", () => {
  it("rejects an invalid email without touching the network", async () => {
    const spy = vi.fn();
    vi.stubGlobal("fetch", spy);
    const r = await subscribeToNewsletter({ email: "bad" });
    expect(r.success).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it("treats a redirect as a recorded submission", async () => {
    mockFetch([{ status: 303, type: "opaqueredirect" }]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(true);
  });

  it("accepts a 2xx whose body is not the app shell", async () => {
    mockFetch([{ status: 200, bodyText: "OK" }]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(true);
  });

  it("does NOT accept a 200 that returns the SPA app shell, but falls through to the next path", async () => {
    // First path: the rewrite answers with the app shell (the silent-failure bug).
    // Second path: the real form handler redirects → success. Proves the app-shell
    // 200 did not count as success on its own.
    mockFetch([
      { status: 200, bodyText: '<!doctype html><div id="root"></div>' },
      { status: 303, type: "opaqueredirect" },
    ]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(true);
  });

  it("falls through a 404 on the first path to the second", async () => {
    mockFetch([{ status: 404 }, { status: 303, type: "opaqueredirect" }]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(true);
  });

  it("reports failure on a server error", async () => {
    mockFetch([{ status: 500, ok: false }]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(false);
  });

  it("reports failure when every path returns only the app shell", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    mockFetch([
      { status: 200, bodyText: 'id="root"' },
      { status: 200, bodyText: 'id="root"' },
    ]);
    expect((await subscribeToNewsletter({ email: "ian@example.com" })).success).toBe(false);
  });
});
