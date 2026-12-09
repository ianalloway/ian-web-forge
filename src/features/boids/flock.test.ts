import { describe, expect, it } from "vitest";
import { DEFAULT_PARAMS, makeFlock, stepFlock, type Boid } from "./flock";

describe("makeFlock", () => {
  it("creates n boids inside the canvas", () => {
    const boids = makeFlock(40, 800, 600);
    expect(boids).toHaveLength(40);
    for (const b of boids) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x).toBeLessThanOrEqual(800);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeLessThanOrEqual(600);
    }
  });
});

describe("stepFlock", () => {
  it("keeps every boid in bounds and at or below max speed", () => {
    const boids = makeFlock(60, 400, 300);
    for (let t = 0; t < 30; t++) stepFlock(boids, 400, 300, DEFAULT_PARAMS, null);
    for (const b of boids) {
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x).toBeLessThanOrEqual(400);
      expect(b.y).toBeGreaterThanOrEqual(0);
      expect(b.y).toBeLessThanOrEqual(300);
      expect(Math.hypot(b.vx, b.vy)).toBeLessThanOrEqual(DEFAULT_PARAMS.maxSpeed + 1e-9);
    }
  });

  it("advances an isolated boid by its velocity alone", () => {
    // One boid, centered and away from the edges, no cursor: no flock forces,
    // and speed 1 sits between the 0.8 floor and the 3.2 ceiling, so velocity is
    // unchanged and only integration moves it.
    const b: Boid = { x: 200, y: 150, vx: 1, vy: 0, hue: 100 };
    stepFlock([b], 400, 300, DEFAULT_PARAMS, null);
    expect(b.vx).toBeCloseTo(1, 10);
    expect(b.vy).toBeCloseTo(0, 10);
    expect(b.x).toBeCloseTo(201, 10);
    expect(b.y).toBeCloseTo(150, 10);
  });
});
