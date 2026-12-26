import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { SpinWheel } from "@/components/SpinWheel";
import { Globe2, History, Shuffle } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import { STARTER_COUNTRIES, UN_REGIONS, drawCountries, findMember, membersIn } from "@/lib/countryWheel";
import type { UnRegion } from "@/data/unMemberRegions";

type Scope = "starter" | "all" | UnRegion;
type Size = 10 | 20 | "every";

const SIZES: { key: Size; label: string }[] = [
  { key: 10, label: "10" },
  { key: 20, label: "20" },
  { key: "every", label: "All" },
];

type Pick = { name: string; region?: string; subregion?: string };

export function RandomCountryWheel() {
  const [scope, setScope] = useState<Scope>("starter");
  const [size, setSize] = useState<Size>(10);
  const [labels, setLabels] = useState<string[]>([...STARTER_COUNTRIES]);
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [picks, setPicks] = useState<Pick[]>([]);

  const scopes = useMemo(
    () =>
      [
        { key: "starter" as Scope, label: "Starter 10" },
        { key: "all" as Scope, label: `All UN members (${membersIn("all").length})` },
        ...UN_REGIONS.map((r) => ({ key: r as Scope, label: `${r} (${membersIn(r).length})` })),
      ],
    [],
  );

  const draw = (nextScope: Scope, nextSize: Size) => {
    if (nextScope === "starter") {
      setLabels([...STARTER_COUNTRIES]);
    } else {
      const n = nextSize === "every" ? Number.MAX_SAFE_INTEGER : nextSize;
      setLabels(drawCountries(nextScope, n));
    }
  };

  const chooseScope = (s: Scope) => {
    setScope(s);
    draw(s, size);
  };
  const chooseSize = (n: Size) => {
    setSize(n);
    draw(scope, n);
  };

  const handleWinner = (name: string) => {
    const m = findMember(name);
    setPicks((p) => [{ name, region: m?.region, subregion: m?.subregion }, ...p].slice(0, 50));
  };

  const current = picks[0];

  return (
    <div className="space-y-4">
      <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Globe2 className="h-5 w-5" />
          <span>Country and region quiz</span>
        </div>

        <div className="space-y-2">
          <span className="text-sm font-medium">Countries from</span>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Countries from">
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
        </div>

        {scope !== "starter" ? (
          <div className="space-y-2">
            <span className="text-sm font-medium">How many on the wheel</span>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="How many on the wheel">
              {SIZES.map(({ key, label }) => (
                <Button
                  key={String(key)}
                  type="button"
                  size="sm"
                  variant={size === key ? "default" : "outline"}
                  aria-pressed={size === key}
                  onClick={() => chooseSize(key)}
                >
                  {label}
                </Button>
              ))}
              <Button type="button" size="sm" variant="ghost" onClick={() => draw(scope, size)}>
                <Shuffle className="mr-2 h-4 w-4" />
                Draw a new set
              </Button>
            </div>
          </div>
        ) : null}

        <p className="text-xs text-muted-foreground">
          The lists cover the 193 UN member states, grouped by the UN&apos;s own M49
          regions. 10 or 20 picks a random set from the region with no repeats; All puts
          the whole region on the wheel. Custom edits stick until you change these
          settings.
        </p>

        <div className="flex items-center gap-2">
          <Switch id="country-remove" checked={removeAfterPick} onCheckedChange={setRemoveAfterPick} />
          <Label htmlFor="country-remove" className="cursor-pointer text-sm">
            Remove each country from the wheel after it is picked
          </Label>
        </div>

        <div className="rounded-lg border border-border/70 p-4 min-h-[76px]" aria-live="polite" data-testid="country-current">
          {current ? (
            <>
              <p className="text-2xl font-bold text-foreground">{current.name}</p>
              <p className="text-sm text-muted-foreground">
                {current.region
                  ? `UN region: ${current.region}, ${current.subregion}`
                  : "Not in the UN member list, so no region is shown."}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Spin the wheel. The country and its UN region show here, so you can check a quiz answer.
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
              Countries picked
            </h3>
            <Button type="button" variant="outline" size="sm" onClick={() => setPicks([])}>
              Clear list
            </Button>
          </div>
          <ol className="space-y-1 text-sm text-muted-foreground" data-testid="country-log">
            {picks.map((p, i) => (
              <li key={`${p.name}-${picks.length - i}`}>
                <span className="font-medium text-foreground">{picks.length - i}.</span> {p.name}
                {p.region ? ` (${p.region})` : ""}
              </li>
            ))}
          </ol>
        </Card>
      ) : null}
    </div>
  );
}
