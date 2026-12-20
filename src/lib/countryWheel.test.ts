import { describe, expect, it } from "vitest";
import { UN_MEMBERS } from "@/data/unMemberRegions";
import { STARTER_COUNTRIES, UN_REGIONS, drawCountries, findMember, membersIn } from "./countryWheel";

describe("UN member data", () => {
  it("has the 193 member states, each once", () => {
    expect(UN_MEMBERS).toHaveLength(193);
    expect(new Set(UN_MEMBERS.map((m) => m.name)).size).toBe(193);
    expect(new Set(UN_MEMBERS.map((m) => m.iso3)).size).toBe(193);
  });

  it("splits into the M49 region counts stated on the page", () => {
    const counts = Object.fromEntries(UN_REGIONS.map((r) => [r, membersIn(r).length]));
    expect(counts).toEqual({ Africa: 54, Americas: 35, Asia: 47, Europe: 43, Oceania: 14 });
  });

  it("places the countries the page calls out where M49 puts them", () => {
    expect(findMember("Russia")?.region).toBe("Europe");
    for (const n of ["Türkiye", "Cyprus", "Georgia", "Armenia", "Azerbaijan", "Kazakhstan"]) {
      expect(findMember(n)?.region).toBe("Asia");
    }
    expect(findMember("Egypt")?.region).toBe("Africa");
  });
});

describe("findMember", () => {
  it("resolves every starter label", () => {
    for (const s of STARTER_COUNTRIES) expect(findMember(s), s).toBeDefined();
    expect(findMember("USA")?.name).toBe("United States");
  });

  it("accepts official M49 names and ignores case", () => {
    expect(findMember("United Kingdom of Great Britain and Northern Ireland")?.name).toBe("United Kingdom");
    expect(findMember("japan")?.region).toBe("Asia");
    expect(findMember("Atlantis")).toBeUndefined();
  });
});

describe("drawCountries", () => {
  it("draws the requested number from the region without repeats", () => {
    const set = drawCountries("Europe", 20);
    expect(set).toHaveLength(20);
    expect(new Set(set).size).toBe(20);
    for (const n of set) expect(findMember(n)?.region).toBe("Europe");
  });

  it("returns the whole region when the size is larger", () => {
    const set = drawCountries("Oceania", 50);
    expect(set).toHaveLength(14);
  });

  it("is deterministic with an injected source", () => {
    let i = 0;
    const seq = () => (i++ * 2654435761) % 2 ** 32;
    const a = drawCountries("all", 10, seq);
    i = 0;
    expect(drawCountries("all", 10, seq)).toEqual(a);
  });
});
