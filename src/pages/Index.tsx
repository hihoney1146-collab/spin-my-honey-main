import { SpinWheel } from "@/components/SpinWheel";
import { WheelDirectory } from "@/components/WheelDirectory";
import { AdSlot } from "@/components/AdSlot";
import { FaqAccordion } from "@/components/FaqAccordion";
import { BlogFeaturedImage } from "@/components/BlogFeaturedImage";
import { BackToWheel } from "@/components/depth/BackToWheel";
import { FilmCanvas, FilmStill } from "@/components/depth/WheelStage";
import { sliceVars, staggerVars } from "@/components/depth/depthVars";
import { EIGHT_SLICE_RUN } from "@/data/fairnessHighlight";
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
import { useRef, type ReactNode } from "react";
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
import { getBlogSummaries } from "@/data/blogIndex";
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
      "You can add 5,000+ entries. Paste them all at once, one per line, and the wheel resizes every segment automatically. For readability, keep it under about 20 visible slices; very large lists show colors without names on the slices and still pick fairly.",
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
    text: "Type or paste names, numbers, or choices into the panel beside the wheel, one per line. It holds 5,000+ entries.",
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
const HOW_TO_SLICES = [0, 1, 3] as const;

const USE_CASE_SLICES = [0, 2, 1, 7, 6, 5] as const;

/** The study's counts as shares of the largest, for the bars in the film. */
const EIGHT_SLICE_SHARES = EIGHT_SLICE_RUN.wins
  .map((wins) => (wins / Math.max(...EIGHT_SLICE_RUN.wins)).toFixed(3))
  .join(",");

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
  const filmRef = useRef<HTMLElement>(null);
  const featuredPosts = FEATURED_BLOG_SLUGS.map((slug) =>
    getBlogSummaries().find((p) => p.slug === slug),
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

      <article ref={filmRef} data-film="home" data-film-bars={EIGHT_SLICE_SHARES} className="fx-film">
        <FilmCanvas rootRef={filmRef} />

        {/* The tool itself. The site's other wheels circle behind it. */}
        <section
          id="spin-wheel"
          data-scene="tool"
          className="fx-hall w-full pb-8 lg:pb-12"
          itemScope
          itemType="https://schema.org/WebPageElement"
        >
          <div className="fx-rays" aria-hidden="true" />
          <div className="relative z-[3]">
            <SpinWheel />
          </div>
        </section>

        {/* H1 + direct answer. The wheel lies down and becomes the land under the words. */}
        <section id="intro-answer" data-scene="intro" className="fx-intro">
          <div className="fx-intro__words">
            <h1 className="fx-hero">Spin the Wheel, Free Online Spin Wheel &amp; Random Picker</h1>
            <p className="mt-4 sm:mt-5 text-lg md:text-xl font-medium text-foreground/85 leading-relaxed max-w-4xl mx-auto">
              Online Spin Wheel is a free random picker: add names, numbers, or
              choices, then spin to get one fair result. It chooses winners with
              the same secure randomness browsers use for encryption, so every
              entry has an equal chance. No signup or install, it works instantly
              on phones, tablets, and computers.
            </p>
          </div>
          <FilmStill name="intro" className="fx-intro__still" />
        </section>

        {/* How to spin the wheel: the wheel acts out each step as it is read */}
        <section id="how-to-spin" data-scene="steps" className="fx-act fx-act--beats">
          <h2 className="fx-title fx-act__title">How to spin the wheel</h2>
          <FilmStill name="steps" className="fx-act__still" />
          <ol className="fx-act__beats">
            {HOW_TO_STEPS.map((step, i) => (
              <li key={step.title}>
                <div data-beat={i} style={sliceVars(HOW_TO_SLICES[i])} className="dz-slice fx-slab fx-step">
                  <span aria-hidden="true" className="fx-step__number">{`0${i + 1}`}</span>
                  <h3 className="fx-step__title">{step.title}</h3>
                  <p className="text-base sm:text-lg leading-relaxed max-w-md">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {HOME_SCREENSHOT ? (
          <div data-scene="shot" className="relative z-[3] w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-20">
            <div className="dz-screen fx-tilt">
              <ToolScreenshotFigure shot={HOME_SCREENSHOT} />
            </div>
          </div>
        ) : null}

        {/* What is an online spin wheel: one wheel turns over into three kinds of picker */}
        <section id="what-is-a-spin-wheel" data-scene="what" className="fx-act fx-act--right fx-act--long">
          <FilmStill
            name="what"
            faces={["home", "random-name-picker-wheel", "yes-or-no-wheel", "raffle-wheel"]}
            className="fx-act__still"
          />
          <div className="fx-act__words">
            <h2 className="fx-title">What is an online spin wheel?</h2>
            <div className="mt-8 space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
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
          className="relative z-[3] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8"
          aria-hidden="true"
        >
          <div className="max-w-3xl mx-auto">
            <AdSlot />
          </div>
        </section>

        {/* What people use this wheel for: a wheel of wheels brings round the one each card is about */}
        <section id="use-cases" data-scene="uses" className="fx-act fx-act--beats fx-act--uses">
          <h2 className="fx-title fx-act__title">What people use this wheel for</h2>
          <FilmStill name="uses" faces={["raffle-wheel"]} className="fx-act__still" />
          <div className="fx-act__beats">
            {USE_CASES.map((uc, i) => (
              <div key={uc.title} data-beat={i} style={sliceVars(USE_CASE_SLICES[i])} className="dz-slice fx-slab fx-use">
                <uc.icon className="h-8 w-8 sm:h-10 sm:w-10 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h3 className="fx-use__title">{uc.title}</h3>
                  <p className="text-base sm:text-lg leading-relaxed">{uc.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why our results are fair: the study's own counts stand on the slices they belong to */}
        <section id="why-fair" data-scene="fair" className="fx-act fx-act--long fx-fair dz-ink-links">
          <div className="fx-act__words">
            <h2 className="fx-title">Why our results are fair</h2>
            <div className="mt-8 space-y-5 text-base md:text-lg leading-relaxed">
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
            <figure className="fx-counts">
              <figcaption>
                One wheel from that study: {EIGHT_SLICE_RUN.spins.toLocaleString("en-US")} spins on 8 equal
                slices. A perfectly even split is {EIGHT_SLICE_RUN.expected.toLocaleString("en-US")} wins each.
              </figcaption>
              <ol>
                {EIGHT_SLICE_RUN.wins.map((wins, i) => (
                  <li key={i}>
                    <span>Slice {i + 1}</span>
                    <strong>{wins.toLocaleString("en-US")}</strong>
                  </li>
                ))}
              </ol>
              <p>
                {EIGHT_SLICE_RUN.sizesPassed} of the {EIGHT_SLICE_RUN.sizesTested} wheel sizes passed the test. The
                6-slice run fell outside its 5% limit, and we publish that one too.
              </p>
            </figure>
          </div>
          <FilmStill name="fair" faces={["random-name-picker-wheel"]} className="fx-act__still" />
        </section>

        {/* Is the wheel rigged: three spins in a row, and one name wins twice */}
        <section id="is-the-wheel-rigged" data-scene="rigged" className="fx-act fx-act--right fx-act--long">
          <FilmStill name="rigged" className="fx-act__still" />
          <div className="fx-act__words">
            <h2 className="fx-title">Is the wheel rigged, and why does it repeat names?</h2>
            <div className="mt-8 space-y-6 text-base md:text-lg text-muted-foreground leading-relaxed">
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
            className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 overflow-clip"
          >
            <div className="max-w-6xl mx-auto">
              <h2 className="fx-title mb-4 text-foreground">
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

        {/* Every specialty wheel: a flight past all of them, then the plain list */}
        <WheelDirectory />

        {/* FAQ */}
        <section id="homepage-faq" data-scene="faq" className="fx-faq">
          <div className="fx-faq__side">
            <h2 className="fx-title">Frequently asked questions</h2>
            <FilmStill name="faq" className="fx-faq__still" />
          </div>
          <FaqAccordion
            items={HOME_FAQS}
            includeSchema
            itemClassName="border-b border-border first:border-t"
            triggerClassName="dz-font text-lg sm:text-xl font-bold py-5"
            answerClassName="text-base md:text-lg max-w-2xl pb-3"
          />
        </section>

        {/* The wheel turns over one last time and is the logo */}
        <section data-scene="finale" className="fx-finale">
          <FilmStill name="finale" faces={["logo"]} className="fx-finale__still" />
          <a href="#spin-wheel" className="fx-cta">
            Spin the wheel
          </a>
        </section>
        <BackToWheel />
      </article>
    </>
  );
};

export default Index;
