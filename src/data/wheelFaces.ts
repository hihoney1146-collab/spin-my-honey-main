/**
 * Pictures of the site's own wheels, taken from the real spin tool's canvas on each page with its
 * default entries (public/wheels). Used wherever a wheel appears outside the tool itself.
 * The number is how many slices that wheel has.
 */
const WHEEL_FACES: Record<string, number> = {
  "home": 7,
  "yes-or-no-wheel": 5,
  "dinner-picker-wheel": 8,
  "movie-picker-wheel": 20,
  "should-i-text-him-wheel": 6,
  "outfit-picker-wheel": 14,
  "date-night-wheel": 23,
  "exercise-picker-wheel": 8,
  "zodiac-sign-wheel": 12,
  "chinese-zodiac-wheel": 12,
  "random-name-picker-wheel": 8,
  "random-number-wheel": 10,
  "team-generator-wheel": 8,
  "winner-picker-wheel": 6,
  "nfl-team-picker-wheel": 32,
  "nba-team-picker-wheel": 30,
  "mlb-team-picker-wheel": 30,
  "nhl-team-picker-wheel": 32,
  "college-football-team-picker-wheel": 138,
  "soccer-team-picker-wheel": 96,
  "alphabet-spinner-wheel": 26,
  "random-country-wheel": 10,
  "random-student-picker": 8,
  "abcd-spin-wheel": 4,
  "twister-spinner-online": 16,
  "random-color-wheel": 12,
  "self-care-wheel": 6,
  "pokemon-randomizer-wheel": 6,
  "secret-santa-wheel-generator": 6,
  "truth-or-dare-spinner-online": 8,
  "random-hobby-generator-wheel": 30,
  "raffle-wheel": 20,
  "classroom-spinner": 8,
};

export const hasWheelFace = (slug: string): boolean => slug in WHEEL_FACES;
/** The coin flip tool has a coin instead of a wheel, so it only has the small picture. */
export const hasThumb = (slug: string): boolean => slug === "coin-flip-wheel" || hasWheelFace(slug);
export const faceSlices = (slug: string): number => WHEEL_FACES[slug] ?? 8;
/** 96 px, for links. */
export const smallFaceSrc = (slug: string): string => `/wheels/${slug}.webp`;
/** 640 px or more, for the 3D scene and its flat stand-in. */
export const largeFaceSrc = (slug: string): string => `/wheels/${slug}-lg.webp`;
