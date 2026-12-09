import { describe, expect, it } from "vitest";
import { E, N, S, W, carve, newGrid, solve, type MazeGrid } from "./carver";

function carveToEnd(g: MazeGrid): number[] {
  const visits: number[] = [];
  for (const e of carve(g)) if (e.type === "visit") visits.push(e.index);
  return visits;
}

function reachableCount(g: MazeGrid): number {
  const seen = new Uint8Array(g.walls.length);
  const stack = [0];
  seen[0] = 1;
  let count = 1;
  while (stack.length) {
    const c = stack.pop()!;
    const w = g.walls[c];
    const nbrs: number[] = [];
    if (!(w & N)) nbrs.push(c - g.cols);
    if (!(w & S)) nbrs.push(c + g.cols);
    if (!(w & E)) nbrs.push(c + 1);
    if (!(w & W)) nbrs.push(c - 1);
    for (const nb of nbrs) if (!seen[nb]) { seen[nb] = 1; count++; stack.push(nb); }
  }
  return count;
}

describe("newGrid", () => {
  it("starts every cell fully walled", () => {
    const g = newGrid(5, 4);
    expect(g.walls).toHaveLength(20);
    for (const w of g.walls) expect(w).toBe(N | S | E | W); // 15
  });
});

describe("carve", () => {
  it("visits every cell exactly once", () => {
    const g = newGrid(8, 6);
    const visits = carveToEnd(g);
    expect(visits).toHaveLength(48);
    expect(new Set(visits).size).toBe(48);
  });

  it("produces a perfect maze: walls stay symmetric and every cell is connected", () => {
    const g = newGrid(8, 6);
    carveToEnd(g);
    for (let i = 0; i < g.walls.length; i++) {
      const x = i % g.cols;
      if (x < g.cols - 1 && !(g.walls[i] & E)) {
        expect(g.walls[i + 1] & W).toBe(0); // a carved east wall is carved on the neighbor's west
      }
    }
    expect(reachableCount(g)).toBe(g.walls.length);
  });
});

describe("solve", () => {
  it("returns a contiguous path from the top-left to the bottom-right", () => {
    const g = newGrid(8, 6);
    carveToEnd(g);
    let path: number[] = [];
    for (const e of solve(g)) if (e.type === "path") path = e.path;
    expect(path[0]).toBe(0);
    expect(path[path.length - 1]).toBe(g.cols * g.rows - 1);
    for (let i = 1; i < path.length; i++) {
      const diff = Math.abs(path[i] - path[i - 1]);
      expect(diff === 1 || diff === g.cols).toBe(true); // horizontally or vertically adjacent
    }
  });
});
