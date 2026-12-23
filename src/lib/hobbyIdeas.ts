/**
 * Tagged hobby pool for /random-hobby-generator-wheel.
 *
 * The order of HOBBIES is the wheel order when the page opens, and it must match the
 * "Wheel Options" column for this slug in data/data.csv and src/assets/data.csv (static
 * HTML and the share image read the CSV). src/lib/hobbyIdeas.test.ts checks that.
 *
 * Tags describe how a typical beginner starts, not every way to do the hobby:
 * - cost "free": needs only things most people already have (a phone, a computer,
 *   paper and a pencil, a park nearby).
 * - cost "low": one small purchase, such as yarn, a marker or a pack of seeds.
 * - cost "gear": equipment, a class or a venue fee before you can start.
 * - place "either" / company "either" mean it works both ways.
 */
export type HobbyCost = "free" | "low" | "gear";
export type HobbyPlace = "indoor" | "outdoor" | "either";
export type HobbyCompany = "solo" | "social" | "either";

export type Hobby = {
  label: string;
  cost: HobbyCost;
  place: HobbyPlace;
  company: HobbyCompany;
  firstStep: string;
};

export const HOBBIES: Hobby[] = [
  {
    label: "Photography",
    cost: "free",
    place: "either",
    company: "solo",
    firstStep:
      "Use your phone. Take 20 photos of one everyday object, each from a different angle or in different light, then keep your best three.",
  },
  {
    label: "Gardening",
    cost: "low",
    place: "outdoor",
    company: "solo",
    firstStep:
      "Sow one pot of a fast herb such as basil or cress, put it somewhere sunny, and water it when the top of the soil feels dry.",
  },
  {
    label: "Baking",
    cost: "low",
    place: "indoor",
    company: "either",
    firstStep:
      "Bake one simple recipe you have never made, such as banana bread, and follow it exactly the first time.",
  },
  {
    label: "Painting",
    cost: "low",
    place: "indoor",
    company: "solo",
    firstStep:
      "Get a basic watercolor set and paint the same mug three times, changing only the colors.",
  },
  {
    label: "Coding",
    cost: "free",
    place: "indoor",
    company: "solo",
    firstStep:
      "Do the first lesson of a free beginner course and build a one-page website that shows your name.",
  },
  {
    label: "Knitting",
    cost: "low",
    place: "indoor",
    company: "either",
    firstStep:
      "Get one ball of medium-weight yarn and a pair of needles, and knit a small square using only the knit stitch.",
  },
  {
    label: "Writing",
    cost: "free",
    place: "either",
    company: "solo",
    firstStep:
      "Write 300 words a day for seven days, about anything, and do not edit until the week is over.",
  },
  {
    label: "Yoga",
    cost: "free",
    place: "indoor",
    company: "either",
    firstStep:
      "Follow a free 15 to 20 minute beginner video on three days this week, and skip any pose that hurts.",
  },
  {
    label: "Calligraphy",
    cost: "low",
    place: "indoor",
    company: "solo",
    firstStep:
      "With a chisel-tip marker, practise the downstrokes of five letters for 15 minutes a day.",
  },
  {
    label: "Running",
    cost: "free",
    place: "outdoor",
    company: "either",
    firstStep:
      "Go out three times this week and alternate one minute of easy jogging with two minutes of walking, for 20 minutes.",
  },
  {
    label: "Birdwatching",
    cost: "free",
    place: "outdoor",
    company: "either",
    firstStep:
      "Spend 20 minutes at a window or in a park, note every bird you see, and look up the ones you cannot name.",
  },
  {
    label: "Hiking",
    cost: "free",
    place: "outdoor",
    company: "either",
    firstStep:
      "Pick a short marked trail near you, tell someone your route, take water, and walk it.",
  },
  {
    label: "Chess",
    cost: "free",
    place: "indoor",
    company: "social",
    firstStep:
      "Learn how each piece moves, then play five games against a friend or a beginner-level computer opponent.",
  },
  {
    label: "Board games",
    cost: "low",
    place: "indoor",
    company: "social",
    firstStep:
      "Invite two or three people over and learn one new game together from its rulebook.",
  },
  {
    label: "Cooking new cuisines",
    cost: "low",
    place: "indoor",
    company: "either",
    firstStep:
      "Choose a cuisine you rarely eat and cook one dish from it this week, from a recipe written by someone from that cuisine if you can find one.",
  },
  {
    label: "Journaling",
    cost: "free",
    place: "indoor",
    company: "solo",
    firstStep:
      "Every evening for a week, write three lines: what happened, what you noticed, and what you want tomorrow.",
  },
  {
    label: "Learning a language",
    cost: "free",
    place: "either",
    company: "solo",
    firstStep:
      "Learn ten everyday phrases in one language and say each one aloud every day for a week.",
  },
  {
    label: "Sketching",
    cost: "free",
    place: "either",
    company: "solo",
    firstStep:
      "Fill one page a day with quick five-minute pencil sketches of whatever is in front of you.",
  },
  {
    label: "Learning an instrument",
    cost: "gear",
    place: "indoor",
    company: "solo",
    firstStep:
      "Borrow or rent an instrument before buying one, and learn the melody of one simple song you already know.",
  },
  {
    label: "Cycling",
    cost: "gear",
    place: "outdoor",
    company: "either",
    firstStep:
      "Check the tyres and brakes on a bike, wear a helmet, and ride a quiet 30-minute loop.",
  },
  {
    label: "Volunteering",
    cost: "free",
    place: "either",
    company: "social",
    firstStep:
      "Contact one local food bank, library or animal shelter and ask how new volunteers can help.",
  },
  {
    label: "Pottery and clay",
    cost: "low",
    place: "indoor",
    company: "either",
    firstStep:
      "Shape a small pinch pot from air-dry clay at home, or book a beginner taster class at a local studio.",
  },
  {
    label: "Bouldering",
    cost: "gear",
    place: "indoor",
    company: "social",
    firstStep:
      "Book a beginner session at a climbing gym, ask whether they rent shoes, and stay on the easiest routes.",
  },
  {
    label: "Dancing",
    cost: "free",
    place: "indoor",
    company: "either",
    firstStep:
      "Follow one beginner dance tutorial and practise the same short routine for 15 minutes on three days.",
  },
  {
    label: "Jigsaw puzzles",
    cost: "low",
    place: "indoor",
    company: "either",
    firstStep:
      "Start with a 300 to 500 piece puzzle: sort the edge pieces first, then group the rest by color.",
  },
  {
    label: "Fishing",
    cost: "gear",
    place: "outdoor",
    company: "either",
    firstStep:
      "Check whether your area needs a fishing licence, then go out with someone who already fishes or join a guided beginner session.",
  },
  {
    label: "Origami",
    cost: "free",
    place: "indoor",
    company: "solo",
    firstStep:
      "Fold a paper crane from a step-by-step guide, then fold five more until you can do it without looking.",
  },
  {
    label: "Geocaching",
    cost: "free",
    place: "outdoor",
    company: "either",
    firstStep:
      "Install a geocaching app with a free tier and find the nearest cache marked as easy.",
  },
  {
    label: "Woodworking",
    cost: "gear",
    place: "indoor",
    company: "solo",
    firstStep:
      "Follow a beginner plan for a small box or shelf using hand tools, and wear eye protection.",
  },
  {
    label: "Team sports",
    cost: "free",
    place: "outdoor",
    company: "social",
    firstStep:
      "Find a casual pickup game or beginner league for a sport you liked at school and turn up to one session.",
  },
];

export type CostFilter = "any" | "free" | "budget";
export type PlaceFilter = "any" | "indoor" | "outdoor";
export type CompanyFilter = "any" | "solo" | "social";

export type HobbyFilters = { cost: CostFilter; place: PlaceFilter; company: CompanyFilter };

export const DEFAULT_HOBBY_FILTERS: HobbyFilters = { cost: "any", place: "any", company: "any" };

function matchesCost(hobby: Hobby, cost: CostFilter): boolean {
  if (cost === "free") return hobby.cost === "free";
  if (cost === "budget") return hobby.cost !== "gear";
  return true;
}

function matchesPlace(hobby: Hobby, place: PlaceFilter): boolean {
  return place === "any" || hobby.place === place || hobby.place === "either";
}

function matchesCompany(hobby: Hobby, company: CompanyFilter): boolean {
  return company === "any" || hobby.company === company || hobby.company === "either";
}

export function filterHobbies(filters: HobbyFilters): Hobby[] {
  return HOBBIES.filter(
    (hobby) =>
      matchesCost(hobby, filters.cost) &&
      matchesPlace(hobby, filters.place) &&
      matchesCompany(hobby, filters.company),
  );
}

export function findHobby(label: string): Hobby | undefined {
  return HOBBIES.find((hobby) => hobby.label === label);
}
