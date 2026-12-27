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
/** 144 px, for links. */
export const smallFaceSrc = (slug: string): string => `/wheels/${slug}.webp`;
/** 640 px or more, for the 3D scene and its flat stand-in. */
export const largeFaceSrc = (slug: string): string => `/wheels/${slug}-lg.webp`;
/** The homepage wheel again at 1980 px, for the one place that shows it as wide as the page. */
export const WIDE_FACE_SRC = "/wheels/home-xl.webp";

/**
 * All 33 specialty wheels in one picture (public/wheels/all.webp), in this order: three rows of eleven
 * square cells, made from the same pictures. Crowded wheels are spread out. In 3D, each wheel's own large
 * picture takes the place of its cell.
 * Each cell is cut 4 units tighter than the 480-unit canvas on every side.
 */
export const GALLERY_COLUMNS = 11;
export const GALLERY_ROWS = 3;
export const GALLERY_CROP = 480 / 472;
export const GALLERY_WHEELS: readonly string[] = [
  "yes-or-no-wheel",
  "college-football-team-picker-wheel",
  "chinese-zodiac-wheel",
  "abcd-spin-wheel",
  "raffle-wheel",
  "nba-team-picker-wheel",
  "outfit-picker-wheel",
  "winner-picker-wheel",
  "date-night-wheel",
  "pokemon-randomizer-wheel",
  "dinner-picker-wheel",
  "random-name-picker-wheel",
  "twister-spinner-online",
  "classroom-spinner",
  "soccer-team-picker-wheel",
  "exercise-picker-wheel",
  "random-country-wheel",
  "mlb-team-picker-wheel",
  "secret-santa-wheel-generator",
  "movie-picker-wheel",
  "random-number-wheel",
  "random-hobby-generator-wheel",
  "nfl-team-picker-wheel",
  "random-color-wheel",
  "coin-flip-wheel",
  "zodiac-sign-wheel",
  "alphabet-spinner-wheel",
  "random-student-picker",
  "truth-or-dare-spinner-online",
  "should-i-text-him-wheel",
  "team-generator-wheel",
  "nhl-team-picker-wheel",
  "self-care-wheel",
];
