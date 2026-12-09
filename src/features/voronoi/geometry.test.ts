import { describe, expect, it } from "vitest";
import { delaunay, randomSites, type Site } from "./geometry";

const site = (x: number, y: number): Site => ({ x, y, hue: 0 });

const triArea = (a: Site, b: Site, c: Site) =>
  Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2;

function circum(a: Site, b: Site, c: Site) {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  const a2 = a.x ** 2 + a.y ** 2, b2 = b.x ** 2 + b.y ** 2, c2 = c.x ** 2 + c.y ** 2;
  const x = (a2 * (b.y - c.y) + b2 * (c.y - a.y) + c2 * (a.y - b.y)) / d;
  const y = (a2 * (c.x - b.x) + b2 * (a.x - c.x) + c2 * (b.x - a.x)) / d;
  return { x, y, r2: (x - a.x) ** 2 + (y - a.y) ** 2 };
}

const shoelace = (pts: Site[]) => {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const j = (i + 1) % pts.length;
    s += pts[i].x * pts[j].y - pts[j].x * pts[i].y;
  }
  return Math.abs(s) / 2;
};

// Irregular convex polygon in general position (no four points cocircular).
const pentagon = [site(0, 0), site(10, 0), site(14, 6), site(7, 12), site(-2, 7)];

describe("delaunay", () => {
  it("returns nothing for fewer than three sites", () => {
    expect(delaunay([])).toEqual([]);
    expect(delaunay([site(0, 0), site(1, 1)])).toEqual([]);
  });

  it("indexes only the original sites (super-triangle vertices stripped)", () => {
    const tris = delaunay(pentagon);
    expect(tris.length).toBeGreaterThan(0);
    for (const t of tris) {
      for (const i of [t.a, t.b, t.c]) {
        expect(i).toBeGreaterThanOrEqual(0);
        expect(i).toBeLessThan(pentagon.length);
      }
    }
  });

  it("covers the convex hull — triangle areas sum to the polygon area", () => {
    const tris = delaunay(pentagon);
    const total = tris.reduce((s, t) => s + triArea(pentagon[t.a], pentagon[t.b], pentagon[t.c]), 0);
    expect(total).toBeCloseTo(shoelace(pentagon), 4);
  });

  it("satisfies the Delaunay empty-circumcircle property", () => {
    const sites = [...pentagon, site(5, 6)]; // one interior point
    const tris = delaunay(sites);
    for (const t of tris) {
      const cc = circum(sites[t.a], sites[t.b], sites[t.c]);
      for (let i = 0; i < sites.length; i++) {
        if (i === t.a || i === t.b || i === t.c) continue;
        const d2 = (sites[i].x - cc.x) ** 2 + (sites[i].y - cc.y) ** 2;
        expect(d2).toBeGreaterThan(cc.r2 - 1e-6); // no other site strictly inside
      }
    }
  });
});

describe("randomSites", () => {
  it("places n sites inside the canvas with a 30px margin", () => {
    const sites = randomSites(40, 500, 400);
    expect(sites).toHaveLength(40);
    for (const s of sites) {
      expect(s.x).toBeGreaterThanOrEqual(30);
      expect(s.x).toBeLessThanOrEqual(470);
      expect(s.y).toBeGreaterThanOrEqual(30);
      expect(s.y).toBeLessThanOrEqual(370);
      expect(s.hue).toBeGreaterThanOrEqual(0);
      expect(s.hue).toBeLessThanOrEqual(359);
    }
  });
});
