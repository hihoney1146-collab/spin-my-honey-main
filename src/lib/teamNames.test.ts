import { describe, expect, it } from "vitest";
import { TEAM_NAME_ADJECTIVES, TEAM_NAME_COUNT, TEAM_NAME_NOUNS, randomTeamNames } from "./teamNames";
import { CFB, MLB, NBA, NFL, NHL, SOCCER } from "@/data/sportsLeagues";

function seq(values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe("team name word lists", () => {
  it("has 25 unique adjectives and 25 unique nouns, 625 names", () => {
    expect(new Set(TEAM_NAME_ADJECTIVES).size).toBe(25);
    expect(new Set(TEAM_NAME_NOUNS).size).toBe(25);
    expect(TEAM_NAME_COUNT).toBe(625);
  });

  it("never produces the nickname or name of a real team in the site's sports data", () => {
    const real = [NFL, NBA, MLB, NHL, CFB, SOCCER].flatMap((l) => l.teams.flatMap((t) => [t.name.toLowerCase(), t.short.toLowerCase()]));
    const clashes: string[] = [];
    for (const a of TEAM_NAME_ADJECTIVES)
      for (const n of TEAM_NAME_NOUNS) {
        const name = `${a} ${n}`.toLowerCase();
        if (real.some((r) => r === name || r.endsWith(` ${name}`))) clashes.push(name);
      }
    expect(clashes).toEqual([]);
  });
});

describe("randomTeamNames", () => {
  it("returns the requested number of different names", () => {
    for (const n of [1, 2, 5, 25, 26, 100, 625]) {
      const names = randomTeamNames(n);
      expect(names).toHaveLength(n);
      expect(new Set(names).size).toBe(n);
    }
  });

  it("uses a different adjective and noun for every team up to 25 teams", () => {
    const names = randomTeamNames(25);
    expect(new Set(names.map((x) => x.split(" ")[0])).size).toBe(25);
    expect(new Set(names.map((x) => x.split(" ")[1])).size).toBe(25);
  });

  it("falls back to Team N past 625 teams and returns [] for bad counts", () => {
    const names = randomTeamNames(627);
    expect(names[625]).toBe("Team 626");
    expect(names[626]).toBe("Team 627");
    expect(randomTeamNames(0)).toEqual([]);
    expect(randomTeamNames(2.5)).toEqual([]);
  });

  it("is deterministic with an injected random source", () => {
    const a = randomTeamNames(3, seq([1, 2, 3, 4, 5, 6, 7]));
    const b = randomTeamNames(3, seq([1, 2, 3, 4, 5, 6, 7]));
    expect(a).toEqual(b);
  });
});
