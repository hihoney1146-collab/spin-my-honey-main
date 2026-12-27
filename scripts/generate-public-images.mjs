/**
 * Copy logo to public/ and generate 1200x630 og-image.png for social previews.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const logoSrc = path.join(root, "src", "assets", "logo.png");
const logoDest = path.join(publicDir, "logo.png");
const ogDest = path.join(publicDir, "og-image.png");

if (!fs.existsSync(logoSrc)) {
  console.error("❌ Missing src/assets/logo.png");
  process.exit(1);
}

fs.mkdirSync(publicDir, { recursive: true });
// Palette PNG: about 37 KB instead of 171 KB, same 460x485 size and transparency
// (mean color difference under 3 of 255 on visible pixels, checked 2026-12-22).
// src/assets/logo.png stays the full-quality master for the header logo and og-image below.
await sharp(logoSrc)
  .png({ palette: true, quality: 90, effort: 10, compressionLevel: 9 })
  .toFile(logoDest);

// Icons come from icon.svg, the logo redrawn so its petals reach every edge. Google Search, iOS and
// Android crop the square to their own shape, so it has no transparent or white margin. Google shows
// icon-192.png; keep that URL stable.
const iconSrc = path.join(root, "src", "assets", "icon.svg");
const renderIcon = (size) => sharp(iconSrc, { density: 288 }).resize(size, size, { kernel: "lanczos3" });
for (const [name, size] of [
  ["apple-touch-icon.png", 180],
  ["icon-192.png", 192],
  ["icon-512.png", 512],
]) {
  await renderIcon(size).flatten().png({ compressionLevel: 9 }).toFile(path.join(publicDir, name));
}

// Browser tabs do not crop, so these two are round already.
const roundIcon = async (size) => {
  const mask = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><circle cx="50%" cy="50%" r="50%"/></svg>`,
  );
  return renderIcon(size)
    .ensureAlpha()
    .composite([{ input: mask, blend: "dest-in" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
};
fs.writeFileSync(path.join(publicDir, "favicon-32x32.png"), await roundIcon(32));

// A real .ico: a small directory followed by one PNG per size.
const icoSizes = [16, 32, 48];
const icoImages = await Promise.all(icoSizes.map(roundIcon));
const icoHeader = Buffer.alloc(6 + 16 * icoSizes.length);
icoHeader.writeUInt16LE(1, 2);
icoHeader.writeUInt16LE(icoSizes.length, 4);
let icoOffset = icoHeader.length;
icoSizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  icoHeader.writeUInt8(size, at);
  icoHeader.writeUInt8(size, at + 1);
  icoHeader.writeUInt16LE(1, at + 4);
  icoHeader.writeUInt16LE(32, at + 6);
  icoHeader.writeUInt32LE(icoImages[i].length, at + 8);
  icoHeader.writeUInt32LE(icoOffset, at + 12);
  icoOffset += icoImages[i].length;
});
fs.writeFileSync(path.join(publicDir, "favicon.ico"), Buffer.concat([icoHeader, ...icoImages]));

// Header logo: shown at 40 to 56 CSS px, so 112 px covers 2x screens. Palette PNG,
// 5.5 KB instead of the old 168 px file at 32 KB (no visible difference, 2026-12-23).
await sharp(logoSrc)
  .resize(112, 112, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png({ palette: true, quality: 90, compressionLevel: 9 })
  .toFile(path.join(root, "src", "assets", "logo-small.png"));

const rajaSrc = path.join(root, "src", "assets", "Jahangir-SEO.jpeg");
const rajaDest = path.join(publicDir, "raja-jahangir.jpg");
if (fs.existsSync(rajaSrc)) {
  fs.copyFileSync(rajaSrc, rajaDest);
  console.log("✅ public/raja-jahangir.jpg");
}

const logo = sharp(logoSrc);
const meta = await logo.metadata();
const logoW = meta.width || 512;
const logoH = meta.height || 512;
const maxLogo = 420;
const scale = Math.min(maxLogo / logoW, maxLogo / logoH, 1);
const resizedW = Math.round(logoW * scale);
const resizedH = Math.round(logoH * scale);
const left = Math.floor((1200 - resizedW) / 2);
const top = Math.floor((630 - resizedH) / 2);

const resizedLogo = await logo
  .resize(resizedW, resizedH, { fit: "inside" })
  .png()
  .toBuffer();

await sharp({
  create: {
    width: 1200,
    height: 630,
    channels: 4,
    background: { r: 18, g: 18, b: 24, alpha: 1 },
  },
})
  .composite([{ input: resizedLogo, left, top }])
  .png()
  .toFile(ogDest);

console.log("✅ public/logo.png");
console.log("✅ public/og-image.png (1200×630)");

// Author headshot → crawlable public URL for Person schema (real photo, not a stock avatar)
const headshotSrc = path.join(root, "src", "assets", "Jahangir-SEO.jpeg");
const headshotDest = path.join(publicDir, "raja-jahangir.jpg");
if (fs.existsSync(headshotSrc)) {
  await sharp(headshotSrc)
    .resize(512, 512, { fit: "cover", position: "attention" })
    .jpeg({ quality: 82 })
    .toFile(headshotDest);
  console.log("✅ public/raja-jahangir.jpg (author headshot 512×512)");
}

// Crawlable JPEGs for images-sitemap.xml (Google Images / AI grounding)
const blogSrcDir = path.join(root, "src", "assets", "blog-featured");
const blogDestDir = path.join(publicDir, "blog-featured");
if (fs.existsSync(blogSrcDir)) {
  fs.mkdirSync(blogDestDir, { recursive: true });
  let copied = 0;
  for (const name of fs.readdirSync(blogSrcDir)) {
    if (!name.endsWith(".jpg")) continue;
    fs.copyFileSync(path.join(blogSrcDir, name), path.join(blogDestDir, name));
    copied++;
  }
  if (copied > 0) console.log(`✅ public/blog-featured/ (${copied} images)`);
}
