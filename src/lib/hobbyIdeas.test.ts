import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import {
  DEFAULT_HOBBY_FILTERS,
  HOBBIES,
  filterHobbies,
  findHobby,
  type CompanyFilter,
  type CostFilter,
  type PlaceFilter,
} from "./hobbyIdeas";

const COSTS: CostFilter[] = ["any", "free", "budget"];
const PLACES: PlaceFilter[] = ["any", "indoor", "outdoor"];
const COMPANIES: CompanyFilter[] = ["any", "solo", "social"];

function csvWheelOptions(file: string, slug: string): string[] {
  const text = fs.readFileSync(path.resolve(__dirname, "..", "..", file), "utf8");
  const start = text.indexOf(`,${slug},`);
  expect(start).toBeGreaterThan(-1);
  // Columns after the slug: Title, Meta Description, H1_Heading, Wheel Options (all quoted or plain).
  const rest = text.slice(start + slug.length + 2);
  const cells: string[] = [];
  let i = 0;
  while (cells.length < 4) {
    if (rest[i] === '"') {
      let j = i + 1;
      let value = "";
      while (j < rest.length) {
        if (rest[j] === '"' && rest[j + 1] === '"') {
          value += '"';
          j += 2;
        } else if (rest[j] === '"') {
          break;
        } else {
          value += rest[j++];
        }
      }
      cells.push(value);
      i = j + 2;
    } else {
      const j = rest.indexOf(",", i);
      cells.push(rest.slice(i, j));
      i = j + 1;
    }
  }
  return cells[3].split(",").map((s) => s.trim()).filter(Boolean);
}

describe("hobbyIdeas", () => {
  it("has 30 unique labels with no commas, each with a first step", () => {
    const labels = HOBBIES.map((h) => h.label);
    expect(labels).toHaveLength(30);
    expect(new Set(labels).size).toBe(30);
    for (const hobby of HOBBIES) {
      expect(hobby.label).not.toContain(",");
      expect(hobby.firstStep.length).toBeGreaterThan(30);
    }
  });

  it("puts every hobby on the wheel with the default filters", () => {
    expect(filterHobbies(DEFAULT_HOBBY_FILTERS)).toHaveLength(HOBBIES.length);
  });

  it("leaves at least 3 hobbies for every filter combination", () => {
    for (const cost of COSTS)
      for (const place of PLACES)
        for (const company of COMPANIES) {
          const n = filterHobbies({ cost, place, company }).length;
          expect(n, `${cost}/${place}/${company}`).toBeGreaterThanOrEqual(3);
        }
  });

  it("applies each filter as documented", () => {
    expect(filterHobbies({ cost: "free", place: "any", company: "any" }).every((h) => h.cost === "free")).toBe(true);
    expect(filterHobbies({ cost: "budget", place: "any", company: "any" }).some((h) => h.cost === "gear")).toBe(false);
    expect(filterHobbies({ cost: "any", place: "indoor", company: "any" }).some((h) => h.place === "outdoor")).toBe(false);
    expect(filterHobbies({ cost: "any", place: "any", company: "social" }).some((h) => h.company === "solo")).toBe(false);
  });

  it("finds a hobby by its exact label only", () => {
    expect(findHobby("Chess")?.company).toBe("social");
    expect(findHobby("chess")).toBeUndefined();
  });

  it("matches the Wheel Options column in both CSV copies, in order", () => {
    const labels = HOBBIES.map((h) => h.label);
    for (const file of ["data/data.csv", "src/assets/data.csv"]) {
      expect(csvWheelOptions(file, "random-hobby-generator-wheel"), file).toEqual(labels);
    }
  });
});
