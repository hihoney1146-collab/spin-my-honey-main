import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SpinWheel } from "@/components/SpinWheel";
import { Sparkles } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";
import {
  ZODIAC_ANIMALS,
  ZODIAC_MAX_YEAR,
  ZODIAC_MIN_YEAR,
  animalOfZodiacYear,
  elementOfZodiacYear,
  lunarNewYear,
  zodiacForDate,
} from "@/lib/lunarNewYear";

type ChineseZodiacWheelProps = {
  presetOptionLabels?: string[];
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ANIMALS: string[] = [...ZODIAC_ANIMALS];

type Lookup = { animal: string; message: string } | { error: string };

function lookupZodiac(yearText: string, monthText: string, dayText: string): Lookup {
  const year = Number(yearText);
  if (!Number.isInteger(year) || year < ZODIAC_MIN_YEAR || year > ZODIAC_MAX_YEAR) {
    return { error: `Enter a year from ${ZODIAC_MIN_YEAR} to ${ZODIAC_MAX_YEAR}.` };
  }
  const lny = lunarNewYear(year)!;
  const lnyText = `${lny.day} ${MONTHS[lny.month - 1]}`;
  const hasMonth = monthText.trim() !== "";
  const hasDay = dayText.trim() !== "";

  if (hasMonth && hasDay) {
    const r = zodiacForDate(year, Number(monthText), Number(dayText));
    if (!r) return { error: "That date does not exist. Check the month and day." };
    const born = `${Number(dayText)} ${MONTHS[Number(monthText) - 1]} ${year}`;
    const why = r.beforeLunarNewYear
      ? `Lunar New Year ${year} was on ${lnyText}, so this date still belongs to the ${r.zodiacYear} zodiac year.`
      : `Lunar New Year ${year} was on ${lnyText}, so this date is in the ${r.zodiacYear} zodiac year.`;
    return { animal: r.animal, message: `Born ${born}: ${r.animal} (${r.element} ${r.animal}). ${why}` };
  }
  if (hasMonth !== hasDay) {
    return { error: "Enter both the month and the day, or leave both empty to check the year only." };
  }
  const animal = animalOfZodiacYear(year);
  const prev = animalOfZodiacYear(year - 1);
  return {
    animal,
    message: `Year ${year}: ${animal} (${elementOfZodiacYear(year)} ${animal}) from ${lnyText} ${year}. Born before ${lnyText}? Your animal is ${prev}.`,
  };
}

export function ChineseZodiacWheel({ presetOptionLabels }: ChineseZodiacWheelProps) {
  const labels = presetOptionLabels?.length === 12 ? presetOptionLabels : ANIMALS;
  const [yearInput, setYearInput] = useState("");
  const [monthInput, setMonthInput] = useState("");
  const [dayInput, setDayInput] = useState("");
  const [result, setResult] = useState<Lookup | null>(null);
  const highlight = result && "animal" in result ? result.animal : null;

  const orderedLabels = useMemo(() => {
    if (!highlight) return labels;
    return [highlight, ...labels.filter((l) => l !== highlight)];
  }, [highlight, labels]);
  const wheelSync = useControlledWheelLabels(orderedLabels);
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className="space-y-4">
      <Card className="dz-tool-panel p-4 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Sparkles className="h-5 w-5" />
          <span>Chinese zodiac calculator</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Enter a birth year to see its animal and element. Add the month and day for an exact
          answer: the animal changes at Lunar New Year, not on 1 January, and the page uses the Hong
          Kong Observatory&apos;s Lunar New Year date for every year from {ZODIAC_MIN_YEAR} to{" "}
          {ZODIAC_MAX_YEAR}.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="cn-year">Birth year</Label>
            <Input
              id="cn-year"
              inputMode="numeric"
              placeholder="1994"
              value={yearInput}
              onChange={(e) => setYearInput(e.target.value)}
              className="w-28"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cn-month">Month (optional)</Label>
            <Input
              id="cn-month"
              inputMode="numeric"
              placeholder="2"
              value={monthInput}
              onChange={(e) => setMonthInput(e.target.value)}
              className="w-24"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="cn-day">Day (optional)</Label>
            <Input
              id="cn-day"
              inputMode="numeric"
              placeholder="14"
              value={dayInput}
              onChange={(e) => setDayInput(e.target.value)}
              className="w-24"
            />
          </div>
          <Button type="button" onClick={() => setResult(lookupZodiac(yearInput, monthInput, dayInput))}>
            Show animal
          </Button>
        </div>
        {result ? (
          <p className="text-sm font-medium text-foreground" role="status">
            {"error" in result ? result.error : `${result.message} ${result.animal} is now first on the wheel.`}
          </p>
        ) : null}
      </Card>

      <SpinWheel
        entryLabels={wheelSync.entryLabels}
        onEntryLabelsChange={wheelSync.onEntryLabelsChange}
        hideBulkPaste
      />
    </div>
  );
}
