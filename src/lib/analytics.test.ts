// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { initAnalytics } from "./analytics";

const injected = () => document.querySelectorAll("script[data-analytics='plausible']");

beforeEach(() => {
  document.head.innerHTML = "";
});
afterEach(() => {
  vi.unstubAllEnvs();
  document.head.innerHTML = "";
});

describe("initAnalytics", () => {
  it("injects nothing when no domain is configured (off by default)", () => {
    initAnalytics();
    expect(injected()).toHaveLength(0);
  });

  it("injects a deferred Plausible script when a domain is set", () => {
    vi.stubEnv("VITE_PLAUSIBLE_DOMAIN", "ianalloway.xyz");
    initAnalytics();
    const el = injected()[0] as HTMLScriptElement | undefined;
    expect(injected()).toHaveLength(1);
    expect(el?.getAttribute("data-domain")).toBe("ianalloway.xyz");
    expect(el?.defer).toBe(true);
    expect(el?.src).toContain("plausible.io");
  });

  it("uses a custom script src when provided", () => {
    vi.stubEnv("VITE_PLAUSIBLE_DOMAIN", "ianalloway.xyz");
    vi.stubEnv("VITE_PLAUSIBLE_SRC", "https://plausible.io/js/script.custom.js");
    initAnalytics();
    expect((injected()[0] as HTMLScriptElement).src).toContain("script.custom.js");
  });

  it("does not inject twice across repeated calls", () => {
    vi.stubEnv("VITE_PLAUSIBLE_DOMAIN", "ianalloway.xyz");
    initAnalytics();
    initAnalytics();
    expect(injected()).toHaveLength(1);
  });
});
