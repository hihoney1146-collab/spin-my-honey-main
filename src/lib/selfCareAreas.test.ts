import { describe, expect, it } from "vitest";
import {
  AREA_IDEAS,
  QUICK_FILTERS,
  SELF_CARE_AREAS,
  isSelfCareArea,
  selfCareWheelLabels,
} from "./selfCareAreas";

describe("self-care areas", () => {
  it("has exactly the six areas in order", () => {
    expect([...SELF_CARE_AREAS]).toEqual([
      "Physical",
      "Psychological",
      "Emotional",
      "Spiritual",
      "Personal",
      "Professional",
    ]);
  });

  it("has 4 distinct ideas per area, 24 in total", () => {
    const all = SELF_CARE_AREAS.flatMap((a) => AREA_IDEAS[a]);
    for (const a of SELF_CARE_AREAS) expect(AREA_IDEAS[a]).toHaveLength(4);
    expect(all).toHaveLength(24);
    expect(new Set(all).size).toBe(24);
  });

  it("quick filters keep 4 filters of 6 prompts", () => {
    expect(Object.keys(QUICK_FILTERS)).toEqual(["5-min", "no-spend", "evening", "movement"]);
    for (const list of Object.values(QUICK_FILTERS)) expect(list).toHaveLength(6);
  });
});

describe("selfCareWheelLabels", () => {
  it("areas view without focus shows the six area names", () => {
    expect(selfCareWheelLabels({ mode: "areas", focus: null })).toEqual([...SELF_CARE_AREAS]);
  });

  it("areas view with a focus shows that area's ideas", () => {
    expect(selfCareWheelLabels({ mode: "areas", focus: "Emotional" })).toEqual(AREA_IDEAS.Emotional);
  });

  it("quick view shows the chosen filter", () => {
    expect(selfCareWheelLabels({ mode: "quick", filter: "evening" })).toEqual([...QUICK_FILTERS.evening]);
  });

  it("returns copies, so callers cannot mutate the data", () => {
    const l = selfCareWheelLabels({ mode: "areas", focus: null });
    l.pop();
    expect(SELF_CARE_AREAS).toHaveLength(6);
  });

  it("isSelfCareArea recognises area names only", () => {
    expect(isSelfCareArea("Spiritual")).toBe(true);
    expect(isSelfCareArea("Drink a full glass of water")).toBe(false);
  });
});
