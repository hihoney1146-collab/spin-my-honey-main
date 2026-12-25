import { useCallback, useEffect, useRef, useState } from "react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Dices, RotateCcw } from "lucide-react";
import {
  SITE_ORIGIN,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  webApplicationJsonLd,
} from "@/lib/schema";
import {
  DIE_SIDES,
  DEFAULT_DIE_SIDES,
  DEFAULT_DICE_COUNT,
  MIN_DICE_COUNT,
  MAX_DICE_COUNT,
  MIN_MODIFIER,
  MAX_MODIFIER,
  rollDice,
  formatNotation,
  rollRange,
  isDieSides,
  type DieSides,
  type DiceRoll,
} from "@/lib/diceRoller";

const CANONICAL = `${SITE_ORIGIN}/dice-roller`;
const MAX_HISTORY = 10;

const FAQS = [
  {
    question: "Is this dice roller actually random?",
    answer:
      "Each roll calls your browser's cryptographic random number generator, crypto.getRandomValues, through the same unbiased helper every wheel on this site uses. It applies rejection sampling, so all faces are exactly equally likely. A simpler approach that divides a random number by the die size is very slightly uneven on most die sizes; this avoids that. Browsers without that API fall back to Math.random, and the sampling stays unbiased either way.",
  },
  {
    question: "Which dice can I roll?",
    answer:
      "d4, d6, d8, d10, d12, d20 and d100, which covers standard board games and a full tabletop RPG set. You can roll 1 to 10 dice of the same size at once and add a modifier from -99 to +99.",
  },
  {
    question: "What does notation like 2d6+3 mean?",
    answer:
      "The first number is how many dice you roll, the number after the d is how many faces each die has, and the last number is added to the total. So 2d6+3 means roll two six-sided dice, add them together, then add 3. The tool shows this notation above your result so you can read it back at a glance.",
  },
  {
    question: "Can the total be lower than the number of dice?",
    answer:
      "Only with a negative modifier. Each die lands on at least 1, so the lowest natural total equals the number of dice you rolled. Subtracting a modifier can push the final number below that, and the tool shows the real figure rather than clamping it to 1.",
  },
  {
    question: "Does it keep my roll history?",
    answer:
      "The last 10 rolls stay on screen for the current visit so you can check a previous result during a game. Nothing is saved between visits, nothing is sent anywhere, and reloading the page clears the list.",
  },
  {
    question: "Can I roll different sized dice together?",
    answer:
      "Not in one roll. Each roll uses one die size, so a mixed set like 1d8 and 2d6 means rolling twice and adding the totals yourself. Keeping one size per roll is what lets the tool show an accurate range for what you rolled.",
  },
  {
    question: "How do I roll 2 dice?",
    answer:
      "That is how the page opens: two six-sided dice, so the button reads Roll 2d6. Press it to see both faces and their total, from 2 to 12. With two d6, 7 is the most likely total, 6 of the 36 possible combinations or about 16.7%, while 2 and 12 each come up 1 time in 36, about 2.8%.",
  },
  {
    question: "Can I use it as a D&D dice roller?",
    answer:
      "Yes, for standard rolls. It has d4, d6, d8, d10, d12, d20 and d100 and a modifier from -99 to +99, so an attack roll such as 1d20+5 works. There is no advantage button: for advantage or disadvantage, roll 2d20 and take the higher or the lower of the two faces shown.",
  },
];

const DiceRoller = () => {
  const [sides, setSides] = useState<DieSides>(DEFAULT_DIE_SIDES);
  const [count, setCount] = useState(DEFAULT_DICE_COUNT);
  const [modifier, setModifier] = useState(0);
  const [current, setCurrent] = useState<DiceRoll | null>(null);
  const [history, setHistory] = useState<DiceRoll[]>([]);
  const [isRolling, setIsRolling] = useState(false);
  const rollTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (rollTimer.current !== null) window.clearTimeout(rollTimer.current);
    },
    [],
  );

  const handleRoll = useCallback(() => {
    if (isRolling) return;
    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const result = rollDice(sides, count, modifier);
    const commit = () => {
      setCurrent(result);
      setHistory((prev) => [result, ...prev].slice(0, MAX_HISTORY));
      setIsRolling(false);
    };

    if (reduceMotion) {
      commit();
      return;
    }
    setIsRolling(true);
    rollTimer.current = window.setTimeout(commit, 450);
  }, [isRolling, sides, count, modifier]);

  const handleReset = () => {
    setCurrent(null);
    setHistory([]);
  };

  const range = rollRange(sides, count, modifier);
  const notation = formatNotation(sides, count, modifier);

  return (
    <>
      <Helmet>
        <title>Dice Roller, Roll d4 to d100 Online Free</title>
        <meta
          name="description"
          content="Free online dice roller for d4, d6, d8, d10, d12, d20 and d100. Roll up to 10 dice with a modifier, see every face and the total. No signup."
        />
        <link rel="canonical" href={CANONICAL} />
        <meta property="og:title" content="Dice Roller, Roll d4 to d100 Online Free" />
        <meta
          property="og:description"
          content="Roll 1 to 10 dice from d4 to d100 with a modifier. Every face and the total shown, using cryptographic randomness."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:image" content={`${SITE_ORIGIN}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify([
            breadcrumbListJsonLd([
              { name: "Home", url: `${SITE_ORIGIN}/` },
              { name: "Dice Roller" },
            ]),
            webApplicationJsonLd({
              name: "Dice Roller",
              description:
                "Rolls 1 to 10 dice from d4 to d100 with an optional modifier, showing each face and the total, using the browser's cryptographic random number generator.",
              url: CANONICAL,
            }),
          ])}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(
            faqPageJsonLd(
              FAQS.map((f) => ({ q: f.question, a: f.answer })),
              { pageUrl: CANONICAL },
            ),
          )}
        </script>
      </Helmet>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="dz-display text-3xl md:text-5xl font-bold mb-3">
          Dice Roller: roll d4 to d100 with one tap
        </h1>
        <p className="text-muted-foreground mb-8 max-w-2xl">
          Pick a die size, choose how many to roll, add a modifier if your game needs one, and
          roll. Every face is shown alongside the total, and each result comes from the same
          cryptographic randomness that drives every wheel on this site.
        </p>

        <Card className="p-5 md:p-6 mb-8">
          <div className="mb-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Die size
            </h2>
            <ToggleGroup
              type="single"
              value={String(sides)}
              onValueChange={(value) => {
                const next = Number(value);
                if (isDieSides(next)) setSides(next);
              }}
              className="flex flex-wrap justify-start gap-2"
              aria-label="Die size"
            >
              {DIE_SIDES.map((option) => (
                <ToggleGroupItem
                  key={option}
                  value={String(option)}
                  aria-label={`d${option}`}
                  className="min-w-[64px] data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
                >
                  d{option}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 mb-6">
            <div>
              <label
                htmlFor="dice-count"
                className="block text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2"
              >
                How many dice
              </label>
              <Input
                id="dice-count"
                type="number"
                inputMode="numeric"
                min={MIN_DICE_COUNT}
                max={MAX_DICE_COUNT}
                value={count}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (!Number.isInteger(next)) return;
                  setCount(Math.min(MAX_DICE_COUNT, Math.max(MIN_DICE_COUNT, next)));
                }}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {MIN_DICE_COUNT} to {MAX_DICE_COUNT} dice of the same size.
              </p>
            </div>

            <div>
              <label
                htmlFor="dice-modifier"
                className="block text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-2"
              >
                Modifier
              </label>
              <Input
                id="dice-modifier"
                type="number"
                inputMode="numeric"
                min={MIN_MODIFIER}
                max={MAX_MODIFIER}
                value={modifier}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  if (!Number.isInteger(next)) return;
                  setModifier(Math.min(MAX_MODIFIER, Math.max(MIN_MODIFIER, next)));
                }}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Added to the total. Use a negative number to subtract.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={handleRoll} disabled={isRolling} className="flex-1 sm:flex-none">
              <Dices className="h-5 w-5" aria-hidden="true" />
              {isRolling ? "Rolling..." : `Roll ${notation}`}
            </Button>
            {(current || history.length > 0) && (
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Clear
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-3">
            Possible totals for {notation}: {range.min} to {range.max}.
          </p>
        </Card>

        <Card className="p-5 md:p-6 mb-8" aria-live="polite">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-4">
            Result
          </h2>
          {current ? (
            <div>
              <div className="flex flex-wrap gap-2 mb-4">
                {current.rolls.map((face, index) => (
                  <span
                    key={`${face}-${index}`}
                    className="inline-flex h-12 w-12 items-center justify-center rounded-lg border-2 border-primary/30 bg-primary/5 text-lg font-bold"
                  >
                    {face}
                  </span>
                ))}
              </div>
              <p className="text-4xl font-bold mb-1">{current.total}</p>
              <p className="text-sm text-muted-foreground">
                {formatNotation(current.sides, current.rolls.length, current.modifier)}
                {current.modifier !== 0
                  ? `: ${current.subtotal} from the dice, ${current.modifier > 0 ? "plus" : "minus"} ${Math.abs(current.modifier)}.`
                  : `: ${current.rolls.length} ${current.rolls.length === 1 ? "die" : "dice"} totalling ${current.subtotal}.`}
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground">
              No roll yet. Choose your dice above and press Roll.
            </p>
          )}
        </Card>

        {history.length > 0 && (
          <Card className="p-5 md:p-6 mb-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground mb-3">
              Recent rolls
            </h2>
            <ol className="space-y-1 text-sm">
              {history.map((roll, index) => (
                <li key={index} className="flex justify-between gap-4 border-b border-border/40 py-1 last:border-0">
                  <span className="text-muted-foreground">
                    {formatNotation(roll.sides, roll.rolls.length, roll.modifier)}
                    {" · "}
                    {roll.rolls.join(", ")}
                  </span>
                  <span className="font-semibold">{roll.total}</span>
                </li>
              ))}
            </ol>
            <p className="text-xs text-muted-foreground mt-3">
              The last {MAX_HISTORY} rolls from this visit. Nothing is saved after you leave.
            </p>
          </Card>
        )}

        <section className="dz-rise mb-10">
          <h2 className="dz-display text-2xl md:text-3xl font-bold mb-3">How the roll is decided</h2>
          <p className="text-muted-foreground mb-3">
            Pressing Roll asks your browser's cryptographic random number generator,
            crypto.getRandomValues, for a value, and that value is converted into a face using
            rejection sampling. Rejection sampling discards the small slice of raw values that
            would otherwise make some faces marginally more likely than others, so a d6 gives
            each face a true 1 in 6 chance and a d20 a true 1 in 20. The short animation after
            you press Roll is only a reveal; the face is already decided before it plays.
          </p>
          <p className="text-muted-foreground">
            This is the same helper used by every wheel on this site, documented on our{" "}
            <Link to="/how-randomness-works" className="text-primary underline underline-offset-2">
              how randomness works
            </Link>{" "}
            page, with published results in the{" "}
            <Link to="/spin-wheel-fairness-study" className="text-primary underline underline-offset-2">
              spin wheel fairness study
            </Link>
            .
          </p>
        </section>

        <section className="dz-rise mb-10">
          <h2 className="dz-display text-2xl md:text-3xl font-bold mb-3">What this tool cannot do</h2>
          <p className="text-muted-foreground">
            It rolls one die size per roll, so mixed sets such as 1d8 plus 2d6 need two rolls
            added together yourself. It has no character sheet, no advantage or disadvantage
            toggle, and no saved history between visits. For picking a name, a team or an option
            from a list rather than a number, the{" "}
            <Link to="/random-number-wheel" className="text-primary underline underline-offset-2">
              random number wheel
            </Link>{" "}
            and the{" "}
            <Link to="/random-name-picker-wheel" className="text-primary underline underline-offset-2">
              random name picker wheel
            </Link>{" "}
            are the better fit, and{" "}
            <Link to="/coin-flip-wheel" className="text-primary underline underline-offset-2">
              coin flip
            </Link>{" "}
            covers a straight two-way call.
          </p>
        </section>

        <section className="dz-rise mb-10">
          <h2 className="dz-display text-2xl md:text-3xl font-bold mb-4">Frequently asked questions</h2>
          <div className="space-y-4">
            {FAQS.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-semibold mb-1">{faq.question}</h3>
                <p className="text-muted-foreground text-sm">{faq.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
};

export default DiceRoller;
