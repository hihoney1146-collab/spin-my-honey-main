/**
 * Resizes/compresses blog hero images from src/assets into src/assets/blog-featured/
 * (WebP + JPEG). Run when source art changes:
 *   npm run optimize:blog-images
 *
 * Each output gets the exact width × height recorded for its slug under
 * "blogFeatured" in src/data/pageImages.json. That file also feeds the <img> size,
 * og:image:width/height, the JSON-LD and the image sitemap, so the files and the
 * markup can't drift apart. When new art has a different shape, update the size
 * there first (usually 1200 wide, height in proportion to the source).
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { getBlogFeaturedSize } from "./page-images.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const assetsDir = path.join(root, "src", "assets");
const outDir = path.join(assetsDir, "blog-featured");

/** Source filename in src/assets → output basename (no extension) */
const jobs = [
  {
    slug: "random-name-picker-fair-fun-easy",
    src: "How a Random Name Picker Makes Decisions Fair, Fun & Easy.jpeg",
  },
  {
    slug: "best-icebreaker-games-office-meetings",
    src: "Best Icebreaker Games for Office Meetings (no count).png",
  },
  {
    slug: "best-spin-wheel-games-for-students",
    src: "Best Spin the Wheel Games for Students (no count).png",
  },
  {
    slug: "fun-ways-decide-where-to-eat-couples",
    src: "7 Fun Ways to Decide Where to Eat for Couples (No More Arguments!).png",
  },
  {
    slug: "virtual-secret-santa-online",
    src: "How to Organize a Virtual Secret Santa Online.png",
  },
  {
    slug: "classroom-spinner-beyond-name-picking",
    src: "Classroom_Spinner_Beyond_Name_Picking.png",
  },
  {
    slug: "fair-raffle-without-paper-tickets",
    src: "raffle_wheel2.png",
  },
  {
    slug: "spin-wheel-team-building-activities",
    src: "team_building.jfif",
  },
  {
    slug: "christmas-activity-ideas",
    src: "Christmas Activity Ideas by Group.png",
  },
  {
    slug: "kris-kringle-vs-secret-santa-guide",
    src: "Kris Kringle vs Secret Santa Guide.png",
  },
];

const onlyArg = process.argv.find((a) => a.startsWith("--only="));
const onlySlugs = onlyArg
  ? onlyArg
      .slice("--only=".length)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
  : null;
const activeJobs = onlySlugs?.length
  ? jobs.filter((j) => onlySlugs.includes(j.slug))
  : jobs;

if (onlySlugs?.length && activeJobs.length !== onlySlugs.length) {
  const known = new Set(jobs.map((j) => j.slug));
  const missing = onlySlugs.filter((s) => !known.has(s));
  console.error(`❌ Unknown slug(s) for --only: ${missing.join(", ")}`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

for (const { slug, src } of activeJobs) {
  const inputPath = path.join(assetsDir, src);
  if (!fs.existsSync(inputPath)) {
    console.error(`❌ Missing source: ${src}`);
    process.exit(1);
  }

  const size = getBlogFeaturedSize(slug);
  if (!size?.width || !size?.height) {
    console.error(
      `❌ No width/height for "${slug}" under blogFeatured in src/data/pageImages.json`,
    );
    process.exit(1);
  }

  const srcBytes = fs.statSync(inputPath).size;
  const srcKb = (srcBytes / 1024).toFixed(1);
  const srcMeta = await sharp(inputPath).metadata();
  console.log(
    `\n📷 ${slug}\n   source: ${src} (${srcKb} KB, ${srcMeta.width ?? "?"}×${srcMeta.height ?? "?"})`,
  );

  const base = sharp(inputPath).rotate();
  // "cover" only trims when the recorded shape differs from the source's
  // (the 630-high heroes); same-shape sizes are a plain resize.
  const resized = base.resize({
    width: size.width,
    height: size.height,
    fit: "cover",
    position: "centre",
  });

  const webpPath = path.join(outDir, `${slug}.webp`);
  const jpgPath = path.join(outDir, `${slug}.jpg`);

  await resized
    .clone()
    .webp({ quality: 82, effort: 5, smartSubsample: true })
    .toFile(webpPath);

  await resized
    .clone()
    // Same settings as the committed heroes (q82, default 4:2:0 chroma); 4:4:4 at q86
    // made the JPEGs ~50-70% bigger with no visible gain at this size.
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(jpgPath);

  const wKb = (fs.statSync(webpPath).size / 1024).toFixed(1);
  const jKb = (fs.statSync(jpgPath).size / 1024).toFixed(1);
  const outMeta = await sharp(jpgPath).metadata();
  const webpMeta = await sharp(webpPath).metadata();
  for (const [label, meta] of [["jpg", outMeta], ["webp", webpMeta]]) {
    if (meta.width !== size.width || meta.height !== size.height) {
      console.error(
        `❌ ${slug}.${label} is ${meta.width}×${meta.height}, expected ${size.width}×${size.height}`,
      );
      process.exit(1);
    }
  }
  const savedPct = ((1 - fs.statSync(jpgPath).size / srcBytes) * 100).toFixed(0);
  console.log(
    `   output: webp ${wKb} KB, jpg ${jKb} KB (${outMeta.width ?? "?"}×${outMeta.height ?? "?"}, −${savedPct}% vs source)`,
  );
}

console.log(`\n✅ Wrote optimized assets → ${path.relative(root, outDir)}`);
