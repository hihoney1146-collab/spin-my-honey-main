import { describe, expect, it } from "vitest";
import { CHRISTMAS_ACTIVITIES, CHRISTMAS_MODES, type ChristmasMode } from "@/data/christmasActivities";
import {
  generateChristmasPlan,
  rerollChristmasPlanEntry,
  MIN_CHRISTMAS_DAY_COUNT,
  MAX_CHRISTMAS_DAY_COUNT,
} from "./christmasPlanGenerator";

const MODES = CHRISTMAS_MODES.map((m) => m.id) as ChristmasMode[];

describe("generateChristmasPlan", () => {
  for (const mode of MODES) {
    it(`draws ${mode} entries with no duplicates`, () => {
      const plan = generateChristmasPlan(mode, 24);
      expect(plan).toHaveLength(24);
      expect(new Set(plan).size).toBe(24);
      for (const entry of plan) expect(CHRISTMAS_ACTIVITIES[mode]).toContain(entry);
    });
  }

  it("caps the count at the bank size", () => {
    const plan = generateChristmasPlan("office", 1000);
    expect(plan.length).toBe(CHRISTMAS_ACTIVITIES.office.length);
    expect(new Set(plan).size).toBe(plan.length);
  });

  it("clamps below the minimum up to 1", () => {
    expect(generateChristmasPlan("family", 0)).toHaveLength(MIN_CHRISTMAS_DAY_COUNT);
    expect(generateChristmasPlan("family", -5)).toHaveLength(MIN_CHRISTMAS_DAY_COUNT);
  });

  it("every mode bank covers the maximum advertised day count", () => {
    for (const mode of MODES) {
      expect(CHRISTMAS_ACTIVITIES[mode].length).toBeGreaterThanOrEqual(MAX_CHRISTMAS_DAY_COUNT);
    }
  });
});

describe("rerollChristmasPlanEntry", () => {
  it("replaces only the targeted index with a still-unused entry", () => {
    const plan = generateChristmasPlan("kids", 12);
    const next = rerollChristmasPlanEntry("kids", plan, 3);
    expect(next).not.toBe(plan);
    expect(next[3]).not.toBe(plan[3]);
    for (let i = 0; i < plan.length; i++) {
      if (i !== 3) expect(next[i]).toBe(plan[i]);
    }
    expect(new Set(next).size).toBe(next.length);
  });

  it("leaves the plan unchanged once the bank is exhausted", () => {
    const mode: ChristmasMode = "office";
    const fullPlan = [...CHRISTMAS_ACTIVITIES[mode]];
    const next = rerollChristmasPlanEntry(mode, fullPlan, 0);
    expect(next).toEqual(fullPlan);
  });
});
