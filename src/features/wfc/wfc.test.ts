import { describe, expect, it } from "vitest";
import { TILES, WFC } from "./wfc";

/** Seeded PRNG so the collapse is reproducible across runs. */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("TILES", () => {
  it("expands base tiles into distinct rotations with positive weight", () => {
    const keys = new Set(TILES.map((t) => t.sockets.join("")));
    expect(keys.size).toBe(TILES.length);
    for (const t of TILES) expect(t.weight).toBeGreaterThan(0);
  });
});

describe("WFC", () => {
  it("tileAt resolves only a singleton domain", () => {
    const wfc = new WFC(3, 3);
    expect(wfc.tileAt(0)).toBe(-1); // fully superposed at the start
    wfc.domains[0] = 1 << 2;
    expect(wfc.tileAt(0)).toBe(2);
  });

  it("collapses a grid to a fully consistent tiling", () => {
    let solved: WFC | null = null;
    for (let seed = 1; seed <= 80 && !solved; seed++) {
      const wfc = new WFC(6, 6, mulberry32(seed));
      let done = false;
      for (let guard = 0; guard < 2000; guard++) {
        const r = wfc.step();
        if (r === "done") { done = true; break; }
        if (r === "contradiction") break;
      }
      if (done) solved = wfc;
    }
    expect(solved, "WFC should solve a 6x6 grid within 80 seeds").not.toBeNull();

    const wfc = solved!;
    for (let i = 0; i < wfc.w * wfc.h; i++) {
      expect(wfc.tileAt(i)).toBeGreaterThanOrEqual(0); // every cell is collapsed
    }
    // Touching sockets agree: E of a cell == W of its east neighbor; S == N below.
    for (let y = 0; y < wfc.h; y++) {
      for (let x = 0; x < wfc.w; x++) {
        const a = TILES[wfc.tileAt(y * wfc.w + x)];
        if (x + 1 < wfc.w) {
          const b = TILES[wfc.tileAt(y * wfc.w + x + 1)];
          expect(a.sockets[1]).toBe(b.sockets[3]);
        }
        if (y + 1 < wfc.h) {
          const b = TILES[wfc.tileAt((y + 1) * wfc.w + x)];
          expect(a.sockets[2]).toBe(b.sockets[0]);
        }
      }
    }
  });
});
