import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Sparkles,
  RefreshCw,
  Link2,
  Printer,
  RotateCcw,
  Users,
  Baby,
  Briefcase,
  HeartHandshake,
} from "lucide-react";
import {
  SITE_ORIGIN,
  breadcrumbListJsonLd,
  faqPageJsonLd,
  webApplicationJsonLd,
} from "@/lib/schema";
import {
  CHRISTMAS_MODES,
  type ChristmasMode,
} from "@/data/christmasActivities";
import {
  CHRISTMAS_DAY_COUNT_PRESETS,
  DEFAULT_CHRISTMAS_DAY_COUNT,
  MIN_CHRISTMAS_DAY_COUNT,
  MAX_CHRISTMAS_DAY_COUNT,
  generateChristmasPlan,
  rerollChristmasPlanEntry,
} from "@/lib/christmasPlanGenerator";
import {
  buildChristmasPlanShareUrl,
  parseChristmasPlanShareParams,
  stripChristmasShareParamsFromUrl,
} from "@/lib/christmasShareUrl";

const CANONICAL = `${SITE_ORIGIN}/christmas-activity-generator`;

const MODE_ICONS: Record<ChristmasMode, typeof Users> = {
  family: Users,
  kids: Baby,
  office: Briefcase,
  kindness: HeartHandshake,
};

const FAQS = [
  {
    question: "Do I have to wait until December to use this?",
    answer:
      "No. The generator is not tied to calendar dates, so a full plan comes out the same way whether it is December 1st or July. Nothing is locked behind today's date.",
  },
  {
    question: "How many activities can I generate at once?",
    answer:
      "Anywhere from 1 to 31. Presets for 12, 24, and 31 cover the common cases, or type any number in between into the custom field.",
  },
  {
    question: "What is the difference between the four modes?",
    answer:
      "Family is for evenings at home with all ages. Kids is short, hands-on activities for children. Office is for a work team or small group. Kindness swaps activities for one small act of kindness per day. Each mode draws from its own list, so switching modes gives different results, not a relabeled version of the same list.",
  },
  {
    question: "Can I swap out one activity I do not like?",
    answer:
      "Yes. Every entry has its own re-roll icon. Clicking it replaces just that one entry with a different, still-unused pick from the same mode, leaving the rest of the plan untouched.",
  },
  {
    question: "Does this save or send anything to a server?",
    answer:
      "No. The plan is generated in your own browser. Copy link encodes the generated activities directly into the URL itself, so sharing a link does not require an account or any server-side storage.",
  },
  {
    question: "I actually need to draw names for a gift exchange, not activities",
    answer:
      "That is a different tool. Use the Secret Santa wheel generator to draw names, set a budget, and add exclusions for couples or housemates.",
  },
  {
    question: "Can I print the generated plan?",
    answer:
      "Yes. The Print button opens your browser's print dialog with the current plan, so you can keep a paper copy on the fridge or a noticeboard.",
  },
];

function buildPrintHtml(mode: ChristmasMode, plan: string[]): string {
  const modeLabel = CHRISTMAS_MODES.find((m) => m.id === mode)?.label ?? mode;
  const rows = plan
    .map(
      (activity, i) =>
        `<li><strong>Day ${i + 1}.</strong> ${activity.replace(/</g, "&lt;")}</li>`,
    )
    .join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>${modeLabel} Christmas Activity Plan</title>
    <style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;}
    h1{font-size:22px;} ol{padding-left:20px;} li{margin-bottom:10px;line-height:1.4;}</style>
    </head><body><h1>${modeLabel} Christmas Activity Plan</h1><ol>${rows}</ol></body></html>`;
}

const ChristmasActivityGenerator = () => {
  const location = useLocation();
  const [mode, setMode] = useState<ChristmasMode>("family");
  const [dayCount, setDayCount] = useState<number>(DEFAULT_CHRISTMAS_DAY_COUNT);
  const [customInput, setCustomInput] = useState("");
  const [plan, setPlan] = useState<string[] | null>(null);

  useEffect(() => {
    const shared = parseChristmasPlanShareParams(location.search);
    if (shared) {
      setMode(shared.mode);
      setPlan(shared.plan);
      setDayCount(shared.plan.length);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (plan) stripChristmasShareParamsFromUrl();
  }, [plan]);

  const handleGenerate = () => {
    setPlan(generateChristmasPlan(mode, dayCount));
  };

  const handleReroll = (index: number) => {
    if (!plan) return;
    setPlan(rerollChristmasPlanEntry(mode, plan, index));
  };

  const handleCopyLink = async () => {
    if (!plan) return;
    const url = buildChristmasPlanShareUrl({ mode, plan });
    if (!url) {
      toast.error("Could not build a share link for this plan.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied.");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  const handlePrint = () => {
    if (!plan) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Could not open the print window.");
      return;
    }
    printWindow.document.write(buildPrintHtml(mode, plan));
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const handleDayCountPreset = (value: string) => {
    if (!value) return;
    const n = Number(value);
    setDayCount(n);
    setCustomInput("");
  };

  const handleCustomInput = (value: string) => {
    setCustomInput(value);
    const n = Number(value);
    if (Number.isFinite(n) && n >= MIN_CHRISTMAS_DAY_COUNT && n <= MAX_CHRISTMAS_DAY_COUNT) {
      setDayCount(Math.round(n));
    }
  };

  const activeModeInfo = useMemo(
    () => CHRISTMAS_MODES.find((m) => m.id === mode),
    [mode],
  );

  return (
    <>
      <Helmet>
        <title>Christmas Activity Generator | Online Spin Wheel</title>
        <meta
          name="description"
          content="Free Christmas activity generator for Family, Kids, Office, or Kindness mode. Get a full month of no-repeat activities in one click, no signup."
        />
        <link rel="canonical" href={CANONICAL} />
        <meta property="og:title" content="Christmas Activity Generator" />
        <meta
          property="og:description"
          content="Generate a whole month of no-repeat Christmas activities in one click. Four modes, re-roll any day, no signup."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:image" content={`${SITE_ORIGIN}/og-image.png`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">
          {JSON.stringify([
            breadcrumbListJsonLd([
              { name: "Home", url: `${SITE_ORIGIN}/` },
              { name: "Christmas Activity Generator" },
            ]),
            webApplicationJsonLd({
              name: "Christmas Activity Generator",
              description:
                "Generates a full, no-repeat set of Christmas activities for Family, Kids, Office, or Kindness mode in one click. Not date-locked, each entry re-rollable.",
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

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="px-1">/</li>
            <li className="text-foreground font-medium">Christmas Activity Generator</li>
          </ol>
        </nav>

        <h1 className="dz-display text-3xl sm:text-4xl md:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
          Generate a whole month of Christmas activities in one click
        </h1>
        <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10 max-w-2xl">
          Pick a mode and how many days you want, then generate the full set at
          once, not one activity at a time. It is not tied to today's date, so it
          works the same in early December or the middle of July. Do not like one
          entry? Re-roll just that one. Nothing is saved on a server.
        </p>

        <div className="space-y-6 md:space-y-8">
          <Card className="p-6 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold mb-5">1. Choose a mode</h2>
            <ToggleGroup
              type="single"
              value={mode}
              onValueChange={(v) => v && setMode(v as ChristmasMode)}
              className="flex-wrap justify-start gap-2"
            >
              {CHRISTMAS_MODES.map((m) => {
                const Icon = MODE_ICONS[m.id];
                return (
                  <ToggleGroupItem
                    key={m.id}
                    value={m.id}
                    aria-label={m.label}
                    className="gap-2 border border-border data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {m.label}
                  </ToggleGroupItem>
                );
              })}
            </ToggleGroup>
            {activeModeInfo && (
              <p className="text-sm text-muted-foreground mt-3">{activeModeInfo.description}</p>
            )}
          </Card>

          <Card className="p-6 md:p-8">
            <h2 className="text-xl md:text-2xl font-bold mb-5">2. How many days?</h2>
            <div className="flex flex-wrap items-center gap-3">
              <ToggleGroup
                type="single"
                value={customInput ? "" : String(dayCount)}
                onValueChange={handleDayCountPreset}
                className="justify-start gap-2"
              >
                {CHRISTMAS_DAY_COUNT_PRESETS.map((n) => (
                  <ToggleGroupItem
                    key={n}
                    value={String(n)}
                    aria-label={`${n} days`}
                    className="border border-border data-[state=on]:border-primary data-[state=on]:bg-primary/10 data-[state=on]:text-primary"
                  >
                    {n}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min={MIN_CHRISTMAS_DAY_COUNT}
                  max={MAX_CHRISTMAS_DAY_COUNT}
                  placeholder="Custom"
                  value={customInput}
                  onChange={(e) => handleCustomInput(e.target.value)}
                  className="w-24"
                  aria-label="Custom number of days"
                />
                <span className="text-sm text-muted-foreground">days (1-31)</span>
              </div>
            </div>
          </Card>

          <div className="flex justify-center">
            <Button size="lg" onClick={handleGenerate} className="gap-2 text-base px-8">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
              Generate {dayCount}-day plan
            </Button>
          </div>

          {plan && (
            <Card className="p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="text-xl md:text-2xl font-bold">
                  Your {activeModeInfo?.label.toLowerCase()} plan
                </h2>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={handleCopyLink} className="gap-2">
                    <Link2 className="h-4 w-4" aria-hidden="true" />
                    Copy link
                  </Button>
                  <Button variant="outline" size="sm" onClick={handlePrint} className="gap-2">
                    <Printer className="h-4 w-4" aria-hidden="true" />
                    Print
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleGenerate} className="gap-2">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Start over
                  </Button>
                </div>
              </div>
              <ol className="space-y-3">
                {plan.map((activity, i) => (
                  <li
                    key={`${i}-${activity.slice(0, 12)}`}
                    className="flex items-start gap-3 p-3 rounded-lg border border-border bg-background"
                  >
                    <span className="flex-shrink-0 text-sm font-semibold text-primary w-16">
                      Day {i + 1}
                    </span>
                    <span className="flex-1 text-sm md:text-base">{activity}</span>
                    <button
                      type="button"
                      onClick={() => handleReroll(i)}
                      aria-label={`Re-roll day ${i + 1}`}
                      className="flex-shrink-0 p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-primary transition-colors"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <h2 className="dz-display text-xl md:text-3xl font-bold mb-4">Need something more specific?</h2>
            <p className="text-sm md:text-base text-muted-foreground mb-4">
              This generator covers open-ended activities, not every holiday task.
              A few of those are already their own tool:
            </p>
            <ul className="space-y-2 text-sm md:text-base">
              <li>
                Drawing names for a gift exchange:{" "}
                <Link to="/secret-santa-wheel-generator" className="text-primary underline underline-offset-2 font-medium">
                  Secret Santa wheel generator
                </Link>
              </li>
              <li>
                Deciding what to cook:{" "}
                <Link to="/dinner-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
                  Dinner picker wheel
                </Link>
              </li>
              <li>
                Picking a movie for movie night:{" "}
                <Link to="/movie-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
                  Movie picker wheel
                </Link>
              </li>
            </ul>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8">
            <h2 className="dz-display text-xl md:text-3xl font-bold mb-4">
              How this differs from an advent calendar
            </h2>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-3">
              A typical advent calendar locks each day's activity to its real
              calendar date, so opening it on December 20th still only shows you
              that one day. This generator produces the whole plan at once,
              regardless of what today's date is, and every entry can be
              re-rolled on its own without starting over.
            </p>
            <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
              Every activity is written specifically for this tool, organized by
              mode rather than kept as one generic list, and nothing is sent to a
              server when you generate or re-roll.
            </p>
          </Card>

          <Card className="dz-rise rounded-[1.5rem] p-6 md:p-8" id="faq">
            <h2 className="dz-display text-xl md:text-3xl font-bold mb-5">
              Christmas activity generator questions, answered
            </h2>
            <div className="space-y-5">
              {FAQS.map((f) => (
                <div key={f.question}>
                  <h3 className="font-semibold mb-1">{f.question}</h3>
                  <p className="text-sm md:text-base text-muted-foreground leading-relaxed">
                    {f.answer}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </article>
    </>
  );
};

export default ChristmasActivityGenerator;
