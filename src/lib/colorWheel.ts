/** Color sets and slice colors for /random-color-wheel. */

/** Hex for every named color the page offers. Keys are lowercase. */
export const NAMED_COLOR_HEX: Record<string, string> = {
  red: "#E53935",
  orange: "#FB8C00",
  yellow: "#FDD835",
  green: "#2E9E44",
  blue: "#1E63D6",
  indigo: "#4B0082",
  violet: "#8F00FF",
  purple: "#8E24AA",
  pink: "#F06292",
  black: "#212121",
  white: "#FFFFFF",
  brown: "#795548",
  cyan: "#00BCD4",
  magenta: "#FF00FF",
};

export type ColorSetKey = "basic" | "rainbow" | "bright";

export const COLOR_SETS: Record<ColorSetKey, string[]> = {
  basic: [
    "Red", "Blue", "Green", "Yellow", "Orange", "Purple",
    "Pink", "Black", "White", "Brown", "Cyan", "Magenta",
  ],
  rainbow: ["Red", "Orange", "Yellow", "Green", "Blue", "Indigo", "Violet"],
  bright: [
    "Red", "Blue", "Green", "Yellow", "Orange", "Purple",
    "Pink", "Cyan", "Magenta",
  ],
};

const HEX6 = /^#[0-9a-f]{6}$/i;
const HEX3 = /^#[0-9a-f]{3}$/i;

/**
 * The color a slice with this label should be painted: the named color's hex,
 * or the label itself when it is a hex code (#F53 or #FF5533). Undefined for
 * anything else, so the wheel falls back to its default palette.
 */
export function colorForColorLabel(label: string): string | undefined {
  const text = label.trim();
  if (HEX6.test(text)) return text.toUpperCase();
  if (HEX3.test(text)) {
    const [r, g, b] = text.slice(1).toUpperCase();
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return NAMED_COLOR_HEX[text.toLowerCase()];
}
