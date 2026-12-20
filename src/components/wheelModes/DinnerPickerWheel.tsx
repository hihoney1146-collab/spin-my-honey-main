import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SpinWheel } from "@/components/SpinWheel";
import { Utensils } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";

type DinnerPickerWheelProps = {
  presetOptionLabels?: string[];
};

const POOLS: Record<string, string[]> = {
  cuisine: [
    "Italian pasta",
    "Mexican tacos",
    "Thai curry",
    "Japanese bowls",
    "Indian dal and rice",
    "Mediterranean mezze",
    "Chinese stir-fry",
    "American comfort food",
  ],
  leftovers: [
    "Remix leftovers into a bowl",
    "Soup from scraps",
    "Quesadilla from fridge finds",
    "Fried rice with leftovers",
    "Open-face sandwich night",
    "Clean-out-fridge omelet",
  ],
  delivery: [
    "Pizza delivery",
    "Thai takeout",
    "Burgers delivered",
    "Sushi order",
    "Indian takeout",
    "Mediterranean bowls to-go",
  ],
  cook: [
    "Sheet-pan veggies and protein",
    "One-pot pasta",
    "Stir-fry in 20 minutes",
    "Taco assembly line",
    "Soup from pantry",
    "Grill or skillet night",
  ],
  chains: [
    "Burger chain",
    "Pizza chain",
    "Chicken sandwich spot",
    "Taco / Mexican fast casual",
    "Sandwich shop",
    "Coffee plus bakery dinner",
  ],
};

const LABELS: Record<keyof typeof POOLS, string> = {
  cuisine: "Cuisine",
  leftovers: "Leftovers",
  delivery: "Delivery",
  cook: "Cook at home",
  chains: "Fast-casual / chains",
};

type Key = keyof typeof POOLS;

/**
 * Breakfast and lunch lists are the exact defaults of the former
 * /breakfast-picker-wheel and /lunch-picker-wheel pages (data/data.csv),
 * which now 301 here with ?meal=breakfast or ?meal=lunch.
 */
const MEAL_POOLS = {
  breakfast: [
    "Pancakes",
    "Scrambled eggs on toast",
    "Overnight oats",
    "Yogurt and fruit",
    "Breakfast burrito",
    "Avocado toast",
    "Porridge",
    "Bagel with cream cheese",
    "Omelette",
    "Smoothie bowl",
  ],
  lunch: [
    "Sandwich and crisps",
    "Chicken salad",
    "Last night leftovers",
    "Soup and a roll",
    "Rice bowl",
    "Wrap",
    "Pasta salad",
    "Instant ramen",
    "Jacket potato",
    "Supermarket meal deal",
  ],
} as const;

type Meal = "breakfast" | "lunch" | "dinner";

const MEALS: { key: Meal; label: string }[] = [
  { key: "breakfast", label: "Breakfast" },
  { key: "lunch", label: "Lunch" },
  { key: "dinner", label: "Dinner" },
];

export function DinnerPickerWheel({
  presetOptionLabels: _presetOptionLabels,
}: DinnerPickerWheelProps) {
  // Dinner is the server-rendered default; ?meal= is applied after hydration
  // so the first client render matches the static HTML.
  const [meal, setMeal] = useState<Meal>("dinner");
  const [filter, setFilter] = useState<Key>("cuisine");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("meal");
    if (requested === "breakfast" || requested === "lunch") setMeal(requested);
  }, []);

  const labels = useMemo<string[]>(
    () => (meal === "dinner" ? POOLS[filter] : [...MEAL_POOLS[meal]]),
    [meal, filter],
  );
  const wheelSync = useControlledWheelLabels(labels);
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div className="space-y-4">
      <Card className="p-4 md:p-5 space-y-3" style={opaqueStyle}>
        <div className="flex items-center gap-2 text-primary font-semibold">
          <Utensils className="h-5 w-5" />
          <span>Meal and dinner filters</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Pick a meal first. Breakfast and Lunch each load 10 ideas. Dinner adds
          five filter chips, each with its own list; Fast-casual / chains is the
          old fast-food wheel list. Custom edits stick until you switch chips.
          Then the new chip&apos;s list replaces them.
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Meal">
          {MEALS.map(({ key, label }) => (
            <Button
              key={key}
              type="button"
              size="sm"
              variant={meal === key ? "default" : "outline"}
              aria-pressed={meal === key}
              onClick={() => setMeal(key)}
            >
              {label}
            </Button>
          ))}
        </div>
        {meal === "dinner" ? (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Dinner filter">
            {(Object.keys(POOLS) as Key[]).map((key) => (
              <Button
                key={key}
                type="button"
                size="sm"
                variant={filter === key ? "default" : "outline"}
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
              >
                {LABELS[key]}
              </Button>
            ))}
          </div>
        ) : null}
        <p className="text-xs text-muted-foreground">
          Custom list edits stick until you switch filters. Then the new chip&apos;s
          list replaces them.
        </p>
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
        hideBulkPaste
        entriesListDefaultExpanded
      />
    </div>
  );
}
