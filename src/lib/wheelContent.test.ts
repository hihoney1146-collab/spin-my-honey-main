import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { WHEEL_UNIQUE_CONTENT } from "@/data/wheelUniqueContent";
import { WHEEL_MODES } from "@/components/wheelModes/wheelModeRegistry";

const dir = resolve(__dirname, "../generated/wheelContent");

describe("per-wheel content chunks", () => {
  it("has exactly one JSON file per wheel in wheelUniqueContent.ts", () => {
    const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
    expect(files).toEqual(Object.keys(WHEEL_UNIQUE_CONTENT).map((s) => `${s}.json`).sort());
  });

  it("matches wheelUniqueContent.ts exactly (run scripts/generate-wheel-content-chunks.mjs after edits)", () => {
    for (const [slug, content] of Object.entries(WHEEL_UNIQUE_CONTENT)) {
      const json = JSON.parse(readFileSync(resolve(dir, `${slug}.json`), "utf8"));
      expect(json, slug).toEqual(JSON.parse(JSON.stringify(content)));
    }
  });
});

describe("wheel mode registry", () => {
  it("covers the 32 wheels that have their own mode", () => {
    expect(Object.keys(WHEEL_MODES)).toHaveLength(32);
  });
});
