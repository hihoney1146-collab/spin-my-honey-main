/**
 * Logo files, icons, the 1200x630 social preview and author photos for public/.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const publicDir = path.join(root, "public");
const asset = (name) => path.join(root, "src", "assets", name);
const logoSrc = asset("logo.svg");

fs.mkdirSync(publicDir, { recursive: true });

// The logo for articles, structured data and image search: the vector itself and a large PNG with a
// transparent background. The site header imports the same SVG.
fs.copyFileSync(logoSrc, path.join(publicDir, "logo.svg"));
await sharp(logoSrc, { density: 288 })
  .resize(1024, 1024)
  .png({ palette: true, quality: 95, effort: 10, compressionLevel: 9 })
  .toFile(path.join(publicDir, "logo.png"));

// Icons come from icon.svg, the logo with its slices running past every edge. Google Search, iOS and
// Android crop the square to their own shape, so it has no transparent or white margin. Google shows
// icon-192.png; keep that URL stable.
const iconSrc = asset("icon.svg");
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

const rajaSrc = path.join(root, "src", "assets", "Jahangir-SEO.jpeg");
const rajaDest = path.join(publicDir, "raja-jahangir.jpg");
if (fs.existsSync(rajaSrc)) {
  fs.copyFileSync(rajaSrc, rajaDest);
  console.log("✅ public/raja-jahangir.jpg");
}

// The social preview is drawn once with the site's own font (not available to sharp) and committed.
fs.copyFileSync(asset("og-image.png"), path.join(publicDir, "og-image.png"));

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
