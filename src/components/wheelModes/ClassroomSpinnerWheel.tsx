import { useState, useEffect, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RandomStudentPickerWheel } from "./RandomStudentPickerWheel";
import { TeamGeneratorWheel } from "./TeamGeneratorWheel";
import { GraduationCap, Maximize2, Minimize2, Timer } from "lucide-react";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";

type ClassroomSpinnerWheelProps = {
  presetOptionLabels?: string[];
};

export function ClassroomSpinnerWheel({
  presetOptionLabels,
}: ClassroomSpinnerWheelProps) {
  const [fullscreen, setFullscreen] = useState(false);
  const [timerMinutes, setTimerMinutes] = useState(3);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [timerRunning, setTimerRunning] = useState(false);

  const totalMs = (timerMinutes * 60 + timerSeconds) * 1000;

  const startTimer = useCallback(() => {
    // Resume from where Pause left off; only reset to the configured duration when
    // starting fresh (remaining is null) or after the countdown already finished (0).
    setRemaining((prev) => (prev === null || prev <= 0 ? totalMs : prev));
    setTimerRunning(true);
  }, [totalMs]);

  const pauseTimer = () => setTimerRunning(false);

  const resetTimer = () => {
    setTimerRunning(false);
    setRemaining(null);
  };

  useEffect(() => {
    if (!timerRunning || remaining === null) return;
    if (remaining <= 0) {
      setTimerRunning(false);
      setRemaining(0);
      return;
    }
    const id = window.setInterval(() => {
      setRemaining((r) => (r !== null ? Math.max(0, r - 1000) : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, remaining]);

  const formatCountdown = (minutes: number, seconds: number) =>
    `${minutes}:${String(seconds).padStart(2, "0")}`;

  const display =
    remaining !== null
      ? formatCountdown(
          Math.floor(remaining / 60000),
          Math.floor((remaining % 60000) / 1000),
        )
      : formatCountdown(timerMinutes, timerSeconds);

  const shellClass = fullscreen
    ? "fixed inset-0 z-50 bg-background p-4 overflow-auto"
    : "space-y-4";
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className={shellClass}>
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <GraduationCap className="h-5 w-5" />
          <span>Teacher mode hub</span>
        </div>
        <Button
          variant={fullscreen ? "default" : "outline"}
          size="sm"
          onClick={() => setFullscreen((f) => !f)}
        >
          {fullscreen ? (
            <>
              <Minimize2 className="mr-2 h-4 w-4" />
              Exit fullscreen
            </>
          ) : (
            <>
              <Maximize2 className="mr-2 h-4 w-4" />
              Fullscreen classroom
            </>
          )}
        </Button>
      </Card>

      <Tabs defaultValue="students" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-lg" style={opaqueStyle}>
          <TabsTrigger value="students">Student picker</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="timer">Timer</TabsTrigger>
        </TabsList>

        <TabsContent value="students" className="mt-4">
          <RandomStudentPickerWheel presetOptionLabels={presetOptionLabels} />
        </TabsContent>

        <TabsContent value="teams" className="mt-4">
          <TeamGeneratorWheel />
        </TabsContent>

        <TabsContent value="timer" className="mt-4">
          <Card className="p-5 md:p-6 space-y-4" style={opaqueStyle}>
            <div className="flex items-center gap-2 text-primary font-semibold">
              <Timer className="h-5 w-5" />
              <span>Classroom countdown</span>
            </div>
            <p
              className="text-5xl md:text-6xl font-bold text-center text-primary tabular-nums py-4"
              aria-live="polite"
              aria-atomic="true"
              data-testid="classroom-timer-display"
            >
              {display}
            </p>
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="tm-min-slider">Minutes</Label>
                  <span
                    className="text-sm font-bold tabular-nums text-primary"
                    aria-hidden="true"
                  >
                    {timerMinutes}
                  </span>
                </div>
                <Slider
                  id="tm-min-slider"
                  min={0}
                  max={59}
                  step={1}
                  value={[timerMinutes]}
                  disabled={timerRunning}
                  onValueChange={(value) => setTimerMinutes(value[0] ?? 0)}
                  aria-valuetext={`${timerMinutes} minutes`}
                  aria-label="Timer minutes"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="tm-sec-slider">Seconds</Label>
                  <span
                    className="text-sm font-bold tabular-nums text-primary"
                    aria-hidden="true"
                  >
                    {timerSeconds}
                  </span>
                </div>
                <Slider
                  id="tm-sec-slider"
                  min={0}
                  max={59}
                  step={1}
                  value={[timerSeconds]}
                  disabled={timerRunning}
                  onValueChange={(value) => setTimerSeconds(value[0] ?? 0)}
                  aria-valuetext={`${timerSeconds} seconds`}
                  aria-label="Timer seconds"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {!timerRunning ? (
                <Button onClick={startTimer} size="lg" disabled={totalMs <= 0}>
                  Start timer
                </Button>
              ) : (
                <Button onClick={pauseTimer} variant="secondary" size="lg">
                  Pause
                </Button>
              )}
              <Button onClick={resetTimer} variant="outline" size="lg">
                Reset
              </Button>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
