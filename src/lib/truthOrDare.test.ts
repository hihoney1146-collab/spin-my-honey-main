import { describe, expect, it } from "vitest";
import {
  DARE_PROMPTS,
  TRUTH_PROMPTS,
  createPromptBag,
  resolveSlice,
  sliceKind,
} from "./truthOrDare";

describe("prompt lists", () => {
  it("has 15 unique truths and 15 unique dares", () => {
    expect(TRUTH_PROMPTS).toHaveLength(15);
    expect(DARE_PROMPTS).toHaveLength(15);
    expect(new Set(TRUTH_PROMPTS).size).toBe(15);
    expect(new Set(DARE_PROMPTS).size).toBe(15);
  });

  it("keeps the stated limits: no drinking, phones, messages or touching", () => {
    const all = [...TRUTH_PROMPTS, ...DARE_PROMPTS].join(" ").toLowerCase();
    for (const banned of ["drink", "alcohol", "beer", "shot", "phone", "text message", "kiss", "touch", "lick", "undress", "crush"]) {
      expect(all).not.toContain(banned);
    }
  });
});

describe("createPromptBag", () => {
  it("returns every prompt once before any repeat", () => {
    const bag = createPromptBag(TRUTH_PROMPTS);
    const first = Array.from({ length: 15 }, () => bag.draw());
    expect(new Set(first).size).toBe(15);
    expect(bag.remaining()).toBe(0);
    const next = bag.draw();
    expect(TRUTH_PROMPTS).toContain(next);
    expect(bag.remaining()).toBe(14);
  });

  it("uses the injected random source (deterministic)", () => {
    let i = 0;
    const seq = () => (i++ * 2654435761) % 2 ** 32;
    const a = createPromptBag(["a", "b", "c"], seq);
    const outA = [a.draw(), a.draw(), a.draw()];
    i = 0;
    const b = createPromptBag(["a", "b", "c"], seq);
    expect([b.draw(), b.draw(), b.draw()]).toEqual(outA);
  });
});

describe("sliceKind", () => {
  it("maps the 6 default labels and treats anything else as custom", () => {
    expect(sliceKind("Truth")).toBe("truth");
    expect(sliceKind(" dare ")).toBe("dare");
    expect(sliceKind("Double Dare")).toBe("double-dare");
    expect(sliceKind("Pass to Left")).toBe("pass-left");
    expect(sliceKind("Pass to Right")).toBe("pass-right");
    expect(sliceKind("Skip")).toBe("skip");
    expect(sliceKind("Sing a song")).toBe("custom");
  });
});

describe("resolveSlice with players", () => {
  const players = ["Aisha", "Bilal", "Chen"];

  it("truth and dare stay with the current player and move the turn on", () => {
    expect(resolveSlice("Truth", players, 0)).toMatchObject({ player: "Aisha", nextTurn: 1 });
    expect(resolveSlice("Dare", players, 2)).toMatchObject({ player: "Chen", nextTurn: 0 });
  });

  it("pass to left hands the turn to the next name", () => {
    const r = resolveSlice("Pass to Left", players, 0);
    expect(r.nextTurn).toBe(1);
    expect(r.instruction).toBe("Aisha passes. Bilal spins next.");
  });

  it("pass to right hands the turn to the previous name, wrapping", () => {
    const r = resolveSlice("Pass to Right", players, 0);
    expect(r.nextTurn).toBe(2);
    expect(r.instruction).toBe("Aisha passes. Chen spins next.");
  });

  it("skip moves the turn on with no task", () => {
    expect(resolveSlice("Skip", players, 1)).toMatchObject({ player: "Bilal", nextTurn: 2 });
  });

  it("custom slices apply to the current player", () => {
    expect(resolveSlice("Sing a song", players, 1).instruction).toBe("Bilal: Sing a song");
  });
});

describe("resolveSlice without players", () => {
  it("gives a generic instruction and no player", () => {
    const r = resolveSlice("Pass to Right", [], 0);
    expect(r.player).toBeUndefined();
    expect(r.instruction).toMatch(/player on the right/);
  });
});
