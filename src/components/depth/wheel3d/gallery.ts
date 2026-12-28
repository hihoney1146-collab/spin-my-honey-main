import { GALLERY_COLUMNS, GALLERY_ROWS } from "@/data/wheelFaces";
import { clamp } from "./math";

/** Everything is measured in gaps: the distance between the centres of two neighbouring wheels. */
export type GalleryWheel = {
  /** Angle around the drum; 0 faces the reader. */
  turn: number;
  x: number;
  y: number;
  z: number;
  /** Turn around the wheel's own axis, as if it rolls along its row. */
  roll: number;
  /** 1 in view, fading to 0 around the side of the drum. */
  solid: number;
};

export const GALLERY_RADIUS = 0.45;
/** How many gaps each row rolls while the gallery crosses the screen. */
const ROLL = 5.6;
const EDGE = 1.22;

/** Below this stage width the whole drum stays inside the screen. */
const NARROW = 768;

/**
 * Drum radius in gaps, for a stage this wide. On a phone every wheel turns out of view before the
 * edge of the screen, so none is cut; on wider stages the rows run past both edges.
 */
export const drumRadius = (width: number, gap: number): number => {
  if (width >= NARROW) return clamp((width * 0.8) / gap, 1.7, 4.8);
  const half = width / gap / 2 - 0.04;
  return clamp(Math.sqrt(Math.max(0, half * half - GALLERY_RADIUS * GALLERY_RADIUS)), 0.9, 4.8);
};

/**
 * All wheels sit on a wide drum, in rows that roll in turn to the left and to the right as the page
 * scrolls. Rows close on themselves, so there is never an empty end.
 */
export const galleryWheel = (index: number, through: number, radius: number): GalleryWheel => {
  const row = Math.floor(index / GALLERY_COLUMNS);
  const direction = row % 2 === 0 ? -1 : 1;
  const travelled = (through - 0.5) * ROLL * direction;
  const place = (index % GALLERY_COLUMNS) - (GALLERY_COLUMNS - 1) / 2 + travelled + row * 0.5;
  const along = place - Math.round(place / GALLERY_COLUMNS) * GALLERY_COLUMNS;
  const turn = along / radius;
  const edge = Math.min(EDGE, (GALLERY_COLUMNS / 2 - 0.1) / radius);
  return {
    turn,
    x: Math.sin(turn) * radius,
    y: (GALLERY_ROWS - 1) / 2 - row,
    z: (Math.cos(turn) - 1) * radius,
    roll: -travelled / GALLERY_RADIUS,
    solid: clamp((edge - Math.abs(turn)) / 0.14),
  };
};
