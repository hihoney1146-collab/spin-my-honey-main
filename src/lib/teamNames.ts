/**
 * Random team names for the Team Generator: an adjective plus a plural noun, such as "Cosmic Otters".
 * 25 adjectives x 25 nouns = 625 names. Written for this site; a unit test checks that none of them
 * matches the nickname of a real team in src/data/sportsLeagues.ts.
 */
import { secureUint32, shuffle } from "./secureShuffle";

export const TEAM_NAME_ADJECTIVES = [
  "Swift", "Mighty", "Clever", "Brave", "Lucky",
  "Cosmic", "Electric", "Turbo", "Fearless", "Jolly",
  "Sneaky", "Rapid", "Bold", "Daring", "Zesty",
  "Stellar", "Wild", "Sunny", "Fuzzy", "Silent",
  "Thunder", "Neon", "Galactic", "Speedy", "Golden",
] as const;

export const TEAM_NAME_NOUNS = [
  "Owls", "Otters", "Comets", "Foxes", "Pandas",
  "Llamas", "Penguins", "Dragons", "Tigers", "Wolves",
  "Hawks", "Rhinos", "Koalas", "Squirrels", "Meteors",
  "Ninjas", "Turtles", "Lynx", "Jaguars", "Sparks",
  "Waves", "Bumblebees", "Yetis", "Narwhals", "Falcons",
] as const;

export const TEAM_NAME_COUNT = TEAM_NAME_ADJECTIVES.length * TEAM_NAME_NOUNS.length;

/**
 * `count` different team names. Up to 25 teams, every name uses a different adjective and a
 * different noun; beyond that, names are drawn from all 625 combinations without repeats.
 * Past 625 teams the extra teams fall back to "Team N".
 */
export function randomTeamNames(count: number, nextUint32: () => number = secureUint32): string[] {
  if (!Number.isInteger(count) || count < 1) return [];
  if (count <= Math.min(TEAM_NAME_ADJECTIVES.length, TEAM_NAME_NOUNS.length)) {
    const adj = shuffle(TEAM_NAME_ADJECTIVES, nextUint32);
    const noun = shuffle(TEAM_NAME_NOUNS, nextUint32);
    return Array.from({ length: count }, (_, i) => `${adj[i]} ${noun[i]}`);
  }
  const all: string[] = [];
  for (const a of TEAM_NAME_ADJECTIVES) for (const n of TEAM_NAME_NOUNS) all.push(`${a} ${n}`);
  const picked = shuffle(all, nextUint32).slice(0, count);
  for (let i = picked.length; i < count; i++) picked.push(`Team ${i + 1}`);
  return picked;
}
