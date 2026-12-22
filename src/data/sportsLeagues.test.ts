import { describe, expect, it } from "vitest";
import { CFB, MLB, NBA, NFL, NHL, SOCCER, findTeam, teamsIn } from "./sportsLeagues";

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

describe("MLB teams", () => {
  it("has 30 teams, 15 per league, 5 per division", () => {
    expect(MLB.teams).toHaveLength(30);
    expect(teamsIn(MLB, "AL")).toHaveLength(15);
    expect(teamsIn(MLB, "NL")).toHaveLength(15);
    for (const c of MLB.conferences) for (const d of c.divisions) expect(teamsIn(MLB, d), d).toHaveLength(5);
  });
});

describe("NHL teams", () => {
  it("has 32 teams, 16 per conference, 8 per division", () => {
    expect(NHL.teams).toHaveLength(32);
    expect(teamsIn(NHL, "East")).toHaveLength(16);
    expect(teamsIn(NHL, "West")).toHaveLength(16);
    for (const c of NHL.conferences) for (const d of c.divisions) expect(teamsIn(NHL, d), d).toHaveLength(8);
  });
});

describe("college football (FBS, 2026)", () => {
  it("has 138 teams with the 2026 conference counts", () => {
    expect(CFB.teams).toHaveLength(138);
    const expected: Record<string, number> = {
      SEC: 16, "Big Ten": 18, ACC: 17, "Big 12": 16, American: 14, CUSA: 10, MAC: 13,
      "Mountain West": 10, "Pac-12": 8, "Sun Belt": 14, Independent: 2,
    };
    for (const [conf, n] of Object.entries(expected)) expect(teamsIn(CFB, conf), conf).toHaveLength(n);
    expect(CFB.conferences.map((c) => c.id).sort()).toEqual(Object.keys(expected).sort());
  });
  it("has no empty-scope match (empty division never selects teams)", () => {
    expect(teamsIn(CFB, "")).toHaveLength(0);
  });
});

describe("soccer (top five European leagues, 2026-27)", () => {
  it("has 96 clubs with the right count per league", () => {
    expect(SOCCER.teams).toHaveLength(96);
    const expected: Record<string, number> = { "Premier League": 20, "La Liga": 20, Bundesliga: 18, "Serie A": 20, "Ligue 1": 18 };
    for (const [lg, n] of Object.entries(expected)) expect(teamsIn(SOCCER, lg), lg).toHaveLength(n);
  });
});

describe("every league", () => {
  for (const league of [NFL, NBA, MLB, NHL, CFB, SOCCER]) {
    it(`${league.id}: full names and wheel labels are unique, labels fit a 20-character slice`, () => {
      expect(new Set(league.teams.map((x) => x.name)).size).toBe(league.teams.length);
      expect(new Set(league.teams.map((x) => x.short)).size).toBe(league.teams.length);
      for (const x of league.teams) expect(x.short.length, x.short).toBeLessThanOrEqual(20);
    });
    it(`${league.id}: every team's conference exists, and its division belongs to it`, () => {
      for (const x of league.teams) {
        const conf = league.conferences.find((c) => c.id === x.conference);
        expect(conf, x.name).toBeDefined();
        if (x.division) expect(conf!.divisions.includes(x.division), x.name).toBe(true);
      }
    });
  }

  it("pro leagues: the wheel label is the end of the full name", () => {
    for (const league of [NFL, NBA, MLB, NHL]) for (const x of league.teams) expect(x.name.endsWith(x.short), x.name).toBe(true);
  });

  it("college: the full name starts with the school shown on the wheel", () => {
    for (const x of CFB.teams) expect(x.name.startsWith(x.short + " "), x.name).toBe(true);
  });

  it("finds a team by its wheel label", () => {
    expect(findTeam(NBA, "Timberwolves")?.name).toBe("Minnesota Timberwolves");
    expect(findTeam(NFL, "49ers")?.division).toBe("NFC West");
    expect(findTeam(NHL, "Mammoth")?.name).toBe("Utah Mammoth");
    expect(findTeam(MLB, "Athletics")?.division).toBe("AL West");
    expect(findTeam(CFB, "Boise State")?.conference).toBe("Pac-12");
    expect(findTeam(SOCCER, "Bayern Munich")?.conference).toBe("Bundesliga");
    expect(findTeam(NFL, "Nope")).toBeUndefined();
  });
});
