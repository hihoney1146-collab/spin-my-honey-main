/**
 * Lunar New Year (first day of the first lunar month) for every year 1901 to 2100, as MMDD,
 * from the Hong Kong Observatory Gregorian-Lunar Calendar Conversion Tables
 * (https://www.hko.gov.hk/en/gts/time/conversion1_text.htm), read on 22 December 2026.
 * Not computed with Intl: its Chinese calendar disagrees with the Observatory for 1954, 2027 and 2030.
 */
const FIRST_YEAR = 1901;
const LAST_YEAR = 2100;
const TABLE =
  "02190208012902160204012502130202012202100130021802060126021402030123021102010220" +
  "02080128021602050124021302020123021001300217020601260214020401240211013102190208" +
  "01270215020501250213020201220210012902170206012702140203012402120131021802080128" +
  "02150205012502130202012102090130021702060127021502030123021101310218020701280216" +
  "02050125021302020220020901290217020601270215020401230210013102190207012802160205" +
  "01240212020101220209012902180207012602140203012302100131021902080128021602050125" +
  "02120201012202100129021702060126021302030123021101310219020801280215020401240212" +
  "02010122021001300217020601260214020201230211020102190208012802150204012402120202" +
  "01210209012902170205012602140203012302110131021902070127021502050124021202020122" +
  "02090129021702060126021402030124021001300218020701270215020501250212020101210209";

export const ZODIAC_ANIMALS = [
  "Rat",
  "Ox",
  "Tiger",
  "Rabbit",
  "Dragon",
  "Snake",
  "Horse",
  "Goat",
  "Monkey",
  "Rooster",
  "Dog",
  "Pig",
] as const;
export type ZodiacAnimal = (typeof ZODIAC_ANIMALS)[number];

const ELEMENTS = ["Metal", "Metal", "Water", "Water", "Wood", "Wood", "Fire", "Fire", "Earth", "Earth"] as const;
export type ZodiacElement = (typeof ELEMENTS)[number];

export const ZODIAC_MIN_YEAR = FIRST_YEAR;
export const ZODIAC_MAX_YEAR = LAST_YEAR;

/** Lunar New Year of a Gregorian year as { month, day }, or null outside 1901 to 2100. */
export function lunarNewYear(year: number): { month: number; day: number } | null {
  if (!Number.isInteger(year) || year < FIRST_YEAR || year > LAST_YEAR) return null;
  const i = (year - FIRST_YEAR) * 4;
  return { month: Number(TABLE.slice(i, i + 2)), day: Number(TABLE.slice(i + 2, i + 4)) };
}

/** Animal of a zodiac (lunar) year, counted from 1900, a Rat year. */
export function animalOfZodiacYear(zodiacYear: number): ZodiacAnimal {
  return ZODIAC_ANIMALS[(((zodiacYear - 1900) % 12) + 12) % 12];
}

/** Element of a zodiac year from its last digit (heavenly stem): 0-1 Metal, 2-3 Water, 4-5 Wood, 6-7 Fire, 8-9 Earth. */
export function elementOfZodiacYear(zodiacYear: number): ZodiacElement {
  return ELEMENTS[((zodiacYear % 10) + 10) % 10];
}

export type ZodiacResult = {
  zodiacYear: number;
  animal: ZodiacAnimal;
  element: ZodiacElement;
  /** True when the date falls before that year's Lunar New Year, so it belongs to the previous zodiac year. */
  beforeLunarNewYear: boolean;
};

/**
 * Zodiac animal for an exact Gregorian birth date. Returns null for impossible dates
 * or dates outside 1 January 1901 to 31 December 2100.
 */
export function zodiacForDate(year: number, month: number, day: number): ZodiacResult | null {
  const lny = lunarNewYear(year);
  if (!lny || !Number.isInteger(month) || !Number.isInteger(day)) return null;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  const before = month < lny.month || (month === lny.month && day < lny.day);
  const zodiacYear = before ? year - 1 : year;
  return { zodiacYear, animal: animalOfZodiacYear(zodiacYear), element: elementOfZodiacYear(zodiacYear), beforeLunarNewYear: before };
}
