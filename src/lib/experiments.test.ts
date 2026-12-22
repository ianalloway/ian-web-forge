import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CATEGORIES } from "./experimentCategories";
import {
  EXPERIMENTS,
  experimentSeo,
  featuredExperiment,
  isoWeekKey,
  randomExperiment,
  relatedExperiments,
} from "./experiments";

const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const sitemap = readFileSync(new URL("../../public/sitemap.xml", import.meta.url), "utf8");
const routed = new Set([...app.matchAll(/\{ path: "([^"]+)"/g)].map((m) => m[1]));

describe("the experiment catalog", () => {
  it("lists every path once", () => {
    const paths = EXPERIMENTS.map((e) => e.path);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("only lists experiments that are actually routed", () => {
    for (const e of EXPERIMENTS) expect(routed, e.path).toContain(e.path);
  });

  it("lists every routed demo, so nothing is reachable only by URL", () => {
    const pages = new Set(["/", "/now", "/hireme", "/toolkit", "/demos", "/bots", "/lab", "/monogram", "*"]);
    const listed = new Set(EXPERIMENTS.map((e) => e.path));
    for (const path of routed) if (!pages.has(path)) expect(listed, path).toContain(path);
  });

  it("puts every experiment in a known category, and every category in use", () => {
    const ids = new Set(CATEGORIES.map((c) => c.id));
    for (const e of EXPERIMENTS) expect(ids).toContain(e.category);
    for (const c of CATEGORIES) expect(EXPERIMENTS.some((e) => e.category === c.id)).toBe(true);
  });

  it("is in the sitemap", () => {
    for (const e of EXPERIMENTS) expect(sitemap).toContain(`<loc>https://ianalloway.xyz${e.path}</loc>`);
    expect(sitemap).toContain("<loc>https://ianalloway.xyz/lab</loc>");
  });

  it("refuses to hand out SEO for an uncatalogued path", () => {
    expect(() => experimentSeo("/nope")).toThrow(/missing/);
    expect(experimentSeo("/judge").title).toMatch(/Judge/);
  });
});

describe("lab browsing helpers", () => {
  it("relates an experiment to the next ones in its own category", () => {
    const related = relatedExperiments("/kelly");
    expect(related).toHaveLength(3);
    for (const r of related) {
      expect(r.category).toBe("decisions");
      expect(r.path).not.toBe("/kelly");
    }
    expect(new Set(related.map((r) => r.path)).size).toBe(3);
  });

  it("wraps around at the end of a category", () => {
    const peers = EXPERIMENTS.filter((e) => e.category === "systems");
    const last = peers[peers.length - 1];
    expect(relatedExperiments(last.path)[0].path).toBe(peers[0].path);
  });

  it("returns nothing for a page that is not an experiment", () => {
    expect(relatedExperiments("/hireme")).toEqual([]);
  });

  it("never picks the current page at random", () => {
    for (const r of [0, 0.5, 0.999999]) expect(randomExperiment("/life", () => r).path).not.toBe("/life");
  });

  it("computes ISO weeks across year boundaries", () => {
    expect(isoWeekKey(new Date(2026, 0, 1))).toBe(202601); // Thursday
    expect(isoWeekKey(new Date(2027, 0, 1))).toBe(202653); // Friday, still 2026's week 53
    expect(isoWeekKey(new Date(2024, 11, 30))).toBe(202501); // Monday, already 2025's week 1
  });

  it("features one experiment all week, a different one the next, never an excluded one", () => {
    const exclude = ["/judge", "/kellysim"];
    const monday = featuredExperiment(new Date(2026, 11, 21), exclude);
    expect(featuredExperiment(new Date(2026, 11, 27), exclude).path).toBe(monday.path); // Sunday
    expect(featuredExperiment(new Date(2026, 11, 28), exclude).path).not.toBe(monday.path);
    for (let d = 0; d < 400; d += 7) {
      expect(exclude).not.toContain(featuredExperiment(new Date(2026, 0, 1 + d), exclude).path);
    }
  });
});
