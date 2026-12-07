/**
 * Dice rolling built on the same unbiased integer source as every wheel on this site.
 *
 * `randomInt` uses rejection sampling, so each face has exactly equal probability.
 * A naive `Math.floor(Math.random() * sides) + 1` is very slightly uneven for most
 * die sizes; this avoids that.
 */
import { randomInt, secureUint32 } from "./secureShuffle";

/** Die sizes offered by the tool, covering board games and tabletop RPG sets. */
export const DIE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
export type DieSides = (typeof DIE_SIDES)[number];

export const MIN_DICE_COUNT = 1;
export const MAX_DICE_COUNT = 10;
export const MIN_MODIFIER = -99;
export const MAX_MODIFIER = 99;

export const DEFAULT_DIE_SIDES: DieSides = 6;
export const DEFAULT_DICE_COUNT = 2;

export type DiceRoll = {
  /** Each die's face value, in roll order. */
  rolls: number[];
  /** Sum of the face values, before the modifier. */
  subtotal: number;
  modifier: number;
  /** subtotal + modifier. Can go below 1 with a negative modifier. */
  total: number;
  sides: DieSides;
};

export function isDieSides(value: number): value is DieSides {
  return (DIE_SIDES as readonly number[]).includes(value);
}

/**
 * Roll `count` dice of `sides` faces and apply `modifier` to the sum.
 * `nextUint32` is injectable so tests can drive a deterministic source.
 */
export function rollDice(
  sides: DieSides,
  count: number,
  modifier = 0,
  nextUint32: () => number = secureUint32,
): DiceRoll {
  if (!isDieSides(sides)) {
    throw new RangeError(`sides must be one of ${DIE_SIDES.join(", ")}.`);
  }
  if (!Number.isInteger(count) || count < MIN_DICE_COUNT || count > MAX_DICE_COUNT) {
    throw new RangeError(`count must be an integer from ${MIN_DICE_COUNT} to ${MAX_DICE_COUNT}.`);
  }
  if (!Number.isInteger(modifier) || modifier < MIN_MODIFIER || modifier > MAX_MODIFIER) {
    throw new RangeError(`modifier must be an integer from ${MIN_MODIFIER} to ${MAX_MODIFIER}.`);
  }

  const rolls: number[] = [];
  for (let i = 0; i < count; i++) {
    rolls.push(randomInt(sides, nextUint32) + 1);
  }
  const subtotal = rolls.reduce((sum, value) => sum + value, 0);
  return { rolls, subtotal, modifier, total: subtotal + modifier, sides };
}

/** Standard dice notation for a roll, for example "2d6+3" or "1d20". */
export function formatNotation(sides: DieSides, count: number, modifier: number): string {
  const base = `${count}d${sides}`;
  if (modifier > 0) return `${base}+${modifier}`;
  if (modifier < 0) return `${base}${modifier}`;
  return base;
}

/** Lowest and highest totals a given setup can produce, used for the on-page range note. */
export function rollRange(
  sides: DieSides,
  count: number,
  modifier: number,
): { min: number; max: number } {
  return { min: count + modifier, max: count * sides + modifier };
}
