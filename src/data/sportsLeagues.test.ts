import { describe, expect, it } from "vitest";
import { NBA, NFL, findTeam, teamsIn } from "./sportsLeagues";

describe("NFL teams", () => {
  it("has 32 teams, 16 per conference, 4 per division", () => {
    expect(NFL.teams).toHaveLength(32);
    expect(teamsIn(NFL, "AFC")).toHaveLength(16);
    expect(teamsIn(NFL, "NFC")).toHaveLength(16);
    for (const c of NFL.conferences) for (const d of c.divisions) expect(teamsIn(NFL, d), d).toHaveLength(4);
  });
});

describe("NBA teams", () => {
  it("has 30 teams, 15 per conference, 5 per division", () => {
    expect(NBA.teams).toHaveLength(30);
    expect(teamsIn(NBA, "East")).toHaveLength(15);
    expect(teamsIn(NBA, "West")).toHaveLength(15);
    for (const c of NBA.conferences) for (const d of c.divisions) expect(teamsIn(NBA, d), d).toHaveLength(5);
  });
});

describe("both leagues", () => {
  for (const league of [NFL, NBA]) {
    it(`${league.label}: full names and wheel labels are unique, labels fit a 20-character slice`, () => {
      expect(new Set(league.teams.map((x) => x.name)).size).toBe(league.teams.length);
      expect(new Set(league.teams.map((x) => x.short)).size).toBe(league.teams.length);
      for (const x of league.teams) {
        expect(x.short.length, x.short).toBeLessThanOrEqual(20);
        expect(x.name.endsWith(x.short), x.name).toBe(true);
      }
    });
    it(`${league.label}: every team's division belongs to its conference`, () => {
      for (const x of league.teams) {
        const conf = league.conferences.find((c) => c.id === x.conference);
        expect(conf?.divisions.includes(x.division), x.name).toBe(true);
      }
    });
  }

  it("finds a team by its wheel label", () => {
    expect(findTeam(NBA, "Timberwolves")?.name).toBe("Minnesota Timberwolves");
    expect(findTeam(NFL, "49ers")?.division).toBe("NFC West");
    expect(findTeam(NFL, "Nope")).toBeUndefined();
  });
});
