import { describe, expect, it } from "vitest";
import { DEFAULT_VIEW, POLYS, renderNewton, zoomAt, type Complex, type View } from "./fractal";

function cpow(z: Complex, n: number): Complex {
  let re = 1, im = 0;
  for (let i = 0; i < n; i++) {
    const nr = re * z.re - im * z.im;
    const ni = re * z.im + im * z.re;
    re = nr;
    im = ni;
  }
  return { re, im };
}

// Pixel → complex, matching renderNewton's own mapping.
function toComplex(v: View, px: number, py: number, w: number, h: number): Complex {
  const aspect = w / h;
  return {
    re: v.cx + (px / w - 0.5) * v.scale * aspect,
    im: v.cy + (py / h - 0.5) * v.scale,
  };
}

describe("POLYS", () => {
  it("lists roots that satisfy zⁿ = 1", () => {
    for (const poly of Object.values(POLYS)) {
      const n = poly.roots.length;
      for (const r of poly.roots) {
        const p = cpow(r, n);
        expect(p.re).toBeCloseTo(1, 9);
        expect(p.im).toBeCloseTo(0, 9);
      }
    }
  });

  it("has the expected degree per polynomial", () => {
    expect(POLYS.cube.roots).toHaveLength(3);
    expect(POLYS.quartic.roots).toHaveLength(4);
    expect(POLYS.quintic.roots).toHaveLength(5);
  });
});

describe("zoomAt", () => {
  it("keeps the complex point under the cursor fixed while scaling", () => {
    const w = 400, h = 300, px = 120, py = 90, factor = 0.5;
    const before = toComplex(DEFAULT_VIEW, px, py, w, h);
    const after = toComplex(zoomAt(DEFAULT_VIEW, px, py, w, h, factor), px, py, w, h);
    expect(after.re).toBeCloseTo(before.re, 9);
    expect(after.im).toBeCloseTo(before.im, 9);
    expect(zoomAt(DEFAULT_VIEW, px, py, w, h, factor).scale).toBeCloseTo(DEFAULT_VIEW.scale * factor, 12);
  });
});

describe("renderNewton", () => {
  it("fills a complete, opaque, multi-basin RGBA buffer", () => {
    const w = 16, h = 12;
    const data = new Uint8ClampedArray(w * h * 4);
    renderNewton(data, w, h, POLYS.cube, DEFAULT_VIEW);
    for (let i = 3; i < data.length; i += 4) expect(data[i]).toBe(255); // alpha
    const colors = new Set<string>();
    for (let i = 0; i < data.length; i += 4) colors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
    expect(colors.size).toBeGreaterThan(1); // three basins → more than one color
  });
});
