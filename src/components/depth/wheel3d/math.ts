/** Column-major 4x4 matrices, only what the decorative wheel needs. */
export type Mat4 = Float32Array;

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

/** 0 before `from`, 1 after `to`, smooth in between. */
export const ramp = (v: number, from: number, to: number): number => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

export const identity = (): Mat4 => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export const multiply = (a: Mat4, b: Mat4): Mat4 => {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
    }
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

export const scaling = (s: number): Mat4 => {
  const m = identity();
  m[0] = m[5] = m[10] = s;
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

export const chain = (...parts: Mat4[]): Mat4 => parts.reduce(multiply);
