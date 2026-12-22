/** How the Team Generator decides how many teams to make. */
export type TeamSplitMode = "teams" | "size";

/**
 * Number of teams for a roster of `people`.
 * - "teams": the number typed, at least 2 and at most one team per person.
 * - "size": enough teams that none is bigger than the size typed (ceil), still at least 2.
 * Returns 0 when there are fewer than 2 people (nothing to split).
 */
export function teamCountFor(mode: TeamSplitMode, people: number, value: number): number {
  if (people < 2) return 0;
  const v = Number.isFinite(value) ? Math.floor(value) : 0;
  if (mode === "teams") return Math.min(Math.max(2, v), people);
  const size = Math.max(1, v);
  return Math.min(Math.max(2, Math.ceil(people / size)), people);
}

/** Team sizes produced by round-robin dealing of `people` into `teams`, largest first. */
export function teamSizes(people: number, teams: number): number[] {
  if (teams < 1) return [];
  const base = Math.floor(people / teams);
  const extra = people % teams;
  return Array.from({ length: teams }, (_, i) => base + (i < extra ? 1 : 0));
}

/** Short human summary of the sizes, e.g. "4 teams: 3, 3, 2, 2". */
export function describeSplit(sizes: number[]): string {
  if (sizes.length === 0) return "";
  return `${sizes.length} teams: ${sizes.join(", ")}`;
}

/** Plain-text version of generated teams for the clipboard. Uses team names when given. */
export function formatTeamsForCopy(teams: string[][], names?: string[]): string {
  return teams
    .map((t, i) => `${names?.[i] ?? `Team ${i + 1}`} (${t.length}): ${t.join(", ")}`)
    .join("\n");
}
