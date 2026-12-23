import pageImages from "@/data/pageImages.json";

export type ToolScreenshot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  /** ISO date when this image was retaken after the shared capturedOn date. */
  capturedOn?: string;
};

export type BlogFeaturedMeta = {
  width: number;
  height: number;
  alt?: string;
};

const screenshots = pageImages.screenshots as Record<string, ToolScreenshot>;
const blogFeatured = pageImages.blogFeatured as Record<string, BlogFeaturedMeta>;

/** Capture date shown under every screenshot, e.g. "December 22, 2026". */
export const SCREENSHOT_CAPTURED_ON = pageImages.capturedOn;

/** Real screenshot for a tool page. Key is the wheel slug, or "home" for the homepage. */
export function getToolScreenshot(key: string): ToolScreenshot | undefined {
  return screenshots[key];
}

export function getBlogFeaturedMeta(slug: string): BlogFeaturedMeta | undefined {
  return blogFeatured[slug];
}
