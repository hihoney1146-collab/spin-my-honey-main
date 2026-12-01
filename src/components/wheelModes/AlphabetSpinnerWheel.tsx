import { useMemo, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { SpinWheel } from "@/components/SpinWheel";
import { Maximize2, Minimize2, Type } from "lucide-react";
import { useControlledWheelLabels } from "@/lib/useControlledWheelLabels";
import {
  ALPHABET,
  alphabetWheelLabels,
  lettersInSet,
  type LetterCase,
  type LetterSet,
} from "@/lib/alphabetLetters";
import { useStreamerOpaqueStyle } from "@/lib/streamerOpaqueStyle";

const LETTER_SETS: { id: LetterSet; label: string }[] = [
  { id: "all", label: "All letters" },
  { id: "vowels", label: "Vowels" },
  { id: "consonants", label: "Consonants" },
];

const LETTER_CASES: { id: LetterCase; label: string; aria: string }[] = [
  { id: "upper", label: "A to Z", aria: "Uppercase letters" },
  { id: "lower", label: "a to z", aria: "Lowercase letters" },
];

type AlphabetSpinnerWheelProps = {
  presetOptionLabels?: string[];
};

export function AlphabetSpinnerWheel({
  presetOptionLabels,
}: AlphabetSpinnerWheelProps) {
  const [letterSet, setLetterSet] = useState<LetterSet>("all");
  const [letterCase, setLetterCase] = useState<LetterCase>("upper");
  const [excluded, setExcluded] = useState<Set<string>>(() => new Set());
  const [fullscreen, setFullscreen] = useState(false);

  const base = useMemo(
    () =>
      presetOptionLabels?.length === 26
        ? presetOptionLabels.map((l) => l.toUpperCase())
        : ALPHABET,
    [presetOptionLabels],
  );
  const setLetters = useMemo(() => lettersInSet(letterSet, base), [letterSet, base]);
  const activeLetters = useMemo(
    () => alphabetWheelLabels(letterSet, letterCase, excluded, base),
    [letterSet, letterCase, excluded, base],
  );
  const wheelSync = useControlledWheelLabels(activeLetters);

  const chooseSet = (set: LetterSet) => {
    // Picking a set, even the current one, restores every letter in it,
    // including any letters edited by hand in the entries list.
    setLetterSet(set);
    setExcluded(new Set());
    wheelSync.resetOverride();
  };

  const toggleLetter = (letter: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(letter)) next.delete(letter);
      else next.add(letter);
      return next;
    });
  };

  const show = (letter: string) =>
    letterCase === "lower" ? letter.toLowerCase() : letter;
  const opaqueStyle = useStreamerOpaqueStyle();

  return (
    <div
      className={
        fullscreen
          ? "fixed inset-0 z-50 bg-background p-4 overflow-auto"
          : "space-y-4"
      }
    >
      <Card className="p-4 md:p-5" style={opaqueStyle}>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2 text-primary font-semibold">
            <Type className="h-5 w-5" />
            <span>Letters on the wheel</span>
          </div>
          <Button
            variant={fullscreen ? "default" : "outline"}
            size="sm"
            onClick={() => setFullscreen((f) => !f)}
          >
            {fullscreen ? (
              <>
                <Minimize2 className="mr-2 h-4 w-4" />
                Exit projector
              </>
            ) : (
              <>
                <Maximize2 className="mr-2 h-4 w-4" />
                Projector fullscreen
              </>
            )}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Set</span>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label="Which letters are on the wheel"
            >
              {LETTER_SETS.map((s) => (
                <Button
                  key={s.id}
                  type="button"
                  size="sm"
                  variant={letterSet === s.id ? "default" : "outline"}
                  aria-pressed={letterSet === s.id}
                  onClick={() => chooseSet(s.id)}
                >
                  {s.label}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium">Case</span>
            <div
              className="flex flex-wrap gap-1"
              role="group"
              aria-label="Uppercase or lowercase letters"
            >
              {LETTER_CASES.map((c) => (
                <Button
                  key={c.id}
                  type="button"
                  size="sm"
                  variant={letterCase === c.id ? "default" : "outline"}
                  aria-pressed={letterCase === c.id}
                  aria-label={c.aria}
                  onClick={() => setLetterCase(c.id)}
                >
                  {c.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-3">
          Uncheck letters already used in your game so the spinner only lands on
          the ones left. Picking a set again brings all of its letters back.
        </p>
        <div className="grid grid-cols-6 sm:grid-cols-9 md:grid-cols-13 gap-2">
          {setLetters.map((letter) => {
            const isActive = !excluded.has(letter);
            return (
              <label
                key={letter}
                className="flex items-center gap-1.5 text-sm cursor-pointer"
              >
                <Checkbox
                  checked={isActive}
                  onCheckedChange={() => toggleLetter(letter)}
                  id={`letter-${letter}`}
                  aria-label={`Letter ${show(letter)}`}
                />
                <span
                  className={
                    isActive ? "font-medium" : "text-muted-foreground line-through"
                  }
                >
                  {show(letter)}
                </span>
              </label>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground mt-3" aria-live="polite">
          {activeLetters.length} letter{activeLetters.length !== 1 ? "s" : ""}{" "}
          active on the wheel
        </p>
      </Card>

      {activeLetters.length >= 2 ? (
        <SpinWheel
          entryLabels={wheelSync.entryLabels}
          onEntryLabelsChange={wheelSync.onEntryLabelsChange}
          hideBulkPaste
          spinButtonLabel={fullscreen ? "TAP TO SPIN" : undefined}
        />
      ) : (
        <Card className="p-6 text-center text-muted-foreground" style={opaqueStyle}>
          Enable at least two letters to spin.
        </Card>
      )}
    </div>
  );
}
