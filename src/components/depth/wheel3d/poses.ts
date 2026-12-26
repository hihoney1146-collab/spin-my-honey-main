import { clamp, mix, ramp } from "./math";

/** Everything that can change about the wheel. All of it is a pure function of scroll position. */
export type Pose = {
  /** Tilt in radians. */
  rx: number;
  ry: number;
  /** Turn of the disc around its own axis. Negative is clockwise, like the real tool. */
  spin: number;
  /** 0 assembled, 1 slices flying loose. */
  scatter: number;
  /** Distance every slice moves outward, in wheel radii. */
  apart: number;
  /** 0 to 1: the winning slice slides out toward the viewer. */
  lift: number;
  /** 0 to 1: size of the hub. */
  hub: number;
  pointer: number;
  confetti: number;
};

/**
 * intro and story share one wheel; flip turns like a coin through several wheels;
 * equal opens the slices; tilt is a slow turn for a wheel beside long text.
 */
export type StageName = "intro" | "story" | "flip" | "equal" | "tilt";

const DEG = Math.PI / 180;
const REST: Pose = { rx: 0, ry: 0, spin: 0, scatter: 0, apart: 0, lift: 0, hub: 1, pointer: 0, confetti: 0 };

const mixPose = (a: Pose, b: Pose, t: number): Pose => ({
  rx: mix(a.rx, b.rx, t),
  ry: mix(a.ry, b.ry, t),
  spin: mix(a.spin, b.spin, t),
  scatter: mix(a.scatter, b.scatter, t),
  apart: mix(a.apart, b.apart, t),
  lift: mix(a.lift, b.lift, t),
  hub: mix(a.hub, b.hub, t),
  pointer: mix(a.pointer, b.pointer, t),
  confetti: mix(a.confetti, b.confetti, t),
});

/** Lying back like a table, coming up as the page moves. `through` runs 0 to 1 across the screen. */
const introPose = (through: number): Pose => ({
  ...REST,
  rx: mix(-72, -34, through) * DEG,
  ry: mix(10, -10, through) * DEG,
  spin: (0.5 - through) * 1.1,
});

/** Turns before the first slice comes round again and stops, centered, at the pointer on the right. */
const FULL_TURNS = Math.PI * 2 * 3;

/**
 * The how-to, told by the wheel itself. `step` is 0, 1, 2 when that step's text is centered:
 * slices fly in and lock together, the wheel spins past the pointer, the winner slides out.
 */
const storyPose = (step: number, slices: number): Pose => {
  const spinning = 1 - (1 - clamp((step - 0.42) / 1.13)) ** 3;
  const won = ramp(step, 1.55, 1.92);
  return {
    rx: mix(-16, -8, won) * DEG,
    ry: (mix(-30, -14, ramp(step, -0.2, 0.7)) + mix(0, -8, won)) * DEG,
    spin: -(FULL_TURNS - Math.PI / slices) * spinning,
    scatter: 1 - ramp(step, -0.45, 0.36),
    apart: 0,
    lift: won,
    hub: ramp(step, -0.1, 0.4),
    pointer: ramp(step, 0.3, 0.62),
    confetti: clamp((step - 1.62) / 0.5),
  };
};

/** From the intro into the first step: the finished wheel bursts into its slices. */
export const travelPose = (introThrough: number, step: number, travel: number, slices: number): Pose =>
  mixPose(introPose(introThrough), storyPose(step, slices), travel);

export const stagePose = (name: StageName, through: number, step: number, slices: number): Pose => {
  switch (name) {
    case "intro":
      return introPose(through);
    case "story":
      return storyPose(step, slices);
    case "flip":
      return { ...REST, rx: -12 * DEG, spin: (0.5 - through) * 0.9 };
    case "equal":
      return {
        ...REST,
        rx: mix(-34, -10, through) * DEG,
        ry: mix(-42, 34, through) * DEG,
        spin: (0.5 - through) * 0.9,
        apart: 0.03 + 0.2 * ramp(through, 0.18, 0.5),
      };
    case "tilt":
      return { ...REST, rx: mix(-46, 6, through) * DEG, ry: mix(38, -26, through) * DEG, spin: (0.5 - through) * 1.6 };
    default: {
      const unknown: never = name;
      return unknown;
    }
  }
};

/**
 * Coin flips through `faces` pictures as the stage crosses the screen. Each picture is held facing the
 * reader for most of its share, then flips edge-on to the next, so the back is never seen.
 */
export const flipFace = (through: number, faces: number): { index: number; ry: number } => {
  const at = clamp((through - 0.16) / 0.68) * (faces - 1);
  const base = Math.min(faces - 1, Math.floor(at));
  const turn = ramp(at - base, 0.25, 0.75);
  const flipped = turn >= 0.5;
  return {
    index: Math.min(faces - 1, flipped ? base + 1 : base),
    ry: (flipped ? turn - 1 : turn) * Math.PI + mix(-14, 14, through) * DEG,
  };
};
