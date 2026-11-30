/** Letter sets for the alphabet spinner wheel. Pure helpers, unit tested in alphabetLetters.test.ts. */

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const VOWELS: ReadonlySet<string> = new Set(["A", "E", "I", "O", "U"]);

export type LetterSet = "all" | "vowels" | "consonants";
export type LetterCase = "upper" | "lower";

/** Letters in a set, always uppercase. Y counts as a consonant here. */
export function lettersInSet(set: LetterSet, base: readonly string[] = ALPHABET): string[] {
  if (set === "vowels") return base.filter((l) => VOWELS.has(l));
  if (set === "consonants") return base.filter((l) => !VOWELS.has(l));
  return [...base];
}

/** Wheel labels for a set, a case and an exclusion list (exclusions are uppercase keys). */
export function alphabetWheelLabels(
  set: LetterSet,
  letterCase: LetterCase,
  excluded: ReadonlySet<string>,
  base: readonly string[] = ALPHABET,
): string[] {
  return lettersInSet(set, base)
    .filter((l) => !excluded.has(l))
    .map((l) => (letterCase === "lower" ? l.toLowerCase() : l));
}
