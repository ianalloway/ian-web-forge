import { describe, expect, it } from "vitest";
import { analyze, type PercField } from "./perc";

// A site is open iff noise < p. Encode open cells as noise 0 and closed cells as
// 0.99, then analyze at p=0.5 so the pattern is exactly what we laid out.
function field(open: number[][]): PercField {
  const rows = open.length;
  const cols = open[0].length;
  const noise = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) noise[y * cols + x] = open[y][x] ? 0 : 0.99;
  }
  return { cols, rows, noise };
}

describe("analyze", () => {
  it("finds a spanning cluster when a column connects top to bottom", () => {
    const r = analyze(
      field([
        [0, 1, 0],
        [0, 1, 0],
        [0, 1, 0],
      ]),
      0.5
    );
    expect(r.openCount).toBe(3);
    expect(r.largestSize).toBe(3);
    expect(r.spanningId).toBeGreaterThanOrEqual(0);
  });

  it("reports no spanning cluster for disconnected sites", () => {
    const r = analyze(
      field([
        [1, 0, 1],
        [0, 0, 0],
        [1, 0, 1],
      ]),
      0.5
    );
    expect(r.openCount).toBe(4);
    expect(r.largestSize).toBe(1); // four isolated corners
    expect(r.spanningId).toBe(-1);
  });

  it("labels one big spanning cluster when every site is open", () => {
    const r = analyze(field(Array.from({ length: 4 }, () => [1, 1, 1, 1])), 0.5);
    expect(r.openCount).toBe(16);
    expect(r.largestSize).toBe(16);
    expect(r.spanningId).toBeGreaterThanOrEqual(0);
    expect([...r.cluster].every((c) => c === r.spanningId)).toBe(true);
  });

  it("finds nothing open at p = 0", () => {
    const r = analyze(field(Array.from({ length: 3 }, () => [1, 1, 1])), 0);
    expect(r.openCount).toBe(0);
    expect(r.largestSize).toBe(0);
    expect(r.spanningId).toBe(-1);
  });
});
