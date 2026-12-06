import { describe, expect, it } from "vitest";
import {
  buildChristmasPlanShareUrl,
  parseChristmasPlanShareParams,
} from "./christmasShareUrl";

describe("christmas plan share url", () => {
  it("round-trips a plan through build and parse", () => {
    const plan = ["Bake cookies together", "Write a thank-you note", "Watch a film, vote first"];
    const url = buildChristmasPlanShareUrl({ mode: "family", plan });
    expect(url).not.toBeNull();
    const search = new URL(url!).search;
    const parsed = parseChristmasPlanShareParams(search);
    expect(parsed).toEqual({ mode: "family", plan });
  });

  it("round-trips Unicode activity text", () => {
    const plan = ["Écrire une carte 🎄", "Nằm chơi với mèo", "فعالية عائلية"];
    const url = buildChristmasPlanShareUrl({ mode: "kindness", plan });
    const parsed = parseChristmasPlanShareParams(new URL(url!).search);
    expect(parsed?.plan).toEqual(plan);
  });

  it("returns null for an empty plan", () => {
    expect(buildChristmasPlanShareUrl({ mode: "office", plan: [] })).toBeNull();
  });

  it("rejects params with an invalid mode", () => {
    const search = `?mode=not-a-mode&p=${encodeURIComponent("abc")}`;
    expect(parseChristmasPlanShareParams(search)).toBeNull();
  });

  it("rejects malformed tokens instead of throwing", () => {
    expect(parseChristmasPlanShareParams("?mode=family&p=%%%not-base64%%%")).toBeNull();
  });

  it("returns null when params are missing", () => {
    expect(parseChristmasPlanShareParams("?mode=family")).toBeNull();
    expect(parseChristmasPlanShareParams("")).toBeNull();
  });
});
