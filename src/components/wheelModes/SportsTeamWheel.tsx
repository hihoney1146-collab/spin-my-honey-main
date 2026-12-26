import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SpinWheel } from "@/components/SpinWheel";
import { History, Trophy } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import {
  CFB,
  MLB,
  NBA,
  NFL,
  NHL,
  SOCCER,
  conferenceLabel,
  findTeam,
  teamsIn,
  type League,
  type TeamScope,
} from "@/data/sportsLeagues";

const MAX_PLAYERS = 12;

type Pick = { team: string; full?: string; where?: string; player?: string };

function parsePlayers(text: string): string[] {
  return text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, MAX_PLAYERS);
}

function SportsTeamWheel({ league }: { league: League }) {
  const unit = league.unit;
  const Units = unit === "club" ? "Clubs" : "Teams";
  const hasDivisions = league.conferences.some((c) => c.divisions.length > 0);
  const groupWord = league.id === "soccer" ? "league" : "conference";
  const details = hasDivisions ? ", conference and division" : ` and ${groupWord}`;

  const [scope, setScope] = useState<TeamScope>("all");
  const [labels, setLabels] = useState<string[]>(() => teamsIn(league, "all").map((x) => x.short));
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [playersText, setPlayersText] = useState("");
  const [picks, setPicks] = useState<Pick[]>([]);
  const players = useMemo(() => parsePlayers(playersText), [playersText]);

  const scopes = useMemo(() => {
    const out: { key: TeamScope; label: string }[] = [
      { key: "all", label: `All ${league.teams.length} ${unit}s` },
    ];
    for (const c of league.conferences) out.push({ key: c.id, label: `${c.label} (${teamsIn(league, c.id).length})` });
    for (const c of league.conferences)
      for (const d of c.divisions) out.push({ key: d, label: `${d} (${teamsIn(league, d).length})` });
    return out;
  }, [league, unit]);

  const chooseScope = (s: TeamScope) => {
    setScope(s);
    setLabels(teamsIn(league, s).map((x) => x.short));
  };

  const nextPlayer = players.length > 0 ? players[picks.length % players.length] : undefined;

  const handleWinner = (label: string) => {
    const tm = findTeam(league, label);
    const where = tm
      ? [conferenceLabel(league, tm.conference), tm.division].filter(Boolean).join(", ")
      : undefined;
    setPicks((p) => [{ team: label, full: tm?.name, where, player: players.length ? players[p.length % players.length] : undefined }, ...p].slice(0, 50));
  };

  const current = picks[0];

  return (
    <div className="space-y-4">
      <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Trophy className="h-5 w-5" />
          <span>
            {league.label} {unit} picker
          </span>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">{Units} on the wheel</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label={`${Units} on the wheel`}>
            {scopes.map(({ key, label }) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={scope === key ? "default" : "outline"}
                aria-pressed={scope === key}
                onClick={() => chooseScope(key)}
              >
                {label}
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Slices show {league.label} {league.labelKind} so every name fits a slice; the full name
            {hasDivisions ? ", conference and division appear" : ` and ${groupWord} appear`} below after
            each spin. Edits you make stay until you press another {league.label} button.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor={`${league.id}-players`} className="text-sm font-medium">
            Players (optional)
          </Label>
          <Textarea
            id={`${league.id}-players`}
            rows={2}
            placeholder="One name per line, or separated by commas"
            value={playersText}
            onChange={(e) => setPlayersText(e.target.value)}
          />
          <p className="text-xs text-muted-foreground">
            {players.length > 0
              ? `${players.length} player${players.length === 1 ? "" : "s"}. Next spin is for ${nextPlayer}.`
              : `Leave empty to just spin. Add up to ${MAX_PLAYERS} names and each spin hands a ${league.label} ${unit} to the next player.`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Switch id={`${league.id}-remove`} checked={removeAfterPick} onCheckedChange={setRemoveAfterPick} />
          <Label htmlFor={`${league.id}-remove`} className="cursor-pointer text-sm">
            Remove each {league.label} {unit} after it is picked
          </Label>
        </div>

        <div className="rounded-lg border border-border/70 p-4 min-h-[76px]" aria-live="polite" data-testid="team-current">
          {current ? (
            <>
              {current.player ? <p className="text-sm text-muted-foreground">{current.player} gets</p> : null}
              <p className="text-2xl font-bold text-foreground">{current.full ?? current.team}</p>
              <p className="text-sm text-muted-foreground">
                {current.where ?? `Not in the built-in list, so no ${groupWord} is shown.`}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Spin the wheel to see the full {league.label} {unit} name{details} here.
            </p>
          )}
        </div>
      </Card>

      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        autoRemoveWinner={removeAfterPick}
        onWinnerSelected={handleWinner}
      />

      {picks.length > 0 ? (
        <Card className="p-4 md:p-5" style={opaqueStyle}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-bold flex items-center gap-2">
              <History className="h-4 w-4 text-primary" />
              {Units} picked
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={() => setPicks([])}>
              Clear list
            </Button>
          </div>
          <ol className="space-y-1 text-sm text-muted-foreground" data-testid="team-log">
            {picks.map((p, i) => (
              <li key={`${p.team}-${picks.length - i}`}>
                <span className="font-medium text-foreground">{picks.length - i}.</span>{" "}
                {p.player ? `${p.player}: ` : ""}
                {p.full ?? p.team}
                {p.where ? ` (${p.where})` : ""}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}
    </div>
  );
}

export function NflTeamWheel() {
  return <SportsTeamWheel league={NFL} />;
}

export function NbaTeamWheel() {
  return <SportsTeamWheel league={NBA} />;
}

export function MlbTeamWheel() {
  return <SportsTeamWheel league={MLB} />;
}

export function NhlTeamWheel() {
  return <SportsTeamWheel league={NHL} />;
}

export function CollegeFootballTeamWheel() {
  return <SportsTeamWheel league={CFB} />;
}

export function SoccerTeamWheel() {
  return <SportsTeamWheel league={SOCCER} />;
}
