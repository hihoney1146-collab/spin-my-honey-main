/** Column-major 4x4 matrices, only what the stage needs. */
export type Mat4 = Float32Array;

export const DEG = Math.PI / 180;
export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0 before `from`, 1 after `to`, smooth in between. */
export const ramp = (v: number, from: number, to: number): number => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/*
 * A frame needs a few hundred matrices and none of them after it. They come from one pool that is reused
 * every frame, so the browser never has to stop a scroll to collect garbage.
 */
const POOL: Mat4[] = Array.from({ length: 4096 }, () => new Float32Array(16));
let used = 0;
export const resetMatrices = () => {
  used = 0;
};
const take = (): Mat4 => POOL[used++ % POOL.length];

const identity = (): Mat4 => {
  const m = take();
  m.fill(0);
  m[0] = m[5] = m[10] = m[15] = 1;
  return m;
};

export const multiply = (a: Mat4, b: Mat4): Mat4 => {
  const out = take();
  for (let c = 0; c < 16; c += 4) {
    const [b0, b1, b2, b3] = [b[c], b[c + 1], b[c + 2], b[c + 3]];
    out[c] = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[c + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[c + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
};

export const translation = (x: number, y: number, z: number): Mat4 => {
  const m = identity();
  m[12] = x;
  m[13] = y;
  m[14] = z;
  return m;
};

export const scaling = (x: number, y = x, z = x): Mat4 => {
  const m = identity();
  m[0] = x;
  m[5] = y;
  m[10] = z;
  return m;
};

export const rotationX = (a: number): Mat4 => {
  const m = identity();
  m[5] = m[10] = Math.cos(a);
  m[6] = Math.sin(a);
  m[9] = -m[6];
  return m;
};

export const rotationY = (a: number): Mat4 => {
  const m = identity();
  m[0] = m[10] = Math.cos(a);
  m[8] = Math.sin(a);
  m[2] = -m[8];
  return m;
};

export const rotationZ = (a: number): Mat4 => {
  const m = identity();
  m[0] = m[5] = Math.cos(a);
  m[1] = Math.sin(a);
  m[4] = -m[1];
  return m;
};

export const chain = (...parts: Mat4[]): Mat4 => {
  let out = parts[0];
  for (let i = 1; i < parts.length; i++) out = multiply(out, parts[i]);
  return out;
};

/** Repeatable randomness, so scrolling back and forth replays the same motion. */
export const noise = (i: number, salt: number): number => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
