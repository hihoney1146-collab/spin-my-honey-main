import logo from "@/assets/logo.svg";
import { useRef } from "react";
import { Helmet } from "react-helmet";
import { Link, useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { WheelThumb } from "@/components/depth/WheelFace";
import { BackToWheel } from "@/components/depth/BackToWheel";
import { FilmCanvas, FilmStill } from "@/components/depth/WheelStage";
import { hasWheelFace } from "@/data/wheelFaces";
import { FaqAccordion } from "@/components/FaqAccordion";
import { PageSources } from "@/components/PageSources";
import { getPageSources } from "@/lib/pageSources";
import { WheelBySlug } from "@/components/wheelModes/WheelBySlug";
import { getRouteLastmod } from "@/lib/routeLastmod";
import { getWheelPageBySlug, getRelatedWheelLinks } from "@/lib/wheelPages";
import { readWheelUniqueContent } from "@/lib/wheelContent";
import {
  WHEEL_HUB_PATH,
  BLOG_INDEX_PATH,
  comparisonLinks,
  tutorialLinks,
  caseStudyLinks,
} from "@/lib/siteInternalLinks";
import { Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  SITE_ORIGIN,
  webPageJsonLd,
  webApplicationJsonLd,
  faqPageJsonLd,
  breadcrumbListJsonLd,
  parseHowToSteps,
  screenshotImageObject,
} from "@/lib/schema";
import { getToolScreenshot } from "@/lib/pageImages";
import { ToolScreenshotFigure } from "@/components/ToolScreenshotFigure";
import { AuthorByline } from "@/components/AuthorByline";
import { AdSlot } from "@/components/AdSlot";
import {
  getEnrichedContent,
  getRelatedBlogPosts,
  getAbsorbedSections,
} from "@/lib/wheelContentEnrichment";
import { WHEEL_MODE_FEATURES } from "@/data/wheelModeFeatures";
import { EmbedWidgetSnippet } from "@/components/EmbedWidgetSnippet";
import { isWheelIndexableSlug, wheelRobotsDirective } from "@/data/wheelIndexPolicy";

function wheelOgUrl(slug: string) {
  return `${SITE_ORIGIN}/og/${slug}.png`;
}

const WheelProgrammaticPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const sceneRef = useRef<HTMLElement>(null);
  const page = getWheelPageBySlug(slug);

  if (!page) {
    return (
      <>
        <Helmet>
          <title>404 - Page Not Found | Online Spin Wheel</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <article className="container mx-auto px-4 py-8 md:py-12 max-w-5xl text-center">
          <img src={logo} alt="" width={144} height={144} className="mx-auto mb-6 h-36 w-36 -rotate-12" />
          <h1 className="text-2xl md:text-3xl font-bold mb-4">Page not found</h1>
          <p className="text-muted-foreground mb-6">
            This wheel page does not exist or the link may be incorrect.
          </p>
          <Button asChild variant="default">
            <Link to="/" className="inline-flex items-center gap-2">
              <Home className="h-4 w-4" />
              Back to home
            </Link>
          </Button>
        </article>
      </>
    );
  }

  const canonical = `${SITE_ORIGIN}/${page.slug}`;
  const hubUrl = `${SITE_ORIGIN}${WHEEL_HUB_PATH}`;
  const ogImage = wheelOgUrl(page.slug);
  const keywords = page.keywordPrimary ? [page.keywordPrimary] : [];
  const related = getRelatedWheelLinks(page.slug, 6);
  const breadcrumbItems = [
    { name: "Home", url: `${SITE_ORIGIN}/` },
    { name: "All Spin Wheels", url: hubUrl },
    { name: page.h1 },
  ];
  const enriched = getEnrichedContent(page, readWheelUniqueContent(page.slug));
  const displayFaqs = enriched.hasUniqueContent ? enriched.faqs : page.faqs;
  const lastUpdatedIso = getRouteLastmod(`/${page.slug}`);
  const lastUpdatedLabel = new Date(
    `${lastUpdatedIso}T12:00:00`,
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  const absorbedSections = getAbsorbedSections(page.slug);
  const relatedBlogs = getRelatedBlogPosts(enriched.relatedBlogSlugs);
  const hasWrittenHowTo = enriched.howToSteps.length > 0;
  const howToSteps = hasWrittenHowTo
    ? enriched.howToSteps
    : parseHowToSteps(page.howToUse);
  const modeFeatures = WHEEL_MODE_FEATURES[page.slug];
  const screenshot = getToolScreenshot(page.slug);
  const showLiveCallout =
    page.slug === "winner-picker-wheel" ||
    page.slug === "random-name-picker-wheel";
  const relatedGuides = [
    ...tutorialLinks,
    ...comparisonLinks.slice(0, 2),
    ...caseStudyLinks.slice(0, 1),
  ];

  return (
    <>
      <Helmet>
        <title>{page.title}</title>
        <meta name="description" content={page.metaDescription} />
        {keywords.length ? <meta name="keywords" content={keywords.join(", ")} /> : null}
        <link rel="canonical" href={canonical} />
        {wheelRobotsDirective(page.slug) ? (
          <meta name="robots" content={wheelRobotsDirective(page.slug)} />
        ) : null}
        <meta property="og:title" content={page.title} />
        <meta property="og:description" content={page.metaDescription} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:alt" content={`${page.h1}, preview`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={page.title} />
        <meta name="twitter:description" content={page.metaDescription} />
        <meta name="twitter:image" content={ogImage} />
        <meta name="twitter:image:alt" content={`${page.h1}, preview`} />
        <script type="application/ld+json">
          {JSON.stringify([
            breadcrumbListJsonLd(breadcrumbItems),
            webPageJsonLd({
              name: page.title,
              description: page.metaDescription,
              url: canonical,
              headline: page.h1,
            }),
            webApplicationJsonLd({
              name: page.h1,
              description: page.metaDescription,
              url: canonical,
              screenshot: screenshot ? screenshotImageObject(screenshot) : undefined,
            }),
            ...(displayFaqs?.length
              ? [
                  faqPageJsonLd(
                    displayFaqs.map((f) => ({
                      q: f.question,
                      a: f.answer,
                    })),
                    { pageUrl: canonical },
                  ),
                ]
              : []),
          ])}
        </script>
      </Helmet>

      <article ref={sceneRef} data-film="wheel" data-film-face={page.slug} className="fx-film">
        {hasWheelFace(page.slug) ? <FilmCanvas key={page.slug} rootRef={sceneRef} /> : null}
        <div className="fx-hall">
        <div className="fx-rays" aria-hidden="true" />
        <div className="relative z-[3] container mx-auto px-4 pt-3 pb-10 md:pt-5 md:pb-16 max-w-5xl">
        <nav aria-label="Breadcrumb" className="mb-3 md:mb-4">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            <li>
              <Link to="/" className="hover:text-primary transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true" className="px-1">/</li>
            <li>
              <Link to={WHEEL_HUB_PATH} className="hover:text-primary transition-colors">
                All Spin Wheels
              </Link>
            </li>
            <li aria-hidden="true" className="px-1">/</li>
            <li className="text-foreground font-medium truncate max-w-[min(100%,20rem)]">
              {page.h1}
            </li>
          </ol>
        </nav>

        {page.category ? (
          <p className="text-sm text-primary font-semibold mb-1">
            {page.category}
          </p>
        ) : null}

        <h1 className="dz-display text-[1.9rem] sm:text-4xl md:text-[2.6rem] mb-2 text-foreground">
          {page.h1}
        </h1>
        <div className="flex flex-wrap items-baseline gap-x-3 mb-3">
          <AuthorByline className="!mb-0" variant="maintained" />
          <p className="text-sm text-muted-foreground">
            Last updated:{" "}
            <time dateTime={lastUpdatedIso}>{lastUpdatedLabel}</time>
          </p>
        </div>

        <div data-scene="tool" className="mb-6 scroll-mt-24">
          <WheelBySlug
            slug={page.slug}
            presetOptionLabels={
              page.wheelOptions.length > 0 ? page.wheelOptions : undefined
            }
          />
        </div>

        </div>
        </div>

        <p className="relative z-[3] container mx-auto px-4 max-w-5xl text-xl md:text-3xl font-medium text-foreground leading-snug md:leading-[1.35] pt-12 md:pt-20">
          {enriched.directAnswer}
        </p>
        {hasWheelFace(page.slug) ? <FilmStill name="horizon" faces={[page.slug]} className="fx-land" /> : null}

        <div className="relative z-[3] container mx-auto px-4 pt-10 pb-8 md:pb-12 max-w-5xl">

        {showLiveCallout ? (
          <Card className="p-5 md:p-7 mb-6">
            <h2 className="text-lg font-bold mb-2">Live giveaways (OBS / Streamlabs)</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Capture this browser window in OBS or Streamlabs and crop to the wheel, so viewers
              on Twitch, YouTube, or TikTok Live watch the same spin you do. Pair with{" "}
              <strong className="text-foreground">Get proof link</strong> after your draw and
              paste the verification URL in chat.
            </p>
          </Card>
        ) : null}

        <EmbedWidgetSnippet slug={page.slug} wheelTitle={page.h1} />

        {isWheelIndexableSlug(page.slug) ? (
          <AdSlot className="mb-10 max-w-3xl mx-auto" />
        ) : null}

        <Card className="p-5 md:p-7 mb-6">
          <h2 className="text-lg font-bold mb-3">More on Online Spin Wheel</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Browse every specialty wheel we publish, or try one of the related
            tools below.
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            <li>
              <Link
                to={WHEEL_HUB_PATH}
                className="font-medium text-primary underline underline-offset-2"
              >
                All specialty wheels
              </Link>
            </li>
            {relatedGuides.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="font-medium text-primary underline underline-offset-2"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        {related.length > 0 ? (
          <Card className="p-5 md:p-7 mb-12 md:mb-16">
            <h2 className="text-lg font-bold mb-3">Related Wheels</h2>
            <ul className="flex flex-wrap gap-2.5">
              {related.map((w) => (
                <li key={w.slug}>
                  <Link
                    to={`/${w.slug}`}
                    className="dz-pill dz-pill--wheel"
                  >
                    <WheelThumb slug={w.slug} />
                    {w.anchor}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {/* Outside the rows below: their scroll animation would drag a fixed canvas along. */}
        <div className="[&>.dz-row:last-child]:border-b">
          {enriched.useCaseSections.map((section, i) => (
            <section key={i} className="dz-row">
              <h2 className="dz-display text-2xl md:text-[2rem]">
                {section.heading}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}

          {enriched.supplementalSections.map((section, i) => (
            <section key={`supp-${i}`} className="dz-row">
              <h2 className="dz-display text-2xl md:text-[2rem]">
                {section.heading}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {section.body}
              </p>
            </section>
          ))}

          {modeFeatures ? (
            <section className="dz-row">
              <h2 className="dz-display text-2xl md:text-[2rem]">
                Built-in features
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed">
                {modeFeatures}
              </p>
            </section>
          ) : null}

          <section className="dz-row">
            <div className="dz-row__side">
              <h2 className="dz-display text-2xl md:text-[2rem] mb-4">
                How to Use the {page.keywordPrimary || page.h1}
              </h2>
            </div>
            {hasWrittenHowTo ? (
              <ol className="dz-steps space-y-5 text-base md:text-lg text-muted-foreground leading-relaxed">
                {howToSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            ) : (
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed whitespace-pre-line">
                {page.howToUse}
              </p>
            )}
            {screenshot ? <ToolScreenshotFigure shot={screenshot} className="mt-6" /> : null}
          </section>

          {absorbedSections.map((section, si) => (
            <section key={`absorbed-${si}`} className="dz-row">
              <h2 className="dz-display text-2xl md:text-[2rem]">
                {section.heading}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-4">
                {section.intro}
              </p>
              {section.items ? (
                <ul className="space-y-3">
                  {section.items.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-base text-muted-foreground leading-relaxed"
                    >
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}
              {section.table ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm md:text-base border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="py-2 pr-4 font-semibold text-foreground">
                          {section.table.columns[0]}
                        </th>
                        <th className="py-2 font-semibold text-foreground">
                          {section.table.columns[1]}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row, i) => (
                        <tr
                          key={i}
                          className="border-b border-border/50 text-muted-foreground"
                        >
                          <td className="py-2 pr-4 font-medium text-foreground">
                            {row[0]}
                          </td>
                          <td className="py-2">{row[1]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}

          {displayFaqs.length > 0 ? (
            <section className="dz-row" id="faq">
              <div className="dz-row__side">
                <h2 className="dz-display text-2xl md:text-[2rem] mb-4">
                  Frequently Asked Questions
                </h2>
              </div>
              <FaqAccordion
                items={displayFaqs}
                includeSchema
                preserveAnswerWhitespace
              />
            </section>
          ) : null}

          {getPageSources(`/${page.slug}`).length > 0 ? (
            <section className="dz-row">
              <PageSources path={`/${page.slug}`} />
            </section>
          ) : null}

          {relatedBlogs.length > 0 ? (
            <section className="dz-row">
              <h2 className="dz-display text-2xl md:text-[2rem]">
                Related Articles
              </h2>
              <p className="text-muted-foreground mb-4">
                Dive deeper with these guides from our blog:
              </p>
              <ul className="space-y-4">
                {relatedBlogs.map((post) => (
                  <li key={post.slug}>
                    <Link
                      to={`${BLOG_INDEX_PATH}/${post.slug}`}
                      className="group block"
                    >
                      <span className="font-medium text-primary group-hover:underline">
                        {post.title.split("|")[0].trim()}
                      </span>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {post.excerpt}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="dz-row">
            <div className="flex flex-wrap gap-3 text-sm">
              <Link
                to={WHEEL_HUB_PATH}
                className="font-medium text-primary underline underline-offset-2"
              >
                Browse all wheels
              </Link>
              <Link
                to={BLOG_INDEX_PATH}
                className="font-medium text-primary underline underline-offset-2"
              >
                Read our blog
              </Link>
              <Link
                to="/"
                className="font-medium text-primary underline underline-offset-2"
              >
                Back to homepage
              </Link>
            </div>
          </section>
        </div>
        </div>
        <BackToWheel slug={page.slug} />
      </article>
    </>
  );
};

export default WheelProgrammaticPage;
