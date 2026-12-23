/**
 * 800 px WebP copies of the blog hero images, for phones.
 *
 * The heroes are 1200 px wide, but the post column is at most 768 px, so a phone
 * (about 412 CSS px at 1.75x) needs about 720 px. Lighthouse measured the 1200 px
 * WebP as the blog post LCP, 4.2 s of load time on its mobile profile.
 * BlogFeaturedImage offers both through srcset and lets the browser choose.
 *
 * Derived from the committed 1200 px JPEG in src/assets/blog-featured/ (same crop),
 * so this runs after generate-blog-og-images.mjs in prebuild. Outputs are committed too.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "src", "assets", "blog-featured");
const WIDTH = 800;

let written = 0;
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".jpg"))) {
  const slug = file.replace(/\.jpg$/, "");
  const src = path.join(dir, file);
  const out = path.join(dir, `${slug}-${WIDTH}.webp`);
  if (fs.existsSync(out) && fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs) continue;
  await sharp(src).resize({ width: WIDTH }).webp({ quality: 80, effort: 5, smartSubsample: true }).toFile(out);
  written++;
}
console.log(`✅ Blog hero ${WIDTH} px WebP copies: ${written} written`);
