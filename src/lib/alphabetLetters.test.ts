import { describe, expect, it } from "vitest";
import { ALPHABET, alphabetWheelLabels, lettersInSet } from "./alphabetLetters";

describe("lettersInSet", () => {
  it("all letters is the full A to Z alphabet", () => {
    expect(lettersInSet("all")).toEqual(ALPHABET);
    expect(lettersInSet("all")).toHaveLength(26);
  });

  it("vowels are exactly A, E, I, O and U", () => {
    expect(lettersInSet("vowels")).toEqual(["A", "E", "I", "O", "U"]);
  });

  it("consonants are the other 21 letters, Y included", () => {
    const c = lettersInSet("consonants");
    expect(c).toEqual("BCDFGHJKLMNPQRSTVWXYZ".split(""));
    expect(c).toHaveLength(21);
    expect(c).toContain("Y");
  });

  it("vowels and consonants together cover the alphabet with no overlap", () => {
    const both = [...lettersInSet("vowels"), ...lettersInSet("consonants")].sort();
    expect(both).toEqual(ALPHABET);
  });

  it("returns a copy, so callers cannot mutate the alphabet", () => {
    const all = lettersInSet("all");
    all.pop();
    expect(ALPHABET).toHaveLength(26);
  });
});

describe("alphabetWheelLabels", () => {
  it("lowercase mode lowercases every label", () => {
    expect(alphabetWheelLabels("vowels", "lower", new Set())).toEqual(["a", "e", "i", "o", "u"]);
    expect(alphabetWheelLabels("all", "lower", new Set()).join("")).toBe("abcdefghijklmnopqrstuvwxyz");
  });

  it("exclusions are uppercase keys and apply in either case", () => {
    const ex = new Set(["A", "E"]);
    expect(alphabetWheelLabels("vowels", "upper", ex)).toEqual(["I", "O", "U"]);
    expect(alphabetWheelLabels("vowels", "lower", ex)).toEqual(["i", "o", "u"]);
  });

  it("an exclusion outside the current set has no effect", () => {
    expect(alphabetWheelLabels("vowels", "upper", new Set(["B"]))).toHaveLength(5);
  });
});
