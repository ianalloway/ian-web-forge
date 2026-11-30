import { describe, expect, it } from "vitest";
import { applyCipher, atbash, caesar, letterFrequency, vigenere } from "./ciphers";

describe("caesar", () => {
  it("shifts letters and wraps the alphabet", () => {
    expect(caesar("abc", 1)).toBe("bcd");
    expect(caesar("xyz", 3)).toBe("abc");
    expect(caesar("XYZ", 3)).toBe("ABC");
  });

  it("preserves case and non-letters and round-trips with the negative shift", () => {
    expect(caesar(caesar("Hello, World! 123", 7), -7)).toBe("Hello, World! 123");
  });
});

describe("rot13 and atbash are self-inverse", () => {
  it("ROT13 twice is the identity", () => {
    const text = "The Quick Brown Fox 42";
    const once = applyCipher("rot13", text, { shift: 0, key: "", decode: false });
    const twice = applyCipher("rot13", once, { shift: 0, key: "", decode: false });
    expect(once).not.toBe(text);
    expect(twice).toBe(text);
  });

  it("Atbash mirrors the alphabet and is its own inverse", () => {
    expect(atbash("ABC")).toBe("ZYX");
    expect(atbash("az")).toBe("za");
    expect(atbash(atbash("Matrix Rain! 7"))).toBe("Matrix Rain! 7");
  });
});

describe("vigenère", () => {
  it("encodes then decodes back to the plaintext", () => {
    const text = "Attack at dawn, not noon.";
    const enc = vigenere(text, "lemon", false);
    expect(enc).not.toBe(text);
    expect(vigenere(enc, "lemon", true)).toBe(text);
  });

  it("matches the classic LEMON worked example", () => {
    expect(vigenere("ATTACKATDAWN", "LEMON", false)).toBe("LXFOPVEFRNHR");
  });

  it("returns the text unchanged for an empty or letter-free key", () => {
    expect(vigenere("hello", "", false)).toBe("hello");
    expect(vigenere("hello", "123", false)).toBe("hello");
  });
});

describe("letterFrequency", () => {
  it("counts A–Z case-insensitively and ignores other characters", () => {
    const f = letterFrequency("aAbB!! zZ");
    expect(f[0]).toBe(2);
    expect(f[1]).toBe(2);
    expect(f[25]).toBe(2);
    expect(f.reduce((s, n) => s + n, 0)).toBe(6);
  });
});
