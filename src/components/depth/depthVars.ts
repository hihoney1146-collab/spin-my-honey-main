import type { CSSProperties } from "react";

/** Slice palette tokens from depth.css, in wheel order. */
const SLICES = ["--dz-s1", "--dz-s2", "--dz-s3", "--dz-s4", "--dz-s5", "--dz-s6", "--dz-s7", "--dz-s8"] as const;

/** Typed inline style for the CSS custom properties the depth system reads. */
export const depthVars = (vars: Record<`--${string}`, string | number>): CSSProperties =>
  vars as CSSProperties;

/** Stagger index for children of .dz-stagger / .dz-fan. */
export const staggerVars = (index: number): CSSProperties => depthVars({ "--i": index });

/** --slice for a .dz-tile, cycling through the palette. */
export const sliceVars = (index: number): CSSProperties =>
  depthVars({ "--slice": `var(${SLICES[index % SLICES.length]})` });

/** Fan offset for a card in an n-column grid: -1 left column, 0 middle, 1 right. */
export const fanVars = (index: number, columns = 3): CSSProperties => {
  const column = index % columns;
  const fan = columns === 1 ? 0 : (column / (columns - 1)) * 2 - 1;
  return depthVars({ "--i": index, "--fan": fan });
};
