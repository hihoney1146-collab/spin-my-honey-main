/**
 * The facts the site needs to link to a blog post, without the articles themselves.
 * Lists and links used to import src/data/blogPosts.ts, which put every article's full text into the
 * JavaScript of every page, the homepage included.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectBlogPostsFull } from "./blog-data-sources.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const posts = collectBlogPostsFull(root)
  .filter((post) => post.indexed !== false)
  .map(({ slug, title, excerpt, author, updated }) => ({ slug, title, excerpt, author, updated }));
const file = path.join(root, "src", "generated", "blogIndex.json");
fs.writeFileSync(file, `${JSON.stringify(posts, null, 2)}\n`, "utf8");
console.log(`✅ Wrote ${posts.length} blog summaries → ${path.relative(root, file)}`);
