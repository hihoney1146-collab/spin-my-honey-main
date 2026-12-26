import { useEffect, useMemo, useRef, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { SpinWheel } from "@/components/SpinWheel";
import { Dumbbell, Pause, Play, RotateCcw, X } from "lucide-react";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import {
  ROUNDS_MAX,
  ROUNDS_MIN,
  SECONDS_MAX,
  SECONDS_MIN,
  buildSchedule,
  clampInt,
  formatClock,
  totalSeconds,
  type Segment,
} from "@/lib/intervalSchedule";

type ExercisePickerWheelProps = {
  presetOptionLabels?: string[];
  compactEmbed?: boolean;
};

const CIRCUIT_MAX = 12;

type Status = "idle" | "running" | "paused" | "done";

export function ExercisePickerWheel({ presetOptionLabels, compactEmbed = false }: ExercisePickerWheelProps) {
  const opaqueStyle = useStreamerOpaqueStyle();

  const [circuit, setCircuit] = useState<string[]>([]);
  const [noRepeats, setNoRepeats] = useState(true);
  const [notice, setNotice] = useState("");

  const [workRaw, setWorkRaw] = useState("30");
  const [restRaw, setRestRaw] = useState("15");
  const [roundsRaw, setRoundsRaw] = useState("2");
  const [beep, setBeep] = useState(false);

  const work = clampInt(Number(workRaw), SECONDS_MIN, SECONDS_MAX, 30);
  const rest = restRaw.trim() === "0" ? 0 : clampInt(Number(restRaw), SECONDS_MIN, SECONDS_MAX, 15);
  const rounds = clampInt(Number(roundsRaw), ROUNDS_MIN, ROUNDS_MAX, 2);
  const preview = useMemo(() => buildSchedule(circuit, rounds, work, rest), [circuit, rounds, work, rest]);

  const [status, setStatus] = useState<Status>("idle");
  const [schedule, setSchedule] = useState<Segment[]>([]);
  const [seg, setSeg] = useState(0);
  const [endsAt, setEndsAt] = useState(0);
  const [pausedLeftMs, setPausedLeftMs] = useState(0);
  const [now, setNow] = useState(0);
  const audioRef = useRef<AudioContext | null>(null);

  const playBeep = () => {
    const ctx = audioRef.current;
    if (!beep || !ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.15;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.18);
  };

  useEffect(() => {
    if (status !== "running") return;
    const id = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(id);
  }, [status]);

  useEffect(() => {
    if (status !== "running" || now < endsAt) return;
    // Advance as many segments as have elapsed (handles a backgrounded tab).
    let i = seg;
    let end = endsAt;
    while (i < schedule.length && now >= end) {
      i += 1;
      if (i < schedule.length) end += schedule[i].seconds * 1000;
    }
    playBeep();
    if (i >= schedule.length) {
      setStatus("done");
      setSeg(schedule.length - 1);
    } else {
      setSeg(i);
      setEndsAt(end);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, status, endsAt, seg, schedule]);

  const handleWinner = (move: string) => {
    setNotice("");
    if (circuit.length >= CIRCUIT_MAX) {
      setNotice(`The circuit holds up to ${CIRCUIT_MAX} moves. Remove one to add ${move}.`);
      return;
    }
    if (noRepeats && circuit.includes(move)) {
      setNotice(`${move} is already in the circuit. Spin again.`);
      return;
    }
    setCircuit((c) => [...c, move]);
  };

  const start = () => {
    if (preview.length === 0) return;
    if (beep && !audioRef.current && typeof window !== "undefined") {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioRef.current = new Ctx();
    }
    const t = Date.now();
    setSchedule(preview);
    setSeg(0);
    setEndsAt(t + preview[0].seconds * 1000);
    setNow(t);
    setStatus("running");
  };

  const pause = () => {
    setPausedLeftMs(Math.max(0, endsAt - Date.now()));
    setStatus("paused");
  };

  const resume = () => {
    const t = Date.now();
    setEndsAt(t + pausedLeftMs);
    setNow(t);
    setStatus("running");
  };

  const reset = () => {
    setStatus("idle");
    setSchedule([]);
    setSeg(0);
  };

  const active = status === "running" || status === "paused";
  const current = active || status === "done" ? schedule[seg] : undefined;
  const leftMs = status === "paused" ? pausedLeftMs : Math.max(0, endsAt - now);
  const nextWork = active ? schedule.slice(seg + 1).find((s) => s.phase === "work") : undefined;

  return (
    <div className="space-y-4">
      <SpinWheel
        key="exercise-picker-wheel"
        presetOptionLabels={presetOptionLabels}
        shareEnabled={!compactEmbed}
        streamerToggle={!compactEmbed}
        compactEmbed={compactEmbed}
        onWinnerSelected={handleWinner}
      />

      {compactEmbed ? null : (
        <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Dumbbell className="h-5 w-5" />
            <span>Circuit builder and interval timer</span>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Each spin adds the move it lands on to your circuit, in order. Up to {CIRCUIT_MAX} moves.
            </p>
            <div className="flex items-center gap-2">
              <Switch id="ex-norepeat" checked={noRepeats} onCheckedChange={setNoRepeats} />
              <Label htmlFor="ex-norepeat" className="cursor-pointer text-sm">
                Skip moves already in the circuit
              </Label>
            </div>
            {notice ? (
              <p className="text-sm text-foreground" role="status" data-testid="ex-notice">
                {notice}
              </p>
            ) : null}
            {circuit.length > 0 ? (
              <ol className="space-y-1" data-testid="ex-circuit">
                {circuit.map((m, i) => (
                  <li key={`${m}-${i}`} className="flex items-center justify-between gap-2 text-sm">
                    <span>
                      <span className="font-medium">{i + 1}.</span> {m}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={active}
                      aria-label={`Remove ${m} from the circuit`}
                      onClick={() => setCircuit((c) => c.filter((_, j) => j !== i))}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">No moves yet. Spin the wheel to add the first one.</p>
            )}
            {circuit.length > 0 ? (
              <Button type="button" variant="outline" size="sm" disabled={active} onClick={() => setCircuit([])}>
                Clear circuit
              </Button>
            ) : null}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md">
            <div className="space-y-1">
              <Label htmlFor="ex-work" className="text-xs">Work (seconds)</Label>
              <Input id="ex-work" type="number" inputMode="numeric" min={SECONDS_MIN} max={SECONDS_MAX}
                value={workRaw} disabled={active} onChange={(e) => setWorkRaw(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ex-rest" className="text-xs">Rest (seconds)</Label>
              <Input id="ex-rest" type="number" inputMode="numeric" min={0} max={SECONDS_MAX}
                value={restRaw} disabled={active} onChange={(e) => setRestRaw(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ex-rounds" className="text-xs">Rounds</Label>
              <Input id="ex-rounds" type="number" inputMode="numeric" min={ROUNDS_MIN} max={ROUNDS_MAX}
                value={roundsRaw} disabled={active} onChange={(e) => setRoundsRaw(e.target.value)} />
            </div>
          </div>
          <p className="text-xs text-muted-foreground" data-testid="ex-summary">
            {preview.length > 0
              ? `${circuit.length} move${circuit.length === 1 ? "" : "s"} x ${rounds} round${rounds === 1 ? "" : "s"}, ${work}s work, ${rest}s rest: ${formatClock(totalSeconds(preview))} in total.`
              : `Work ${SECONDS_MIN} to ${SECONDS_MAX} seconds, rest 0 or ${SECONDS_MIN} to ${SECONDS_MAX}, ${ROUNDS_MIN} to ${ROUNDS_MAX} rounds. Pick times that suit you.`}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {status === "running" ? (
              <Button type="button" onClick={pause}>
                <Pause className="mr-2 h-4 w-4" /> Pause
              </Button>
            ) : status === "paused" ? (
              <Button type="button" onClick={resume}>
                <Play className="mr-2 h-4 w-4" /> Resume
              </Button>
            ) : (
              <Button type="button" onClick={start} disabled={preview.length === 0}>
                <Play className="mr-2 h-4 w-4" /> Start timer
              </Button>
            )}
            <Button type="button" variant="outline" onClick={reset} disabled={status === "idle"}>
              <RotateCcw className="mr-2 h-4 w-4" /> Reset timer
            </Button>
            <div className="flex items-center gap-2">
              <Switch id="ex-beep" checked={beep} onCheckedChange={setBeep} disabled={active} />
              <Label htmlFor="ex-beep" className="cursor-pointer text-sm">Beep at each change</Label>
            </div>
          </div>

          <div className="rounded-lg border border-border/70 p-4 min-h-[88px]" aria-live="polite" data-testid="ex-timer">
            {status === "done" ? (
              <p className="text-2xl font-bold">Done. {formatClock(totalSeconds(schedule))} completed.</p>
            ) : current ? (
              <>
                <p className="text-sm text-muted-foreground">
                  Round {current.round} of {schedule[schedule.length - 1].round}
                  {status === "paused" ? ", paused" : ""}
                </p>
                <p className="text-2xl font-bold" data-testid="ex-phase">
                  {current.phase === "work" ? current.move : `Rest. Next: ${current.move}`}
                </p>
                <p className="text-4xl font-bold tabular-nums" data-testid="ex-clock">
                  {formatClock(Math.ceil(leftMs / 1000))}
                </p>
                {current.phase === "work" && nextWork ? (
                  <p className="text-sm text-muted-foreground">Then: {nextWork.move}</p>
                ) : null}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Build a circuit, set your times, then press Start timer.
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
