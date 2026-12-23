/**
 * Generate static HTML pages with route-specific <head> metadata for SEO.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import {
  fixedRouteMeta,
  canonicalUrl,
  DEFAULT_OG_IMAGE,
  SITE,
} from "./static-page-meta.mjs";
import {
  collectBlogRouteMeta,
  collectBlogPostsFull,
} from "./blog-data-sources.mjs";
import { renderRouteContent } from "./static-content.mjs";
import { ORG_ID, TEAM_AUTHORS, profilePageJsonLd, personJsonLd } from "./team-constants.mjs";
import {
  getWheelUniqueContent,
  wheelOgImageUrl,
} from "./wheel-content-loader.mjs";
import {
  getToolScreenshot,
  screenshotImageObject,
  getBlogFeaturedAlt,
  getBlogFeaturedSize,
} from "./page-images.mjs";
import {
  WHEEL_MERGE_REDIRECTS,
  wheelRobotsDirective,
  isWheelIndexableSlug,
} from "./wheel-index-policy.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function stripHtml(s) {
  return String(s || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function plainTitle(title) {
  return stripHtml(title)
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

const BRAND_TITLE_SUFFIX = " | Online Spin Wheel";

function normalizeTitle(title, fallback = "Online Spin Wheel") {
  const clean = plainTitle(title || fallback);
  const replacements = new Map([
    [
      "How a Random Name Picker Makes Decisions Fair, Fun & Easy | Online Spin Wheel",
      "Random Name Picker: Fair, Fun & Easy | Online Spin Wheel",
    ],
  ]);
  if (replacements.has(clean)) return replacements.get(clean);
  if (clean.length < 60) return clean;

  let core = clean
    .replace(/\s*(\||,)\s*Online Spin Wheel\s*$/i, "")
    .replace(/\s*-\s*Complete\s*/i, " ")
    .replace(/\s+/g, " ")
    .trim();

  const withBrand = `${core}${BRAND_TITLE_SUFFIX}`;
  if (withBrand.length < 60) return withBrand;

  const maxCoreLen = 59 - BRAND_TITLE_SUFFIX.length;
  if (core.length > maxCoreLen) {
    core = core
      .slice(0, maxCoreLen)
      .replace(/\s+\S*$/, "")
      .replace(/[,|]\s*$/, "")
      .trim();
  }
  return `${core}${BRAND_TITLE_SUFFIX}`;
}

/** Author profile titles may exceed 59 chars when the full role string is required. */
function pageTitle(route) {
  const clean = plainTitle(route.title);
  if (route.path?.startsWith("/author/") && clean.length < 66) return clean;
  return normalizeTitle(route.title);
}

function htmlList(items, mapper) {
  const listItems = items.map((item) => `<li>${mapper(item)}</li>`).join("\n");
  return `<ul>\n${listItems}\n</ul>`;
}

function rootWithSeoContent(html, content) {
  if (/<div id="root">[\s\S]*?<\/div>/i.test(html)) {
    return html.replace(
      /<div id="root">[\s\S]*?<\/div>/i,
      `<div id="root">\n${content}\n</div>`,
    );
  }
  return html.replace(
    /<div id="root"><\/div>/i,
    `<div id="root">\n${content}\n</div>`,
  );
}

function routeHeading(meta) {
  if (meta.h1) return meta.h1;
  return normalizeTitle(meta.title).split("|")[0].split(" - ")[0].trim();
}

function makeSeoShell({ h1, intro, sections = [], links = [] }) {
  const linkList = links.length
    ? `<nav aria-label="Related pages">
      <h2>Related spin wheel pages</h2>
      ${htmlList(links, (link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`)}
    </nav>`
    : "";

  return `<main data-static-seo="true" style="max-width:960px;margin:0 auto;padding:32px 20px;font-family:system-ui,-apple-system,Segoe UI,sans-serif;line-height:1.6">
    <h1>${escapeHtml(h1)}</h1>
    <p>${escapeHtml(intro)}</p>
    ${sections.join("\n")}
    ${linkList}
  </main>`;
}

function loadWheelPages() {
  const wheelJsonPath = path.join(root, "src", "generated", "wheelPages.json");
  if (!fs.existsSync(wheelJsonPath)) return [];
  return JSON.parse(fs.readFileSync(wheelJsonPath, "utf-8"));
}

function wheelLabel(wheel) {
  return wheel.keywordPrimary || wheel.h1 || wheel.title || wheel.slug;
}

function relatedWheelLinks(wheel, wheels, count = 6) {
  const unique = getWheelUniqueContent(wheel.slug);
  if (unique?.relatedWheels?.length) {
    return unique.relatedWheels
      .filter((l) => l.slug !== wheel.slug && isWheelIndexableSlug(l.slug))
      .slice(0, count)
      .map(({ slug, anchor }) => ({
        href: `/${slug}`,
        label: anchor,
      }));
  }
  const pool = wheels.filter(
    (w) => w.slug !== wheel.slug && isWheelIndexableSlug(w.slug),
  );
  const sameCategory = pool.filter((w) => w.category === wheel.category);
  const rest = pool.filter((w) => w.category !== wheel.category);
  return [...sameCategory, ...rest].slice(0, count).map((w) => ({
    href: `/${w.slug}`,
    label: wheelLabel(w),
  }));
}

function buildWheelSeoContent(route, wheels) {
  const wheel = route.wheel;
  const options = Array.isArray(wheel.wheelOptions) ? wheel.wheelOptions : [];
  const faqs = Array.isArray(wheel.faqs) ? wheel.faqs : [];
  const sections = [
    `<section><h2>Default wheel options</h2>${htmlList(
      options.slice(0, 24),
      (option) => escapeHtml(option),
    )}</section>`,
    `<section><h2>How to use this wheel</h2><p>${escapeHtml(
      wheel.howToUse || "Add or edit entries, press spin, and let the wheel choose a random result.",
    )}</p></section>`,
  ];

  if (faqs.length) {
    sections.push(
      `<section><h2>Frequently asked questions</h2>${faqs
        .slice(0, 5)
        .map(
          (faq) =>
            `<article><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></article>`,
        )
        .join("\n")}</section>`,
    );
  }

  return makeSeoShell({
    h1: wheel.h1 || wheelLabel(wheel),
    intro:
      wheel.introduction ||
      wheel.metaDescription ||
      `${wheelLabel(wheel)} is a free browser-based spin wheel for fair random selection.`,
    sections,
    links: relatedWheelLinks(wheel, wheels),
  });
}

function buildGenericSeoContent(route, wheels, blogRoutes) {
  const h1 = routeHeading(route);
  const sections = [];
  const links = [];

  if (route.path === "/") {
    sections.push(
      `<section><h2>Popular spin wheels</h2>${htmlList(
        wheels.filter((w) => isWheelIndexableSlug(w.slug)).slice(0, 16),
        (wheel) => `<a href="/${escapeHtml(wheel.slug)}">${escapeHtml(wheelLabel(wheel))}</a>`,
      )}</section>`,
      `<section><h2>Why use Online Spin Wheel?</h2><p>Use the wheel for names, numbers, classroom picks, giveaways, teams, games, and everyday decisions. The tool works in your browser with no account required.</p></section>`,
    );
  } else if (route.path === "/all-spin-wheels") {
    sections.push(
      `<section><h2>Indexed wheel pages</h2>${htmlList(
        wheels.filter((w) => isWheelIndexableSlug(w.slug)),
        (wheel) => `<a href="/${escapeHtml(wheel.slug)}">${escapeHtml(wheelLabel(wheel))}</a>`,
      )}</section>`,
    );
  } else if (route.path === "/blog") {
    sections.push(
      `<section><h2>Latest guides</h2>${htmlList(
        blogRoutes,
        (post) => `<a href="${escapeHtml(post.path)}">${escapeHtml(normalizeTitle(post.title))}</a>`,
      )}</section>`,
    );
  } else if (route.path.startsWith("/blog/")) {
    sections.push(
      `<section><h2>What this guide covers</h2><p>This article explains practical ways to use online spin wheels for fair random choices, classroom activities, giveaways, team decisions, and everyday selection tasks. It is written for people who want quick decisions without accounts, downloads, or complicated setup.</p></section>`,
      `<section><h2>Related tools and guides</h2>${htmlList(
        [
          { href: "/random-name-picker-wheel", label: "Random name picker wheel" },
          { href: "/winner-picker-wheel", label: "Winner picker wheel" },
          { href: "/team-generator-wheel", label: "Team generator wheel" },
          { href: "/blog", label: "Spin wheel blog" },
        ],
        (link) => `<a href="${escapeHtml(link.href)}">${escapeHtml(link.label)}</a>`,
      )}</section>`,
    );
  }

  links.push(
    { href: "/", label: "Online Spin Wheel" },
    { href: "/all-spin-wheels", label: "All spin wheels" },
    { href: "/random-name-picker-wheel", label: "Random name picker wheel" },
    { href: "/yes-or-no-wheel", label: "Yes or no wheel" },
    { href: "/blog", label: "Spin wheel guides" },
  );

  return makeSeoShell({
    h1,
    intro: route.description,
    sections,
    links,
  });
}

const PERSON_ID = `${SITE}/author/raja-jahangir#person`;
const WEBSITE_ID = `${SITE}/#website`;

function faqJsonLd(faqs = [], pageUrl) {
  if (!faqs.length) return null;
  const base = pageUrl ? pageUrl.replace(/\/$/, "") : "";
  const faqPageId = base ? `${base}#faq` : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    ...(faqPageId
      ? {
          "@id": faqPageId,
          url: base,
          inLanguage: "en",
          isPartOf: { "@id": WEBSITE_ID },
        }
      : {}),
    mainEntity: faqs.map((faq, index) => {
      const questionId = faqPageId ? `${faqPageId}-q${index + 1}` : undefined;
      return {
        "@type": "Question",
        ...(questionId ? { "@id": questionId } : {}),
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          ...(questionId ? { "@id": `${questionId}-answer` } : {}),
          text: faq.answer,
        },
      };
    }),
  };
}

function wheelBreadcrumbJsonLd(wheel) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: canonicalUrl("/"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "All Spin Wheels",
        item: canonicalUrl("/all-spin-wheels"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: wheel.h1 || wheelLabel(wheel),
        item: canonicalUrl(`/${wheel.slug}`),
      },
    ],
  };
}

function breadcrumbJsonLd(route, label) {
  const items = [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: canonicalUrl("/"),
    },
  ];

  if (route.path !== "/") {
    items.push({
      "@type": "ListItem",
      position: 2,
      name: label,
      item: canonicalUrl(route.path),
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items,
  };
}

function webApplicationJsonLd(route, name) {
  const shot = route.wheel ? getToolScreenshot(route.wheel.slug) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description: route.description,
    url: canonicalUrl(route.path),
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web Browser",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": ORG_ID },
    provider: { "@id": ORG_ID },
    ...(shot ? { screenshot: screenshotImageObject(shot) } : {}),
  };
}

function enrichRoute(route, wheels, blogRoutes, blogPosts) {
  const title = pageTitle(route);
  const label = routeHeading({ ...route, title });
  const jsonLd = [];
  if (route.jsonLd) jsonLd.push(...(Array.isArray(route.jsonLd) ? route.jsonLd : [route.jsonLd]));

  let ogImage;
  let ogImageAlt = `${label}, preview`;
  let ogImageSize = { width: 1200, height: 630 };
  if (route.path === "/spin-wheel-fairness-study") {
    ogImage = `${SITE}/og/spin-wheel-fairness-study.png`;
  } else if (route.path.startsWith("/blog/") && route.path !== "/blog") {
    const slug = route.path.slice("/blog/".length);
    const post = blogPosts.find((p) => p.slug === slug);
    if (post && post.indexed !== false) {
      ogImage = `${SITE}/blog-featured/${slug}.jpg`;
      ogImageAlt = getBlogFeaturedAlt(slug) ?? title.split("|")[0].trim();
      ogImageSize = getBlogFeaturedSize(slug) ?? ogImageSize;
    }
  }

  let seoContent;
  if (route.wheel) {
    // No site identity graph here: Organization and the team live on / and /about-us,
    // referenced by @id. No HowTo: Google deprecated How-to rich results in Sept 2023.
    jsonLd.push(wheelBreadcrumbJsonLd(route.wheel));
    jsonLd.push(webApplicationJsonLd(route, route.wheel.h1 || wheelLabel(route.wheel)));
    const faqLd = faqJsonLd(
      route.wheel.faqs,
      canonicalUrl(route.path),
    );
    if (faqLd) jsonLd.push(faqLd);
    seoContent =
      renderRouteContent(route, { wheels, blogPosts }) ||
      buildWheelSeoContent(route, wheels);
  } else {
    jsonLd.push(breadcrumbJsonLd(route, label));
    const author = Object.values(TEAM_AUTHORS).find((a) => a.path === route.path);
    if (author) {
      jsonLd.push(
        profilePageJsonLd({
          title: label,
          description: route.description,
          url: canonicalUrl(route.path),
          personId: author.personId,
        }),
      );
      jsonLd.push(personJsonLd(author));
    }
    seoContent =
      renderRouteContent(route, { wheels, blogPosts }) ||
      buildGenericSeoContent({ ...route, title }, wheels, blogRoutes);
  }

  return { ...route, title, jsonLd, seoContent, ogImage, ogImageAlt, ogImageSize };
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceFirst(html, pattern, replacement) {
  return html.replace(pattern, replacement);
}

/**
 * data-react-helmet="true" marks these server-injected tags as owned by
 * react-helmet. Without it, client-side Helmet doesn't recognize them on
 * hydration and appends a second copy instead of replacing them, producing
 * duplicate <meta>/<link> tags in the rendered DOM (invisible to raw-HTML
 * checks, caught by JS-rendering crawlers like Bing's Live URL inspection).
 */
function setMetaByName(html, name, content) {
  const re = new RegExp(
    `<meta\\s+name="${escapeRegex(name)}"[^>]*>`,
    "i",
  );
  const tag = `<meta name="${name}" content="${escapeHtml(content)}" data-react-helmet="true" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<head>/i, `<head>\n  ${tag}`);
}

function setMetaByProperty(html, property, content) {
  const re = new RegExp(
    `<meta\\s+property="${escapeRegex(property)}"[^>]*>`,
    "i",
  );
  const tag = `<meta property="${property}" content="${escapeHtml(content)}" data-react-helmet="true" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<head>/i, `<head>\n  ${tag}`);
}

function setLinkCanonical(html, href) {
  const re = /<link\s+rel="canonical"[^>]*>/i;
  const tag = `<link rel="canonical" href="${escapeHtml(href)}" data-react-helmet="true" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html.replace(/<head>/i, `<head>\n  ${tag}`);
}

function setRobots(html, content) {
  const re = /<meta\s+name="robots"[^>]*>/i;
  const tag = `<meta name="robots" content="${escapeHtml(content)}" data-react-helmet="true" />`;
  if (re.test(html)) return html.replace(re, tag);
  return html;
}

function stripJsonLdScripts(html) {
  return html.replace(
    /<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>\s*/gi,
    "",
  );
}

/**
 * data-static-jsonld lets src/components/StaticJsonLdHandoff.tsx drop each block once
 * the hydrated page renders the same @type itself, so the rendered DOM holds one copy
 * of every entity instead of two. Blocks the page does not render stay.
 */
function injectJsonLd(html, jsonLd) {
  if (!jsonLd) return html;
  const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  const scripts = items
    .map(
      (obj) =>
        `  <script type="application/ld+json" data-static-jsonld="true">\n${JSON.stringify(obj, null, 2)}\n  </script>`,
    )
    .join("\n");
  return html.replace("</head>", `${scripts}\n</head>`);
}

/**
 * @param {string} html
 * @param {{ path: string; title: string; description: string; ogType?: string; robots?: string; jsonLd?: object | object[] }} meta
 */
export function applyRouteHead(html, meta) {
  const canonical = canonicalUrl(meta.path);
  const ogType = meta.ogType || "website";
  const ogImage =
    meta.ogImage ||
    (meta.wheel?.slug ? wheelOgImageUrl(meta.wheel.slug, SITE) : DEFAULT_OG_IMAGE);
  const shortTitle = meta.title.split("|")[0].trim();

  let out = html;
  out = replaceFirst(out, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  out = setMetaByName(out, "description", meta.description);
  out = setLinkCanonical(out, canonical);
  if (meta.robots) out = setRobots(out, meta.robots);

  out = setMetaByProperty(out, "og:title", shortTitle);
  out = setMetaByProperty(out, "og:description", meta.description);
  out = setMetaByProperty(out, "og:type", ogType);
  out = setMetaByProperty(out, "og:url", canonical);
  out = setMetaByProperty(out, "og:image", ogImage);
  // OG images are 1200x630 except a few blog featured images (real sizes in
  // src/data/pageImages.json). Mark these explicitly so client Helmet recognizes and
  // replaces them on hydration instead of leaving the base template's copies (duplicate-tag risk).
  const ogSize = meta.ogImageSize ?? { width: 1200, height: 630 };
  out = setMetaByProperty(out, "og:image:width", String(ogSize.width));
  out = setMetaByProperty(out, "og:image:height", String(ogSize.height));
  if (meta.ogImageAlt) {
    out = setMetaByProperty(out, "og:image:alt", meta.ogImageAlt);
    out = setMetaByName(out, "twitter:image:alt", meta.ogImageAlt);
  }

  out = setMetaByName(out, "twitter:title", shortTitle);
  out = setMetaByName(out, "twitter:description", meta.description);
  out = setMetaByName(out, "twitter:image", ogImage);

  const bingValidate = process.env.BING_MSVALIDATE?.trim();
  if (bingValidate) {
    out = setMetaByName(out, "msvalidate.01", bingValidate);
  }

  out = stripJsonLdScripts(out);
  out = injectJsonLd(out, meta.jsonLd);
  if (meta.seoContent) out = rootWithSeoContent(out, meta.seoContent);
  return out;
}

/** @returns {import('./static-page-meta.mjs').RouteMeta[]} */
function loadWheelRouteMeta() {
  const mergeSources = new Set(Object.keys(WHEEL_MERGE_REDIRECTS));
  return loadWheelPages()
    .filter((p) => p.slug && !mergeSources.has(p.slug))
    .map((p) => ({
      path: `/${p.slug}`,
      title: p.title || "Online Spin Wheel",
      description: p.metaDescription || p.h1 || "Free online spin wheel.",
      h1: p.h1,
      wheel: p,
      robots: wheelRobotsDirective(p.slug),
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: p.title || p.h1,
        description: p.metaDescription,
        url: canonicalUrl(`/${p.slug}`),
        headline: p.h1,
      },
    }));
}

const distPath = path.join(root, "dist");
const indexPath = path.join(distPath, "index.html");

if (!fs.existsSync(indexPath)) {
  console.error('❌ Build not found. Run "npm run build" first.');
  process.exit(1);
}

const template = fs.readFileSync(indexPath, "utf-8");

// ---- Static site generation: render the real React app for each route (single source of truth) ----
process.env.NODE_ENV = process.env.NODE_ENV || "production";
const ssrEntryPath = path.join(root, "dist-server", "entry-server.js");
const ssgDisabled = process.env.SSG_DISABLE === "1";
let ssrRender = null;
if (!ssgDisabled && fs.existsSync(ssrEntryPath)) {
  ({ render: ssrRender } = await import(pathToFileURL(ssrEntryPath).href));
}
if (ssrRender) console.log("SSG: rendering pages from the React app (dist-server/entry-server.js)");
else console.warn("WARN: SSG disabled or dist-server missing; falling back to the legacy static shell.");
/** Routes that stay client-redirect stubs or dynamic shells: keep the legacy HTML. */
const SSG_SKIP = new Set(["/result"]);

/*
 * Route chunk preloads. Lazy pages (src/lazyPages.ts) load their code with a dynamic import
 * that only starts after the main bundle has downloaded and run, and main.tsx waits for it
 * before hydrating. A <link rel="modulepreload"> for the route's own chunk and its static
 * imports lets the browser fetch them in parallel with the main bundle instead.
 */
const viteManifestPath = path.join(distPath, ".vite", "manifest.json");
const viteManifest = fs.existsSync(viteManifestPath)
  ? JSON.parse(fs.readFileSync(viteManifestPath, "utf8"))
  : null;
const lazyPagesSrc = fs.readFileSync(path.join(root, "src", "lazyPages.ts"), "utf8");
const lazySourceByName = Object.fromEntries(
  [...lazyPagesSrc.matchAll(/export const (\w+) = lazyWithPreload\(\s*\(\) => import\("\.\/pages\/(\w+)"\)/g)].map(
    ([, name, file]) => [name, `src/pages/${file}.tsx`],
  ),
);
const lazyNameByPath = Object.fromEntries(
  [...lazyPagesSrc.matchAll(/^\s+"(\/[^"]*)": (\w+),$/gm)].map(([, p, name]) => [p, name]),
);

const modeRegistrySrc = fs.readFileSync(
  path.join(root, "src", "components", "wheelModes", "wheelModeRegistry.ts"),
  "utf8",
);
const sportsModeFile = /const sports = \(\) => import\("\.\/(\w+)"\)/.exec(modeRegistrySrc)?.[1];
const modeFileBySlug = Object.fromEntries(
  [...modeRegistrySrc.matchAll(/^\s+"([a-z0-9-]+)": mode\((?:\(\) => import\("\.\/(\w+)"\)|(sports))/gm)].map(
    ([, slug, file, isSports]) => [slug, isSports ? sportsModeFile : file],
  ),
);

/** Extra manifest keys a wheel page needs before hydrating: its mode and its copy. */
function wheelChunkKeys(slug) {
  const keys = [`src/generated/wheelContent/${slug}.json`];
  if (modeFileBySlug[slug]) keys.push(`src/components/wheelModes/${modeFileBySlug[slug]}.tsx`);
  return keys;
}

function routeLazyName(route) {
  if (route.wheel) return "WheelProgrammaticPage";
  if (/^\/blog\/[^/]+$/.test(route.path)) return "BlogPost";
  return lazyNameByPath[route.path];
}

function chunkFilesFor(manifestKey, seen = new Set()) {
  const entry = viteManifest?.[manifestKey];
  if (!entry || entry.isEntry || seen.has(manifestKey)) return [];
  seen.add(manifestKey);
  return [entry.file, ...(entry.imports || []).flatMap((k) => chunkFilesFor(k, seen))];
}

function addRoutePreloads(html, route) {
  const name = routeLazyName(route);
  const source = name && lazySourceByName[name];
  if (!viteManifest || !source) return html;
  const seen = new Set();
  const keys = [source, ...(route.wheel ? wheelChunkKeys(route.wheel.slug) : [])];
  const files = [...new Set(keys.flatMap((k) => chunkFilesFor(k, seen)))].filter(
    (f) => !html.includes(`/${f}"`),
  );
  if (!files.length) return html;
  const links = files.map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`).join("\n");
  return html.replace("</head>", `${links}\n</head>`);
}
function injectApp(html, appHtml) {
  return html.replace(/<div id="root"><\/div>/i, () => `<div id="root" data-ssr="true">${appHtml}</div>`);
}
async function buildPageHtml(route) {
  return addRoutePreloads(await buildPageHtmlInner(route), route);
}
async function buildPageHtmlInner(route) {
  if (!ssrRender || SSG_SKIP.has(route.path)) return applyRouteHead(template, route);
  const appHtml = await ssrRender(route.path);
  if (!/<h1[\s>]/i.test(appHtml)) {
    throw new Error(`SSG: no <h1> rendered for ${route.path} (would hurt SEO)`);
  }
  return injectApp(applyRouteHead(template, { ...route, seoContent: undefined }), appHtml);
}
const wheels = loadWheelPages();
const blogRoutes = collectBlogRouteMeta(root, { canonicalUrl, SITE });
const blogPosts = collectBlogPostsFull(root);
const routes = [
  ...fixedRouteMeta,
  ...blogRoutes,
  ...loadWheelRouteMeta(),
].map((route) => enrichRoute(route, wheels, blogRoutes, blogPosts));

console.log("🚀 Generating static HTML pages with route-specific metadata...\n");

for (const route of routes) {
  if (route.path === "/") {
    // spa.html = clean app shell (no server-rendered content) for client-only routes (/embed/*, /result/*)
    fs.writeFileSync(
      path.join(distPath, "spa.html"),
      applyRouteHead(template, { ...route, seoContent: undefined }),
    );
    const homeHtml = await buildPageHtml(route);
    fs.writeFileSync(indexPath, homeHtml);
    console.log("✅ / (index.html) updated with home metadata");
    continue;
  }

  const routePath = path.join(distPath, route.path);
  if (!fs.existsSync(routePath)) {
    fs.mkdirSync(routePath, { recursive: true });
  }

  const pageHtml = await buildPageHtml(route);
  fs.writeFileSync(path.join(routePath, "index.html"), pageHtml);
  console.log(`✅ ${route.path}/index.html`);
}

// Unknown URLs are served this file with a real 404 status by Vercel (see vercel.json: no catch-all rewrite).
let notFoundHtml = template;
notFoundHtml = replaceFirst(notFoundHtml, /<title>[\s\S]*?<\/title>/i, "<title>Page not found | Online Spin Wheel</title>");
notFoundHtml = setMetaByName(
  notFoundHtml,
  "description",
  "This page does not exist. Browse the free spin wheels on Online Spin Wheel.",
);
notFoundHtml = setRobots(notFoundHtml, "noindex, follow");
notFoundHtml = notFoundHtml.replace(/<link\s+rel="canonical"[^>]*>\s*/i, "");
notFoundHtml = stripJsonLdScripts(notFoundHtml);
fs.writeFileSync(path.join(distPath, "404.html"), notFoundHtml);
console.log("✅ /404.html (noindex, served with HTTP 404 for unknown URLs)");

// The manifest has done its job; do not publish it.
fs.rmSync(path.join(distPath, ".vite"), { recursive: true, force: true });

console.log(`\n✨ Generated ${routes.length} route HTML files.`);
