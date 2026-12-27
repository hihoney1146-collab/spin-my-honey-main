import { describe, expect, it } from "vitest";
import { getBlogSummaries } from "./blogIndex";
import { getAllBlogPosts } from "./blogPosts";

describe("blogIndex", () => {
  it("matches the articles it was generated from (npm run prebuild refreshes it)", () => {
    const fromPosts = getAllBlogPosts().map(({ slug, title, excerpt, author, updated }) => ({
      slug,
      title,
      excerpt,
      author,
      updated,
    }));
    expect(getBlogSummaries()).toEqual(fromPosts);
  });
});
