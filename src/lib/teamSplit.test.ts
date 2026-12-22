import { describe, expect, it } from "vitest";
import { describeSplit, formatTeamsForCopy, teamCountFor, teamSizes } from "./teamSplit";

describe("teamCountFor, number of teams mode", () => {
  it("uses the typed number within 2 and the roster size", () => {
    expect(teamCountFor("teams", 8, 3)).toBe(3);
    expect(teamCountFor("teams", 8, 1)).toBe(2);
    expect(teamCountFor("teams", 8, 0)).toBe(2);
    expect(teamCountFor("teams", 3, 10)).toBe(3);
    expect(teamCountFor("teams", 22, 22)).toBe(22);
  });
  it("returns 0 below two people", () => {
    expect(teamCountFor("teams", 1, 2)).toBe(0);
  });
});

describe("teamCountFor, people per team mode", () => {
  it("makes enough teams that none exceeds the size", () => {
    expect(teamCountFor("size", 10, 3)).toBe(4);
    expect(teamCountFor("size", 12, 3)).toBe(4);
    expect(teamCountFor("size", 24, 6)).toBe(4);
    expect(teamCountFor("size", 7, 2)).toBe(4);
  });
  it("still makes at least 2 teams when the size covers everyone", () => {
    expect(teamCountFor("size", 5, 5)).toBe(2);
    expect(teamCountFor("size", 5, 9)).toBe(2);
  });
  it("treats 0 or 1 as one person per team", () => {
    expect(teamCountFor("size", 6, 1)).toBe(6);
    expect(teamCountFor("size", 6, 0)).toBe(6);
  });
});

describe("teamSizes", () => {
  it("matches round-robin dealing", () => {
    expect(teamSizes(10, 4)).toEqual([3, 3, 2, 2]);
    expect(teamSizes(7, 3)).toEqual([3, 2, 2]);
    expect(teamSizes(8, 2)).toEqual([4, 4]);
    expect(teamSizes(5, 2)).toEqual([3, 2]);
  });
  it("never exceeds the requested size in people per team mode", () => {
    for (let n = 2; n <= 40; n++) for (let s = 1; s <= 12; s++) {
      const k = teamCountFor("size", n, s);
      const sizes = teamSizes(n, k);
      expect(sizes.reduce((a, b) => a + b, 0)).toBe(n);
      expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
      if (n > s) expect(Math.max(...sizes)).toBeLessThanOrEqual(s);
    }
  });
});

describe("text helpers", () => {
  it("describes the split", () => {
    expect(describeSplit([3, 3, 2, 2])).toBe("4 teams: 3, 3, 2, 2");
    expect(describeSplit([])).toBe("");
  });
  it("formats teams for the clipboard", () => {
    expect(formatTeamsForCopy([["Alex", "Sam"], ["Jordan"]])).toBe("Team 1 (2): Alex, Sam\nTeam 2 (1): Jordan");
    expect(formatTeamsForCopy([["Alex", "Sam"], ["Jordan"]], ["Cosmic Otters", "Brave Owls"])).toBe(
      "Cosmic Otters (2): Alex, Sam\nBrave Owls (1): Jordan",
    );
  });
});
