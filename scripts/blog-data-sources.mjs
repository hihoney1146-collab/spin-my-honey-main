import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { WEBSITE_ID } from "./team-constants.mjs";
import { ARTICLE_TIME_SUFFIX } from "./page-images.mjs";

/**
 * Mirror of faqPageJsonLd() in src/lib/schema.ts. Both must produce the same
 * shape: BlogPost.tsx renders this after hydration, this one goes into the
 * pre-rendered HTML Google reads first. Without it, a blog post's FAQ answers
 * exist in the DOM but have no matching schema in the crawler HTML, the same
 * twin-mismatch bug class as Batches 53, 72, 86b and 91b.
 */
function blogFaqPageJsonLd(faqs, pageUrl) {
  const faqPageId = `${pageUrl}#faq`;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": faqPageId,
    url: pageUrl,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    mainEntity: faqs.map((faq, index) => {
      const questionId = `${faqPageId}-q${index + 1}`;
      return {
        "@type": "Question",
        "@id": questionId,
        name: faq.q,
        acceptedAnswer: {
          "@type": "Answer",
          "@id": `${questionId}-answer`,
          text: faq.a,
        },
      };
    }),
  };
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const BLOG_DATA_FILES = ["blogPosts.ts", "blogPostsAdditional.ts"];

export function readBlogDataSources(root) {
  const dataDir = path.join(root, "src", "data");
  return BLOG_DATA_FILES.map((file) => path.join(dataDir, file)).filter((p) =>
    fs.existsSync(p),
  );
}

/** @returns {string[]} Indexed posts only (sitemap, llms). */
export function collectBlogSlugs(root) {
  return collectBlogPostsFull(root)
    .filter((p) => p.indexed !== false)
    .map((p) => p.slug);
}

/** @returns {{ slug: string; updated: string }[]} Indexed posts only */
export function collectBlogPostsMeta(root) {
  return collectBlogPostsFull(root)
    .filter((p) => p.indexed !== false)
    .map((p) => ({
      slug: p.slug,
      updated: p.updated ?? new Date().toISOString().slice(0, 10),
    }));
}

/**
 * Extract a top-level array literal `<name>... = [ ... ]` from a TS/JS source,
 * correctly skipping brackets that appear inside strings, template literals, and
 * comments. Returns the literal text including the outer brackets, or null.
 */
function extractArrayLiteral(src, name) {
  const declRe = new RegExp(`${name}\\s*(?::[^=]+)?=\\s*\\[`);
  const declMatch = declRe.exec(src);
  if (!declMatch) return null;
  const start = declMatch.index + declMatch[0].length - 1; // index of '['

  let depth = 0;
  let i = start;
  let inStr = null; // '"' | "'" | '`'
  for (; i < src.length; i++) {
    const ch = src[i];
    const prev = src[i - 1];

    if (inStr) {
      if (ch === "\\") {
        i++; // skip escaped char
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }

    // line comment
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    // block comment
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  return null;
}

/**
 * Extract a top-level object literal starting at `startIndex` (must point to `{`).
 */
function extractBracedLiteral(src, startIndex) {
  let depth = 0;
  let i = startIndex;
  let inStr = null;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (inStr) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end === -1) break;
      i = end + 1;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return src.slice(startIndex, i + 1);
    }
  }
  return null;
}

/** Split a `[...]` literal into top-level comma-separated element strings. */
function splitArrayElements(arrayLiteral) {
  const inner = arrayLiteral.slice(1, -1);
  const elements = [];
  let depth = 0;
  let start = 0;
  let inStr = null;
  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (inStr) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && inner[i + 1] === "/") {
      const nl = inner.indexOf("\n", i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "{" || ch === "[") depth++;
    else if (ch === "}" || ch === "]") depth--;
    else if (ch === "," && depth === 0) {
      elements.push(inner.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = inner.slice(start).trim();
  if (tail) elements.push(tail);
  return elements;
}

/**
 * Evaluate a BlogPost object literal. Vite asset imports (`src: icebreakerPromptsImg`)
 * are not defined in Node — stub them so sitemap/llms generation still gets slug/indexed.
 */
function evalBlogPostLiteral(literal) {
  const stubAssetSrc = (src) =>
    src.replace(/\bsrc:\s*([A-Za-z_$][\w$]*)/g, 'src: ""');

  try {
    // eslint-disable-next-line no-new-func
    return new Function(`"use strict";return (${stubAssetSrc(literal)});`)();
  } catch {
    // Broader stub for any remaining free identifiers used as values
    const stubbed = stubAssetSrc(literal).replace(
      /(:\s*)([A-Za-z_$][\w$]*)(\s*[,}\n\r])/g,
      (match, pre, id, post) => {
        if (["true", "false", "null", "undefined"].includes(id)) return match;
        return `${pre}null${post}`;
      },
    );
    // eslint-disable-next-line no-new-func
    return new Function(`"use strict";return (${stubbed});`)();
  }
}

/** Regex fallback so an indexed post is never silently dropped from the sitemap. */
function blogPostMetaFromLiteral(literal) {
  const slug = literal.match(/\bslug:\s*["']([^"']+)["']/)?.[1];
  if (!slug) return null;
  const indexedRaw = literal.match(/\bindexed:\s*(true|false)/)?.[1];
  const updated =
    literal.match(/\bupdated:\s*["']([^"']+)["']/)?.[1] ??
    new Date().toISOString().slice(0, 10);
  return {
    slug,
    indexed: indexedRaw === undefined ? true : indexedRaw === "true",
    updated,
    title: "",
    metaDescription: "",
  };
}

function loadBlogPostExportsFromFile(filePath, exportsByName) {
  if (!fs.existsSync(filePath)) return;
  const src = fs.readFileSync(filePath, "utf8");
  const re = /export\s+const\s+(\w+)\s*:\s*BlogPost\s*=\s*\{/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const name = m[1];
    const start = m.index + m[0].length - 1;
    const literal = extractBracedLiteral(src, start);
    if (!literal) continue;
    try {
      const post = evalBlogPostLiteral(literal);
      if (post?.slug) exportsByName.set(name, post);
    } catch (err) {
      const fallback = blogPostMetaFromLiteral(literal);
      if (fallback) {
        console.warn(
          `⚠️  BlogPost ${name}: full parse failed (${err.message}); using slug/indexed fallback for sitemap`,
        );
        exportsByName.set(name, fallback);
      } else {
        console.warn(`⚠️  Could not parse BlogPost export ${name}: ${err.message}`);
      }
    }
  }
}

/**
 * Load full BlogPost objects from blogPosts.ts (import references + inline literals),
 * blogPostsDrafts.ts, and blogContent/*.ts.
 * @returns {import('../src/data/blogTypes').BlogPost[]}
 */
export function collectBlogPostsFull(root) {
  const exportsByName = new Map();
  const dataDir = path.join(root, "src", "data");

  loadBlogPostExportsFromFile(path.join(dataDir, "blogPostsDrafts.ts"), exportsByName);
  const contentDir = path.join(dataDir, "blogContent");
  if (fs.existsSync(contentDir)) {
    for (const name of fs.readdirSync(contentDir)) {
      if (name.endsWith(".ts")) {
        loadBlogPostExportsFromFile(path.join(contentDir, name), exportsByName);
      }
    }
  }

  const posts = [];
  const seen = new Set();

  function pushPost(post) {
    if (!post?.slug || seen.has(post.slug)) return;
    seen.add(post.slug);
    posts.push(post);
  }

  for (const filePath of readBlogDataSources(root)) {
    const src = fs.readFileSync(filePath, "utf8");
    const base = path.basename(filePath);
    const varNames = {
      "blogPosts.ts": "blogPosts",
      "blogPostsAdditional.ts": "additionalBlogPosts",
    };
    const name = varNames[base] || "blogPosts";
    const literal = extractArrayLiteral(src, name);
    if (!literal) continue;

    for (const el of splitArrayElements(literal)) {
      const trimmed = el.trim();
      if (trimmed.startsWith("{")) {
        try {
          // eslint-disable-next-line no-new-func
          const post = new Function(`"use strict";return (${trimmed});`)();
          pushPost(post);
        } catch {
          /* inline object parse failed, skip */
        }
        continue;
      }
      const ident = trimmed.match(/^([a-zA-Z_$][\w$]*)$/);
      if (ident && exportsByName.has(ident[1])) {
        pushPost(exportsByName.get(ident[1]));
      }
    }
  }

  if (posts.length === 0) {
    for (const post of exportsByName.values()) pushPost(post);
  }

  return posts;
}

/** @returns {import('./static-page-meta.mjs').RouteMeta[]} */
export function collectBlogRouteMeta(root, { canonicalUrl, SITE }) {
  return collectBlogPostsFull(root).map((post) => {
    if (post.indexed === false) {
      return {
        path: `/blog/${post.slug}`,
        title: post.title,
        description: post.metaDescription,
        ogType: "article",
        robots: "noindex, follow",
        jsonLd: undefined,
      };
    }
    const url = canonicalUrl(`/blog/${post.slug}`);
    const articleNode = {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title.split("|")[0].trim(),
      description: post.metaDescription,
      url,
      mainEntityOfPage: url,
      datePublished: `${post.published ?? post.updated}${ARTICLE_TIME_SUFFIX}`,
      dateModified: `${post.updated}${ARTICLE_TIME_SUFFIX}`,
      author: {
        "@type": "Person",
        "@id": `${SITE}/author/raja-jahangir#person`,
        name: "Raja Jahangir",
        url: `${SITE}/author/raja-jahangir`,
      },
      publisher: {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        name: "Online Spin Wheel",
        url: SITE,
        logo: `${SITE}/logo.png`,
      },
      ...(fs.existsSync(path.join(root, "public", "blog-featured", `${post.slug}.jpg`))
        ? { image: `${SITE}/blog-featured/${post.slug}.jpg` }
        : {}),
    };
    const jsonLd =
      Array.isArray(post.faqs) && post.faqs.length > 0
        ? [articleNode, blogFaqPageJsonLd(post.faqs, url)]
        : articleNode;
    return {
      path: `/blog/${post.slug}`,
      title: post.title,
      description: post.metaDescription,
      ogType: "article",
      robots: undefined,
      jsonLd,
    };
  });
}
