import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Users, Shuffle, Copy, Tag } from "lucide-react";
import { toast } from "sonner";
import { SpinWheel } from "@/components/SpinWheel";
import { balancedTeams } from "@/lib/secureShuffle";
import {
  describeSplit,
  formatTeamsForCopy,
  teamCountFor,
  teamSizes,
  type TeamSplitMode,
} from "@/lib/teamSplit";
import {
  duplicateNotice,
  labelsToMultiline,
  parseEntryLines,
} from "@/lib/wheelEntryLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import { randomTeamNames } from "@/lib/teamNames";

const DEFAULT_NAMES =
  "Alex\nJordan\nSam\nTaylor\nCasey\nMorgan\nRiley\nQuinn";

function buildBalancedTeams(names: string[], teamCount: number): string[][] {
  // Fisher-Yates shuffle, then deal round-robin so team sizes differ by at most one.
  return balancedTeams(names, Math.min(Math.max(1, teamCount), names.length));
}

export function TeamGeneratorWheel() {
  const [namesText, setNamesText] = useState(DEFAULT_NAMES);
  const [mode, setMode] = useState<TeamSplitMode>("teams");
  // Keep what the user typed, so an emptied field can be retyped ("3", not "13").
  // The numbers used for splitting fall back to the same defaults as before.
  const [teamCountText, setTeamCountText] = useState("2");
  const [teamSizeText, setTeamSizeText] = useState("3");
  const teamCount = Number(teamCountText) || 2;
  const teamSize = Number(teamSizeText) || 1;
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [nameTeams, setNameTeams] = useState(false);
  const [teamNames, setTeamNames] = useState<string[] | null>(null);
  // Bumped on each Generate click so the results scroll into view even when the
  // teams array is replaced by one of the same size.
  const [generation, setGeneration] = useState(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (generation === 0) return;
    const el = resultsRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top >= 0 && rect.top < window.innerHeight - 120) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [generation]);

  const parsedNames = useMemo(() => parseEntryLines(namesText), [namesText]);
  const duplicateCount = useMemo(() => {
    const seen = new Set<string>();
    let dupes = 0;
    for (const name of parsedNames) {
      const key = name.toLowerCase();
      if (seen.has(key)) dupes++;
      else seen.add(key);
    }
    return dupes;
  }, [parsedNames]);

  const entryLabels = useMemo(() => {
    return parsedNames.length >= 2 ? parsedNames : parseEntryLines(DEFAULT_NAMES);
  }, [parsedNames]);

  const duplicateMessage = duplicateNotice("warn", 0, duplicateCount);

  const plannedTeams = teamCountFor(
    mode,
    parsedNames.length,
    mode === "teams" ? teamCount : teamSize,
  );
  const plannedSplit = describeSplit(teamSizes(parsedNames.length, plannedTeams));

  const generate = () => {
    const names = parsedNames;
    if (names.length < 2) {
      toast.error("Add at least two names to split into teams.");
      return;
    }
    const count = plannedTeams;
    setTeams(buildBalancedTeams(names, count));
    setTeamNames(nameTeams ? randomTeamNames(count) : null);
    setGeneration((g) => g + 1);
    toast.success(`Created ${count} balanced teams.`);
  };

  const copyTeams = async () => {
    if (!teams) return;
    try {
      await navigator.clipboard.writeText(formatTeamsForCopy(teams, teamNames ?? undefined));
      toast.success("Teams copied.");
    } catch {
      toast.error("Copy failed. Select the team cards and copy them by hand.");
    }
  };

  const toggleNames = (on: boolean) => {
    setNameTeams(on);
    setTeamNames(on && teams ? randomTeamNames(teams.length) : null);
  };

  const rerollNames = () => {
    if (teams) setTeamNames(randomTeamNames(teams.length));
  };

  const chooseMode = (next: TeamSplitMode) => {
    setMode(next);
    setTeams(null);
  };

  const handleLabelsChange = (labels: string[]) => {
    setNamesText(labelsToMultiline(labels));
    setTeams(null);
  };
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className="space-y-6">
      <Card className="p-5 md:p-6 space-y-4" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Users className="h-5 w-5" />
          <span>Balanced team generator</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Participants below feed both the spin wheel and team generation. Spin
          for a quick random pick, or generate balanced squads with the button.
        </p>
        <div className="grid gap-4 md:grid-cols-[1fr_190px]">
          <div className="space-y-2">
            <Label htmlFor="team-names">Participant names (one per line)</Label>
            <Textarea
              id="team-names"
              value={namesText}
              onChange={(e) => {
                setNamesText(e.target.value);
                setTeams(null);
              }}
              rows={8}
              placeholder="Paste roster, one name per line"
            />
            {duplicateMessage ? (
              <p className="text-xs text-muted-foreground">{duplicateMessage}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <div
              className="grid grid-cols-2 gap-1"
              role="group"
              aria-label="Split by"
            >
              <Button
                type="button"
                size="sm"
                variant={mode === "teams" ? "default" : "outline"}
                aria-pressed={mode === "teams"}
                onClick={() => chooseMode("teams")}
                className="h-auto min-h-9 whitespace-normal px-2"
              >
                Teams
              </Button>
              <Button
                type="button"
                size="sm"
                variant={mode === "size" ? "default" : "outline"}
                aria-pressed={mode === "size"}
                onClick={() => chooseMode("size")}
                className="h-auto min-h-9 whitespace-normal px-2"
              >
                Per team
              </Button>
            </div>
            {mode === "teams" ? (
              <>
                <Label htmlFor="team-count">Number of teams</Label>
                <Input
                  id="team-count"
                  type="number"
                  min={2}
                  max={20}
                  value={teamCountText}
                  onChange={(e) => {
                    setTeamCountText(e.target.value);
                    setTeams(null);
                  }}
                  onBlur={() => setTeamCountText(String(teamCount))}
                />
              </>
            ) : (
              <>
                <Label htmlFor="team-size">People per team</Label>
                <Input
                  id="team-size"
                  type="number"
                  min={1}
                  value={teamSizeText}
                  onChange={(e) => {
                    setTeamSizeText(e.target.value);
                    setTeams(null);
                  }}
                  onBlur={() => setTeamSizeText(String(teamSize))}
                />
              </>
            )}
            {plannedSplit ? (
              <p className="text-xs text-muted-foreground" aria-live="polite">
                {parsedNames.length} names, {plannedSplit}
              </p>
            ) : null}
            <div className="flex items-start gap-2 pt-1">
              <Switch id="team-random-names" checked={nameTeams} onCheckedChange={toggleNames} />
              <Label htmlFor="team-random-names" className="cursor-pointer text-sm leading-snug">
                Give teams random names
              </Label>
            </div>
            <Button onClick={generate} className="w-full mt-2" size="lg">
              <Shuffle className="mr-2 h-4 w-4" />
              Generate teams
            </Button>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">
          On the wheel now ({entryLabels.length})
        </p>
      </Card>

      {teams ? (
        <div ref={resultsRef} className="space-y-3 scroll-mt-24" aria-live="polite">
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={copyTeams}>
              <Copy className="mr-2 h-4 w-4" />
              Copy teams
            </Button>
            {teamNames ? (
              <Button type="button" variant="outline" onClick={rerollNames}>
                <Tag className="mr-2 h-4 w-4" />
                New names
              </Button>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teams.map((team, i) => (
              <Card key={i} className="p-4 border-primary/20" style={opaqueStyle}>
                <h3 className="font-bold text-lg mb-3 text-primary" data-testid="team-card-title">
                  {teamNames?.[i] ?? `Team ${i + 1}`} ({team.length})
                </h3>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  {team.map((name, j) => (
                    <li key={`${name}-${j}`}>{name}</li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      <SpinWheel
        entryLabels={entryLabels}
        onEntryLabelsChange={handleLabelsChange}
        hideBulkPaste
        entriesListDefaultExpanded
      />
    </div>
  );
}
