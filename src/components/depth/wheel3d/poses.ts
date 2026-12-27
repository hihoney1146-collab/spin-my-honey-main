import { clamp, mix, ramp } from "./math";

/** How the wheel is held. All of it is a pure function of scroll position. */
export type Pose = {
  /** Tilt in radians. */
  rx: number;
  ry: number;
  /** Turn of the disc around its own axis. Negative is clockwise, like the real tool. */
  spin: number;
};

/** intro lies back like a table; flip turns like a coin through several wheels; tilt is a slow turn. */
export type StageName = "intro" | "flip" | "tilt";

const DEG = Math.PI / 180;

/** `through` runs 0 to 1 while the stage crosses the screen. */
export const stagePose = (name: StageName, through: number): Pose => {
  switch (name) {
    case "intro":
      return { rx: mix(-74, -58, through) * DEG, ry: mix(10, -10, through) * DEG, spin: (0.5 - through) * 1.1 };
    case "flip":
      return { rx: -12 * DEG, ry: 0, spin: (0.5 - through) * 0.9 };
    case "tilt":
      return { rx: mix(-46, 6, through) * DEG, ry: mix(38, -26, through) * DEG, spin: (0.5 - through) * 1.6 };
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
