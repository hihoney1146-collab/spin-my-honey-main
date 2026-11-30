/**
 * Data for the self-care wheel. Pure, unit tested in selfCareAreas.test.ts.
 *
 * The six area names follow the six-area self-care wheel that counselling centres commonly print
 * (Physical, Psychological, Emotional, Spiritual, Personal, Professional). The ideas under each area are
 * this site's own everyday suggestions, not copied from any published wheel.
 */

export const SELF_CARE_AREAS = [
  "Physical",
  "Psychological",
  "Emotional",
  "Spiritual",
  "Personal",
  "Professional",
] as const;

export type SelfCareArea = (typeof SELF_CARE_AREAS)[number];

export const AREA_IDEAS: Record<SelfCareArea, string[]> = {
  Physical: [
    "Drink a full glass of water",
    "Take a ten-minute walk outside",
    "Go to bed 30 minutes earlier",
    "Eat one meal away from screens",
  ],
  Psychological: [
    "Write what is on your mind for 5 minutes",
    "Mute notifications for an hour",
    "Read a few pages unrelated to work",
    "Learn one small new thing",
  ],
  Emotional: [
    "Name the feeling you have right now",
    "Message someone you miss",
    "Watch something that makes you laugh",
    "Say no to one request today",
  ],
  Spiritual: [
    "Sit quietly for 5 minutes",
    "Spend time somewhere green",
    "Write down one thing you are grateful for",
    "Think about what matters most this week",
  ],
  Personal: [
    "Spend 20 minutes on a hobby",
    "Plan something to look forward to",
    "Tidy one small space you use daily",
    "Do one thing just because you enjoy it",
  ],
  Professional: [
    "Take a real lunch break",
    "Set one clear priority for tomorrow",
    "Close work apps at a set time",
    "Ask for help with one task",
  ],
};

export const QUICK_FILTERS = {
  "5-min": [
    "Drink a full glass of water",
    "Box-breathe for one minute",
    "Stretch your neck and shoulders",
    "Step outside for fresh air",
    "Text someone a kind note",
    "Tidy one surface",
  ],
  "no-spend": [
    "Free walk around the block",
    "Library browse or ebook",
    "Cook with what you have",
    "Journal three gratitudes",
    "Call a friend",
    "Stretch along a free video",
  ],
  evening: [
    "Dim screens thirty minutes early",
    "Warm shower then stretch",
    "Prep clothes for tomorrow",
    "Herbal tea and a chapter",
    "Five-minute tidy",
    "Lights-out playlist",
  ],
  movement: [
    "Ten-minute walk",
    "Bodyweight circuit",
    "Dance to two songs",
    "Yoga sun salutations",
    "Stairs instead of elevator",
    "Mobility hip openers",
  ],
} as const;

export type QuickFilter = keyof typeof QUICK_FILTERS;

export type SelfCareView =
  | { mode: "areas"; focus: SelfCareArea | null }
  | { mode: "quick"; filter: QuickFilter };

/** Labels the wheel should show for a view. */
export function selfCareWheelLabels(view: SelfCareView): string[] {
  if (view.mode === "quick") return [...QUICK_FILTERS[view.filter]];
  return view.focus ? [...AREA_IDEAS[view.focus]] : [...SELF_CARE_AREAS];
}

export function isSelfCareArea(value: string): value is SelfCareArea {
  return (SELF_CARE_AREAS as readonly string[]).includes(value);
}
