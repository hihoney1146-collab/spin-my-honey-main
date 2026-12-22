/**
 * NFL and NBA teams with conference and division.
 *
 * Sources, read on 22 December 2026:
 * - NFL: nfl.com/teams (32 teams, AFC and NFC) and nfl.com/standings/division/2025/REG (divisions).
 * - NBA: nba.com/teams (30 teams in six divisions). Eastern Conference = Atlantic, Central and
 *   Southeast; Western Conference = Northwest, Pacific and Southwest (alignment since 2004-05).
 *   In March 2026 the NBA board voted only to explore expansion to Las Vegas and Seattle, so the
 *   league still has 30 teams.
 *
 * `short` is the label on the wheel: wheel slices hold at most 20 characters, and several full
 * names are longer ("Minnesota Timberwolves" has 22). Every short name is unique in its league.
 */
export type SportsTeam = {
  name: string;
  short: string;
  conference: string;
  division: string;
};

export type League = {
  id: "nfl" | "nba";
  label: string;
  conferences: { id: string; label: string; divisions: string[] }[];
  teams: SportsTeam[];
};

const t = (name: string, short: string, conference: string, division: string): SportsTeam => ({
  name,
  short,
  conference,
  division,
});

export const NFL: League = {
  id: "nfl",
  label: "NFL",
  conferences: [
    { id: "AFC", label: "AFC", divisions: ["AFC East", "AFC North", "AFC South", "AFC West"] },
    { id: "NFC", label: "NFC", divisions: ["NFC East", "NFC North", "NFC South", "NFC West"] },
  ],
  teams: [
    t("Buffalo Bills", "Bills", "AFC", "AFC East"),
    t("Miami Dolphins", "Dolphins", "AFC", "AFC East"),
    t("New England Patriots", "Patriots", "AFC", "AFC East"),
    t("New York Jets", "Jets", "AFC", "AFC East"),
    t("Baltimore Ravens", "Ravens", "AFC", "AFC North"),
    t("Cincinnati Bengals", "Bengals", "AFC", "AFC North"),
    t("Cleveland Browns", "Browns", "AFC", "AFC North"),
    t("Pittsburgh Steelers", "Steelers", "AFC", "AFC North"),
    t("Houston Texans", "Texans", "AFC", "AFC South"),
    t("Indianapolis Colts", "Colts", "AFC", "AFC South"),
    t("Jacksonville Jaguars", "Jaguars", "AFC", "AFC South"),
    t("Tennessee Titans", "Titans", "AFC", "AFC South"),
    t("Denver Broncos", "Broncos", "AFC", "AFC West"),
    t("Kansas City Chiefs", "Chiefs", "AFC", "AFC West"),
    t("Las Vegas Raiders", "Raiders", "AFC", "AFC West"),
    t("Los Angeles Chargers", "Chargers", "AFC", "AFC West"),
    t("Dallas Cowboys", "Cowboys", "NFC", "NFC East"),
    t("New York Giants", "Giants", "NFC", "NFC East"),
    t("Philadelphia Eagles", "Eagles", "NFC", "NFC East"),
    t("Washington Commanders", "Commanders", "NFC", "NFC East"),
    t("Chicago Bears", "Bears", "NFC", "NFC North"),
    t("Detroit Lions", "Lions", "NFC", "NFC North"),
    t("Green Bay Packers", "Packers", "NFC", "NFC North"),
    t("Minnesota Vikings", "Vikings", "NFC", "NFC North"),
    t("Atlanta Falcons", "Falcons", "NFC", "NFC South"),
    t("Carolina Panthers", "Panthers", "NFC", "NFC South"),
    t("New Orleans Saints", "Saints", "NFC", "NFC South"),
    t("Tampa Bay Buccaneers", "Buccaneers", "NFC", "NFC South"),
    t("Arizona Cardinals", "Cardinals", "NFC", "NFC West"),
    t("Los Angeles Rams", "Rams", "NFC", "NFC West"),
    t("San Francisco 49ers", "49ers", "NFC", "NFC West"),
    t("Seattle Seahawks", "Seahawks", "NFC", "NFC West"),
  ],
};

export const NBA: League = {
  id: "nba",
  label: "NBA",
  conferences: [
    { id: "East", label: "Eastern Conference", divisions: ["Atlantic", "Central", "Southeast"] },
    { id: "West", label: "Western Conference", divisions: ["Northwest", "Pacific", "Southwest"] },
  ],
  teams: [
    t("Boston Celtics", "Celtics", "East", "Atlantic"),
    t("Brooklyn Nets", "Nets", "East", "Atlantic"),
    t("New York Knicks", "Knicks", "East", "Atlantic"),
    t("Philadelphia 76ers", "76ers", "East", "Atlantic"),
    t("Toronto Raptors", "Raptors", "East", "Atlantic"),
    t("Chicago Bulls", "Bulls", "East", "Central"),
    t("Cleveland Cavaliers", "Cavaliers", "East", "Central"),
    t("Detroit Pistons", "Pistons", "East", "Central"),
    t("Indiana Pacers", "Pacers", "East", "Central"),
    t("Milwaukee Bucks", "Bucks", "East", "Central"),
    t("Atlanta Hawks", "Hawks", "East", "Southeast"),
    t("Charlotte Hornets", "Hornets", "East", "Southeast"),
    t("Miami Heat", "Heat", "East", "Southeast"),
    t("Orlando Magic", "Magic", "East", "Southeast"),
    t("Washington Wizards", "Wizards", "East", "Southeast"),
    t("Denver Nuggets", "Nuggets", "West", "Northwest"),
    t("Minnesota Timberwolves", "Timberwolves", "West", "Northwest"),
    t("Oklahoma City Thunder", "Thunder", "West", "Northwest"),
    t("Portland Trail Blazers", "Trail Blazers", "West", "Northwest"),
    t("Utah Jazz", "Jazz", "West", "Northwest"),
    t("Golden State Warriors", "Warriors", "West", "Pacific"),
    t("LA Clippers", "Clippers", "West", "Pacific"),
    t("Los Angeles Lakers", "Lakers", "West", "Pacific"),
    t("Phoenix Suns", "Suns", "West", "Pacific"),
    t("Sacramento Kings", "Kings", "West", "Pacific"),
    t("Dallas Mavericks", "Mavericks", "West", "Southwest"),
    t("Houston Rockets", "Rockets", "West", "Southwest"),
    t("Memphis Grizzlies", "Grizzlies", "West", "Southwest"),
    t("New Orleans Pelicans", "Pelicans", "West", "Southwest"),
    t("San Antonio Spurs", "Spurs", "West", "Southwest"),
  ],
};

/** "all", a conference id, or a division name. */
export type TeamScope = string;

export function teamsIn(league: League, scope: TeamScope): SportsTeam[] {
  if (scope === "all") return league.teams.slice();
  return league.teams.filter((tm) => tm.conference === scope || tm.division === scope);
}

export function findTeam(league: League, short: string): SportsTeam | undefined {
  return league.teams.find((tm) => tm.short === short);
}

export function conferenceLabel(league: League, conference: string): string {
  return league.conferences.find((c) => c.id === conference)?.label ?? conference;
}
