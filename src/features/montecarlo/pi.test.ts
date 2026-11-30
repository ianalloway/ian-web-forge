import { describe, expect, it } from "vitest";
import { absError, applyBatch, estimate, shouldRecord, type PiEstimate, type Sample } from "./pi";

describe("estimate", () => {
  it("is 4·inside/total, and 0 for an empty run", () => {
    expect(estimate({ total: 0, inside: 0 })).toBe(0);
    expect(estimate({ total: 100, inside: 75 })).toBe(3);
    expect(estimate({ total: 4, inside: 4 })).toBe(4);
  });
});

describe("applyBatch", () => {
  it("accumulates totals and inside counts", () => {
    const batch: Sample[] = [
      { x: 0, y: 0, inside: true },
      { x: 0.9, y: 0.9, inside: false },
      { x: 0.1, y: 0.2, inside: true },
    ];
    const s = applyBatch({ total: 10, inside: 6 }, batch);
    expect(s.total).toBe(13);
    expect(s.inside).toBe(8);
  });

  it("does not mutate the input state", () => {
    const start: PiEstimate = { total: 1, inside: 1 };
    applyBatch(start, [{ x: 0, y: 0, inside: true }]);
    expect(start).toEqual({ total: 1, inside: 1 });
  });
});

describe("absError", () => {
  it("is the distance of the estimate from π", () => {
    expect(absError({ total: 0, inside: 0 })).toBeCloseTo(Math.PI, 10); // estimate 0
    // inside/total = π/4 → estimate = π → error ≈ 0
    const total = 1_000_000;
    expect(absError({ total, inside: Math.round((Math.PI / 4) * total) })).toBeLessThan(1e-3);
  });
});

describe("shouldRecord", () => {
  it("records the first sample then on a ~geometric (1.15×) schedule", () => {
    expect(shouldRecord(1, 0)).toBe(true);
    expect(shouldRecord(0, 0)).toBe(false);
    expect(shouldRecord(110, 100)).toBe(false);
    expect(shouldRecord(115, 100)).toBe(true);
  });
});
