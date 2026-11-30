import { describe, expect, it } from "vitest";
import {
  add,
  buildF,
  buildQ,
  identity,
  inv2,
  mul,
  mulVec,
  newEstimate,
  predict,
  sub,
  transpose,
  update,
} from "./filter";

describe("linear algebra helpers", () => {
  it("identity is the multiplicative identity", () => {
    const I = identity(4);
    const A = [
      [1, 2, 3, 4],
      [5, 6, 7, 8],
      [9, 10, 11, 12],
      [13, 14, 15, 16],
    ];
    expect(mul(A, I)).toEqual(A);
    expect(mul(I, A)).toEqual(A);
  });

  it("transpose is an involution", () => {
    const A = [
      [1, 2, 3],
      [4, 5, 6],
    ];
    expect(transpose(A)).toEqual([
      [1, 4],
      [2, 5],
      [3, 6],
    ]);
    expect(transpose(transpose(A))).toEqual(A);
  });

  it("add and sub are inverses", () => {
    const A = [
      [1, 2],
      [3, 4],
    ];
    const B = [
      [5, 6],
      [7, 8],
    ];
    expect(sub(add(A, B), B)).toEqual(A);
  });

  it("inv2 inverts a 2×2 matrix", () => {
    const M = [
      [4, 7],
      [2, 6],
    ];
    const prod = mul(M, inv2(M));
    expect(prod[0][0]).toBeCloseTo(1, 10);
    expect(prod[0][1]).toBeCloseTo(0, 10);
    expect(prod[1][0]).toBeCloseTo(0, 10);
    expect(prod[1][1]).toBeCloseTo(1, 10);
  });

  it("mulVec applies a matrix to a vector", () => {
    expect(
      mulVec(
        [
          [1, 0, 2, 0],
          [0, 1, 0, 2],
        ],
        [3, 4, 5, 6]
      )
    ).toEqual([13, 16]);
  });
});

describe("buildF / buildQ", () => {
  it("F advances position by velocity·dt (constant-velocity model)", () => {
    expect(mulVec(buildF(2), [0, 0, 3, 4])).toEqual([6, 8, 3, 4]);
  });

  it("Q is symmetric with a positive diagonal", () => {
    const Q = buildQ(0.5, 2);
    expect(Q).toEqual(transpose(Q));
    for (let i = 0; i < 4; i++) expect(Q[i][i]).toBeGreaterThan(0);
  });
});

describe("predict / update", () => {
  it("predict coasts position forward and grows positional uncertainty", () => {
    const e = newEstimate(10, 20, 5);
    const p = predict(e, 1, 1);
    expect(p.x).toEqual([10, 20, 0, 0]); // zero initial velocity → unchanged position
    expect(p.P[0][0]).toBeGreaterThan(e.P[0][0]);
  });

  it("update pulls the estimate toward the measurement with a gain in (0,1)", () => {
    const e = newEstimate(0, 0, 10);
    const r = update(e, [10, 0], 1);
    expect(r.innovation).toEqual([10, 0]);
    expect(r.gain).toBeGreaterThan(0);
    expect(r.gain).toBeLessThan(1);
    expect(r.estimate.x[0]).toBeGreaterThan(0);
    expect(r.estimate.x[0]).toBeLessThan(10);
    expect(r.estimate.P[0][0]).toBeLessThan(e.P[0][0]); // a fix reduces uncertainty
  });
});
