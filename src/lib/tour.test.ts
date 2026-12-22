import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EVAL_TOUR, TOUR_START, tourStepIndex } from "./tour";

const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const routed = new Set([...app.matchAll(/\{ path: "([^"]+)"/g)].map((m) => m[1]));

describe("the evaluation tour", () => {
  it("only visits routed pages, each once", () => {
    const paths = EVAL_TOUR.map((s) => s.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const p of paths) expect(routed, p).toContain(p);
  });

  it("starts at its first step and ends on the hire-me page", () => {
    expect(TOUR_START).toBe(`${EVAL_TOUR[0].path}?tour=eval`);
    expect(EVAL_TOUR[EVAL_TOUR.length - 1].path).toBe("/hireme");
  });

  it("knows where each page sits in the tour", () => {
    expect(tourStepIndex("/calibration")).toBe(1);
    expect(tourStepIndex("/lorenz")).toBe(-1);
  });
});
