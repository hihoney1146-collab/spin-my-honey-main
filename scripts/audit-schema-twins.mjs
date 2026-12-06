#!/usr/bin/env node
/**
 * Schema twin audit.
 *
 * The bug class this exists to catch (Batches 53, 72, 86b and 91b):
 * a React page component declares JSON-LD through Helmet, but the
 * pre-rendered HTML Google reads on first crawl is built from
 * scripts/static-page-meta.mjs. When the component declares a schema
 * type and the static twin does not, the markup only exists after
 * hydration, which is not where a first-wave crawl looks.
 *
 * audit-jsonld.mjs validates the schema that IS present. It cannot see
 * schema that is absent. This audit compares the two sources instead:
 * every schema type a page component declares must also appear in that
 * route's pre-rendered dist HTML.
 *
 * Static, no network, no browser. Safe to run in prebuild / audit:all.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { collectBlogPostsFull } from "./blog-data-sources.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const src = path.join(root, "src");

/** Helper call in a component -> schema @type it is guaranteed to emit. */
const HELPER_TYPES = {
  "faqPageJsonLd(": "FAQPage",
  "howToJsonLd(": "HowTo",
  "articleJsonLd(": "Article",
  "breadcrumbListJsonLd(": "BreadcrumbList",
  "webApplicationJsonLd(": "WebApplication",
  "profilePageJsonLd(": "ProfilePage",
};

/**
 * Types we do not compare.
 * Organization, WebSite and Person come from siteIdentityJsonLd() and are
 * emitted site-wide by the static layer already; HowToStep and PostalAddress
 * are nested children, never declared on their own.
 */
const IGNORED_TYPES = new Set([
  "Organization",
  "WebSite",
  "Person",
  "HowToStep",
  "PostalAddress",
  "Offer",
  "ListItem",
  "Question",
  "Answer",
  "ImageObject",
  "SearchAction",
  "EntryPoint",
]);

/**
 * Routes allowed to declare a type the static twin omits, with the reason.
 * Keep this empty unless there is a real, stated reason.
 */
const ALLOWED_GAPS = {
  // "/some-route": { types: ["Article"], reason: "why this is intentional" },
};

function routeFile(routePath) {
  return routePath === "/"
    ? path.join(dist, "index.html")
    : path.join(dist, routePath.replace(/^\//, ""), "index.html");
}

function jsonLdTypesInHtml(html) {
  const types = new Set();
  const blocks = [
    ...html.matchAll(
      /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((m) => m[1].trim());
  for (const raw of blocks) {
    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      continue; // audit-jsonld owns parse errors
    }
    walkTypes(parsed, types);
  }
  return types;
}

function walkTypes(node, types) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walkTypes(item, types);
    return;
  }
  const t = node["@type"];
  if (t) {
    if (Array.isArray(t)) t.forEach((x) => types.add(x));
    else types.add(t);
  }
  for (const v of Object.values(node)) {
    if (v && typeof v === "object") walkTypes(v, types);
  }
}

/** Schema types a component source declares, via helpers or literal @type. */
function declaredTypesInComponent(source) {
  const types = new Set();
  for (const [call, type] of Object.entries(HELPER_TYPES)) {
    if (source.includes(call)) types.add(type);
  }
  for (const m of source.matchAll(/["']@type["']\s*:\s*["']([A-Za-z]+)["']/g)) {
    types.add(m[1]);
  }
  for (const t of IGNORED_TYPES) types.delete(t);
  return types;
}

/** route path -> component file, read from src/lazyPages.ts plus the eager home route. */
function routeComponentMap() {
  const lazy = fs.readFileSync(path.join(src, "lazyPages.ts"), "utf8");

  const componentFile = {};
  for (const m of lazy.matchAll(
    /export const (\w+)\s*=\s*lazyWithPreload\(\(\)\s*=>\s*import\(["']\.\/(.+?)["']\)\)/g,
  )) {
    componentFile[m[1]] = path.join(src, `${m[2]}.tsx`);
  }

  const map = {};
  for (const m of lazy.matchAll(/["'](\/[^"']*)["']\s*:\s*(\w+)\s*,/g)) {
    const [, routePath, component] = m;
    const file = componentFile[component];
    if (file && fs.existsSync(file)) map[routePath] = file;
  }

  const home = path.join(src, "pages", "Index.tsx");
  if (fs.existsSync(home)) map["/"] = home;

  return map;
}

const map = routeComponentMap();
const issues = [];
const lines = [];
let checked = 0;

for (const [routePath, file] of Object.entries(map).sort()) {
  const htmlPath = routeFile(routePath);
  if (!fs.existsSync(htmlPath)) continue; // noindex / non-prerendered routes

  checked += 1;
  const declared = declaredTypesInComponent(fs.readFileSync(file, "utf8"));
  const rendered = jsonLdTypesInHtml(fs.readFileSync(htmlPath, "utf8"));

  const allowed = new Set(ALLOWED_GAPS[routePath]?.types ?? []);
  const missing = [...declared].filter(
    (t) => !rendered.has(t) && !allowed.has(t),
  );

  if (missing.length > 0) {
    issues.push({ routePath, file: path.relative(root, file), missing });
    lines.push(
      `- \`${routePath}\` declares **${missing.join(", ")}** in ${path.relative(root, file)} but the pre-rendered HTML does not contain it`,
    );
  }
}

/**
 * Blog posts share one component (BlogPost.tsx) for every slug, so the
 * generic per-component comparison above cannot see them: the file always
 * contains the literal faqPageJsonLd( call regardless of which post is being
 * rendered. Each post's OWN data decides whether FAQPage should exist, so
 * each post is checked against its own faqs array instead.
 *
 * This is the exact gap Batch 92's commit message named as unverified:
 * "a gap introduced in that template would not be caught by this check."
 * It found a real instance the same day it was written: all 6 indexed blog
 * posts were missing FAQPage in their pre-rendered HTML.
 */
let blogChecked = 0;
for (const post of collectBlogPostsFull(root)) {
  if (post.indexed === false) continue;
  const htmlPath = routeFile(`/blog/${post.slug}`);
  if (!fs.existsSync(htmlPath)) continue;

  blogChecked += 1;
  const rendered = jsonLdTypesInHtml(fs.readFileSync(htmlPath, "utf8"));
  const required = ["Article"];
  if (Array.isArray(post.faqs) && post.faqs.length > 0) required.push("FAQPage");

  const missing = required.filter((t) => !rendered.has(t));
  if (missing.length > 0) {
    const routePath = `/blog/${post.slug}`;
    issues.push({ routePath, file: "src/data/blogContent (post data)", missing });
    lines.push(
      `- \`${routePath}\` needs **${missing.join(", ")}** (post.faqs has ${post.faqs?.length ?? 0} entries) but the pre-rendered HTML does not contain it`,
    );
  }
}
checked += blogChecked;
console.log(`Schema twin audit (blog): ${blogChecked} indexed posts checked`);

const report = [
  "# Schema twin audit",
  "",
  `Routes checked: ${checked} (${checked - blogChecked} static pages, ${blogChecked} blog posts)`,
  `Routes with schema missing from pre-rendered HTML: ${issues.length}`,
  "",
  "## Findings",
  issues.length === 0 ? "- none" : lines.join("\n"),
  "",
].join("\n");

fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs", "SCHEMA_TWIN_AUDIT.md"), report);

console.log(`Schema twin audit: ${checked} routes checked, ${issues.length} issue(s)`);
for (const i of issues) {
  console.log(`  ${i.routePath}: missing ${i.missing.join(", ")} (declared in ${i.file})`);
}

if (issues.length > 0) {
  console.error(
    "\nFAIL: a page component declares schema the crawler never sees.\n" +
      "Add the missing type to that route's entry in scripts/static-page-meta.mjs,\n" +
      "or record a reason in ALLOWED_GAPS in this file.",
  );
  process.exit(1);
}
console.log("PASS: every component-declared schema type is in the pre-rendered HTML.");
