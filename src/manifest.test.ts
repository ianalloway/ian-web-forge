import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Guards the PWA wiring: the manifest must stay valid, every icon it advertises
// must actually ship in public/, and index.html must keep linking it — otherwise
// the install prompt and home-screen icons silently break.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = join(root, "public");
const manifest = JSON.parse(readFileSync(join(publicDir, "site.webmanifest"), "utf8"));
const indexHtml = readFileSync(join(root, "index.html"), "utf8");

describe("web app manifest", () => {
  it("declares a name, a root start_url, and at least one icon", () => {
    expect(typeof manifest.name).toBe("string");
    expect(manifest.name.length).toBeGreaterThan(0);
    expect(manifest.start_url).toBe("/");
    expect(Array.isArray(manifest.icons)).toBe(true);
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  it("references only icons that exist on disk", () => {
    for (const icon of manifest.icons) {
      const rel = String(icon.src).replace(/^\//, "");
      expect(existsSync(join(publicDir, rel)), `missing icon ${icon.src}`).toBe(true);
    }
  });

  it("ships the 192 and 512 PNG icons install prompts expect", () => {
    const sizes = new Set(manifest.icons.map((i: { sizes?: string }) => i.sizes));
    expect(sizes.has("192x192")).toBe(true);
    expect(sizes.has("512x512")).toBe(true);
  });

  it("is linked from index.html", () => {
    expect(indexHtml).toContain('rel="manifest"');
    expect(indexHtml).toContain("site.webmanifest");
  });
});
