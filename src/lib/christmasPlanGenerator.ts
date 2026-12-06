import { shuffle } from "./secureShuffle";
import { CHRISTMAS_ACTIVITIES, type ChristmasMode } from "@/data/christmasActivities";

export const CHRISTMAS_DAY_COUNT_PRESETS = [12, 24, 31] as const;
export const DEFAULT_CHRISTMAS_DAY_COUNT = 24;
export const MIN_CHRISTMAS_DAY_COUNT = 1;
export const MAX_CHRISTMAS_DAY_COUNT = 31;

/** Draw `count` non-repeating activities from a mode's bank, capped at the bank size. */
export function generateChristmasPlan(mode: ChristmasMode, count: number): string[] {
  const bank = CHRISTMAS_ACTIVITIES[mode];
  const n = Math.min(Math.max(Math.round(count), MIN_CHRISTMAS_DAY_COUNT), bank.length);
  return shuffle(bank).slice(0, n);
}

/** Replace one entry in an existing plan with a fresh, still-unused pick from the same bank. */
export function rerollChristmasPlanEntry(
  mode: ChristmasMode,
  currentPlan: string[],
  indexToReplace: number,
): string[] {
  const bank = CHRISTMAS_ACTIVITIES[mode];
  const used = new Set(currentPlan);
  const available = bank.filter((item) => !used.has(item));
  if (available.length === 0) return currentPlan;
  const [replacement] = shuffle(available);
  const next = [...currentPlan];
  next[indexToReplace] = replacement;
  return next;
}
