import { describe, expect, it } from "vitest";
import { SAMPLE_CORPUS, branchingFactor, buildChain, generate } from "./chain";

describe("buildChain", () => {
  it("returns null when the corpus is too short for the order", () => {
    expect(buildChain("one two", 2)).toBeNull();
    expect(buildChain("", 1)).toBeNull();
  });

  it("records next-word transitions in corpus order", () => {
    const chain = buildChain("a b a c a b", 1)!;
    expect(chain.order).toBe(1);
    expect(chain.wordCount).toBe(6);
    expect(chain.transitions.get("a")).toEqual(["b", "c", "b"]);
    expect(chain.transitions.get("b")).toEqual(["a"]);
  });

  it("builds a usable chain from the sample corpus", () => {
    const chain = buildChain(SAMPLE_CORPUS, 2)!;
    expect(chain.stateCount).toBeGreaterThan(0);
    expect(chain.starters.length).toBeGreaterThan(0);
    expect(branchingFactor(chain)).toBeGreaterThanOrEqual(1);
  });
});

describe("branchingFactor", () => {
  it("averages the distinct next-words per state", () => {
    // states over "a b a c": a → {b, c} (2), b → {a} (1) → average 1.5
    expect(branchingFactor(buildChain("a b a c", 1)!)).toBeCloseTo(1.5, 12);
  });
});

describe("generate", () => {
  it("emits only words from the corpus, within the length budget", () => {
    const corpus = "the cat sat on the mat . the dog ran to the mat .";
    const vocab = new Set(corpus.split(" ").filter((w) => w.length > 0));
    const chain = buildChain(corpus, 1)!;
    const out = generate(chain, { maxWords: 12, stopAtSentenceEnd: false }).split(" ");
    expect(out.length).toBeGreaterThan(0);
    expect(out.length).toBeLessThanOrEqual(12);
    for (const w of out) expect(vocab.has(w)).toBe(true);
  });
});
