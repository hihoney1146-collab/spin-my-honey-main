import { describe, expect, it } from "vitest";
import { buildSchedule, clampInt, formatClock, totalSeconds } from "./intervalSchedule";

describe("buildSchedule", () => {
  it("alternates work and rest, with no rest after the last move", () => {
    const s = buildSchedule(["Squats", "Planks"], 1, 30, 15);
    expect(s.map((x) => `${x.phase}:${x.move}`)).toEqual([
      "work:Squats",
      "rest:Planks",
      "work:Planks",
    ]);
    expect(totalSeconds(s)).toBe(75);
  });

  it("repeats the circuit for each round and rests across the round boundary", () => {
    const s = buildSchedule(["A", "B"], 2, 20, 10);
    expect(s.map((x) => `${x.phase}:${x.move}:${x.round}`)).toEqual([
      "work:A:1",
      "rest:B:1",
      "work:B:1",
      "rest:A:1",
      "work:A:2",
      "rest:B:2",
      "work:B:2",
    ]);
    expect(totalSeconds(s)).toBe(4 * 20 + 3 * 10);
  });

  it("skips rests when rest is 0", () => {
    const s = buildSchedule(["A", "B", "C"], 1, 40, 0);
    expect(s.every((x) => x.phase === "work")).toBe(true);
    expect(s).toHaveLength(3);
  });

  it("returns nothing for an empty circuit or invalid settings", () => {
    expect(buildSchedule([], 3, 30, 10)).toEqual([]);
    expect(buildSchedule(["A"], 0, 30, 10)).toEqual([]);
    expect(buildSchedule(["A"], 1, 0, 10)).toEqual([]);
  });
});

describe("clampInt and formatClock", () => {
  it("clamps and rounds", () => {
    expect(clampInt(3, 5, 600, 30)).toBe(5);
    expect(clampInt(999, 5, 600, 30)).toBe(600);
    expect(clampInt(12.6, 5, 600, 30)).toBe(13);
    expect(clampInt(Number.NaN, 5, 600, 30)).toBe(30);
  });

  it("formats m:ss", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(75)).toBe("1:15");
    expect(formatClock(600)).toBe("10:00");
  });
});
