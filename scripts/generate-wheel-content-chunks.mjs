/**
 * Split src/data/wheelUniqueContent.ts into one JSON file per wheel:
 * src/generated/wheelContent/<slug>.json, loaded lazily by src/lib/wheelContent.ts so a
 * wheel page downloads only its own copy. wheelUniqueContent.ts stays the file to edit.
 * Runs in prebuild after generate-wheel-pages-data.mjs. Outputs are committed too.
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { loadWheelUniqueContent } from "./wheel-content-loader.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "src", "generated", "wheelContent");
const content = loadWheelUniqueContent();
const slugs = Object.keys(content);
if (slugs.length < 30) {
  console.error(`❌ Only ${slugs.length} wheels parsed from wheelUniqueContent.ts`);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
const keep = new Set(slugs.map((s) => `${s}.json`));
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith(".json") && !keep.has(f)) fs.rmSync(path.join(outDir, f));
}
let written = 0;
for (const slug of slugs) {
  const file = path.join(outDir, `${slug}.json`);
  const json = `${JSON.stringify(content[slug], null, 2)}\n`;
  if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === json) continue;
  fs.writeFileSync(file, json);
  written++;
}
console.log(`✅ wheelContent: ${slugs.length} per-wheel JSON files (${written} changed)`);
