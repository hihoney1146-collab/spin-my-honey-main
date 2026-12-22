/**
 * Node twin of src/lib/pageImages.ts: reads the same src/data/pageImages.json so the
 * pre-rendered JSON-LD and the image sitemap match what the React pages show.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const data = JSON.parse(fs.readFileSync(path.join(root, "src", "data", "pageImages.json"), "utf8"));

const SITE = "https://onlinespinwheel.fun";

/** Same suffix as ARTICLE_TIME_SUFFIX in src/lib/schema.ts. */
export const ARTICLE_TIME_SUFFIX = "T12:00:00+05:00";

/** @returns {{src:string,width:number,height:number,alt:string,caption:string}|undefined} */
export function getToolScreenshot(key) {
  return data.screenshots[key];
}

export function listToolScreenshots() {
  return Object.entries(data.screenshots).map(([key, shot]) => ({ key, ...shot }));
}

export function getBlogFeaturedAlt(slug) {
  return data.blogFeatured[slug]?.alt;
}

/** Real pixel size of a blog featured image, or undefined when unknown. */
export function getBlogFeaturedSize(slug) {
  const meta = data.blogFeatured[slug];
  return meta ? { width: meta.width, height: meta.height } : undefined;
}

/** Mirrors screenshotImageObject in src/lib/schema.ts. */
export function screenshotImageObject(shot) {
  return {
    "@type": "ImageObject",
    url: `${SITE}${shot.src}`,
    width: shot.width,
    height: shot.height,
    caption: shot.caption,
  };
}
