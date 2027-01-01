/**
 * Route-level SEO metadata for static HTML generation (post-build).
 * Keep in sync with React Helmet where possible.
 */

import {
  siteIdentityJsonLd,
  ORG_ID,
  ORG_NAME,
  WEBSITE_ID,
  TEAM_AUTHORS,
} from "./team-constants.mjs";
import fs from "fs";
import { INDEXED_WHEEL_COUNT } from "./wheel-index-policy.mjs";
import {
  ARTICLE_TIME_SUFFIX,
  getToolScreenshot,
  screenshotImageObject,
} from "./page-images.mjs";

const HOME_SCREENSHOT = getToolScreenshot("home");

/** Same lookup as getRouteLastmod() in src/lib/routeLastmod.ts. */
const ROUTE_LASTMOD = JSON.parse(
  fs.readFileSync(new URL("../src/generated/routeLastmod.json", import.meta.url), "utf8"),
).routes;
function routeLastmod(routePath) {
  return ROUTE_LASTMOD[routePath]?.lastmod ?? "2026-07-08";
}

const SITE = "https://onlinespinwheel.fun";
const DEFAULT_OG_IMAGE = `${SITE}/og-image.png`;

/**
 * Mirror of articleJsonLd() in src/lib/schema.ts. Both must emit the same
 * shape: the React page renders one after hydration, this one goes into the
 * pre-rendered HTML Google reads first. scripts/audit-schema-twins.mjs fails
 * the build if a component declares Article and this file does not.
 */
function articleNode({ title, description, url, dateModified, datePublished, image }) {
  const raja = TEAM_AUTHORS.raja;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    mainEntityOfPage: url,
    datePublished: `${datePublished ?? dateModified}${ARTICLE_TIME_SUFFIX}`,
    dateModified: `${dateModified}${ARTICLE_TIME_SUFFIX}`,
    author: {
      "@type": "Person",
      "@id": raja.personId,
      name: raja.name,
      url: raja.url,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: ORG_NAME,
      url: SITE,
      logo: `${SITE}/logo.png`,
    },
    ...(image ? { image } : {}),
  };
}

/** @typedef {{ path: string; title: string; description: string; ogType?: string; robots?: string; jsonLd?: object | object[] }} RouteMeta */

/** @type {RouteMeta[]} */
export const fixedRouteMeta = [
  {
    path: "/",
    title: "Spin the Wheel, Free Online Spin Wheel & Random Picker",
    description:
      "Spin the wheel for a fair, random pick. Add names, numbers, or choices and let crypto-grade randomness decide. No signup, and it works on any device.",
    ogType: "website",
    jsonLd: [
      ...siteIdentityJsonLd(),
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Online Spin Wheel",
        description:
          "Free online spin wheel and random picker for names, numbers, prizes, classrooms, teams, and fair decisions. Results use crypto.getRandomValues() and work on any device with no signup.",
        url: `${SITE}/`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web Browser",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": ORG_ID },
        provider: { "@id": ORG_ID },
        ...(HOME_SCREENSHOT ? { screenshot: screenshotImageObject(HOME_SCREENSHOT) } : {}),
      },
      // Same object as siteFilmJsonLd() in src/lib/siteFilm.ts.
      {
        "@context": "https://schema.org",
        "@type": "VideoObject",
        name: "Online Spin Wheel: everything you can do, in 68 seconds",
        description:
          "A 68-second tour of Online Spin Wheel: paste your names, set the spin time, pick a winner, share the wheel, and try 33 more wheels for teachers, creators, Secret Santa and everyday choices. Free, no sign-up, on any screen.",
        thumbnailUrl: [`${SITE}/film/site-tour.webp`],
        uploadDate: "2027-01-01T00:00:00+05:00",
        duration: "PT1M8S",
        contentUrl: `${SITE}/film/site-tour-1080p60.mp4`,
        inLanguage: "en",
        isFamilyFriendly: true,
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/#faq`,
        url: `${SITE}/`,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: [
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q1`,
            name: "What is the maximum number of entries I can add?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q1-answer`,
              text: "You can add 5,000+ entries. Paste them all at once, one per line, and the wheel resizes every segment automatically. For readability, keep it under about 20 visible slices; very large lists show colors without names on the slices and still pick fairly.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q2`,
            name: "Can I save a wheel to reuse later?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q2-answer`,
              text: "Yes. Your entries are stored in your browser's local storage, so the same names are waiting the next time you open the page on that device. Use Reset to bring back the sample names, or Clear all to start fresh.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q3`,
            name: "Can I share my wheel or the result?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q3-answer`,
              text: "Yes. Use Copy link above the wheel to bookmark your exact entries in the link (no account). After a giveaway spin on the winner picker, raffle, or name picker wheels, tap Get proof link for a verifiable result page you can paste on Instagram or TikTok.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q4`,
            name: "Does it work on mobile phones and tablets?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q4-answer`,
              text: "Yes. The wheel is fully responsive and touch-friendly, just tap the wheel to spin, with no app to install. It runs in any modern browser on phones, tablets, laptops, and classroom smartboards.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q5`,
            name: "How do I remove a winner so they aren't picked again?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q5-answer`,
              text: "After a spin, the winner dialog has a Remove Winner button that deletes that entry from the wheel. You can also delete any entry manually in the list, which is ideal for multi-round draws.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q6`,
            name: "Is the wheel really random?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q6-answer`,
              text: "Yes. Each spin uses the browser's secure random number generator, the same kind of randomness used for encryption, and the pointer lands based on segment size, so every equal-sized entry has exactly the same chance. Spins are independent, so past results never affect the next one.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q7`,
            name: "Can I earn money by spinning a wheel?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q7-answer`,
              text: "No. This is a decision tool, not a game of chance with payouts. The wheel picks a random entry from a list you create, and nothing is wagered, won, or paid out here. Businesses and streamers do use it to award prizes they are giving away themselves, but the wheel never handles entry fees, deposits, or payments.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/#faq-q8`,
            name: "Can I make some entries more likely to win?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/#faq-q8-answer`,
              text: "Not on this wheel. Every entry here gets an equal slice, so the odds stay identical for everyone. For deliberately uneven odds, use the yes or no wheel, the random name picker, or the coin flip wheel. On the yes or no wheel and the name picker, a weight of 3 gives that option three equal slices, so three times the chance of a weight of 1.",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/all-spin-wheels",
    title: `All ${INDEXED_WHEEL_COUNT} Free Specialty Spin Wheels | Online Spin Wheel`,
    description:
      `Browse ${INDEXED_WHEEL_COUNT} free specialty spin wheels: raffles, classrooms, weighted yes/no, dinner and movie filters, and more.`,
  },
  {
    path: "/blog",
    title: "Blog | Online Spin Wheel",
    description:
      "Tips and guides for random name pickers, classroom spin wheels, office icebreakers, couples' dinner decisions, and virtual Secret Santa.",
  },
  {
    path: "/about-us",
    title: "About Us - Online Spin Wheel",
    description:
      "Online Spin Wheel is built by a small dedicated team. How every spin is randomized, what our fairness study found, and what data we do and don't collect.",
    // Full Organization + team Person entities: home and this page only.
    jsonLd: siteIdentityJsonLd(),
  },
  {
    path: "/author/raja-jahangir",
    title: "Raja Jahangir, SEO Specialist | Online Spin Wheel",
    description:
      "Raja Jahangir is the SEO Specialist for Online Spin Wheel. How the team documents the randomness behind every spin.",
    ogType: "profile",
  },
  {
    path: "/author/armghana-zeeshan",
    title: "Armghana Zeeshan, CEO | Online Spin Wheel",
    description:
      "Armghana Zeeshan, CEO of Online Spin Wheel. Product direction, business priorities, and the standards behind every free fair spin wheel.",
    ogType: "profile",
  },
  {
    path: "/author/zoha-zeeshan",
    title: "Zoha Zeeshan, Co-Founder | Online Spin Wheel",
    description:
      "Zoha Zeeshan, Co-Founder of Online Spin Wheel. Company direction, user experience, and roadmap for free fair random pickers.",
    ogType: "profile",
  },
  {
    path: "/author/faisal-zahir",
    title: "Faisal Zahir, Digital Marketing | Online Spin Wheel",
    description:
      "Faisal Zahir handles digital and performance marketing for Online Spin Wheel, connecting teachers, giveaway hosts, and streamers with free fair spin wheels.",
    ogType: "profile",
  },
  {
    path: "/contact-us",
    title: "Contact Us | Online Spin Wheel",
    description:
      "Contact Online Spin Wheel for support, feedback, privacy questions, and business inquiries.",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "ContactPage",
        name: "Contact Online Spin Wheel",
        url: `${SITE}/contact-us`,
        isPartOf: { "@id": WEBSITE_ID },
        about: {
          "@type": "Person",
          "@id": TEAM_AUTHORS.raja.personId,
          name: TEAM_AUTHORS.raja.name,
          url: TEAM_AUTHORS.raja.url,
        },
      },
    ],
  },
  {
    path: "/privacy-policy",
    title: "Privacy Policy - Online Spin Wheel",
    description:
      "Privacy Policy for onlinespinwheel.fun: data we collect, cookies, Google AdSense, GDPR/CCPA rights, and how to contact us.",
  },
  {
    path: "/terms-and-conditions",
    title: "Terms and Conditions - Online Spin Wheel",
    description:
      "Terms and conditions for using the free Online Spin Wheel tool at onlinespinwheel.fun.",
  },
  {
    path: "/cookie-policy",
    title: "Cookie Policy - Online Spin Wheel",
    description:
      "How Online Spin Wheel uses cookies, Google AdSense, analytics, and how to manage your preferences.",
  },
  {
    path: "/disclaimer",
    title: "Disclaimer - Online Spin Wheel",
    description:
      "Disclaimer for Online Spin Wheel: limitations of random selection tools and proper use.",
  },
  {
    path: "/how-randomness-works",
    title: "How Randomness Works | Online Spin Wheel",
    description:
      "How the Online Spin Wheel stays fair: crypto.getRandomValues() seeds, equal-probability segments, and why every spin is independent of the last.",
    ogType: "article",
  },
  {
    path: "/tutorial-adding-images-to-spin-wheels",
    title: "How to Add Images to a Spin Wheel | Online Spin Wheel",
    description:
      "Learn how to add images to your spin wheel entries. Discover best practices for image selection, file formats, sizing, and creating visually engaging wheels.",
    // Mirrors the articleJsonLd() call in TutorialAddingImagesToSpinWheels.tsx.
    jsonLd: articleNode({
      title: "How to Add Images to Spin Wheels - Complete Tutorial | Online Spin Wheel",
      description:
        "Learn how to add images to your spin wheel entries. Discover best practices for image selection, file formats, sizing, and creating visually engaging wheels.",
      url: `${SITE}/tutorial-adding-images-to-spin-wheels`,
      dateModified: "2026-05-10",
    }),
  },
  {
    path: "/case-study-school-using-spin-wheels",
    title: "Fair Student Selection Example Scenario | Online Spin Wheel",
    description:
      "An example scenario showing how a teacher could use a spin wheel for fair student selection, group forming and classroom routines, with setup steps and tips.",
    // Mirrors the articleJsonLd() call in CaseStudySchoolUsingSpinWheels.tsx.
    jsonLd: articleNode({
      title: "Example Scenario: Fair Student Selection with a Spin Wheel",
      description:
        "An example scenario showing how a teacher could use a spin wheel for fair student selection, group forming and classroom routines, with setup steps and tips.",
      url: `${SITE}/case-study-school-using-spin-wheels`,
      dateModified: "2026-10-09",
    }),
  },
  {
    path: "/case-study-community-event-using-spin-wheels",
    title: "Community Event Prize Draw Example | Online Spin Wheel",
    description:
      "An example scenario showing how organizers could run transparent prize draws and raffles at a community event with a spin wheel, with setup steps and tips.",
    // Mirrors the articleJsonLd() call in CaseStudyCommunityEventUsingSpinWheels.tsx.
    jsonLd: articleNode({
      title: "Example Scenario: Transparent Prize Draws at a Community Event",
      description:
        "An example scenario showing how organizers could run transparent prize draws and raffles at a community event with a spin wheel, with setup steps and tips.",
      url: `${SITE}/case-study-community-event-using-spin-wheels`,
      dateModified: "2026-10-09",
    }),
  },
  {
    path: "/comparison-spin-wheel-vs-traditional-methods",
    title: "Wheel vs Hat Draw vs Number Generator | Online Spin Wheel",
    description:
      "When to use a spin wheel, a hat draw or a random number generator: how each one picks, a worked 30-name example, and the limits of each method.",
    // Mirrors the articleJsonLd() call in ComparisonSpinWheelVsTraditionalMethods.tsx.
    jsonLd: articleNode({
      title: "Spin wheel vs hat draw vs random number generator",
      description:
        "When to use a spin wheel, a hat draw or a random number generator: how each one picks, a worked 30-name example, and the limits of each method.",
      url: `${SITE}/comparison-spin-wheel-vs-traditional-methods`,
      dateModified: routeLastmod("/comparison-spin-wheel-vs-traditional-methods"),
    }),
  },
  {
    path: "/wheel-of-names-alternative",
    title: "Wheel of Names Alternative, Free | Online Spin Wheel",
    description:
      `A free Wheel of Names alternative: no account needed, entries stay in your browser, ${INDEXED_WHEEL_COUNT} specialty wheels, and multi-winner proof links.`,
    jsonLd: [
      articleNode({
        title: "Wheel of Names Alternative, Free | Online Spin Wheel",
        description:
          "Feature comparison of Online Spin Wheel versus other free online pickers and spinner apps.",
        url: `${SITE}/wheel-of-names-alternative`,
        dateModified: "2026-12-20",
        image: DEFAULT_OG_IMAGE,
      }),
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/wheel-of-names-alternative#faq`,
        url: `${SITE}/wheel-of-names-alternative`,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE}/#website` },
        mainEntity: [
          {
            "@type": "Question",
            "@id": `${SITE}/wheel-of-names-alternative#faq-q1`,
            name: "Do I need an account to use Online Spin Wheel?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/wheel-of-names-alternative#faq-q1-answer`,
              text: "No. Core spinning works without signup. Your entries stay in the browser on your device.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/wheel-of-names-alternative#faq-q2`,
            name: "How is Online Spin Wheel different from a generic name spinner?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/wheel-of-names-alternative#faq-q2-answer`,
              text: `Besides a free name picker, we publish ${INDEXED_WHEEL_COUNT} indexed specialty wheels. Most of them add their own controls, such as raffle prize-draw and ticket modes, a classroom hub, weighted yes/no, dinner and movie filters, and multi-winner proof links.`,
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/wheel-of-names-alternative#faq-q3`,
            name: "Do my names get uploaded to a server?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/wheel-of-names-alternative#faq-q3-answer`,
              text: "No. Entries are processed in your browser and stay on your device.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/wheel-of-names-alternative#faq-q4`,
            name: "Which tool is best for Instagram giveaways?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/wheel-of-names-alternative#faq-q4-answer`,
              text: "Look for multi-winner draws and shareable proof links. Our winner picker and raffle wheels support both.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/wheel-of-names-alternative#faq-q4`,
            name: "Can I import a class list?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/wheel-of-names-alternative#faq-q4-answer`,
              text: "Yes, paste one name per line (5,000+ names fit). The classroom spinner adds remove-after-pick, teams, and a timer.",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/spin-wheel-fairness-study",
    title: "Spin Wheel Fairness Study: 100,000 Spins",
    h1: "Spin Wheel Fairness Study",
    description:
      "Original data from 100,000 automated spin-wheel simulations across segment counts: chi-square tests, distribution tables, method and a downloadable CSV.",
    ogType: "article",
    jsonLd: [
      articleNode({
        title: "Spin Wheel Fairness Study: 100,000 Spins",
        description:
          "100,000 automated equal-slice spin simulations with chi-square uniformity tests and downloadable CSV.",
        url: `${SITE}/spin-wheel-fairness-study`,
        dateModified: "2026-09-21",
        image: `${SITE}/og/spin-wheel-fairness-study.png`,
      }),
    ],
  },
  {
    path: "/press-kit",
    title: "Press Kit and Resources - Online Spin Wheel",
    h1: "Press Kit and Resources",
    description:
      "Free for teachers, writers and streamers: an embeddable wheel widget, the 100,000-spin fairness study, a printable classroom PDF, and who built the tool.",
    ogType: "website",
  },
  {
    path: "/spin-wheel-widget",
    title: "Embed a Free Spin Wheel on Your Site | Online Spin Wheel",
    h1: "Embed a free spin wheel on your site",
    description:
      "Put a free spin wheel on your own page with one iframe. No account, no fee, no ads in the embed, and entries stay in your visitor's browser.",
    ogType: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/spin-wheel-widget#faq`,
        url: `${SITE}/spin-wheel-widget`,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: [
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q1`,
            name: "Is the embed free?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q1-answer`,
              text: "Yes. There is no fee, no account, and no key to request. Copy the iframe and paste it into your page.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q2`,
            name: "Which wheels can I embed?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q2-answer`,
              text: "Any wheel on the site. Swap the slug at the end of the embed URL. For example /embed/yes-or-no-wheel, /embed/random-number-wheel, or /embed/classroom-spinner. The full list is on the All Spin Wheels page.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q3`,
            name: "Do my visitors' entries get sent anywhere?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q3-answer`,
              text: "No. Entries are processed in the visitor's own browser and stay on their device, the same as on the full site. Nothing typed into an embedded wheel reaches our servers.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q4`,
            name: "Does the embed carry ads?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q4-answer`,
              text: "No. Embed pages are deliberately kept free of ad units, so a wheel dropped into a lesson page or a stream overlay stays clean.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q4`,
            name: "Can I change the size?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q4-answer`,
              text: "Yes. Edit the width and height attributes, or use the responsive wrapper shown above, which keeps the wheel square on phones. Below roughly 320 pixels wide the slice labels become hard to read.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q5`,
            name: "Why is the credit link marked nofollow?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q5-answer`,
              text: "Google's own guidance asks that links inside distributed widgets use rel=\"nofollow\", because the person embedding the widget did not place that link editorially. We follow that guidance. The link is there to tell your readers where the wheel came from, not to pass ranking signals.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/spin-wheel-widget#faq-q6`,
            name: "Do I have to keep the credit link?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/spin-wheel-widget#faq-q6-answer`,
              text: "We ask that you keep it so readers can find the tool, but the wheel will work if you remove it. Nothing is disabled either way.",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/dice-roller",
    title: "Dice Roller, Roll d4 to d100 Online Free",
    h1: "Dice Roller: roll d4 to d100 with one tap",
    description:
      "Free online dice roller for d4, d6, d8, d10, d12, d20 and d100. Roll up to 10 dice with a modifier, see every face and the total. No signup.",
    ogType: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Dice Roller",
        description:
          "Rolls 1 to 10 dice from d4 to d100 with an optional modifier, showing each face and the total, using the browser's cryptographic random number generator.",
        url: `${SITE}/dice-roller`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web Browser",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": ORG_ID },
        provider: { "@id": ORG_ID },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/dice-roller#faq`,
        url: `${SITE}/dice-roller`,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: [
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q1`,
            name: "Is this dice roller actually random?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q1-answer`,
              text: "Each roll calls your browser's cryptographic random number generator, crypto.getRandomValues, through the same unbiased helper every wheel on this site uses. It applies rejection sampling, so all faces are exactly equally likely. A simpler approach that divides a random number by the die size is very slightly uneven on most die sizes; this avoids that. Browsers without that API fall back to Math.random, and the sampling stays unbiased either way.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q2`,
            name: "Which dice can I roll?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q2-answer`,
              text: "d4, d6, d8, d10, d12, d20 and d100, which covers standard board games and a full tabletop RPG set. You can roll 1 to 10 dice of the same size at once and add a modifier from -99 to +99.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q3`,
            name: "What does notation like 2d6+3 mean?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q3-answer`,
              text: "The first number is how many dice you roll, the number after the d is how many faces each die has, and the last number is added to the total. So 2d6+3 means roll two six-sided dice, add them together, then add 3. The tool shows this notation above your result so you can read it back at a glance.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q4`,
            name: "Can the total be lower than the number of dice?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q4-answer`,
              text: "Only with a negative modifier. Each die lands on at least 1, so the lowest natural total equals the number of dice you rolled. Subtracting a modifier can push the final number below that, and the tool shows the real figure rather than clamping it to 1.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q4`,
            name: "Does it keep my roll history?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q4-answer`,
              text: "The last 10 rolls stay on screen for the current visit so you can check a previous result during a game. Nothing is saved between visits, nothing is sent anywhere, and reloading the page clears the list.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q5`,
            name: "Can I roll different sized dice together?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q5-answer`,
              text: "Not in one roll. Each roll uses one die size, so a mixed set like 1d8 and 2d6 means rolling twice and adding the totals yourself. Keeping one size per roll is what lets the tool show an accurate range for what you rolled.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q6`,
            name: "How do I roll 2 dice?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q6-answer`,
              text: "That is how the page opens: two six-sided dice, so the button reads Roll 2d6. Press it to see both faces and their total, from 2 to 12. With two d6, 7 is the most likely total, 6 of the 36 possible combinations or about 16.7%, while 2 and 12 each come up 1 time in 36, about 2.8%.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/dice-roller#faq-q7`,
            name: "Can I use it as a D&D dice roller?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/dice-roller#faq-q7-answer`,
              text: "Yes, for standard rolls. It has d4, d6, d8, d10, d12, d20 and d100 and a modifier from -99 to +99, so an attack roll such as 1d20+5 works. There is no advantage button: for advantage or disadvantage, roll 2d20 and take the higher or the lower of the two faces shown.",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/christmas-activity-generator",
    title: "Christmas Activity Generator | Online Spin Wheel",
    h1: "Generate a whole month of Christmas activities in one click",
    description:
      "Free Christmas activity generator for Family, Kids, Office, or Kindness mode. Get a full month of no-repeat activities in one click, no signup.",
    ogType: "website",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: "Christmas Activity Generator",
        description:
          "Generates a full, no-repeat set of Christmas activities for Family, Kids, Office, or Kindness mode in one click. Not date-locked, each entry re-rollable.",
        url: `${SITE}/christmas-activity-generator`,
        applicationCategory: "UtilityApplication",
        operatingSystem: "Web Browser",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        publisher: { "@id": ORG_ID },
        provider: { "@id": ORG_ID },
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "@id": `${SITE}/christmas-activity-generator#faq`,
        url: `${SITE}/christmas-activity-generator`,
        inLanguage: "en",
        isPartOf: { "@id": WEBSITE_ID },
        mainEntity: [
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q1`,
            name: "Do I have to wait until December to use this?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q1-answer`,
              text: "No. The generator is not tied to calendar dates, so a full plan comes out the same way whether it is December 1st or July. Nothing is locked behind today's date.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q2`,
            name: "How many activities can I generate at once?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q2-answer`,
              text: "Anywhere from 1 to 31. Presets for 12, 24, and 31 cover the common cases, or type any number in between into the custom field.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q3`,
            name: "What is the difference between the four modes?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q3-answer`,
              text: "Family is for evenings at home with all ages. Kids is short, hands-on activities for children. Office is for a work team or small group. Kindness swaps activities for one small act of kindness per day. Each mode draws from its own list, so switching modes gives different results, not a relabeled version of the same list.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q4`,
            name: "Can I swap out one activity I do not like?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q4-answer`,
              text: "Yes. Every entry has its own re-roll icon. Clicking it replaces just that one entry with a different, still-unused pick from the same mode, leaving the rest of the plan untouched.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q4`,
            name: "Does this save or send anything to a server?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q4-answer`,
              text: "No. The plan is generated in your own browser. Copy link encodes the generated activities directly into the URL itself, so sharing a link does not require an account or any server-side storage.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q5`,
            name: "I actually need to draw names for a gift exchange, not activities",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q5-answer`,
              text: "That is a different tool. Use the Secret Santa wheel generator to draw names, set a budget, and add exclusions for couples or housemates.",
            },
          },
          {
            "@type": "Question",
            "@id": `${SITE}/christmas-activity-generator#faq-q6`,
            name: "Can I print the generated plan?",
            acceptedAnswer: {
              "@type": "Answer",
              "@id": `${SITE}/christmas-activity-generator#faq-q6-answer`,
              text: "Yes. The Print button opens your browser's print dialog with the current plan, so you can keep a paper copy on the fridge or a noticeboard.",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/result",
    title: "Spin Result Verification | Online Spin Wheel",
    description:
      "Verifiable spin proof records for giveaways and raffles, winner, entry count, UTC timestamp, and cryptographic RNG method.",
    robots: "noindex, follow",
  },
];

export function canonicalUrl(path) {
  if (path === "/") return `${SITE}/`;
  return `${SITE}${path}`;
}

export { SITE, DEFAULT_OG_IMAGE };
