import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SpinWheel } from "@/components/SpinWheel";
import { Footprints, History, Volume2 } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";

const HANDS = ["Left Hand", "Right Hand"] as const;
const FEET = ["Left Foot", "Right Foot"] as const;
const COLORS = ["Red", "Yellow", "Blue", "Green"] as const;

const SWATCH: Record<(typeof COLORS)[number], string> = {
  Red: "#dc2626",
  Yellow: "#facc15",
  Blue: "#2563eb",
  Green: "#16a34a",
};

type LimbSet = "all" | "hands" | "feet";

const LIMB_SETS: { key: LimbSet; label: string }[] = [
  { key: "all", label: "All 4 limbs" },
  { key: "hands", label: "Hands only" },
  { key: "feet", label: "Feet only" },
];

function movesFor(set: LimbSet): string[] {
  const limbs = set === "hands" ? HANDS : set === "feet" ? FEET : [...HANDS, ...FEET];
  return limbs.flatMap((limb) => COLORS.map((color) => `${limb} ${color}`));
}

type Parsed = { limb: string; color: (typeof COLORS)[number] } | null;

function parseMove(text: string): Parsed {
  const m = text.match(/^(Left|Right) (Hand|Foot) (Red|Yellow|Blue|Green)$/i);
  if (!m) return null;
  const color = (m[3][0].toUpperCase() + m[3].slice(1).toLowerCase()) as (typeof COLORS)[number];
  return { limb: `${m[1][0].toUpperCase()}${m[1].slice(1).toLowerCase()} ${m[2].toLowerCase()}`, color };
}

function parsePlayers(raw: string): string[] {
  return raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 12);
}

type Call = { move: string; player?: string };

export function TwisterSpinnerWheel() {
  const [limbSet, setLimbSet] = useState<LimbSet>("all");
  const labels = useMemo(() => movesFor(limbSet), [limbSet]);
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();

  const [playersRaw, setPlayersRaw] = useState("");
  const players = useMemo(() => parsePlayers(playersRaw), [playersRaw]);
  const [turn, setTurn] = useState(0);
  const [calls, setCalls] = useState<Call[]>([]);

  // Speech support is only known in the browser; decide after mount so the
  // server HTML and the first client render match.
  const [canSpeak, setCanSpeak] = useState(false);
  const [readAloud, setReadAloud] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    setCanSpeak(true);
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      voiceRef.current =
        voices.find((v) => v.localService && v.lang.toLowerCase().startsWith("en")) ??
        voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
        null;
    };
    pickVoice();
    window.speechSynthesis.addEventListener?.("voiceschanged", pickVoice);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", pickVoice);
  }, []);

  useEffect(() => {
    setTurn(0);
  }, [players.length]);

  const current = calls[0];
  const currentParsed = current ? parseMove(current.move) : null;
  const nextPlayer = players.length > 0 ? players[turn % players.length] : undefined;

  const handleWinner = (move: string) => {
    const player = players.length > 0 ? players[turn % players.length] : undefined;
    setCalls((c) => [{ move, player }, ...c].slice(0, 50));
    if (players.length > 0) setTurn((t) => (t + 1) % players.length);
    if (readAloud && canSpeak) {
      const parsed = parseMove(move);
      const phrase = parsed ? `${parsed.limb}, ${parsed.color.toLowerCase()}` : move;
      const u = new SpeechSynthesisUtterance(player ? `${player}. ${phrase}` : phrase);
      if (voiceRef.current) u.voice = voiceRef.current;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);
    }
  };

  const chooseLimbSet = (set: LimbSet) => {
    setLimbSet(set);
  };

  return (
    <div className="space-y-4">
      <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Footprints className="h-5 w-5" />
          <span>Twister referee</span>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Limbs on the wheel</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Limbs on the wheel">
            {LIMB_SETS.map(({ key, label }) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={limbSet === key ? "default" : "outline"}
                aria-pressed={limbSet === key}
                onClick={() => chooseLimbSet(key)}
              >
                {label} ({movesFor(key).length})
              </Button>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Hands only and Feet only each put 8 moves on the wheel. Custom slice
            edits stick until you switch this setting.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="twister-players" className="text-sm font-medium">
            Players, in turn order (optional)
          </Label>
          <Textarea
            id="twister-players"
            value={playersRaw}
            onChange={(e) => setPlayersRaw(e.target.value)}
            placeholder={"One name per line, or separated by commas"}
            rows={2}
            className="max-w-md"
          />
          <p className="text-xs text-muted-foreground">
            {players.length > 0
              ? `${players.length} player${players.length === 1 ? "" : "s"}. Next to move: ${nextPlayer}. Each spin goes to the next name in the list.`
              : "Leave empty to just call moves. Up to 12 names."}
          </p>
        </div>

        {canSpeak ? (
          <div className="flex items-center gap-2">
            <Switch id="twister-speak" checked={readAloud} onCheckedChange={setReadAloud} />
            <Label htmlFor="twister-speak" className="cursor-pointer text-sm flex items-center gap-1">
              <Volume2 className="h-4 w-4" />
              Read each call aloud
            </Label>
          </div>
        ) : null}

        <div
          className="rounded-lg border border-border/70 p-4 flex items-center gap-4 min-h-[76px]"
          aria-live="polite"
          data-testid="twister-current-call"
        >
          {current ? (
            <>
              {currentParsed ? (
                <span
                  aria-hidden="true"
                  className="inline-block h-10 w-10 shrink-0 rounded-full border border-black/10"
                  style={{ backgroundColor: SWATCH[currentParsed.color] }}
                />
              ) : null}
              <div>
                {current.player ? (
                  <p className="text-sm text-muted-foreground">{current.player}</p>
                ) : null}
                <p className="text-2xl font-bold text-foreground">
                  {currentParsed ? `${currentParsed.limb} on ${currentParsed.color.toLowerCase()}` : current.move}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Spin the wheel. The call shows here in large text so players on the mat can read it.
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
              Calls so far
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={() => setCalls([])}>
              Clear log
            </Button>
          </div>
          <ol className="space-y-1 text-sm text-muted-foreground" data-testid="twister-call-log">
            {calls.map((c, i) => (
              <li key={`${c.move}-${calls.length - i}`}>
                <span className="font-medium text-foreground">{calls.length - i}.</span>{" "}
                {c.player ? `${c.player}: ` : ""}
                {c.move}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}
    </div>
  );
}
