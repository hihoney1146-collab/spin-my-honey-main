import { describe, expect, it } from "vitest";
import {
  ZODIAC_MAX_YEAR,
  ZODIAC_MIN_YEAR,
  animalOfZodiacYear,
  elementOfZodiacYear,
  lunarNewYear,
  zodiacForDate,
} from "./lunarNewYear";

describe("lunarNewYear table (Hong Kong Observatory)", () => {
  it("covers every year from 1901 to 2100, each between 21 January and 20 February", () => {
    expect(ZODIAC_MIN_YEAR).toBe(1901);
    expect(ZODIAC_MAX_YEAR).toBe(2100);
    for (let y = 1901; y <= 2100; y++) {
      const d = lunarNewYear(y);
      expect(d, String(y)).not.toBeNull();
      const ok = (d!.month === 1 && d!.day >= 21) || (d!.month === 2 && d!.day <= 20);
      expect(ok, `${y}: ${d!.month}/${d!.day}`).toBe(true);
    }
  });

  it("matches the Observatory on recent and edge years, including the three where Intl's Chinese calendar is off", () => {
    expect(lunarNewYear(2024)).toEqual({ month: 2, day: 10 });
    expect(lunarNewYear(2025)).toEqual({ month: 1, day: 29 });
    expect(lunarNewYear(2026)).toEqual({ month: 2, day: 17 });
    expect(lunarNewYear(2027)).toEqual({ month: 2, day: 6 });
    expect(lunarNewYear(2028)).toEqual({ month: 1, day: 26 });
    expect(lunarNewYear(1954)).toEqual({ month: 2, day: 3 });
    expect(lunarNewYear(2030)).toEqual({ month: 2, day: 3 });
    expect(lunarNewYear(1901)).toEqual({ month: 2, day: 19 });
    expect(lunarNewYear(2100)).toEqual({ month: 2, day: 9 });
  });

  it("returns null outside 1901 to 2100", () => {
    expect(lunarNewYear(1900)).toBeNull();
    expect(lunarNewYear(2101)).toBeNull();
    expect(lunarNewYear(2026.5)).toBeNull();
  });
});

describe("animal and element of a zodiac year", () => {
  it("follows the 12-animal cycle from 1900 (Rat)", () => {
    expect(animalOfZodiacYear(1900)).toBe("Rat");
    expect(animalOfZodiacYear(1994)).toBe("Dog");
    expect(animalOfZodiacYear(2000)).toBe("Dragon");
    expect(animalOfZodiacYear(2026)).toBe("Horse");
    expect(animalOfZodiacYear(2027)).toBe("Goat");
    expect(animalOfZodiacYear(2031)).toBe("Pig");
  });

  it("takes the element from the last digit", () => {
    expect(elementOfZodiacYear(2024)).toBe("Wood");
    expect(elementOfZodiacYear(2026)).toBe("Fire");
    expect(elementOfZodiacYear(2027)).toBe("Fire");
    expect(elementOfZodiacYear(2028)).toBe("Earth");
    expect(elementOfZodiacYear(2030)).toBe("Metal");
    expect(elementOfZodiacYear(2032)).toBe("Water");
  });
});

describe("zodiacForDate", () => {
  it("uses the previous animal before Lunar New Year and the new one from that day", () => {
    expect(zodiacForDate(2027, 2, 5)).toEqual({ zodiacYear: 2026, animal: "Horse", element: "Fire", beforeLunarNewYear: true });
    expect(zodiacForDate(2027, 2, 6)).toEqual({ zodiacYear: 2027, animal: "Goat", element: "Fire", beforeLunarNewYear: false });
    expect(zodiacForDate(1994, 2, 9)?.animal).toBe("Rooster");
    expect(zodiacForDate(1994, 2, 10)?.animal).toBe("Dog");
    expect(zodiacForDate(1901, 1, 1)).toEqual({ zodiacYear: 1900, animal: "Rat", element: "Metal", beforeLunarNewYear: true });
  });

  it("rejects impossible or out-of-range dates", () => {
    expect(zodiacForDate(2027, 2, 30)).toBeNull();
    expect(zodiacForDate(2023, 2, 29)).toBeNull();
    expect(zodiacForDate(2024, 2, 29)?.animal).toBe("Dragon");
    expect(zodiacForDate(1900, 6, 1)).toBeNull();
    expect(zodiacForDate(2027, 13, 1)).toBeNull();
  });
});
