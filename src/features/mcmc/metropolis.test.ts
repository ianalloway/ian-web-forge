import { describe, expect, it } from "vitest";
import {
  TARGETS,
  acceptRate,
  densityGrid,
  effectiveSampleSize,
  newChain,
  trueMarginal,
  type Chain,
} from "./metropolis";

describe("newChain", () => {
  it("starts at the target's start point with an empty record", () => {
    const target = TARGETS[0];
    const c = newChain(target);
    expect([c.x, c.y]).toEqual(target.start);
    expect(c.proposals).toBe(0);
    expect(c.accepts).toBe(0);
    expect(c.logp).toBeCloseTo(target.logDensity(target.start[0], target.start[1]), 12);
    expect(c.path).toEqual([target.start]);
  });
});

describe("acceptRate", () => {
  it("is 0 before any proposal and accepts/proposals after", () => {
    const base = newChain(TARGETS[0]);
    expect(acceptRate(base)).toBe(0);
    const c: Chain = { ...base, proposals: 10, accepts: 3 };
    expect(acceptRate(c)).toBeCloseTo(0.3, 12);
  });
});

describe("effectiveSampleSize", () => {
  it("is 0 for too-few samples", () => {
    expect(effectiveSampleSize([1, 2, 3])).toBe(0);
  });

  it("is 1 for a constant (zero-variance) trace", () => {
    expect(effectiveSampleSize(new Array(100).fill(5))).toBe(1);
  });

  it("is a finite value of at least 1 for a noisy trace", () => {
    let s = 12345;
    const rand = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    const ess = effectiveSampleSize(Array.from({ length: 2000 }, () => rand()));
    expect(Number.isFinite(ess)).toBe(true);
    expect(ess).toBeGreaterThanOrEqual(1);
  });
});

describe("densityGrid / trueMarginal", () => {
  it("normalizes the density grid to a peak of 1", () => {
    const grid = densityGrid(TARGETS[0], 20, 20);
    expect(grid).toHaveLength(400);
    expect(Math.max(...grid)).toBeCloseTo(1, 6);
    for (const v of grid) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it("normalizes the true marginal to a peak of 1", () => {
    const m = trueMarginal(TARGETS[2], 32);
    expect(m).toHaveLength(32);
    expect(Math.max(...m)).toBeCloseTo(1, 6);
  });
});
