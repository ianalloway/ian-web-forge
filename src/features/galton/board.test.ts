import { describe, expect, it } from "vitest";
import { binomialPmf, newGalton } from "./board";

describe("newGalton", () => {
  it("creates rows+1 empty bins and no balls", () => {
    const s = newGalton(8, 0.5);
    expect(s.bins).toHaveLength(9);
    expect(s.bins.every((b) => b === 0)).toBe(true);
    expect(s.balls).toHaveLength(0);
    expect(s.dropped).toBe(0);
  });
});

describe("binomialPmf", () => {
  it("matches the known B(4, 0.5) row 1-4-6-4-1 over 16", () => {
    expect(binomialPmf(4, 0.5, 0)).toBeCloseTo(1 / 16, 12);
    expect(binomialPmf(4, 0.5, 1)).toBeCloseTo(4 / 16, 12);
    expect(binomialPmf(4, 0.5, 2)).toBeCloseTo(6 / 16, 12);
    expect(binomialPmf(4, 0.5, 4)).toBeCloseTo(1 / 16, 12);
  });

  it("is a normalized distribution (sums to 1)", () => {
    for (const [n, p] of [
      [10, 0.5],
      [12, 0.3],
      [6, 0.8],
    ] as const) {
      let sum = 0;
      for (let k = 0; k <= n; k++) sum += binomialPmf(n, p, k);
      expect(sum).toBeCloseTo(1, 10);
    }
  });

  it("is symmetric about n/2 when p = 0.5", () => {
    for (let k = 0; k <= 10; k++) {
      expect(binomialPmf(10, 0.5, k)).toBeCloseTo(binomialPmf(10, 0.5, 10 - k), 12);
    }
  });
});
