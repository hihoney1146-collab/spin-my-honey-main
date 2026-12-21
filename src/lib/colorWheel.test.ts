import { describe, expect, it } from "vitest";
import { COLOR_SETS, NAMED_COLOR_HEX, colorForColorLabel } from "./colorWheel";

describe("color wheel sets", () => {
  it("has the 12 basic colors, 7 rainbow colors and 9 without neutrals", () => {
    expect(COLOR_SETS.basic).toHaveLength(12);
    expect(COLOR_SETS.rainbow).toEqual(["Red", "Orange", "Yellow", "Green", "Blue", "Indigo", "Violet"]);
    expect(COLOR_SETS.bright).toHaveLength(9);
    expect(COLOR_SETS.bright).not.toContain("Black");
    expect(COLOR_SETS.bright).not.toContain("White");
    expect(COLOR_SETS.bright).not.toContain("Brown");
  });

  it("has no duplicates in any set", () => {
    for (const set of Object.values(COLOR_SETS)) expect(new Set(set).size).toBe(set.length);
  });

  it("gives every color in every set its own hex", () => {
    for (const set of Object.values(COLOR_SETS)) {
      for (const name of set) expect(colorForColorLabel(name)).toMatch(/^#[0-9A-F]{6}$/);
    }
    const hexes = Object.values(NAMED_COLOR_HEX);
    expect(new Set(hexes).size).toBe(hexes.length);
  });
});

describe("colorForColorLabel", () => {
  it("maps names case-insensitively and ignores spaces around them", () => {
    expect(colorForColorLabel("Blue")).toBe(NAMED_COLOR_HEX.blue);
    expect(colorForColorLabel(" blue ")).toBe(NAMED_COLOR_HEX.blue);
    expect(colorForColorLabel("WHITE")).toBe("#FFFFFF");
  });

  it("paints hex labels in their own color", () => {
    expect(colorForColorLabel("#ff5733")).toBe("#FF5733");
    expect(colorForColorLabel("#f53")).toBe("#FF5533");
  });

  it("returns undefined for anything else", () => {
    expect(colorForColorLabel("Teal-ish")).toBeUndefined();
    expect(colorForColorLabel("#12345")).toBeUndefined();
    expect(colorForColorLabel("")).toBeUndefined();
  });
});
