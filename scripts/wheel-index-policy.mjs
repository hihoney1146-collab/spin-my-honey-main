/**
 * AdSense Phase C+ wheel index policy — single source of truth.
 * MERGE sources 301 away; NOINDEX stay live with robots noindex,follow and
 * are excluded from sitemaps / llms.txt / IndexNow.
 */
/** Empty since Batch 144 (all retired below). Kept so audits and robots policy still compile. */
export const NOINDEX_WHEEL_SLUGS = [];

/** All merges (Phase C + deferred hat after name-picker Tier 1). */
export const WHEEL_MERGE_REDIRECTS = {
  "prize-wheel": "raffle-wheel",
  "instagram-wheel-picker": "winner-picker-wheel",
  "fast-food-wheel": "dinner-picker-wheel",
  "breakfast-picker-wheel": "dinner-picker-wheel",
  "lunch-picker-wheel": "dinner-picker-wheel",
  "horror-movie-picker-wheel": "movie-picker-wheel",
  "daily-horoscope-wheel": "zodiac-sign-wheel",
  "pick-out-of-a-hat-generator": "random-name-picker-wheel",
  // Batch 144: the last 9 noindex wheels were the plain spinner with a preset
  // list and no job of their own (Master Mission Phase 2 "retire"). They 301 to
  // the closest real tool, or to the homepage ("" target) where you type a list.
  "random-word-generator-wheel": "",
  "random-animal-picker-wheel": "",
  "random-day-picker-wheel": "",
  "what-to-draw-wheel": "",
  "family-game-night-picker-wheel": "",
  "bedtime-story-picker-wheel": "",
  "fortnite-drop-location-wheel": "",
  "roblox-game-picker-wheel": "",
  "random-travel-destination-wheel": "random-country-wheel",
};

/**
 * Merges whose 301 lands on a specific mode of the target page. vercel.json
 * and App.tsx must use exactly `/${target}${query}`; audit-redirects checks it.
 */
export const WHEEL_MERGE_DESTINATION_QUERY = {
  "breakfast-picker-wheel": "?meal=breakfast",
  "lunch-picker-wheel": "?meal=lunch",
};

export const NOINDEX_WHEEL_SET = new Set(NOINDEX_WHEEL_SLUGS);
export const WHEEL_MERGE_SET = new Set(Object.keys(WHEEL_MERGE_REDIRECTS));

export function isWheelIndexableSlug(slug) {
  if (!slug) return false;
  if (NOINDEX_WHEEL_SET.has(slug)) return false;
  if (WHEEL_MERGE_SET.has(slug)) return false;
  return true;
}

export const INDEXED_WHEEL_COUNT = 33;

export function wheelRobotsDirective(slug) {
  if (NOINDEX_WHEEL_SET.has(slug)) return "noindex, follow";
  return undefined;
}
