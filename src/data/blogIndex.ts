import index from "@/generated/blogIndex.json";
import type { BlogPost } from "./blogTypes";

export type BlogSummary = Pick<BlogPost, "slug" | "title" | "excerpt" | "author" | "updated">;

/** Every published post, in order, without its article. Written by scripts/generate-blog-index.mjs. */
export const getBlogSummaries = (): BlogSummary[] => index;
