import { useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SpinWheel } from "@/components/SpinWheel";
import { History, MessageCircleQuestion } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import {
  DARE_PROMPTS,
  TRUTH_PROMPTS,
  createPromptBag,
  resolveSlice,
} from "@/lib/truthOrDare";

type WheelSet = "classic" | "simple";

const WHEEL_SETS: Record<WheelSet, { label: string; slices: string[] }> = {
  classic: {
    label: "Classic",
    slices: ["Truth", "Dare", "Truth", "Dare", "Double Dare", "Pass to Left", "Pass to Right", "Skip"],
  },
  simple: {
    label: "Truth or Dare only",
    slices: ["Truth", "Dare"],
  },
};

function parsePlayers(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
}

type Call = { slice: string; instruction: string; prompts: string[] };

export function TruthOrDareWheel() {
  const [wheelSet, setWheelSet] = useState<WheelSet>("classic");
  const labels = useMemo(() => WHEEL_SETS[wheelSet].slices, [wheelSet]);
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();

  const [playersRaw, setPlayersRaw] = useState("");
  const players = useMemo(() => parsePlayers(playersRaw), [playersRaw]);
  const [turn, setTurn] = useState(0);
  const [suggest, setSuggest] = useState(true);
  const [calls, setCalls] = useState<Call[]>([]);

  const truthBag = useRef(createPromptBag(TRUTH_PROMPTS));
  const dareBag = useRef(createPromptBag(DARE_PROMPTS));

  const safeTurn = players.length > 0 ? turn % players.length : 0;
  const upNext = players.length > 0 ? players[safeTurn] : undefined;

  const handleWinner = (slice: string) => {
    const r = resolveSlice(slice, players, safeTurn);
    let prompts: string[] = [];
    if (suggest) {
      if (r.kind === "truth") prompts = [truthBag.current.draw()];
      if (r.kind === "dare") prompts = [dareBag.current.draw()];
      if (r.kind === "double-dare") prompts = [dareBag.current.draw(), dareBag.current.draw()];
    }
    setCalls((c) => [{ slice, instruction: r.instruction, prompts }, ...c].slice(0, 50));
    if (players.length > 0) setTurn(r.nextTurn);
  };

  const current = calls[0];

  return (
    <div className="space-y-4">
      <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <MessageCircleQuestion className="h-5 w-5" />
          <span>Truth or dare game host</span>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Wheel</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Wheel">
            {(Object.keys(WHEEL_SETS) as WheelSet[]).map((key) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={wheelSet === key ? "default" : "outline"}
                aria-pressed={wheelSet === key}
                onClick={() => setWheelSet(key)}
              >
                {WHEEL_SETS[key].label} ({WHEEL_SETS[key].slices.length})
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Classic has 8 slices: Truth and Dare twice each, then Double Dare, Pass to
            Left, Pass to Right and Skip once each. Truth or Dare only is a straight
            50/50. Custom slice edits stick until you switch wheels.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="tod-players" className="text-sm font-medium">
            Players, clockwise (optional)
          </Label>
          <Textarea
            id="tod-players"
            value={playersRaw}
            onChange={(e) => {
              setPlayersRaw(e.target.value);
              setTurn(0);
            }}
            placeholder={"One name per line, or separated by commas"}
            rows={2}
            className="max-w-md"
          />
          <p className="text-xs text-muted-foreground">
            {players.length > 0
              ? `${players.length} player${players.length === 1 ? "" : "s"}. Spinning for: ${upNext}. The next name in the list sits on each player's left.`
              : "Leave empty to just spin. Add names and the page tracks whose turn it is, including after Pass and Skip. Up to 12."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Switch id="tod-suggest" checked={suggest} onCheckedChange={setSuggest} />
          <Label htmlFor="tod-suggest" className="cursor-pointer text-sm">
            Suggest a prompt (15 truths and 15 dares, mild enough for mixed ages)
          </Label>
        </div>

        <div
          className="rounded-lg border border-border/70 p-4 min-h-[76px] space-y-2"
          aria-live="polite"
          data-testid="tod-current-call"
        >
          {current ? (
            <>
              <p className="text-2xl font-bold text-foreground">{current.slice}</p>
              <p className="text-sm text-foreground">{current.instruction}</p>
              {current.prompts.map((p, i) => (
                <p key={`${p}-${i}`} className="text-base text-primary font-medium" data-testid="tod-prompt">
                  {p}
                </p>
              ))}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Spin the wheel. The result, who it is for and a suggested prompt show here.
            </p>
          )}
        </div>
      </Card>

      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        hideBulkPaste
        onWinnerSelected={handleWinner}
      />

      {calls.length > 0 ? (
        <Card className="p-4 md:p-5" style={opaqueStyle}>
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="font-bold flex items-center gap-2">
              <History className="h-4 w-4 text-primary" />
              Turns so far
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={() => setCalls([])}>
              Clear log
            </Button>
          </div>
          <ol className="space-y-1 text-sm text-muted-foreground" data-testid="tod-log">
            {calls.map((c, i) => (
              <li key={`${c.slice}-${calls.length - i}`}>
                <span className="font-medium text-foreground">{calls.length - i}.</span>{" "}
                {c.slice}: {c.instruction}
                {c.prompts.length > 0 ? ` (${c.prompts.join(" / ")})` : ""}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}
    </div>
  );
}
