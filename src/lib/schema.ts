import {
  ARMGHANA_AUTHOR,
  ARMGHANA_PERSON_ID,
  FAISAL_AUTHOR,
  FAISAL_PERSON_ID,
  ORGANIZATION_ID,
  RAJA_AUTHOR,
  RAJA_PERSON_ID,
  ZOHA_AUTHOR,
  ZOHA_PERSON_ID,
} from "./teamAuthors";
import { SITE_SOCIAL_LINKS } from "./teamLinks";

export const SITE_ORIGIN = "https://onlinespinwheel.fun";
export const ORG_NAME = "Online Spin Wheel";
export const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

/** Sitewide contact address (domain email; forwarding configured at the registrar). */
export const CONTACT_EMAIL = "onlinespinwheel@gmail.com";

export {
  RAJA_AUTHOR,
  PERSON_ID,
  RAJA_PERSON_ID,
  ORGANIZATION_ID,
  ARMGHANA_AUTHOR,
  ZOHA_AUTHOR,
  FAISAL_AUTHOR,
} from "./teamAuthors";

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: ORG_NAME,
    url: SITE_ORIGIN,
    logo: `${SITE_ORIGIN}/logo.png`,
    email: CONTACT_EMAIL,
    sameAs: SITE_SOCIAL_LINKS.map((link) => link.href),
    founder: [
      { "@id": ARMGHANA_PERSON_ID },
      { "@id": ZOHA_PERSON_ID },
    ],
  };
}

type AuthorProfile = {
  name: string;
  jobTitle: string;
  url: string;
  linkedIn: string;
  image?: string;
  locality?: string;
  countryCode?: string;
};

export function personJsonLd(author: AuthorProfile, personId: string) {
  const node: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": personId,
    name: author.name,
    jobTitle: author.jobTitle,
    url: author.url,
    sameAs: [author.linkedIn],
  };
  if (author.image) node.image = author.image;
  if (author.locality) {
    node.address = {
      "@type": "PostalAddress",
      addressLocality: author.locality,
      addressCountry: author.countryCode,
    };
  }
  if (author === RAJA_AUTHOR) {
    node.description =
      "Raja Jahangir is the SEO Specialist for Online Spin Wheel, a free browser-based random picker built by a small dedicated team.";
    node.knowsAbout = [
      "Search Engine Optimization",
      "Answer Engine Optimization",
      "Generative Engine Optimization",
      "Search Experience Optimization",
      "Random Selection",
      "Spin Wheel Tools",
      "Educational Technology",
    ];
  }
  return node;
}

/** Author profile route — ProfilePage with mainEntity Person (existing @id). */
export function profilePageJsonLd(opts: {
  title: string;
  description: string;
  url: string;
  personId: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${opts.url}#profilepage`,
    name: opts.title,
    description: opts.description,
    url: opts.url,
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: { "@id": opts.personId },
  };
}

/** Sitewide WebSite entity, published by the Online Spin Wheel organization. */
export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: ORG_NAME,
    url: `${SITE_ORIGIN}/`,
    inLanguage: "en",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/**
 * Full identity graph: WebSite + Organization + the four team Person entities.
 * Only the home page and /about-us carry it (Google's Organization guidance: home
 * or about page, not every page). Other pages point at these by @id, and an author
 * page carries its own Person via teamPersonJsonLd.
 */
export function siteIdentityJsonLd() {
  return [
    websiteJsonLd(),
    organizationJsonLd(),
    personJsonLd(ARMGHANA_AUTHOR, ARMGHANA_PERSON_ID),
    personJsonLd(ZOHA_AUTHOR, ZOHA_PERSON_ID),
    personJsonLd(RAJA_AUTHOR, RAJA_PERSON_ID),
    personJsonLd(FAISAL_AUTHOR, FAISAL_PERSON_ID),
  ];
}

const TEAM_PEOPLE: ReadonlyArray<[AuthorProfile, string]> = [
  [ARMGHANA_AUTHOR, ARMGHANA_PERSON_ID],
  [ZOHA_AUTHOR, ZOHA_PERSON_ID],
  [RAJA_AUTHOR, RAJA_PERSON_ID],
  [FAISAL_AUTHOR, FAISAL_PERSON_ID],
];

/** The one team Person an author profile page is about. */
export function teamPersonJsonLd(personId: string) {
  const match = TEAM_PEOPLE.find(([, id]) => id === personId);
  return match ? personJsonLd(match[0], match[1]) : undefined;
}

/** Parse numbered steps from CSV "How To Use" text (the visible how-to list). */
export function parseHowToSteps(howToUse: string): string[] {
  return howToUse
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^\d+\.\s*/, "").trim())
    .filter(Boolean);
}

export function webPageJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  headline?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    headline: opts.headline ?? opts.name,
    isPartOf: { "@id": WEBSITE_ID },
    author: { "@id": RAJA_PERSON_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Noon in Pakistan time, where the site is maintained. Google assumes its own timezone when none is given. */
export const ARTICLE_TIME_SUFFIX = "T12:00:00+05:00";

/** schema.org ImageObject for a real tool screenshot (used as WebApplication.screenshot). */
export function screenshotImageObject(shot: {
  src: string;
  width: number;
  height: number;
  caption: string;
}) {
  return {
    "@type": "ImageObject",
    url: `${SITE_ORIGIN}${shot.src}`,
    width: shot.width,
    height: shot.height,
    caption: shot.caption,
  };
}

export function articleJsonLd(opts: {
  title: string;
  description: string;
  url: string;
  datePublished?: string;
  dateModified: string;
  image?: string;
  authorName?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: opts.title,
    description: opts.description,
    url: opts.url,
    mainEntityOfPage: opts.url,
    datePublished: `${opts.datePublished ?? opts.dateModified}${ARTICLE_TIME_SUFFIX}`,
    dateModified: `${opts.dateModified}${ARTICLE_TIME_SUFFIX}`,
    author: {
      "@type": "Person",
      "@id": RAJA_PERSON_ID,
      name: opts.authorName ?? RAJA_AUTHOR.name,
      url: RAJA_AUTHOR.url,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: ORG_NAME,
      url: SITE_ORIGIN,
      logo: `${SITE_ORIGIN}/logo.png`,
    },
    ...(opts.image ? { image: opts.image } : {}),
  };
}

export function webApplicationJsonLd(opts: {
  name: string;
  description: string;
  url: string;
  screenshot?: ReturnType<typeof screenshotImageObject>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: opts.name,
    description: opts.description,
    url: opts.url,
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web Browser",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": ORGANIZATION_ID },
    provider: { "@id": ORGANIZATION_ID },
    ...(opts.screenshot ? { screenshot: opts.screenshot } : {}),
  };
}

export function breadcrumbListJsonLd(
  items: { name: string; url?: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.url ? { item: item.url } : {}),
    })),
  };
}

/**
 * FAQPage JSON-LD (Google FAQ rich-result shape).
 * Pass pageUrl so each Question/Answer gets stable @ids tied to the page.
 */
export function faqPageJsonLd(
  faqs: { q: string; a: string }[],
  options?: { pageUrl?: string },
) {
  const raw = options?.pageUrl?.trim();
  const isHome = raw === SITE_ORIGIN || raw === `${SITE_ORIGIN}/`;
  const pageUrl = !raw
    ? undefined
    : isHome
      ? `${SITE_ORIGIN}/`
      : raw.replace(/\/$/, "");
  const faqPageId = pageUrl
    ? isHome
      ? `${SITE_ORIGIN}/#faq`
      : `${pageUrl}#faq`
    : undefined;

  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(faqPageId
      ? {
          "@id": faqPageId,
          url: pageUrl,
          inLanguage: "en",
          isPartOf: { "@id": WEBSITE_ID },
        }
      : {}),
    mainEntity: faqs.map((faq, index) => {
      const name = faq.q.replace(/^\s*A:\s*/i, "").trim();
      const text = faq.a.replace(/^\s*A:\s*/i, "").trim();
      const questionId = faqPageId
        ? `${faqPageId}-q${index + 1}`
        : undefined;
      return {
        "@type": "Question",
        ...(questionId ? { "@id": questionId } : {}),
        name,
        acceptedAnswer: {
          "@type": "Answer",
          ...(questionId ? { "@id": `${questionId}-answer` } : {}),
          text,
        },
      };
    }),
  };
}
