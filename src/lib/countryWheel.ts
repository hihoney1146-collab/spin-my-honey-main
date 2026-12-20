import { secureUint32, shuffle } from "@/lib/secureShuffle";
import { UN_MEMBERS, type UnMember, type UnRegion } from "@/data/unMemberRegions";

export const UN_REGIONS: readonly UnRegion[] = ["Africa", "Americas", "Asia", "Europe", "Oceania"];

/** The page's original 10 default labels (data/data.csv). */
export const STARTER_COUNTRIES = [
  "USA",
  "Japan",
  "Brazil",
  "France",
  "India",
  "Australia",
  "Egypt",
  "Canada",
  "Italy",
  "South Africa",
] as const;

const ALIASES: Record<string, string> = {
  usa: "United States",
  us: "United States",
  uk: "United Kingdom",
};

const BY_NAME = new Map(UN_MEMBERS.map((m) => [m.name.toLowerCase(), m]));
const BY_OFFICIAL = new Map(UN_MEMBERS.map((m) => [m.officialName.toLowerCase(), m]));

/** Look up a wheel label (display name, official M49 name or a short alias). */
export function findMember(label: string): UnMember | undefined {
  const k = label.trim().toLowerCase();
  const alias = ALIASES[k];
  return BY_NAME.get(alias ? alias.toLowerCase() : k) ?? BY_OFFICIAL.get(k);
}

export function membersIn(scope: UnRegion | "all"): UnMember[] {
  return scope === "all" ? [...UN_MEMBERS] : UN_MEMBERS.filter((m) => m.region === scope);
}

/**
 * A random set of `size` member names from the scope, without repeats, in
 * random order. `size` larger than the scope returns the whole scope.
 */
export function drawCountries(
  scope: UnRegion | "all",
  size: number,
  nextUint32: () => number = secureUint32,
): string[] {
  const pool = membersIn(scope).map((m) => m.name);
  const shuffled = shuffle(pool, nextUint32);
  return size >= pool.length ? shuffled : shuffled.slice(0, size);
}
