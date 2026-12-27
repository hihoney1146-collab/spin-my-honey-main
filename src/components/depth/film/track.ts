/**
 * Everything that can change about an actor on the 3D stage. Positions are in camera space: the camera
 * sits at 0 and looks along -z, and a wheel's radius is 1.
 */
export type Pose = {
  x: number;
  y: number;
  z: number;
  /** Tilt in radians. Every half turn of `ry` shows the actor's next face, like a coin. */
  rx: number;
  ry: number;
  /** Turn around its own axis. Negative is clockwise, like the real tool. */
  spin: number;
  /** 0 to 1: how far the names have been added, one slice after the other. */
  fill: number;
  /** 0 to 1: how blank a slice looks until its name is added. The wheel itself always stays whole. */
  blank: number;
  /** Distance every slice moves outward. */
  apart: number;
  /** 0 to 1: the winning slice slides out toward the reader. */
  lift: number;
  pointer: number;
  confetti: number;
  /** 0 to 1: a bar rises from every slice, as high as that slice's share of the spins. */
  bars: number;
  solid: number;
};

export const REST: Pose = {
  x: 0,
  y: 0,
  z: -6,
  rx: 0,
  ry: 0,
  spin: 0,
  fill: 1,
  blank: 0,
  apart: 0,
  lift: 0,
  pointer: 0,
  confetti: 0,
  bars: 0,
  solid: 1,
};

/** A pose at a scroll position. What a key leaves out stays as it was in the key before. */
export type Key = { at: number } & Partial<Pose>;

const FIELDS = Object.keys(REST) as (keyof Pose)[];

export type Track = { at: Float64Array; values: Record<keyof Pose, Float64Array>; slopes: Record<keyof Pose, Float64Array> };

/** Slopes for a curve through all keys that never overshoots one (Fritsch and Carlson). */
const slopesOf = (at: Float64Array, v: Float64Array): Float64Array => {
  const n = v.length;
  const out = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) {
    const before = (v[i] - v[i - 1]) / (at[i] - at[i - 1]);
    const after = (v[i + 1] - v[i]) / (at[i + 1] - at[i]);
    out[i] = before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  }
  return out;
};

export const makeTrack = (keys: readonly Key[]): Track => {
  const filled: (Pose & { at: number })[] = [];
  let last: Pose = REST;
  for (const { at, ...rest } of keys) {
    last = { ...last, ...rest };
    const previous = filled.at(-1);
    // Short pages can fold two scenes onto each other; time still has to run forward.
    filled.push({ ...last, at: previous ? Math.max(previous.at + 1, at) : at });
  }
  const at = Float64Array.from(filled, (key) => key.at);
  const values = {} as Track["values"];
  const slopes = {} as Track["slopes"];
  for (const field of FIELDS) {
    values[field] = Float64Array.from(filled, (key) => key[field]);
    slopes[field] = slopesOf(at, values[field]);
  }
  return { at, values, slopes };
};

/** The pose at scroll position `y`, written into `out`. */
export const sampleTrack = (track: Track, y: number, out: Pose): Pose => {
  const { at, values, slopes } = track;
  const last = at.length - 1;
  let i = 0;
  while (i < last - 1 && y >= at[i + 1]) i++;
  const span = last === 0 ? 1 : at[i + 1] - at[i];
  const t = last === 0 ? 0 : Math.min(1, Math.max(0, (y - at[i]) / span));
  const t2 = t * t;
  const t3 = t2 * t;
  const j = Math.min(last, i + 1);
  for (const field of FIELDS) {
    const v = values[field];
    if (v[i] === v[j]) {
      out[field] = v[i];
      continue;
    }
    const m = slopes[field];
    out[field] =
      (2 * t3 - 3 * t2 + 1) * v[i] + (t3 - 2 * t2 + t) * span * m[i] + (3 * t2 - 2 * t3) * v[j] + (t3 - t2) * span * m[j];
  }
  return out;
};
