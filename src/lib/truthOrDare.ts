import { secureUint32, shuffle } from "@/lib/secureShuffle";

/**
 * Suggested prompts for /truth-or-dare-spinner-online. Written for a mixed-age
 * group: no drinking, no touching other players, no phones or private
 * messages, nothing that needs special equipment or space.
 */
export const TRUTH_PROMPTS = [
  "What is the most embarrassing song you know every word to?",
  "What is one food you pretend to like?",
  "What was your worst haircut?",
  "What was the silliest thing you were scared of as a small child?",
  "What is a talent nobody here knows you have?",
  "What is the strangest dream you can remember?",
  "If you could swap lives with someone in this room for a day, who would it be?",
  "What is the worst gift you have ever been given?",
  "What is one rule you broke as a kid and never got caught for?",
  "Which fictional character are you most like?",
  "What is one food you would never eat again?",
  "What is the most childish thing you still do?",
  "What is a habit you would like to stop?",
  "What is the most useless thing you are good at?",
  "Who was your favorite cartoon character growing up?",
] as const;

export const DARE_PROMPTS = [
  "Talk in a robot voice until your next turn.",
  "Do your best kind impression of someone in the room.",
  "Sing the chorus of any song the group picks.",
  "Balance a book on your head for 30 seconds.",
  "Speak only in questions until your next turn.",
  "Do 10 jumping jacks.",
  "Tell a joke. If nobody laughs, tell another one.",
  "Act out an animal until someone guesses it.",
  "Hold a plank for 20 seconds.",
  "Say the alphabet backwards as fast as you can.",
  "Answer to a new name the group picks until your next turn.",
  "Give a dramatic reading of a page from the nearest book.",
  "Draw a self-portrait with your eyes closed.",
  "Walk across the room like a fashion model.",
  "Make up a four-line poem about the player on your left.",
] as const;

/**
 * Shuffle-bag: every prompt comes out once, in random order, before any
 * repeats. The bag refills with a fresh shuffle when it runs out.
 */
export function createPromptBag<T>(
  items: readonly T[],
  nextUint32: () => number = secureUint32,
) {
  let bag: T[] = [];
  return {
    draw(): T {
      if (bag.length === 0) bag = shuffle(items, nextUint32);
      return bag.pop() as T;
    },
    remaining(): number {
      return bag.length;
    },
  };
}

export type SliceKind = "truth" | "dare" | "double-dare" | "pass-left" | "pass-right" | "skip" | "custom";

export function sliceKind(label: string): SliceKind {
  const t = label.trim().toLowerCase();
  if (t === "truth") return "truth";
  if (t === "dare") return "dare";
  if (t === "double dare") return "double-dare";
  if (t === "pass to left") return "pass-left";
  if (t === "pass to right") return "pass-right";
  if (t === "skip") return "skip";
  return "custom";
}

export type Resolution = {
  kind: SliceKind;
  /** Who the result applies to (the player whose turn it was). */
  player?: string;
  /** Index into players of who spins next. */
  nextTurn: number;
  /** Plain-English instruction for the group. */
  instruction: string;
};

/**
 * Players sit in list order going clockwise, so "the player on your left" is
 * the next name in the list and "on your right" is the previous one. Truth,
 * Dare, Double Dare and custom slices are for the current player, then the
 * turn moves on to the next name. Pass to Left / Right hands the turn to that
 * neighbour, who spins next. Skip ends the turn with no task.
 */
export function resolveSlice(label: string, players: readonly string[], turn: number): Resolution {
  const kind = sliceKind(label);
  const n = players.length;
  if (n === 0) {
    const generic: Record<SliceKind, string> = {
      truth: "Answer a truth question honestly.",
      dare: "Do a dare.",
      "double-dare": "Do two dares in a row, or a harder one the group agreed on.",
      "pass-left": "The turn passes to the player on the left, who spins next.",
      "pass-right": "The turn passes to the player on the right, who spins next.",
      skip: "No task this turn. The next player spins.",
      custom: label,
    };
    return { kind, nextTurn: 0, instruction: generic[kind] };
  }
  const i = ((turn % n) + n) % n;
  const player = players[i];
  const left = players[(i + 1) % n];
  const right = players[(i - 1 + n) % n];
  switch (kind) {
    case "truth":
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player} answers a truth question.` };
    case "dare":
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player} does a dare.` };
    case "double-dare":
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player} does two dares in a row.` };
    case "pass-left":
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player} passes. ${left} spins next.` };
    case "pass-right":
      return { kind, player, nextTurn: (i - 1 + n) % n, instruction: `${player} passes. ${right} spins next.` };
    case "skip":
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player} skips. ${left} spins next.` };
    default:
      return { kind, player, nextTurn: (i + 1) % n, instruction: `${player}: ${label}` };
  }
}
