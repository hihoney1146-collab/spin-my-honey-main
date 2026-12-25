import { Fragment } from "react";
import { Helmet } from "react-helmet";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Home } from "lucide-react";
import { BLOG_INDEX_PATH, WHEEL_HUB_PATH } from "@/lib/siteInternalLinks";
import { getBlogPostBySlug } from "@/data/blogPosts";
import { getWheelPageBySlug } from "@/lib/wheelPages";
import { isWheelIndexableSlug } from "@/data/wheelIndexPolicy";
import { buildBlogTableOfContents } from "@/lib/blogToc";
import {
  getBlogFeaturedImageAbsoluteUrl,
  hasBlogFeaturedImage,
} from "@/lib/blogFeaturedImages";
import { BlogFeaturedImage } from "@/components/BlogFeaturedImage";
import { getBlogFeaturedMeta } from "@/lib/pageImages";
import { FaqAccordion } from "@/components/FaqAccordion";
import {
  SITE_ORIGIN,
  RAJA_AUTHOR,
  articleJsonLd,
  faqPageJsonLd,
  ARTICLE_TIME_SUFFIX,
} from "@/lib/schema";

const AUTHOR_PATH = RAJA_AUTHOR.url.replace(SITE_ORIGIN, "");
/** Same profile referenced in “Connect with Raja on LinkedIn”. */
const RAJA_LINKEDIN_URL = RAJA_AUTHOR.linkedIn;
const RAJA_LINKEDIN_PHRASE = "Connect with Raja on LinkedIn";

/** PDF-style body copy: line height ~1.6, space between paragraphs */
const pBody =
  "text-base md:text-lg text-muted-foreground leading-[1.6] m-0 mb-4 last:mb-0";

function splitQuickSummary(excerpt: string): string[] {
  const idx = excerpt.indexOf(". ");
  if (idx === -1) return [excerpt];
  const first = excerpt.slice(0, idx + 1).trim();
  const rest = excerpt.slice(idx + 2).trim();
  return rest ? [first, rest] : [first];
}

function formatBlogDate(isoDate: string): string {
  return new Date(isoDate + "T12:00:00").toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function paragraphWithOptionalLinkedIn(para: string) {
  const i = para.indexOf(RAJA_LINKEDIN_PHRASE);
  if (i === -1) return paragraphWithInternalPaths(para);
  return (
    <>
      {paragraphWithInternalPaths(para.slice(0, i))}
      <a
        href={RAJA_LINKEDIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
      >
        {RAJA_LINKEDIN_PHRASE}
      </a>
      {paragraphWithInternalPaths(para.slice(i + RAJA_LINKEDIN_PHRASE.length))}
    </>
  );
}

/** Turn `/path` tokens into internal links (blog copy only). */
function paragraphWithInternalPaths(para: string) {
  const parts = para.split(/(\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)/g);
  if (parts.length === 1) return para;
  return parts.map((part, idx) => {
    if (part.startsWith("/") && part.length > 1) {
      const label = part.replace(/^\//, "").replace(/-/g, " ");
      return (
        <Link
          key={idx}
          to={part}
          className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
        >
          {label}
        </Link>
      );
    }
    return part;
  });
}

function renderListItem(text: string) {
  const numbered = text.match(/^(\d+\.\s+[^:]+:\s*)([\s\S]*)$/);
  const bullet = text.match(/^(●\s+[^:]+:\s*)([\s\S]*)$/);
  const prefixMatch = numbered || bullet;
  if (prefixMatch) {
    return (
      <li className="mb-3 pl-0 text-base md:text-lg leading-[1.6] text-muted-foreground">
        <strong className="font-semibold text-foreground">{prefixMatch[1]}</strong>
        <span>{prefixMatch[2]}</span>
      </li>
    );
  }
  return (
    <li className="mb-2 list-none text-base md:text-lg text-muted-foreground leading-[1.6]">
      {text}
    </li>
  );
}

function isNumberedHeading(heading: string | undefined): boolean {
  return !!heading && /^\d+\.\s/.test(heading);
}

const BLOG_RELATED_WHEELS: Record<string, string[]> = {
  "random-name-picker-fair-fun-easy": [
    "random-name-picker-wheel",
    "random-student-picker",
    "winner-picker-wheel",
    "team-generator-wheel",
  ],
  "best-icebreaker-games-office-meetings": [
    "team-generator-wheel",
    "random-name-picker-wheel",
    "yes-or-no-wheel",
    "coin-flip-wheel",
    "winner-picker-wheel",
  ],
  "best-spin-wheel-games-for-students": [
    "random-student-picker",
    "classroom-spinner",
    "alphabet-spinner-wheel",
    "abcd-spin-wheel",
    "random-number-wheel",
    "raffle-wheel",
  ],
  "fun-ways-decide-where-to-eat-couples": [
    "dinner-picker-wheel",
    "date-night-wheel",
    "movie-picker-wheel",
  ],
  "virtual-secret-santa-online": [
    "secret-santa-wheel-generator",
    "random-name-picker-wheel",
    "winner-picker-wheel",
    "team-generator-wheel",
  ],
  "fair-raffle-without-paper-tickets": [
    "raffle-wheel",
    "winner-picker-wheel",
    "random-name-picker-wheel",
    "team-generator-wheel",
  ],
};

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <>
        <Helmet>
          <title>404 - Page Not Found | Online Spin Wheel</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <article className="container mx-auto px-4 py-8 md:py-12 max-w-5xl text-center">
          <h1 className="text-2xl md:text-3xl font-bold mb-4">Page not found</h1>
          <p className="text-muted-foreground mb-6">
            This blog post does not exist or the link may be incorrect.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Button asChild variant="outline">
              <Link to={BLOG_INDEX_PATH} className="inline-flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to blog
              </Link>
            </Button>
            <Button asChild variant="default">
              <Link to="/" className="inline-flex items-center gap-2">
                <Home className="h-4 w-4" />
                Home
              </Link>
            </Button>
          </div>
        </article>
      </>
    );
  }

  const canonical = `${SITE_ORIGIN}${BLOG_INDEX_PATH}/${post.slug}`;
  const metaTitle = post.title.split("|")[0].trim();
  const featuredAbsolute = getBlogFeaturedImageAbsoluteUrl(post.slug, SITE_ORIGIN);
  const featuredMeta = getBlogFeaturedMeta(post.slug);
  const authorParsed = post.author.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  const authorDisplayName = authorParsed?.[1]?.trim() ?? post.author;
  const authorRole = authorParsed?.[2]?.trim();

  const { roots: tocRoots, faqSectionNumber, sectionDomId } = buildBlogTableOfContents(post);
  const summaryParagraphs = splitQuickSummary(post.excerpt);

  const isIndexed = post.indexed !== false;

  const jsonLd = isIndexed
    ? [
        articleJsonLd({
          title: post.title,
          description: post.metaDescription,
          url: canonical,
          datePublished: post.published ?? post.updated,
          dateModified: post.updated,
          image: featuredAbsolute,
          authorName: RAJA_AUTHOR.name,
        }),
        ...(post.faqs?.length
          ? [faqPageJsonLd(post.faqs, { pageUrl: canonical })]
          : []),
      ]
    : [];

  return (
    <>
      <Helmet>
        <title>{post.title}</title>
        <meta name="description" content={post.metaDescription} />
        <link rel="canonical" href={canonical} />
        {!isIndexed ? <meta name="robots" content="noindex, follow" /> : null}
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.metaDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonical} />
        <meta
          property="article:published_time"
          content={`${post.published ?? post.updated}${ARTICLE_TIME_SUFFIX}`}
        />
        <meta
          property="article:modified_time"
          content={`${post.updated}${ARTICLE_TIME_SUFFIX}`}
        />
        {featuredAbsolute ? (
          <>
            <meta property="og:image" content={featuredAbsolute} />
            <meta property="og:image:width" content={String(featuredMeta?.width ?? 1200)} />
            <meta property="og:image:height" content={String(featuredMeta?.height ?? 630)} />
            <meta property="og:image:alt" content={featuredMeta?.alt ?? metaTitle} />
            <meta name="twitter:image" content={featuredAbsolute} />
            <meta name="twitter:image:alt" content={featuredMeta?.alt ?? metaTitle} />
          </>
        ) : null}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={post.title} />
        <meta name="twitter:description" content={post.metaDescription} />
        {jsonLd.length ? (
          <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
        ) : null}
      </Helmet>

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-[800px]">
        <div className="dz-progress" aria-hidden="true" />
        <nav className="mb-8">
          <Button asChild variant="ghost" size="sm" className="-ml-3 text-muted-foreground">
            <Link to={BLOG_INDEX_PATH} className="inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Blog
            </Link>
          </Button>
        </nav>

        <header className="mb-10 space-y-4 text-foreground">
          <h1 className="dz-display m-0 text-3xl sm:text-4xl md:text-[2.75rem] font-bold leading-tight text-foreground">
            {metaTitle}
          </h1>
          <p className="m-0 text-base leading-[1.6] text-muted-foreground">
            Written by{" "}
            <Link
              to={AUTHOR_PATH}
              className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
            >
              {authorDisplayName}
            </Link>
            {authorRole ? (
              <>
                {" "}
                (<span className="text-muted-foreground">{authorRole}</span>).
              </>
            ) : (
              "."
            )}{" "}
            Last updated:{" "}
            <time dateTime={post.updated}>{formatBlogDate(post.updated)}</time>.
          </p>
        </header>

        {hasBlogFeaturedImage(post.slug) ? (
          <div className="dz-plate mb-12 overflow-clip rounded-[1.75rem] bg-muted/20">
            <BlogFeaturedImage
              slug={post.slug}
              alt={metaTitle}
              className="bg-muted/40"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        ) : null}

        <section className="mb-10" aria-labelledby="quick-summary-heading">
          <h2
            id="quick-summary-heading"
            className="mt-0 mb-4 text-[1.65rem] font-bold leading-snug text-foreground sm:text-[1.75rem]"
          >
            Quick Summary
          </h2>
          {summaryParagraphs.map((para, i) => (
            <p key={i} className={pBody}>
              {para}
            </p>
          ))}
        </section>

        {tocRoots.length > 0 ? (
          <nav className="mb-12" aria-label="Table of contents">
            <h2 className="mt-0 mb-4 text-[1.65rem] font-bold leading-snug text-foreground sm:text-[1.75rem]">
              Table of Contents
            </h2>
            <ol className="m-0 list-none space-y-2 p-0 text-base leading-[1.6] text-muted-foreground">
              {tocRoots.map((root) => (
                <li key={root.blockIndex} className="text-foreground">
                  <a
                    href={`#${sectionDomId(root.blockIndex)}`}
                    className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
                  >
                    {root.label}
                  </a>
                  {root.children.length > 0 ? (
                    <ul className="mt-2 list-[circle] space-y-1 pl-6 marker:text-foreground">
                      {root.children.map((ch) => (
                        <li key={ch.blockIndex}>
                          <a
                            href={`#${sectionDomId(ch.blockIndex)}`}
                            className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
                          >
                            {ch.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
              {post.faqs && post.faqs.length > 0 && faqSectionNumber > 0 ? (
                <li>
                  <a
                    href="#frequently-asked-questions"
                    className="font-medium text-primary underline underline-offset-2 hover:opacity-90"
                  >
                    {faqSectionNumber}. Frequently Asked Questions
                  </a>
                </li>
              ) : null}
            </ol>
          </nav>
        ) : null}

        <div className="blog-pdf-body">
          {post.blocks.map((block, i) => {
            const prev = post.blocks[i - 1];
            const prevSub =
              !!prev?.heading && !isNumberedHeading(prev.heading);
            const currSub =
              !!block.heading && !isNumberedHeading(block.heading);
            const showSubsectionRule =
              i > 0 && prevSub && currSub && !!block.heading && !!prev?.heading;

            const numbered = isNumberedHeading(block.heading);
            const HeadingTag: "h2" | "h3" = numbered ? "h2" : "h3";
            const h2Class =
              i === 0 && numbered
                ? "mt-0 mb-4 scroll-mt-28 text-[1.65rem] font-bold leading-snug text-foreground sm:text-[1.75rem]"
                : "mt-10 mb-4 scroll-mt-28 text-[1.65rem] font-bold leading-snug text-foreground sm:text-[1.75rem]";
            const h3Class =
              "mt-8 mb-3 scroll-mt-28 text-xl font-bold leading-snug text-foreground";

            return (
              <div key={i}>
                {showSubsectionRule ? (
                  <hr
                    className="mb-8 mt-2 h-1 border-0 bg-foreground"
                    aria-hidden
                  />
                ) : null}
                <section>
                  {block.heading ? (
                    <HeadingTag
                      id={sectionDomId(i)}
                      className={numbered ? h2Class : h3Class}
                    >
                      {block.heading}
                    </HeadingTag>
                  ) : null}
                  <div>
                    {block.paragraphs.map((para, j) => {
                      const isPoweredLine = para
                        .trimStart()
                        .startsWith("Proudly Powered by");
                      return (
                        <p
                          key={j}
                          className={`${pBody} ${isPoweredLine ? "italic" : ""}`}
                        >
                          {isPoweredLine ? para : paragraphWithOptionalLinkedIn(para)}
                        </p>
                      );
                    })}
                  </div>
                  {block.list && block.list.length > 0 ? (
                    block.list.some((item) => /^\d+\.\s|^●\s/.test(item)) ? (
                      <ul className="mt-4 list-none space-y-0 pl-0">
                        {block.list.map((item, k) => (
                          <Fragment key={k}>{renderListItem(item)}</Fragment>
                        ))}
                      </ul>
                    ) : (
                      <ul className="mt-6 space-y-2 list-disc pl-5 text-base md:text-lg leading-[1.6] text-muted-foreground">
                        {block.list.map((item, k) => (
                          <li key={k} className="mb-1 last:mb-0">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )
                  ) : null}
                  {block.images?.map((img, k) => (
                    <figure
                      key={k}
                      className="dz-rise my-10 overflow-clip rounded-2xl border border-border/60 bg-muted/20 shadow-[0_24px_48px_-30px_hsl(var(--dz-shadow)/0.6)]"
                    >
                      <img
                        src={img.src}
                        alt={img.alt}
                        className="w-full h-auto object-contain bg-background"
                        loading="lazy"
                        width={img.width ?? 1200}
                        height={img.height ?? 675}
                        decoding="async"
                      />
                      {img.caption ? (
                        <figcaption className="px-4 py-3 text-sm text-muted-foreground border-t border-border/40">
                          {img.caption}
                        </figcaption>
                      ) : null}
                    </figure>
                  ))}
                  {block.checklist?.items?.length ? (
                    <div className="dz-rise my-10 rounded-2xl border border-primary/25 bg-primary/5 p-6 md:p-8">
                      <h3 className="text-lg font-bold mb-4 text-foreground">
                        {block.checklist.title}
                      </h3>
                      <ul className="space-y-2 list-none p-0 m-0">
                        {block.checklist.items.map((item, k) => (
                          <li
                            key={k}
                            className="flex gap-3 text-base leading-[1.6] text-muted-foreground"
                          >
                            <span
                              className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-primary/40 bg-background text-xs font-bold text-primary"
                              aria-hidden
                            >
                              ✓
                            </span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                  {block.download?.href ? (
                    <div className="dz-rise dz-plate my-10 rounded-2xl p-6 md:p-8">
                      <Button asChild size="lg" className="gap-2 h-auto min-h-11 max-w-full whitespace-normal text-left py-2">
                        <a href={block.download.href} download>
                          <Download className="h-4 w-4" />
                          {block.download.label}
                        </a>
                      </Button>
                      {block.download.description ? (
                        <p className="mt-3 text-sm text-muted-foreground mb-0">
                          {block.download.description}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </section>
              </div>
            );
          })}
        </div>

        {post.tryItLink ? (
          <p className="mt-2 mb-8 text-base md:text-lg leading-[1.6] text-muted-foreground">
            {post.tryItLink.sentence}{" "}
            <Link
              to={post.tryItLink.path ?? "/"}
              className="font-medium text-primary underline underline-offset-2"
            >
              {post.tryItLink.anchor}
            </Link>
            .
          </p>
        ) : null}

        {post.faqs && post.faqs.length > 0 ? (
          <section
            id="frequently-asked-questions"
            className="scroll-mt-28 mt-10 sm:mt-12 md:mt-14"
          >
            <h2 className="mb-6 text-[1.65rem] font-bold leading-snug text-foreground sm:text-[1.75rem]">
              {faqSectionNumber > 0
                ? `${faqSectionNumber}. Frequently Asked Questions`
                : "Frequently Asked Questions"}
            </h2>
            <FaqAccordion
              items={post.faqs}
              triggerClassName="text-lg font-bold text-foreground"
              answerClassName={`${pBody} m-0`}
            />
          </section>
        ) : null}

        {(() => {
          const slugs =
            post.relatedWheels ?? BLOG_RELATED_WHEELS[post.slug] ?? [];
          const wheels = slugs
            .map((s) => getWheelPageBySlug(s))
            .filter(
              (w): w is NonNullable<typeof w> =>
                Boolean(w && isWheelIndexableSlug(w.slug)),
            );
          if (wheels.length === 0) return null;
          return (
            <section className="dz-rise dz-plate mt-12 rounded-[1.75rem] p-6 md:p-8">
              <h2 className="dz-display text-xl md:text-2xl font-bold mb-4">Try These Wheels</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Put what you just read into practice with these free tools:
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {wheels.map((w) => (
                  <li key={w.slug}>
                    <Link
                      to={`/${w.slug}`}
                      className="dz-lift group block h-full rounded-xl border border-border bg-background/60 p-4 hover:border-primary/40"
                    >
                      <span className="font-medium text-primary group-hover:underline">
                        {w.keywordPrimary || w.h1}
                      </span>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {w.metaDescription}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })()}

        <footer className="mt-12 flex flex-wrap gap-3 border-t border-border pt-8">
          <Button asChild variant="outline">
            <Link to={BLOG_INDEX_PATH} className="inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              All posts
            </Link>
          </Button>
          <Button asChild>
            <Link to={WHEEL_HUB_PATH}>Browse spin wheels</Link>
          </Button>
        </footer>
      </article>
    </>
  );
};

export default BlogPost;
