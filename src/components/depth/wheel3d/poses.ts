import { mix } from "./math";

/** How the wheel is held. All of it is a pure function of scroll position. */
export type Pose = {
  /** Tilt in radians. */
  rx: number;
  ry: number;
  /** Turn of the disc around its own axis. Negative is clockwise, like the real tool. */
  spin: number;
};

const DEG = Math.PI / 180;

/** A slow turn, as a pure function of scroll. `through` runs 0 to 1 while the wheel crosses the screen. */
export const stagePose = (through: number): Pose => ({
  rx: mix(-46, 6, through) * DEG,
  ry: mix(38, -26, through) * DEG,
  spin: (0.5 - through) * 1.6,
});
