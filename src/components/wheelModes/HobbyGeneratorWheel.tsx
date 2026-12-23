import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpinWheel } from "@/components/SpinWheel";
import { Palette } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import {
  DEFAULT_HOBBY_FILTERS,
  filterHobbies,
  findHobby,
  type CompanyFilter,
  type CostFilter,
  type Hobby,
  type HobbyFilters,
  type PlaceFilter,
} from "@/lib/hobbyIdeas";

type HobbyGeneratorWheelProps = {
  presetOptionLabels?: string[];
};

const COST_OPTIONS: { key: CostFilter; label: string }[] = [
  { key: "any", label: "Any cost" },
  { key: "free", label: "Free to start" },
  { key: "budget", label: "Free or small spend" },
];

const PLACE_OPTIONS: { key: PlaceFilter; label: string }[] = [
  { key: "any", label: "Anywhere" },
  { key: "indoor", label: "Indoors" },
  { key: "outdoor", label: "Outdoors" },
];

const COMPANY_OPTIONS: { key: CompanyFilter; label: string }[] = [
  { key: "any", label: "Either" },
  { key: "solo", label: "On my own" },
  { key: "social", label: "With other people" },
];

const COST_NOTE: Record<Hobby["cost"], string> = {
  free: "Free to start with things most people already have.",
  low: "Needs one small purchase to start.",
  gear: "Needs equipment, a class or a venue fee to start.",
};

function FilterGroup<K extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: { key: K; label: string }[];
  value: K;
  onChange: (key: K) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
        {options.map((option) => (
          <Button
            key={option.key}
            type="button"
            size="sm"
            variant={value === option.key ? "default" : "outline"}
            aria-pressed={value === option.key}
            onClick={() => onChange(option.key)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export function HobbyGeneratorWheel({ presetOptionLabels: _presetOptionLabels }: HobbyGeneratorWheelProps) {
  const [filters, setFilters] = useState<HobbyFilters>(DEFAULT_HOBBY_FILTERS);
  const [winner, setWinner] = useState<string | null>(null);
  const labels = useMemo(() => filterHobbies(filters).map((h) => h.label), [filters]);
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();

  const update = (next: Partial<HobbyFilters>) => {
    setFilters((prev) => ({ ...prev, ...next }));
    setWinner(null);
    wheelSync.resetOverride();
  };

  const landed = winner ? findHobby(winner) : undefined;

  return (
    <div className="space-y-4">
      <Card className="p-4 md:p-5 space-y-4" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Palette className="h-5 w-5" />
          <span>Narrow the hobbies</span>
        </div>
        <FilterGroup title="Cost to start" options={COST_OPTIONS} value={filters.cost} onChange={(cost) => update({ cost })} />
        <FilterGroup title="Where" options={PLACE_OPTIONS} value={filters.place} onChange={(place) => update({ place })} />
        <FilterGroup
          title="Company"
          options={COMPANY_OPTIONS}
          value={filters.company}
          onChange={(company) => update({ company })}
        />
        <p className="text-sm text-muted-foreground">
          {wheelSync.entryLabels.length} hobbies on the wheel. Each filter rebuilds the wheel from a list of 30
          tagged hobbies. Your own edits stay until you change a filter.
        </p>
        <ul className="text-sm text-foreground grid grid-cols-2 sm:grid-cols-3 gap-1">
          {wheelSync.entryLabels.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </Card>

      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        onWinnerSelected={(name) => setWinner(name)}
        hideBulkPaste
        entriesListDefaultExpanded
      />

      <Card className="p-4 md:p-5 space-y-2" style={opaqueStyle} aria-live="polite">
        <h3 className="font-bold">Your first step this week</h3>
        {landed ? (
          <>
            <p className="text-sm">
              <span className="font-semibold">{landed.label}.</span> {landed.firstStep}
            </p>
            <p className="text-xs text-muted-foreground">{COST_NOTE[landed.cost]}</p>
          </>
        ) : winner ? (
          <p className="text-sm text-muted-foreground">
            The wheel picked {winner}, an entry you added, so there is no stored first step. Give it one short
            session this week before you judge it.
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">
            Spin the wheel and a small, concrete first step for that hobby appears here.
          </p>
        )}
      </Card>
    </div>
  );
}
