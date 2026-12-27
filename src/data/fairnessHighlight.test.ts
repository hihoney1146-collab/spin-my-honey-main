import { describe, expect, it } from "vitest";
import study from "@/generated/fairnessStudy.json";
import { EIGHT_SLICE_RUN as run } from "./fairnessHighlight";

describe("fairnessHighlight", () => {
  it("quotes the published study", () => {
    const source = study.summaries.find((summary) => summary.segmentCount === 8);
    expect(run.wins).toEqual(source?.distribution.map((slice) => slice.observed));
    expect(run.wins.reduce((a, b) => a + b, 0)).toBe(run.spins);
    expect([run.chiSquare, run.limit]).toEqual([source?.chiSquare, source?.critical05]);
    expect([run.sizesTested, run.sizesPassed]).toEqual([
      study.summaries.length,
      study.summaries.filter((summary) => summary.uniformPass).length,
    ]);
  });
});
