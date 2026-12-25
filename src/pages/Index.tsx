import { SpinWheel } from "@/components/SpinWheel";
import { WheelDirectory } from "@/components/WheelDirectory";
import { AdSlot } from "@/components/AdSlot";
import { FaqAccordion } from "@/components/FaqAccordion";
import { DepthDisc } from "@/components/depth/DepthDisc";
import { fanVars, sliceVars, staggerVars } from "@/components/depth/depthVars";
import {
  ListPlus,
  Play,
  Trophy,
  GraduationCap,
  Gift,
  Users,
  UtensilsCrossed,
  Gamepad2,
  ShieldCheck,
} from "lucide-react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import {
  ORGANIZATION_ID,
  faqPageJsonLd,
  SITE_ORIGIN,
  screenshotImageObject,
  siteIdentityJsonLd,
} from "@/lib/schema";
import { getToolScreenshot } from "@/lib/pageImages";
import { ToolScreenshotFigure } from "@/components/ToolScreenshotFigure";

const HOME_SCREENSHOT = getToolScreenshot("home");
import { getAllBlogPosts } from "@/data/blogPosts";
import { useStreamerMode } from "@/lib/useStreamerMode";
import { BLOG_INDEX_PATH } from "@/lib/siteInternalLinks";

const FEATURED_BLOG_SLUGS = [
  "best-spin-wheel-games-for-students",
  "best-icebreaker-games-office-meetings",
  "spin-wheel-team-building-activities",
  "classroom-spinner-beyond-name-picking",
] as const;

const HOME_FAQS: { question: string; answer: string }[] = [
  {
    question: "What is the maximum number of entries I can add?",
    answer:
      "There is no hard limit. You can paste hundreds of names at once (up to 400 lines per paste) and the wheel resizes every segment automatically. For readability, keep it under about 20 visible slices; larger lists still pick fairly.",
  },
  {
    question: "Can I save a wheel to reuse later?",
    answer:
      "Yes. Your entries are stored in your browser's local storage, so the same names are waiting the next time you open the page on that device. Use Reset to bring back the sample names, or Clear all to start fresh.",
  },
  {
    question: "Can I share my wheel or the result?",
    answer:
      "Yes. Use Copy link above the wheel to bookmark your exact entries in the link (no account). After a giveaway spin on the winner picker, raffle, or name picker wheels, tap Get proof link for a verifiable result page you can paste on Instagram or TikTok.",
  },
  {
    question: "What is streamer mode?",
    answer:
      "Streamer mode switches the page to a solid chroma-key background (green, blue, or magenta by default, or pick any color) and hides the site header, footer, and marketing sections so OBS or Streamlabs can key out everything except the wheel. Turn it on with the toggle above any wheel, choose a background color, then use Copy link to share that stream-ready setup.",
  },
  {
    question: "Does it work on mobile phones and tablets?",
    answer:
      "Yes. The wheel is fully responsive and touch-friendly, just tap the wheel to spin, with no app to install. It runs in any modern browser on phones, tablets, laptops, and classroom smartboards.",
  },
  {
    question: "How do I remove a winner so they aren't picked again?",
    answer:
      "After a spin, the winner dialog has a Remove Winner button that deletes that entry from the wheel. You can also delete any entry manually in the list, which is ideal for multi-round draws.",
  },
  {
    question: "Is the wheel really random?",
    answer:
      "Yes. Each spin uses the browser's secure random number generator, the same kind of randomness used for encryption, and the pointer lands based on segment size, so every equal-sized entry has exactly the same chance. Spins are independent, so past results never affect the next one.",
  },
  {
    question: "Can I earn money by spinning a wheel?",
    answer:
      "No. This is a decision tool, not a game of chance with payouts. The wheel picks a random entry from a list you create, and nothing is wagered, won, or paid out here. Businesses and streamers do use it to award prizes they are giving away themselves, but the wheel never handles entry fees, deposits, or payments.",
  },
  {
    question: "Can I make some entries more likely to win?",
    answer:
      "Not on this wheel. Every entry here gets an equal slice, so the odds stay identical for everyone. For deliberately uneven odds, use the yes or no wheel, the random name picker, or the coin flip wheel. On the yes or no wheel and the name picker, a weight of 3 gives that option three equal slices, so three times the chance of a weight of 1.",
  },
];

const HOW_TO_STEPS: {
  icon: typeof ListPlus;
  title: string;
  text: string;
}[] = [
  {
    icon: ListPlus,
    title: "Add your entries",
    text: "Type or paste names, numbers, or choices into the panel beside the wheel, one per line, up to 400 at a time.",
  },
  {
    icon: Play,
    title: "Spin it",
    text: "Click \u201CSpin the Wheel\u201D or tap the wheel itself, then watch it slow down until the pointer on the right settles on one segment.",
  },
  {
    icon: Trophy,
    title: "Use the winner",
    text: "Read the highlighted result, then remove that entry for a multi-round draw or spin again to pick another.",
  },
];

/** Slice color per step: violet, gold, cyan. */
const HOW_TO_SLICES = [0, 3, 5] as const;

const USE_CASES: {
  icon: typeof GraduationCap;
  title: string;
  body: ReactNode;
}[] = [
  {
    icon: Gift,
    title: "Giveaways & raffles",
    body: (
      <>
        Run ticket-number draws with proof links on the{" "}
        <Link to="/raffle-wheel" className="text-primary underline underline-offset-2 font-medium">
          raffle wheel
        </Link>{" "}
        or paste @handles on the{" "}
        <Link to="/winner-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
          winner picker wheel
        </Link>
        .
      </>
    ),
  },
  {
    icon: GraduationCap,
    title: "Teachers & classrooms",
    body: (
      <>
        Open the{" "}
        <Link to="/classroom-spinner" className="text-primary underline underline-offset-2 font-medium">
          classroom spinner
        </Link>{" "}
        for student picking, teams, and a timer, or use the{" "}
        <Link to="/random-student-picker" className="text-primary underline underline-offset-2 font-medium">
          random student picker
        </Link>
        .
      </>
    ),
  },
  {
    icon: Trophy,
    title: "Prize & promo spins",
    body: (
      <>
        Label slices for store giveaways and stream rewards with the{" "}
        <Link to="/raffle-wheel" className="text-primary underline underline-offset-2 font-medium">
          raffle / prize wheel
        </Link>
        .
      </>
    ),
  },
  {
    icon: Users,
    title: "Teams & meetings",
    body: (
      <>
        Assign tasks, pick a presenter, or split people into squads with the{" "}
        <Link to="/team-generator-wheel" className="text-primary underline underline-offset-2 font-medium">
          team generator wheel
        </Link>
        .
      </>
    ),
  },
  {
    icon: UtensilsCrossed,
    title: "Food & movie nights",
    body: (
      <>
        Settle &ldquo;where do we eat?&rdquo; and &ldquo;what do we watch?&rdquo; with the{" "}
        <Link to="/dinner-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
          dinner picker wheel
        </Link>{" "}
        and{" "}
        <Link to="/movie-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
          movie picker wheel
        </Link>
        .
      </>
    ),
  },
  {
    icon: Gamepad2,
    title: "Name picker comparisons",
    body: (
      <>
        Evaluating WheelOfNames-style tools? See{" "}
        <Link to="/wheel-of-names-alternative" className="text-primary underline underline-offset-2 font-medium">
          how we compare with other name pickers
        </Link>
        , or spin the{" "}
        <Link to="/random-name-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
          random name picker
        </Link>
        .
      </>
    ),
  },
];

const Index = () => {
  const { streamerMode } = useStreamerMode();
  const featuredPosts = FEATURED_BLOG_SLUGS.map((slug) =>
    getAllBlogPosts().find((p) => p.slug === slug),
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <>
      <Helmet>
        <title>
          Spin the Wheel, Free Online Spin Wheel &amp; Random Picker
        </title>
        <meta
          name="description"
          content="Spin the wheel for a fair, random pick. Add names, numbers, or choices and let crypto-grade randomness decide. No signup, and it works on any device."
        />
        <link rel="canonical" href="https://onlinespinwheel.fun/" />

        <meta property="og:title" content="Spin the Wheel, Free Online Spin Wheel & Random Picker" />
        <meta
          property="og:description"
          content="Free online spin wheel and random picker. Add names or numbers, spin, and get a fair result powered by crypto-grade randomness. No signup, works on any device."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://onlinespinwheel.fun/" />
        <meta property="og:image" content="https://onlinespinwheel.fun/og-image.png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="Online Spin Wheel, free random picker" />
        <meta property="og:site_name" content="Online Spin Wheel" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Spin the Wheel, Free Online Spin Wheel & Random Picker" />
        <meta
          name="twitter:description"
          content="Free online spin wheel and random picker. Add names or numbers, spin, and get a fair result. No signup, works on any device."
        />
        <meta name="twitter:image" content="https://onlinespinwheel.fun/og-image.png" />
        <meta name="twitter:site" content="@OnlineSpinWheel" />
        <meta name="twitter:creator" content="@OnlineSpinWheel" />

        <script type="application/ld+json">{JSON.stringify(siteIdentityJsonLd())}</script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Online Spin Wheel",
            description:
              "Free online spin wheel and random picker for names, numbers, prizes, classrooms, teams, and fair decisions. Results use secure browser randomness and work on any device with no signup.",
            url: "https://onlinespinwheel.fun/",
            applicationCategory: "UtilityApplication",
            operatingSystem: "Web Browser",
            isAccessibleForFree: true,
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "USD",
            },
            publisher: {
              "@id": ORGANIZATION_ID,
            },
            ...(HOME_SCREENSHOT
              ? { screenshot: screenshotImageObject(HOME_SCREENSHOT) }
              : {}),
          })}
        </script>

        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: "https://onlinespinwheel.fun/",
              },
            ],
          })}
        </script>


        <script type="application/ld+json">
          {JSON.stringify(
            faqPageJsonLd(
              HOME_FAQS.map((faq) => ({ q: faq.question, a: faq.answer })),
              { pageUrl: `${SITE_ORIGIN}/` },
            ),
          )}
        </script>
      </Helmet>

      <article>
        {/* Hero Section, interactive wheel (unchanged) */}
        <section
          id="spin-wheel"
          className={`w-full pt-2 sm:pt-3 md:pt-4 lg:pt-5 pb-4 sm:pb-6 md:pb-8 lg:pb-10 relative ${
            streamerMode ? "" : "dz-horizon dz-horizon--still overflow-clip bg-gradient-to-b from-background to-muted/20"
          }`}
          itemScope
          itemType="https://schema.org/WebPageElement"
        >
          <SpinWheel />
        </section>

        {!streamerMode ? (
          <>
        {/* H1 + direct-answer paragraph, set on a perspective horizon of rings */}
        <section
          id="intro-answer"
          className="dz-horizon w-full px-4 sm:px-6 lg:px-8 pt-8 pb-16 sm:pt-12 sm:pb-24 md:pb-28 overflow-clip"
        >
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="dz-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-5 sm:mb-6">
              Spin the Wheel, Free Online Spin Wheel &amp; Random Picker
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Online Spin Wheel is a free random picker: add names, numbers, or
              choices, then spin to get one fair result. It chooses winners with
              the same secure randomness browsers use for encryption, so every
              entry has an equal chance. No signup or install, it works instantly
              on phones, tablets, and computers.
            </p>
          </div>
        </section>

        {/* How to spin the wheel: the wheel's layers pull apart as the three steps scroll past */}
        <section
          id="how-to-spin"
          className="dz-timeline w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24 bg-muted/30 overflow-clip"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-10 sm:mb-14 text-center">
              How to spin the wheel
            </h2>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 items-start">
              <div className="lg:sticky lg:top-28 mx-auto w-full max-w-[240px] sm:max-w-[320px] lg:max-w-[460px]">
                <DepthDisc motion="separate" />
              </div>
              <ol className="dz-stagger space-y-4 sm:space-y-6 lg:py-10">
                {HOW_TO_STEPS.map((step, i) => (
                  <li
                    key={step.title}
                    style={staggerVars(i)}
                    className="dz-plate flex gap-4 sm:gap-6 items-start p-5 sm:p-8"
                  >
                    <span aria-hidden="true" className="dz-numeral text-4xl sm:text-6xl w-11 sm:w-16 shrink-0 pt-1">
                      {`0${i + 1}`}
                    </span>
                    <div className="min-w-0">
                      <div className="dz-tile w-10 h-10 mb-4" style={sliceVars(HOW_TO_SLICES[i])}>
                        <step.icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg sm:text-xl font-semibold mb-2">
                        {step.title}
                      </h3>
                      <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                        {step.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            {HOME_SCREENSHOT ? (
              <div className="dz-tilt-in mt-12 sm:mt-16">
                <ToolScreenshotFigure shot={HOME_SCREENSHOT} />
              </div>
            ) : null}
          </div>
        </section>

        {/* What is an online spin wheel */}
        <section
          id="what-is-a-spin-wheel"
          className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24"
        >
          <div className="dz-rise max-w-3xl mx-auto">
            <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-6 sm:mb-8 text-center">
              What is an online spin wheel?
            </h2>
            <div className="space-y-5 text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
              <p className="text-base sm:text-lg md:text-2xl text-foreground/90 leading-snug md:leading-snug font-medium">
                An online spin wheel is a browser tool that picks one option at
                random from a list you type in. You add your entries, press spin,
                and a pointer lands on a single result in front of everyone
                watching.
              </p>
              <p>
                The visual part is what makes it useful. Saying &ldquo;I picked Sara
                at random&rdquo; invites doubt, while letting a wheel spinner land
                on Sara in front of the class or the chat does not. The same tool
                works as a random picker for names, a decision wheel for everyday
                choices, and a prize wheel for giveaways. Nothing installs, and it
                behaves the same way on a phone, a tablet, a laptop, or a classroom
                smartboard.
              </p>
            </div>
          </div>
        </section>

        {/* Reserved ad region: below interactive wheel + how-to, away from Spin CTA (accidental-click policy). */}
        <section
          id="home-ad-mid"
          className="w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
          aria-hidden="true"
        >
          <div className="max-w-3xl mx-auto">
            <AdSlot />
          </div>
        </section>

        {/* What people use this wheel for: cards fan in from depth and land flat */}
        <section
          id="use-cases"
          className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24 overflow-clip"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-10 sm:mb-14 text-center">
              What people use this wheel for
            </h2>
            <div className="dz-fan grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {USE_CASES.map((uc, i) => (
                <div key={uc.title} style={fanVars(i)} className="dz-plate dz-lift h-full p-6 sm:p-7">
                  <div className="dz-tile w-11 h-11 mb-5" style={sliceVars(i)}>
                    <uc.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold mb-2">
                    {uc.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {uc.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why our results are fair: the disc settles flat, every slice the same size */}
        <section
          id="why-fair"
          className="dz-timeline w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24 bg-muted/30 overflow-clip"
        >
          <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 items-center">
            <div className="dz-rise">
              <div className="flex items-center gap-4 mb-6 sm:mb-8">
                <div className="dz-tile w-12 h-12 shrink-0" style={sliceVars(4)}>
                  <ShieldCheck className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold">
                  Why our results are fair
                </h2>
              </div>
              <div className="space-y-4 text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
                <p>
                  Every spin starts with a fresh random value from the browser&apos;s
                  secure generator, the same kind of randomness used for encryption
                  keys, not a simple predictable formula. That value sets the
                  wheel&apos;s speed and friction, and where the pointer stops depends
                  purely on each segment&apos;s size, so equal-sized slices give every
                  entry identical odds. Spins are also independent: the wheel has no
                  memory, so a name that just won is exactly as likely to win again
                  next time.
                </p>
                <p>
                  We publish the test instead of asking you to take our word for it.
                  Our fairness study ran 100,000 simulated spins across ten wheel
                  sizes, from 2 segments up to 36, and put every one of them through a
                  chi-square uniformity test. The per-slice counts and the raw dataset
                  are both published, so you can redo the arithmetic yourself.
                </p>
                <p>
                  It all runs on your device, your entries never touch our servers.
                  Learn more about{" "}
                  <Link to="/how-randomness-works" className="text-primary underline underline-offset-2 font-medium">
                    how randomness works
                  </Link>{" "}
                  or read the{" "}
                  <Link to="/spin-wheel-fairness-study" className="text-primary underline underline-offset-2 font-medium">
                    spin wheel fairness study
                  </Link>
                  .
                </p>
              </div>
            </div>
            <div className="mx-auto w-full max-w-[240px] sm:max-w-[320px] lg:max-w-[420px] order-first lg:order-none">
              <DepthDisc motion="settle" pose="flat" showChip={false} />
            </div>
          </div>
        </section>

        {/* Is the wheel rigged */}
        <section
          id="is-the-wheel-rigged"
          className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24"
        >
          <div className="dz-rise max-w-3xl mx-auto">
            <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-6 sm:mb-8 text-center">
              Is the wheel rigged, and why does it repeat names?
            </h2>
            <div className="space-y-5 text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed">
              <p className="text-base sm:text-lg md:text-2xl text-foreground/90 leading-snug md:leading-snug font-medium">
                The wheel is not rigged, and a repeat winner is what a fair wheel
                genuinely looks like. Every spin is an independent event, so a name
                that just won carries exactly the same chance on the next spin as
                everyone else on the wheel.
              </p>
              <p>
                Streaks feel wrong because people expect randomness to even itself
                out as it goes. It does not. Flip a fair coin ten times and runs of
                three or four heads are ordinary, and the same holds here, so one
                name coming up twice across a short set of spins is unremarkable
                rather than a sign of a thumb on the scale.
              </p>
              <p>
                Color, position, and the order you typed names in change nothing.
                Only slice size moves the odds, and on this wheel every entry gets
                an identical slice. If you want odds that are deliberately uneven,
                the{" "}
                <Link to="/yes-or-no-wheel" className="text-primary underline underline-offset-2 font-medium">
                  yes or no wheel
                </Link>
                , the{" "}
                <Link to="/random-name-picker-wheel" className="text-primary underline underline-offset-2 font-medium">
                  random name picker
                </Link>
                , and the{" "}
                <Link to="/coin-flip-wheel" className="text-primary underline underline-offset-2 font-medium">
                  coin flip wheel
                </Link>{" "}
                all support weighted odds. If you want each name drawn only once,
                use Remove Winner after each spin.
              </p>
            </div>
          </div>
        </section>

        {featuredPosts.length > 0 && (
          <section
            id="featured-blog-posts"
            className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 bg-background border-t border-border/40 overflow-clip"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-3 text-foreground">
                From our blog
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-8 sm:mb-10">
                Guides for fair picks, team icebreakers, and seasonal giveaways.
              </p>
              <ul className="dz-stagger grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featuredPosts.map((post, i) => (
                  <li key={post.slug} style={staggerVars(i)}>
                    <Link
                      to={`${BLOG_INDEX_PATH}/${post.slug}`}
                      className="dz-plate dz-lift group flex flex-col h-full p-6 hover:border-primary/40"
                    >
                      <span aria-hidden="true" className="block h-1 w-10 rounded-full mb-5" style={{ background: `hsl(var(--dz-s${(i % 8) + 1}))` }} />
                      <h3 className="text-base sm:text-lg font-semibold text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-3">
                        {post.title.replace(/\s*\|\s*Online Spin Wheel\s*$/i, "")}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-3">
                        {post.excerpt}
                      </p>
                      <span className="inline-block mt-auto pt-4 text-sm font-medium text-primary group-hover:underline">
                        Read article →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-8 text-sm text-muted-foreground">
                <Link to={BLOG_INDEX_PATH} className="text-primary underline underline-offset-2 font-medium">
                  View all blog posts
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* Popular spin wheels, curated grid */}
        <WheelDirectory />

        {/* FAQ */}
        <section
          id="homepage-faq"
          className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24"
        >
          <div className="dz-rise max-w-3xl mx-auto">
            <h2 className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold mb-8 sm:mb-10 text-center">
              Frequently asked questions
            </h2>
            <FaqAccordion
              items={HOME_FAQS}
              includeSchema
              itemClassName="mb-3 rounded-2xl border border-border/60 bg-card/60 px-4 sm:px-6 last:mb-0 data-[state=open]:border-primary/40"
              triggerClassName="text-base sm:text-lg font-bold"
              answerClassName="text-sm sm:text-base pb-1"
            />
          </div>
        </section>
          </>
        ) : null}
      </article>
    </>
  );
};

export default Index;
