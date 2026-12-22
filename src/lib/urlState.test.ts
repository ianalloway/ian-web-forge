import { describe, expect, it } from "vitest";
import { enumParam, numberParam, readParam, textParam, writeParam } from "./urlState";

describe("url state codecs", () => {
  const lambda = numberParam(0.2, 3.5, 2);

  it("reads a valid number", () => {
    expect(readParam("?home=1.8", "home", lambda)).toBe(1.8);
  });

  it("clamps out-of-range numbers to the slider bounds", () => {
    expect(readParam("?home=99", "home", lambda)).toBe(3.5);
    expect(readParam("?home=-4", "home", lambda)).toBe(0.2);
  });

  it("ignores missing, empty and malformed values", () => {
    expect(readParam("", "home", lambda)).toBeUndefined();
    expect(readParam("?home=", "home", lambda)).toBeUndefined();
    expect(readParam("?home=abc", "home", lambda)).toBeUndefined();
    expect(readParam("?home=Infinity", "home", lambda)).toBeUndefined();
  });

  it("only accepts listed enum values", () => {
    const method = enumParam(["multiplicative", "additive"] as const);
    expect(readParam("?m=additive", "m", method)).toBe("additive");
    expect(readParam("?m=evil", "m", method)).toBeUndefined();
  });

  it("caps free text length", () => {
    expect(readParam(`?x=${"a".repeat(40)}`, "x", textParam(32))).toBeUndefined();
    expect(readParam("?x=-110", "x", textParam(32))).toBe("-110");
  });
});

describe("writeParam", () => {
  const lambda = numberParam(0.2, 3.5, 2);

  it("sets a changed value and keeps other params", () => {
    expect(writeParam("?away=0.9", "home", 1.8, 1.45, lambda)).toBe("?away=0.9&home=1.8");
  });

  it("drops a value equal to its default", () => {
    expect(writeParam("?home=1.8&away=0.9", "home", 1.45, 1.45, lambda)).toBe("?away=0.9");
    expect(writeParam("?home=1.8", "home", 1.45, 1.45, lambda)).toBe("");
  });

  it("writes short decimals, not float noise", () => {
    expect(writeParam("", "home", 0.1 + 0.2, 1.45, numberParam(0, 1, 2))).toBe("?home=0.3");
  });
});
