import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpinWheel } from "@/components/SpinWheel";
import { Heart } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import {
  AREA_IDEAS,
  QUICK_FILTERS,
  SELF_CARE_AREAS,
  isSelfCareArea,
  selfCareWheelLabels,
  type QuickFilter,
  type SelfCareArea,
  type SelfCareView,
} from "@/lib/selfCareAreas";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";

type SelfCareWheelProps = {
  presetOptionLabels?: string[];
};

const QUICK_LABELS: Record<QuickFilter, string> = {
  "5-min": "5 minutes",
  "no-spend": "No spend",
  evening: "Evening",
  movement: "Movement",
};

export function SelfCareWheel({ presetOptionLabels: _presetOptionLabels }: SelfCareWheelProps) {
  const [view, setView] = useState<SelfCareView>({ mode: "areas", focus: null });
  const [landedArea, setLandedArea] = useState<SelfCareArea | null>(null);
  const labels = useMemo(() => selfCareWheelLabels(view), [view]);
  const wheelSync = useControlledWheelLabels(labels);

  const goTo = (next: SelfCareView) => {
    setView(next);
    setLandedArea(null);
    wheelSync.resetOverride();
  };

  const onWinner = (name: string) => {
    if (view.mode === "areas" && view.focus === null && isSelfCareArea(name)) setLandedArea(name);
  };
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className="space-y-4">
      <Card className="p-4 md:p-5 space-y-4" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Heart className="h-5 w-5" />
          <span>Choose a wheel</span>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Which self-care wheel">
          <Button
            type="button"
            size="sm"
            variant={view.mode === "areas" ? "default" : "outline"}
            aria-pressed={view.mode === "areas"}
            onClick={() => goTo({ mode: "areas", focus: null })}
          >
            Six areas
          </Button>
          <Button
            type="button"
            size="sm"
            variant={view.mode === "quick" ? "default" : "outline"}
            aria-pressed={view.mode === "quick"}
            onClick={() => goTo({ mode: "quick", filter: "5-min" })}
          >
            Quick breaks
          </Button>
        </div>

        {view.mode === "quick" ? (
          <>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Self-care filter">
              {(Object.keys(QUICK_FILTERS) as QuickFilter[]).map((key) => (
                <Button
                  key={key}
                  type="button"
                  size="sm"
                  variant={view.filter === key ? "default" : "outline"}
                  aria-pressed={view.filter === key}
                  onClick={() => goTo({ mode: "quick", filter: key })}
                >
                  {QUICK_LABELS[key]}
                </Button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Each filter loads 6 prompts. Edits to the list stay until you pick a filter again.
            </p>
          </>
        ) : view.focus ? (
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">
              Spinning ideas for <span className="font-semibold">{view.focus}</span>.
            </p>
            <Button type="button" size="sm" variant="outline" onClick={() => goTo({ mode: "areas", focus: null })}>
              Back to six areas
            </Button>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            The wheel holds the six areas of self-care. Spin to pick an area, or read the areas below and
            choose the one that needs attention, then spin its ideas.
          </p>
        )}

        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          On the wheel now ({wheelSync.entryLabels.length})
        </p>
        <ul className="text-sm text-foreground grid sm:grid-cols-2 gap-1">
          {wheelSync.entryLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </Card>

      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        onWinnerSelected={onWinner}
        hideBulkPaste
        entriesListDefaultExpanded
      />

      {view.mode === "areas" && view.focus === null ? (
        <Card className="p-4 md:p-5 space-y-3" style={opaqueStyle}>
          <h3 className="font-bold">The six areas and ideas for each</h3>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {landedArea
              ? `The wheel landed on ${landedArea}. Its ideas are highlighted below.`
              : "Each area has 4 ideas. Spin ideas in an area to let the wheel choose one."}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {SELF_CARE_AREAS.map((area) => (
              <section
                key={area}
                aria-label={`${area} self-care ideas`}
                className={`rounded-lg border p-3 ${landedArea === area ? "border-primary bg-primary/5" : "border-border"}`}
              >
                <h4 className="font-semibold text-sm mb-1">{area}</h4>
                <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-0.5 mb-2">
                  {AREA_IDEAS[area].map((idea) => (
                    <li key={idea}>{idea}</li>
                  ))}
                </ul>
                <Button
                  type="button"
                  size="sm"
                  variant={landedArea === area ? "default" : "outline"}
                  className="h-auto min-h-9 whitespace-normal text-left"
                  onClick={() => goTo({ mode: "areas", focus: area })}
                >
                  Spin ideas in {area}
                </Button>
              </section>
            ))}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
