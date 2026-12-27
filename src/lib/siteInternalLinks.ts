import { getBlogSummaries } from "@/data/blogIndex";
import { getWheelPageBySlug } from "@/lib/wheelPages";
import { isWheelIndexableSlug } from "@/data/wheelIndexPolicy";
import { ARMGHANA_AUTHOR, RAJA_AUTHOR, ZOHA_AUTHOR, FAISAL_AUTHOR } from "@/lib/teamAuthors";

export type SiteLinkItem = {
  to: string;
  label: string;
};

export const WHEEL_HUB_PATH = "/all-spin-wheels";

export const BLOG_INDEX_PATH = "/blog";

/** Footer / manifest links for published blog posts (derived from data). */
export function getBlogPostLinks(): SiteLinkItem[] {
  return getBlogSummaries().map((p) => {
    const short = p.title.split("|")[0].trim();
    return {
      to: `${BLOG_INDEX_PATH}/${p.slug}`,
      label: short.length > 46 ? `${short.slice(0, 43)}…` : short,
    };
  });
}

export const toolLinks: SiteLinkItem[] = [
  { to: "/embed", label: "Embed widget" },
];

export const guideLinks: SiteLinkItem[] = [];

export const originalContentLinks: SiteLinkItem[] = [
  {
    to: "/spin-wheel-fairness-study",
    label: "Fairness study (100k spins)",
  },
  {
    to: "/press-kit",
    label: "Press kit and resources",
  },
  {
    to: "/how-randomness-works",
    label: "How randomness works",
  },
  {
    to: "/spin-wheel-widget",
    label: "Embed a spin wheel",
  },
  {
    to: "/christmas-activity-generator",
    label: "Christmas activity generator",
  },
  {
    to: "/dice-roller",
    label: "Dice roller",
  },
];

export const teamAuthorFooterLinks: SiteLinkItem[] = [
  { to: ARMGHANA_AUTHOR.path, label: ARMGHANA_AUTHOR.name },
  { to: ZOHA_AUTHOR.path, label: ZOHA_AUTHOR.name },
  { to: RAJA_AUTHOR.path, label: RAJA_AUTHOR.name },
  { to: FAISAL_AUTHOR.path, label: FAISAL_AUTHOR.name },
];

export const tutorialLinks: SiteLinkItem[] = [
  {
    to: "/tutorial-adding-images-to-spin-wheels",
    label: "Add images to wheels",
  },
];

export const caseStudyLinks: SiteLinkItem[] = [
  {
    to: "/case-study-school-using-spin-wheels",
    label: "Example: school scenario",
  },
  {
    to: "/case-study-community-event-using-spin-wheels",
    label: "Example: community event scenario",
  },
];

export const comparisonLinks: SiteLinkItem[] = [
  {
    to: "/wheel-of-names-alternative",
    label: "How we compare with other pickers",
  },
  {
    to: "/comparison-spin-wheel-vs-traditional-methods",
    label: "Wheel vs hat draw vs number generator",
  },
];

/**
 * Footer "Featured Wheels" column.
 *
 * The first six are the indexed wheels people actually reach, by Search Console
 * clicks. Re-checked 2026-12-23: over 2026-09-23 to 2026-12-21 they are still the
 * top six wheel pages (ABCD 258, Secret Santa 174, should-I-text-him 48, outfit 43,
 * alphabet 29, self-care 14). Kept, so pages that already earn clicks keep their
 * sitewide link.
 *
 * The last three are the site's core tools, added 2026-12-23 (audit Decision 3):
 * they had the thinnest contextual linking of the main tools (raffle wheel from
 * 9 pages, classroom spinner 12, name picker 24, against 76 for the footer wheels)
 * and rank weakly for their own terms. Re-check this list against a fresh export
 * every few months rather than leaving it to drift.
 */
const FEATURED_WHEEL_SLUGS = [
  "abcd-spin-wheel",
  "secret-santa-wheel-generator",
  "should-i-text-him-wheel",
  "outfit-picker-wheel",
  "alphabet-spinner-wheel",
  "self-care-wheel",
  "random-name-picker-wheel",
  "raffle-wheel",
  "classroom-spinner",
] as const;

/** Featured indexed wheels; full lists live on WHEEL_HUB_PATH. */
export function getFeaturedWheelLinks(): SiteLinkItem[] {
  return FEATURED_WHEEL_SLUGS.filter((slug) => isWheelIndexableSlug(slug)).map(
    (slug) => {
      const rec = getWheelPageBySlug(slug);
      return {
        to: `/${slug}`,
        label: rec?.keywordPrimary || slug.replace(/-/g, " "),
      };
    },
  );
}
