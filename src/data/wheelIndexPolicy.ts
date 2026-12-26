import { WHEEL_MODE_FEATURES } from "./wheelModeFeatures";

/**
 * Client mirror of scripts/wheel-index-policy.mjs (keep in sync).
 * MERGE sources (including the Batch 144 retirements, "" = homepage) are handled via App/vercel redirects.
 */
/** Empty since Batch 144 (all retired, see WHEEL_MERGE_REDIRECTS). */
export const NOINDEX_WHEEL_SLUGS: readonly string[] = [];

/** Phase C merges (incl. hat). */
export const WHEEL_MERGE_REDIRECTS: Record<string, string> = {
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

export const NOINDEX_WHEEL_SET = new Set<string>(NOINDEX_WHEEL_SLUGS);
export const WHEEL_MERGE_SET = new Set(Object.keys(WHEEL_MERGE_REDIRECTS));

export function isNoindexWheelSlug(slug: string | undefined): boolean {
  return Boolean(slug && NOINDEX_WHEEL_SET.has(slug));
}

export function isMergedWheelSlug(slug: string | undefined): boolean {
  return Boolean(slug && WHEEL_MERGE_SET.has(slug));
}

export function wheelRobotsDirective(
  slug: string | undefined,
): string | undefined {
  return isNoindexWheelSlug(slug) ? "noindex, follow" : undefined;
}

/** Live hub listing excludes merge sources (they 301). Includes noindex tools users may still open. */
export function isHubListedWheelSlug(slug: string | undefined): boolean {
  return Boolean(slug && !isMergedWheelSlug(slug));
}

export function isWheelIndexableSlug(slug: string | undefined): boolean {
  return Boolean(slug && !isNoindexWheelSlug(slug) && !isMergedWheelSlug(slug));
}

/**
 * True when the wheel renders its own mode component (filters, weights,
 * helpers, proof links) instead of the plain shared spinner with a preset
 * list. WHEEL_MODE_FEATURES keys match the dedicated cases in
 * WheelBySlug.tsx one to one; the Batch 95 claim test checks that.
 */
export function hasDedicatedWheelMode(slug: string | undefined): boolean {
  return Boolean(slug && Object.prototype.hasOwnProperty.call(WHEEL_MODE_FEATURES, slug));
}

export const INDEXED_WHEEL_COUNT_PHASE_C = 33;

/** Target after all enrichments (same as post-hat merge). */
export const INDEXED_WHEEL_COUNT_TARGET = 33;
