import { SpinWheel } from "@/components/SpinWheel";
import { WheelDirectory } from "@/components/WheelDirectory";
import { AdSlot } from "@/components/AdSlot";
import { FaqAccordion } from "@/components/FaqAccordion";
import { BlogFeaturedImage } from "@/components/BlogFeaturedImage";
import { WheelArt } from "@/components/depth/WheelArt";
import { HowToArt } from "@/components/depth/HowToArt";
import { fanVars, sliceVars, staggerVars } from "@/components/depth/depthVars";
import {
  Trophy,
  GraduationCap,
  Gift,
  Users,
  UtensilsCrossed,
  Gamepad2,
} from "lucide-react";
import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import type { CSSProperties, ReactNode } from "react";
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
  title: string;
  text: string;
}[] = [
  {
    title: "Add your entries",
    text: "Type or paste names, numbers, or choices into the panel beside the wheel, one per line, up to 400 at a time.",
  },
  {
    title: "Spin it",
    text: "Click \u201CSpin the Wheel\u201D or tap the wheel itself, then watch it slow down until the pointer on the right settles on one segment.",
  },
  {
    title: "Use the winner",
    text: "Read the highlighted result, then remove that entry for a multi-round draw or spin again to pick another.",
  },
];

/** Slice color per step. */
const HOW_TO_SLICES = [2, 4, 0] as const;

/** Column span (of 6) for each use-case tile, so the grid reads 2 + 3 + 1 instead of six equal boxes. */
const USE_CASE_SPANS = [
  "lg:col-span-3",
  "lg:col-span-3",
  "lg:col-span-2",
  "lg:col-span-2",
  "lg:col-span-2",
  "sm:col-span-2 lg:col-span-6",
] as const;

const USE_CASE_SLICES = [7, 5, 1, 3, 6, 4] as const;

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
        <Link to="/raffle-wheel" className="font-semibold">
          raffle wheel
        </Link>{" "}
        or paste @handles on the{" "}
        <Link to="/winner-picker-wheel" className="font-semibold">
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
        <Link to="/classroom-spinner" className="font-semibold">
          classroom spinner
        </Link>{" "}
        for student picking, teams, and a timer, or use the{" "}
        <Link to="/random-student-picker" className="font-semibold">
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
        <Link to="/raffle-wheel" className="font-semibold">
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
        <Link to="/team-generator-wheel" className="font-semibold">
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
        <Link to="/dinner-picker-wheel" className="font-semibold">
          dinner picker wheel
        </Link>{" "}
        and{" "}
        <Link to="/movie-picker-wheel" className="font-semibold">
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
        <Link to="/wheel-of-names-alternative" className="font-semibold">
          how we compare with other name pickers
        </Link>
        , or spin the{" "}
        <Link to="/random-name-picker-wheel" className="font-semibold">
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
          className="w-full pt-2 sm:pt-3 md:pt-4 lg:pt-5 pb-4 sm:pb-6 md:pb-8 lg:pb-10 relative"
          itemScope
          itemType="https://schema.org/WebPageElement"
        >
          <SpinWheel />
        </section>

        {!streamerMode ? (
          <>
        {/* H1 + direct-answer paragraph, above the crown of a giant wheel that turns as you scroll */}
        <section
          id="intro-answer"
          className="dz-crown w-full px-4 sm:px-6 lg:px-8 pt-8 sm:pt-20 md:pt-24"
        >
          <WheelArt slices={16} hub={false} className="dz-crown__wheel" style={{ "--turn-from": "-14deg", "--turn-to": "50deg" } as CSSProperties} />
          <span aria-hidden="true" className="dz-pointer" />
          <div className="max-w-5xl mx-auto text-center">
            <h1 className="dz-display text-[2.5rem] sm:text-6xl lg:text-7xl xl:text-[5.25rem] mb-6 sm:mb-8">
              Spin the Wheel, Free Online Spin Wheel &amp; Random Picker
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Online Spin Wheel is a free random picker: add names, numbers, or
              choices, then spin to get one fair result. It chooses winners with
              the same secure randomness browsers use for encryption, so every
              entry has an equal chance. No signup or install, it works instantly
              on phones, tablets, and computers.
            </p>
          </div>
        </section>

        {/* How to spin the wheel: three slices that stack as you scroll */}
        <section
          id="how-to-spin"
          className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl mb-8 sm:mb-12">
              How to spin the wheel
            </h2>
            <ol className="dz-stack space-y-4 sm:space-y-6">
              {HOW_TO_STEPS.map((step, i) => (
                <li
                  key={step.title}
                  style={{ ...staggerVars(i), ...sliceVars(HOW_TO_SLICES[i]) }}
                  className="dz-slice dz-step grid md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] md:min-h-[24rem]"
                >
                  <div className="flex flex-col justify-between gap-5 sm:gap-10 p-6 sm:p-10 lg:p-12">
                    <span aria-hidden="true" className="dz-numeral text-6xl sm:text-8xl lg:text-9xl">
                      {`0${i + 1}`}
                    </span>
                    <div>
                      <h3 className="dz-display text-3xl sm:text-4xl lg:text-5xl mb-3">
                        {step.title}
                      </h3>
                      <p className="text-base sm:text-lg leading-relaxed max-w-md">
                        {step.text}
                      </p>
                    </div>
                  </div>
                  <HowToArt step={i} />
                </li>
              ))}
            </ol>
            {HOME_SCREENSHOT ? (
              <div className="mt-10 sm:mt-24">
                <ToolScreenshotFigure shot={HOME_SCREENSHOT} />
              </div>
            ) : null}
          </div>
        </section>

        {/* What is an online spin wheel */}
        <section
          id="what-is-a-spin-wheel"
          className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24"
        >
          <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl">
              What is an online spin wheel?
            </h2>
            <div className="space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
              <p className="text-xl md:text-[1.7rem] text-foreground leading-snug md:leading-[1.35] font-medium">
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

        {/* What people use this wheel for: solid slices of different sizes */}
        <section
          id="use-cases"
          className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24 overflow-clip"
        >
          <div className="max-w-6xl mx-auto">
            <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl mb-8 sm:mb-12">
              What people use this wheel for
            </h2>
            <div className="dz-fan grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
              {USE_CASES.map((uc, i) => (
                <div
                  key={uc.title}
                  style={{ ...fanVars(i), ...sliceVars(USE_CASE_SLICES[i]) }}
                  className={`dz-slice rounded-[1.75rem] flex p-5 sm:p-8 ${
                    i === USE_CASES.length - 1
                      ? "gap-4 sm:items-center sm:gap-10"
                      : "gap-4 sm:flex-col sm:justify-between sm:gap-10 lg:min-h-[17rem]"
                  } ${USE_CASE_SPANS[i]}`}
                >
                  <uc.icon className="h-8 w-8 sm:h-11 sm:w-11 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <h3 className="dz-display text-2xl sm:text-[1.75rem] mb-2">
                      {uc.title}
                    </h3>
                    <p className="text-base leading-relaxed max-w-xl">
                      {uc.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why our results are fair: eight equal slices, one full band of color */}
        <section
          id="why-fair"
          style={sliceVars(3)}
          className="dz-slice dz-timeline w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24 lg:py-32 my-8 sm:my-12 overflow-clip"
        >
          <div className="relative max-w-6xl mx-auto">
            <div className="relative z-10 lg:max-w-[56%]">
              <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl mb-8 sm:mb-10">
                Why our results are fair
              </h2>
              <div className="space-y-5 text-base md:text-lg leading-relaxed">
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
                  <Link to="/how-randomness-works" className="font-semibold">
                    how randomness works
                  </Link>{" "}
                  or read the{" "}
                  <Link to="/spin-wheel-fairness-study" className="font-semibold">
                    spin wheel fairness study
                  </Link>
                  .
                </p>
              </div>
            </div>
            <WheelArt
              color="hsl(0 0% 100%)"
              rim={false}
              hub={false}
              faceClassName="dz-apart"
              className="!hidden lg:!block lg:!absolute lg:w-[620px] lg:top-1/2 lg:-translate-y-1/2 lg:left-[64%]"
            />
          </div>
        </section>

        {/* Is the wheel rigged */}
        <section
          id="is-the-wheel-rigged"
          className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24"
        >
          <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl lg:sticky lg:top-28 lg:self-start">
              Is the wheel rigged, and why does it repeat names?
            </h2>
            <div className="space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
              <p className="text-xl md:text-[1.7rem] text-foreground leading-snug md:leading-[1.35] font-medium">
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
            className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24 overflow-clip"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl mb-4 text-foreground">
                From our blog
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-muted-foreground mb-8 sm:mb-10">
                Guides for fair picks, team icebreakers, and seasonal giveaways.
              </p>
              <ul className="dz-stagger grid gap-x-6 gap-y-6 sm:gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                {featuredPosts.map((post, i) => (
                  <li key={post.slug} style={staggerVars(i)}>
                    <Link
                      to={`${BLOG_INDEX_PATH}/${post.slug}`}
                      className="group grid grid-cols-[7.5rem_minmax(0,1fr)] grid-rows-[auto_auto_1fr] gap-x-4 rounded-2xl sm:flex sm:flex-col sm:h-full"
                    >
                      <BlogFeaturedImage
                        slug={post.slug}
                        alt=""
                        className="rounded-xl sm:rounded-2xl sm:mb-5 shrink-0 row-span-3 self-start !aspect-square sm:!aspect-[40/21]"
                        imageClassName="transition-[scale] duration-500 group-hover:[scale:1.04]"
                        sizes="(min-width: 1024px) 280px, (min-width: 640px) 50vw, 100vw"
                      />
                      <h3 className="text-base sm:text-xl font-bold leading-snug text-foreground group-hover:text-primary transition-colors mb-2 line-clamp-3">
                        {post.title.replace(/\s*\|\s*Online Spin Wheel\s*$/i, "")}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 sm:line-clamp-3">
                        {post.excerpt}
                      </p>
                      <span className="inline-block mt-auto pt-1 sm:pt-4 text-sm font-medium text-primary group-hover:underline">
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
          className="w-full px-4 sm:px-6 lg:px-8 py-11 sm:py-24"
        >
          <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
            <h2 className="dz-display text-4xl sm:text-5xl md:text-6xl lg:sticky lg:top-28 lg:self-start">
              Frequently asked questions
            </h2>
            <FaqAccordion
              items={HOME_FAQS}
              includeSchema
              itemClassName="border-b border-border first:border-t"
              triggerClassName="dz-font text-lg sm:text-xl font-bold py-5"
              answerClassName="text-base md:text-lg max-w-2xl pb-3"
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
