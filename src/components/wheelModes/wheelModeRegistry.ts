import type { ComponentType } from "react";
import { lazyWithPreload, type PreloadableComponent } from "@/lib/lazyWithPreload";

/**
 * One lazy chunk per wheel mode. WheelBySlug used to import all of them, so every wheel
 * page (and the embed) downloaded and ran the code for all 30+ modes to show one.
 *
 * `props` keeps what WheelBySlug passed before: some modes deliberately ignore the CSV
 * preset labels. main.tsx preloads the current page's mode before hydrating
 * (preloadRouteForPath), and scripts/generate-static-pages.mjs adds a modulepreload for it.
 * The import paths below are read by that script: keep the `import("./File")` form.
 */
export type WheelModeProps = "none" | "preset" | "presetCompact";

type ModeEntry = { component: PreloadableComponent; props: WheelModeProps };

function mode<K extends string>(
  load: () => Promise<Record<K, ComponentType<never>>>,
  exportName: K,
  props: WheelModeProps,
): ModeEntry {
  return {
    component: lazyWithPreload(() =>
      load().then((m) => ({ default: m[exportName] as unknown as ComponentType<object> })),
    ),
    props,
  };
}

const sports = () => import("./SportsTeamWheel");

export const WHEEL_MODES: Record<string, ModeEntry> = {
  "team-generator-wheel": mode(() => import("./TeamGeneratorWheel"), "TeamGeneratorWheel", "none"),
  "secret-santa-wheel-generator": mode(() => import("./SecretSantaWheel"), "SecretSantaWheel", "none"),
  "random-number-wheel": mode(() => import("./RandomNumberWheel"), "RandomNumberWheel", "preset"),
  "random-student-picker": mode(() => import("./RandomStudentPickerWheel"), "RandomStudentPickerWheel", "preset"),
  "random-name-picker-wheel": mode(() => import("./RandomNamePickerWheel"), "RandomNamePickerWheel", "preset"),
  "winner-picker-wheel": mode(() => import("./WinnerPickerWheel"), "WinnerPickerWheel", "preset"),
  "coin-flip-wheel": mode(() => import("./CoinFlipWheel"), "CoinFlipWheel", "preset"),
  "alphabet-spinner-wheel": mode(() => import("./AlphabetSpinnerWheel"), "AlphabetSpinnerWheel", "preset"),
  "raffle-wheel": mode(() => import("./RaffleWheel"), "RaffleWheel", "preset"),
  "classroom-spinner": mode(() => import("./ClassroomSpinnerWheel"), "ClassroomSpinnerWheel", "preset"),
  "abcd-spin-wheel": mode(() => import("./AbcdSpinWheel"), "AbcdSpinWheel", "none"),
  "should-i-text-him-wheel": mode(() => import("./ShouldITextHimWheel"), "ShouldITextHimWheel", "preset"),
  "chinese-zodiac-wheel": mode(() => import("./ChineseZodiacWheel"), "ChineseZodiacWheel", "preset"),
  "self-care-wheel": mode(() => import("./SelfCareWheel"), "SelfCareWheel", "preset"),
  "pokemon-randomizer-wheel": mode(() => import("./PokemonRandomizerWheel"), "PokemonRandomizerWheel", "preset"),
  "outfit-picker-wheel": mode(() => import("./OutfitPickerWheel"), "OutfitPickerWheel", "preset"),
  "random-hobby-generator-wheel": mode(() => import("./HobbyGeneratorWheel"), "HobbyGeneratorWheel", "none"),
  "yes-or-no-wheel": mode(() => import("./YesOrNoWheel"), "YesOrNoWheel", "preset"),
  "dinner-picker-wheel": mode(() => import("./DinnerPickerWheel"), "DinnerPickerWheel", "preset"),
  "movie-picker-wheel": mode(() => import("./MoviePickerWheel"), "MoviePickerWheel", "preset"),
  "date-night-wheel": mode(() => import("./DateNightWheel"), "DateNightWheel", "preset"),
  "zodiac-sign-wheel": mode(() => import("./ZodiacSignWheel"), "ZodiacSignWheel", "preset"),
  "twister-spinner-online": mode(() => import("./TwisterSpinnerWheel"), "TwisterSpinnerWheel", "none"),
  "truth-or-dare-spinner-online": mode(() => import("./TruthOrDareWheel"), "TruthOrDareWheel", "none"),
  "random-country-wheel": mode(() => import("./RandomCountryWheel"), "RandomCountryWheel", "none"),
  "random-color-wheel": mode(() => import("./RandomColorWheel"), "RandomColorWheel", "none"),
  "nfl-team-picker-wheel": mode(sports, "NflTeamWheel", "none"),
  "nba-team-picker-wheel": mode(sports, "NbaTeamWheel", "none"),
  "mlb-team-picker-wheel": mode(sports, "MlbTeamWheel", "none"),
  "nhl-team-picker-wheel": mode(sports, "NhlTeamWheel", "none"),
  "college-football-team-picker-wheel": mode(sports, "CollegeFootballTeamWheel", "none"),
  "soccer-team-picker-wheel": mode(sports, "SoccerTeamWheel", "none"),
  "exercise-picker-wheel": mode(() => import("./ExercisePickerWheel"), "ExercisePickerWheel", "presetCompact"),
};

/** Load a wheel page's mode code now (no-op for wheels without a mode). Never rejects. */
export function preloadWheelMode(slug: string): Promise<void> {
  const entry = WHEEL_MODES[slug];
  return entry ? entry.component.preload().catch(() => undefined) : Promise.resolve();
}
