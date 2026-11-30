import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Every auto-animating lab experiment draws into a <canvas>. A canvas is opaque
// to assistive tech unless it is given a text alternative (role="img" +
// aria-label) or explicitly hidden (aria-hidden) when it is purely decorative.
// This guards that coverage so a new experiment page can't silently ship an
// unlabelled canvas.
const pagesDir = dirname(fileURLToPath(import.meta.url));
const pageFiles = readdirSync(pagesDir).filter((f) => f.endsWith(".tsx") && !f.includes(".test."));

describe("lab canvas accessibility", () => {
  it("labels or hides every <canvas> element", () => {
    const offenders: string[] = [];
    for (const file of pageFiles) {
      const src = readFileSync(join(pagesDir, file), "utf8");
      const tags = src.match(/<canvas\b[\s\S]*?>/g) ?? [];
      for (const tag of tags) {
        if (!/aria-label|aria-hidden/.test(tag)) {
          offenders.push(`${file}: ${tag.replace(/\s+/g, " ").slice(0, 70)}`);
        }
      }
    }
    expect(offenders, `canvas without aria-label or aria-hidden:\n${offenders.join("\n")}`).toEqual([]);
  });
});
