import { describe, expect, it } from "vitest";
import { BloomFilter, bitsFor, fnv1a, hashes, optimalK } from "./bloom";

describe("fnv1a", () => {
  it("is deterministic, seed-sensitive, and an unsigned 32-bit value", () => {
    expect(fnv1a("hello")).toBe(fnv1a("hello"));
    expect(fnv1a("hello")).not.toBe(fnv1a("world"));
    expect(fnv1a("hello", 1)).not.toBe(fnv1a("hello", 2));
    const h = fnv1a("anything");
    expect(h).toBe(h >>> 0);
    expect(h).toBeGreaterThanOrEqual(0);
  });
});

describe("hashes", () => {
  it("returns k integer indices within [0, m)", () => {
    const idx = hashes("item", 7, 1000);
    expect(idx).toHaveLength(7);
    for (const i of idx) {
      expect(Number.isInteger(i)).toBe(true);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(1000);
    }
  });
});

describe("BloomFilter", () => {
  it("never reports a false negative (the Bloom guarantee)", () => {
    const bf = new BloomFilter(2048, 6);
    const items = Array.from({ length: 200 }, (_, i) => `item-${i}`);
    for (const item of items) bf.add(item);
    for (const item of items) expect(bf.has(item)).toBe(true);
  });

  it("reports an item as absent against an empty filter", () => {
    expect(new BloomFilter(4096, 5).has("never-added")).toBe(false);
  });

  it("sets up to k bits per add and tracks the added count", () => {
    const bf = new BloomFilter(1024, 4);
    const touched = bf.add("hello");
    expect(touched).toHaveLength(4);
    expect(bf.added).toBe(1);
    expect(bf.bitsSet).toBeGreaterThan(0);
    expect(bf.bitsSet).toBeLessThanOrEqual(4);
  });

  it("clear() empties the filter", () => {
    const bf = new BloomFilter(512, 3);
    bf.add("a");
    bf.add("b");
    bf.clear();
    expect(bf.added).toBe(0);
    expect(bf.bitsSet).toBe(0);
    expect(bf.has("a")).toBe(false);
  });

  it("keeps fillRatio and theoreticalFpr within [0, 1]", () => {
    const bf = new BloomFilter(1000, 5);
    for (let i = 0; i < 100; i++) bf.add(`k${i}`);
    expect(bf.fillRatio).toBeGreaterThan(0);
    expect(bf.fillRatio).toBeLessThanOrEqual(1);
    expect(bf.theoreticalFpr()).toBeGreaterThanOrEqual(0);
    expect(bf.theoreticalFpr()).toBeLessThanOrEqual(1);
  });
});

describe("optimalK / bitsFor", () => {
  it("optimalK rounds (m/n)·ln2 and guards n = 0", () => {
    expect(optimalK(1000, 100)).toBe(7); // round(10 · 0.6931)
    expect(optimalK(100, 0)).toBeGreaterThanOrEqual(1);
  });

  it("bitsFor needs more bits for a smaller target false-positive rate", () => {
    expect(bitsFor(100, 0.001)).toBeGreaterThan(bitsFor(100, 0.1));
  });
});
