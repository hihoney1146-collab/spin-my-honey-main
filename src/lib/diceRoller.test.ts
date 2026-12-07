import { describe, it, expect } from "vitest";
import {
  rollDice,
  formatNotation,
  rollRange,
  isDieSides,
  DIE_SIDES,
  MAX_DICE_COUNT,
} from "./diceRoller";

/** Deterministic uint32 source cycling through supplied values. */
function sourceOf(values: number[]): () => number {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("rollDice", () => {
  it("returns one face value per die", () => {
    const roll = rollDice(6, 3, 0, sourceOf([0, 1, 2]));
    expect(roll.rolls).toHaveLength(3);
  });

  it("maps a zero random value to face 1, not face 0", () => {
    const roll = rollDice(6, 1, 0, sourceOf([0]));
    expect(roll.rolls[0]).toBe(1);
  });

  it("never returns a face below 1 or above the die size", () => {
    for (const sides of DIE_SIDES) {
      const roll = rollDice(sides, MAX_DICE_COUNT);
      for (const face of roll.rolls) {
        expect(face).toBeGreaterThanOrEqual(1);
        expect(face).toBeLessThanOrEqual(sides);
      }
    }
  });

  it("sums faces into subtotal and adds the modifier for the total", () => {
    const roll = rollDice(6, 2, 3, sourceOf([0, 1]));
    expect(roll.subtotal).toBe(roll.rolls[0] + roll.rolls[1]);
    expect(roll.total).toBe(roll.subtotal + 3);
  });

  it("allows a negative modifier to push the total below 1", () => {
    const roll = rollDice(4, 1, -5, sourceOf([0]));
    expect(roll.total).toBe(1 - 5);
  });

  it("rejects an unsupported die size", () => {
    expect(() => rollDice(7 as never, 1)).toThrow(RangeError);
  });

  it("rejects a dice count outside the supported range", () => {
    expect(() => rollDice(6, 0)).toThrow(RangeError);
    expect(() => rollDice(6, MAX_DICE_COUNT + 1)).toThrow(RangeError);
  });

  it("rejects a non-integer modifier", () => {
    expect(() => rollDice(6, 1, 1.5)).toThrow(RangeError);
  });

  it("produces every face of a d6 over many rolls", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 400; i++) seen.add(rollDice(6, 1).rolls[0]);
    expect(seen.size).toBe(6);
  });
});

describe("formatNotation", () => {
  it("writes plain notation with no modifier", () => {
    expect(formatNotation(20, 1, 0)).toBe("1d20");
  });

  it("writes a positive modifier with a plus sign", () => {
    expect(formatNotation(6, 2, 3)).toBe("2d6+3");
  });

  it("writes a negative modifier with its own minus sign", () => {
    expect(formatNotation(8, 1, -2)).toBe("1d8-2");
  });
});

describe("rollRange", () => {
  it("computes the lowest and highest possible totals", () => {
    expect(rollRange(6, 2, 0)).toEqual({ min: 2, max: 12 });
    expect(rollRange(20, 1, 5)).toEqual({ min: 6, max: 25 });
  });
});

describe("isDieSides", () => {
  it("accepts supported sizes and rejects others", () => {
    expect(isDieSides(20)).toBe(true);
    expect(isDieSides(7)).toBe(false);
  });
});
