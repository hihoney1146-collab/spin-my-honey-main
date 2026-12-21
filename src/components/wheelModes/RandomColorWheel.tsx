import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpinWheel } from "@/components/SpinWheel";
import { Palette } from "lucide-react";
import { useState } from "react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import { COLOR_SETS, colorForColorLabel, type ColorSetKey } from "@/lib/colorWheel";

const SET_LABELS: Record<ColorSetKey, string> = {
  basic: "12 basic colors",
  rainbow: "Rainbow (7)",
  bright: "No neutrals (9)",
};

export function RandomColorWheel() {
  const [colorSet, setColorSet] = useState<ColorSetKey>("basic");
  const wheelSync = useControlledWheelLabels(COLOR_SETS[colorSet]);
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className="space-y-4">
      <Card className="p-4 md:p-5 space-y-4" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Palette className="h-5 w-5" />
          <span>Color set</span>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Color set">
          {(Object.keys(COLOR_SETS) as ColorSetKey[]).map((key) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={colorSet === key ? "default" : "outline"}
              aria-pressed={colorSet === key}
              onClick={() => {
                setColorSet(key);
                wheelSync.resetOverride();
              }}
            >
              {SET_LABELS[key]}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Every slice in these sets is painted in the color it names. Add a hex
          code such as #FF5733 with Bulk Add and that slice shows the exact
          shade. List edits stay until you pick a color set again.
        </p>
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          On the wheel now ({wheelSync.entryLabels.length})
        </p>
        <ul className="flex flex-wrap gap-2 text-sm text-foreground">
          {wheelSync.entryLabels.map((label) => {
            const hex = colorForColorLabel(label);
            return (
              <li key={label} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-block h-3.5 w-3.5 rounded-full ring-1 ring-black/20"
                  style={hex ? { backgroundColor: hex } : undefined}
                />
                {label}
              </li>
            );
          })}
        </ul>
      </Card>
      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        colorForLabel={colorForColorLabel}
      />
    </div>
  );
}
