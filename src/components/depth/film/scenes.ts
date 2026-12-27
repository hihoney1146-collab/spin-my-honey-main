import { GALLERY_COLUMNS, GALLERY_ROWS, GALLERY_WHEELS } from "@/data/wheelFaces";
import { tunnelHits } from "./hits";
import { chain, clamp, DEG, mix, multiply, noise, ramp, rotationX, rotationY, rotationZ, scaling, translation } from "./math";
import { atlasCell, FOCAL, type Actor, type Extra, type Film, type View } from "./stage";
import { makeTrack, type Key, type Pose } from "./track";

/**
 * What happens on the 3D stage, written against the page's own layout. The page marks its parts with
 * data-scene (a section), data-still (the box a wheel should fill, which holds a flat picture of it) and
 * data-beat (a card that a scene acts out). Everything is measured once per layout.
 */

type Box = { left: number; top: number; width: number; height: number; cx: number; cy: number };
type Finder = (selector: string) => Box | null;

/** Where wheels stand beside the text instead of above it. The same query is in styles/film.css. */
const BESIDE = "(min-width: 1024px), (min-width: 640px) and (max-height: 560px) and (orientation: landscape)";

/** All-wheels pictures: tiny for the far-off wheels around the tool, larger for the tunnel. */
const ATLAS_SMALL = "/wheels/all-xs.webp";
const ATLAS_LARGE = "/wheels/all.webp";
const ATLAS_TOUCH = "/wheels/all-sm.webp";

const boxOf = (element: Element): Box => {
  const r = element.getBoundingClientRect();
  const top = r.top + window.scrollY;
  return { left: r.left, top, width: r.width, height: r.height, cx: r.left + r.width / 2, cy: top + r.height / 2 };
};
const finderIn =
  (root: ParentNode): Finder =>
  (selector) => {
    const element = root.querySelector(selector);
    const box = element && boxOf(element);
    return box && box.width > 0 ? box : null;
  };

/** Lying down like land under the reader's feet, the far edge on the horizon. */
const HORIZON: Partial<Pose> = { x: 0, y: -0.4, z: -1.16, rx: -79 * DEG, ry: 0 };
/** Land whose far edge lies `top` pixels from the top of the screen, and whose near edge runs off the bottom. */
const landBelow = (view: View, top: number): Partial<Pose> => {
  const far = 1 - (2 * top) / view.height;
  const z = view.aspect < 0.8 ? 2.6 : 1.45;
  // The flatter it lies, the less of its height it shows; a few rounds settle both edges.
  let rise = 0.19;
  for (let i = 0; i < 6; i++) {
    const reach = Math.sqrt(1 - rise * rise);
    rise = clamp((far * (z + reach) + 1.25 * (z - reach)) / (2 * FOCAL), 0.19, 0.6);
  }
  const reach = Math.sqrt(1 - rise * rise);
  return { x: 0, y: (far * (z + reach)) / FOCAL - rise - 0.05, z: -z, rx: -Math.acos(rise), ry: 0 };
};
const UNDERGROUND: Partial<Pose> = { x: 0, y: -2.3, z: -2.4, rx: -86 * DEG, ry: 0 };

/** Rotation that stops slice `index` at the pointer on the right, after `turns` clockwise turns. */
const landOn = (index: number, slices: number, turns: number): number =>
  ((index + 0.5) / slices) * Math.PI * 2 - turns * Math.PI * 2;

/** A wheel in a box that scrolls with the page: up from below, away at the top. */
const passing = (view: View, box: Box, enter: Partial<Pose>, middle: Partial<Pose>, leave: Partial<Pose>): Key[] => {
  const { height: h, place } = view;
  const r = Math.min(box.width, box.height) * 0.46;
  const at = (cy: number) => box.cy - cy;
  return [
    { at: at(h * 1.5) - 40, solid: 0, ...place(box.cx, h * 1.5, r), ...enter },
    { at: at(h * 1.5), solid: 1 },
    { at: at(h * 0.95), ...place(box.cx, h * 0.95, r) },
    { at: at(h * 0.5), ...place(box.cx, h * 0.5, r), ...middle },
    { at: at(h * 0.05), ...place(box.cx, h * 0.05, r), ...leave },
    { at: at(-h * 0.5), ...place(box.cx, -h * 0.5, r) },
    { at: at(-h * 0.5) + 40, solid: 0 },
  ];
};

/** 0, 1, 2 ... as each card reaches the reading line, resting a little on every one. */
const beatAt = (beats: readonly number[], y: number): number => {
  if (y <= beats[0]) return 0;
  for (let i = 0; i < beats.length - 1; i++) {
    if (y < beats[i + 1]) return i + ramp((y - beats[i]) / (beats[i + 1] - beats[i]), 0.18, 0.82);
  }
  return beats.length - 1;
};

// ---------------------------------------------------------------------------------- the tool

const ORBIT = GALLERY_WHEELS.map((slug, index) => ({ slug, index })).filter(({ slug }) => slug !== "coin-flip-wheel");
let orbitBorn = 0;

/** The site's other wheels, circling far behind the tool. Scrolling flies the reader through them. */
const orbit = (view: View, tool: Box, isColumn: boolean, bottom = Infinity): Extra => {
  const { height: h, place, isTouch } = view;
  const r = tool.width / 2;
  // In a row with the panel the tool's wheel is sticky, so its box is only right for its top edge.
  const cy = tool.top + r;
  const start = Math.max(0, tool.top - h * 0.25);
  const rings = [
    { count: isTouch ? 8 : 10, reach: 1.42, size: 0.2, fog: 0.3, turn: 0.5 },
    { count: isTouch ? 9 : 15, reach: 2.05, size: 0.15, fog: 0.52, turn: -0.35 },
    { count: isTouch ? 0 : 19, reach: 2.75, size: 0.115, fog: 0.68, turn: 0.25 },
  ];
  const isRayed = tool.top < h;
  return {
    from: -1,
    to: start + h * 1.15,
    draw: (y, painter, now) => {
      const t = clamp((y - start) / h);
      if (bottom < Infinity) painter.crop([0, bottom - window.scrollY]);
      if (isRayed) painter.rays(tool.cx, cy - y * 0.6, y * 0.0011 + painter.look.x * 0.04, 1 - ramp(t, 0.35, 0.95));
      const picture = painter.atlas(ATLAS_SMALL);
      if (!picture) {
        painter.crop(null);
        return false;
      }
      if (!orbitBorn) orbitBorn = now;
      const age = (now - orbitBorn) / 1000;
      const spread = 1 + t * t * 2.2;
      const gone = 1 - ramp(t, 0.62, 1);
      let k = 0;
      for (let ring = rings.length - 1; ring >= 0; ring--) {
        const { count, reach, size, fog, turn } = rings[ring];
        for (let i = 0; i < count; i++, k++) {
          const arrive = 1 - (1 - clamp((age - 0.05 * i - 0.12 * ring) / 0.9)) ** 4;
          const wheel = ORBIT[(k * 5) % ORBIT.length];
          const a = (i / count) * Math.PI * 2 + ring * 0.37 + turn * (t * 1.6 + (1 - arrive) * 1.4) + 0.2;
          const wobble = 1 + (noise(k, 3) - 0.5) * 0.16;
          const depth = 1 + (2 - ring) * 0.35;
          const out = r * reach * wobble * spread * mix(0.55, 1, arrive);
          const grown = r * size * (0.8 + noise(k, 4) * 0.45) * (1 + t * 1.5 * depth) * arrive;
          const spot = place(
            tool.cx + Math.cos(a) * out * (isColumn ? 1 : 1.12) - painter.look.x * 14 * depth,
            cy - y * (0.5 + 0.12 * (2 - ring)) + Math.sin(a) * out - painter.look.y * 9 * depth,
            Math.max(1, grown),
          );
          painter.disc({
            picture,
            cell: atlasCell(wheel.index, GALLERY_COLUMNS, GALLERY_ROWS),
            body: chain(rotationX(-0.3 + painter.look.y * 0.2), rotationY(Math.cos(a) * -0.5 + painter.look.x * 0.3), rotationZ(a * 1.5 + y * 0.004 * (ring % 2 ? -1 : 1))),
            place: spot,
            size: 1,
            fog: fog * (1 - t * 0.6),
            solid: gone * arrive,
          });
        }
      }
      painter.crop(null);
      return age < 2.2;
    },
  };
};

// ------------------------------------------------------------------------- the wheel of wheels

const CABINS = [
  "raffle-wheel",
  "classroom-spinner",
  "winner-picker-wheel",
  "team-generator-wheel",
  "dinner-picker-wheel",
  "random-name-picker-wheel",
] as const;
const RIM_COLOR = [1, 0.97, 0.9] as const;
const SPOKE_COLOR = [1, 0.52, 0.03] as const;

const bigWheel = (view: View, spot: { cx: number; cy: number; r: number }, beats: readonly number[], isColumn: boolean): Extra => {
  const h = view.height;
  const [first, final] = [beats[0], beats[beats.length - 1]];
  const step = (Math.PI * 2) / CABINS.length;
  const front = isColumn ? -Math.PI / 2 : Math.PI;
  return {
    from: first - h * 1.1,
    to: final + h * 1.05,
    draw: (y, painter) => {
      const grown = ramp(y, first - h * 0.85, first - h * 0.2) * (1 - ramp(y, final + h * 0.35, final + h * 0.95));
      // Every cabin's own picture is fetched before the wheel comes into view.
      const pictures = CABINS.map((slug) => painter.picture(slug));
      if (grown <= 0.01) return;
      const beat = beatAt(beats, y);
      const drift = (y - (first + final) / 2) / h;
      const place = view.place(spot.cx, spot.cy, spot.r * mix(0.3, 1, grown));
      const tilt = multiply(
        rotationX((isColumn ? -10 : -7) * DEG + painter.look.y * 0.1),
        rotationY((isColumn ? 14 : 24) * DEG - drift * 0.07 + painter.look.x * 0.16),
      );
      const turned = multiply(tilt, rotationZ(front + beat * step));
      for (const z of [-0.11, 0.11]) {
        painter.solid("rim", multiply(turned, translation(0, 0, z)), place, 1, RIM_COLOR, grown);
        for (let i = 0; i < CABINS.length; i++) {
          // Blocks grow along z; this lays them down from the hub to the rim.
          const spoke = chain(turned, rotationZ(-i * step), translation(0.1, 0, z), rotationY(Math.PI / 2), scaling(0.03, 0.03, 0.9));
          painter.solid("block", spoke, place, 1, SPOKE_COLOR, grown);
        }
      }
      for (let i = 0; i < CABINS.length; i++) {
        const picture = pictures[i];
        if (!picture) continue;
        const near = 1 - clamp(Math.abs(i - beat));
        const a = front + (beat - i) * step;
        const local = chain(tilt, translation(Math.cos(a), Math.sin(a), 0.12 + near * 0.3));
        painter.disc({
          picture,
          // Cabins hang upright and turn their face to the reader when it is their turn.
          body: chain(rotationX(-4 * DEG), rotationY(mix(24, 4, near) * DEG + painter.look.x * 0.2), rotationZ((1 - near) * 0.5 * Math.sin(a))),
          place: { x: place.x + local[12], y: place.y + local[13], z: place.z + local[14] },
          size: (0.27 + 0.13 * near) * grown,
          halo: 0.3,
          solid: 1,
        });
      }
    },
  };
};

// ---------------------------------------------------------------------------------- the tunnel

const TUNNEL_STEP = 0.6;

/** A flight through all 33 specialty wheels. */
const tunnel = (view: View, section: Box, isColumn: boolean): Extra => {
  const { height: h, width: w, aspect } = view;
  const from = section.top - h * 0.7;
  const to = section.top + section.height - h * 0.1;
  const spreadX = isColumn ? 0.74 : clamp(aspect * 0.78, 1.1, 1.75);
  const spreadY = isColumn ? 1.22 : 0.92;
  return {
    from: section.top - h * 3,
    to,
    draw: (y, painter) => {
      const picture = painter.atlas(view.isTouch ? ATLAS_TOUCH : ATLAS_LARGE);
      tunnelHits.length = 0;
      if (!picture || y < from) return;
      const arrived = ramp(y, from, section.top - h * 0.15);
      painter.crop([section.top - y, section.top + section.height - y]);
      const q = (y - from) / (to - from);
      const travelled = mix(-4.2, GALLERY_WHEELS.length * TUNNEL_STEP - 0.4, q);
      const sway = Math.sin(q * 7) * 0.16;
      // Far to near, so what is close covers what is behind it.
      for (let i = GALLERY_WHEELS.length - 1; i >= 0; i--) {
        const depth = i * TUNNEL_STEP + 1.1 - travelled;
        if (depth < 0.3 || depth > 11) continue;
        const a = i * 2.39996 + q * 1.1;
        const x = Math.cos(a) * spreadX * (1 + (i % 3) * 0.1) - (sway + painter.look.x * 0.12) * (1 - depth * 0.06);
        const wheelY = Math.sin(a) * spreadY + painter.look.y * 0.08;
        const size = isColumn ? 0.33 : 0.4;
        const place = { x, y: wheelY, z: -depth };
        painter.disc({
          picture,
          cell: atlasCell(i, GALLERY_COLUMNS, GALLERY_ROWS),
          body: chain(rotationY(clamp(-x * 0.42, -0.8, 0.8)), rotationX(wheelY * 0.35), rotationZ((i % 2 ? 1 : -1) * (q * 5 + i))),
          place,
          size,
          solid: arrived * ramp(depth, 0.3, 0.75) * (1 - ramp(depth, 7, 11)),
          halo: 0.34,
        });
        if (depth > 0.9 && depth < 7) {
          const scale = (FOCAL * h) / (2 * depth);
          tunnelHits.push({ slug: GALLERY_WHEELS[i], x: w / 2 + x * scale, y: h / 2 - wheelY * scale, r: size * scale });
        }
      }
      painter.crop(null);
      tunnelHits.reverse();
    },
  };
};

// ------------------------------------------------------------------------------------ the films

/** The homepage: one wheel, one shot, from the tool to the logo. */
const homeFilm = (root: HTMLElement, view: View): Film => {
  const find = finderIn(root);
  const { width: w, height: h, place, liveSlices: n } = view;
  const isColumn = !window.matchMedia(BESIDE).matches;
  const extras: Extra[] = [];
  const keys: Key[] = [];
  const winners: { from: number; index: number }[] = [{ from: -1, index: 0 }];

  const tool = find("[data-scene=tool] canvas:not(.fx-canvas)");
  if (tool) extras.push(orbit(view, tool, isColumn));

  // Land rises under the headline.
  const intro = find("[data-scene=intro]");
  const introTop = intro?.top ?? h;
  keys.push({ at: introTop - h * 0.72, ...UNDERGROUND, spin: 1.5 });
  // The words are pinned; the land lies still below them until they have scrolled away.
  const words = root.querySelector<HTMLElement>("[data-scene=intro] > :first-child");
  const wordsTop = words ? parseFloat(getComputedStyle(words).top) || 0 : 0;
  const wordsEnd = wordsTop + (words?.offsetHeight ?? h * 0.4);
  const land = landBelow(view, wordsEnd + h * 0.02);
  const wordsMargin = words ? parseFloat(getComputedStyle(words).marginBottom) || 0 : 0;
  const wordsGone = introTop + (intro?.height ?? h) - wordsMargin - h * 0.24;
  keys.push({ at: introTop - h * 0.05, ...land, spin: 0.75 });
  keys.push({ at: Math.max(introTop + 10, wordsGone), ...land, spin: 0 });

  // It stands up, blank, and the names go on; it spins; the winner comes out.
  const beats = Array.from(root.querySelectorAll("[data-scene=steps] [data-beat]"), (el) => boxOf(el).cy - h * (isColumn ? 0.7 : 0.52));
  const stepsStill = find("[data-still=steps]");
  const centre = h * (isColumn ? 0.31 : 0.54);
  const seat = (still: Box | null) => ({
    cx: isColumn ? w / 2 : (still?.cx ?? w * 0.72),
    r: isColumn ? Math.min(w * 0.39, h * 0.2) : Math.min((still?.width ?? w * 0.4) * 0.47, h * 0.38),
  });
  if (beats.length === 3) {
    const { cx, r } = seat(stepsStill);
    const [a, b, c] = beats;
    const front = place(cx, centre, r);
    const closeR = isColumn ? r * 1.12 : r * 1.75;
    const close = place(isColumn ? w * 0.5 : w * 0.85 - closeR, isColumn ? centre * 1.02 : centre, closeR);
    const stop = landOn(0, n, 3);
    keys.push({ at: a - h * 0.26, ...front, rx: -18 * DEG, ry: -30 * DEG, spin: 0, blank: 1, fill: 0 });
    keys.push({ at: a + (b - a) * 0.36, ...front, rx: -14 * DEG, ry: -20 * DEG, fill: 1, pointer: 0 });
    keys.push({ at: a + (b - a) * 0.62, ...close, rx: -12 * DEG, ry: -26 * DEG, pointer: 1, spin: stop * 0.06 });
    keys.push({ at: b + (c - b) * 0.12, ...close, rx: -10 * DEG, ry: -22 * DEG, spin: stop * 0.72 });
    keys.push({ at: b + (c - b) * 0.55, ...front, rx: -10 * DEG, ry: -14 * DEG, spin: stop, lift: 0, confetti: 0 });
    keys.push({ at: c - h * 0.08, ...front, rx: -8 * DEG, ry: -20 * DEG, lift: 1, confetti: 0.12 });
    keys.push({ at: c + h * 0.34, ...front, rx: -8 * DEG, ry: -16 * DEG, lift: 1, confetti: 1, pointer: 1, blank: 0 });
  }

  // It rolls behind the screenshot, from one side of the page to the other.
  const shot = find("[data-scene=shot]");
  const whatStill = find("[data-still=what]");
  const smallR = seat(whatStill).r * 0.9;
  if (shot) {
    const middle = shot.cy - h * 0.5;
    const roll = (w * 1.6) / smallR;
    keys.push({ at: middle - h * 0.42, ...place(w * 1.3, h * 0.92 - shot.height * 0.08, smallR), ry: 0, rx: -6 * DEG, spin: 0, lift: 0, pointer: 0 });
    keys.push({ at: middle + h * 0.42, ...place(-w * 0.3, h * 0.08 - shot.height * 0.08, smallR), ry: 0, spin: roll });
  }

  /** On phones each scene plays in a gap between texts; on wide screens it is pinned beside its text. */
  const column = (name: string, turns: number, enter: Partial<Pose>, middle: Partial<Pose>, leave: Partial<Pose>) => {
    const still = find(`[data-still=${name}]`);
    if (!still) return;
    const lead: Partial<Pose> = { lift: 0, pointer: 0, confetti: 0, bars: 0, apart: 0, blank: 0, fill: 1 };
    const turn = turns * Math.PI;
    keys.push(...passing(view, still, { ...lead, ...enter, ry: turn + (enter.ry ?? 0) }, { ...middle, ry: turn + (middle.ry ?? 0) }, { ...leave, ry: turn + (leave.ry ?? 0) }));
  };

  const useBeats = Array.from(root.querySelectorAll("[data-scene=uses] [data-beat]"), (el) => boxOf(el).cy - h * (isColumn ? 0.7 : 0.52));
  const useStill = find("[data-still=uses]");
  const hub = { ...seat(useStill), cy: centre };
  const bigR = isColumn ? Math.min(w * 0.31, h * 0.17) : Math.min((useStill?.width ?? w * 0.4) * 0.4, h * 0.33);
  const useEnd = useBeats.at(-1) ?? 0;

  if (isColumn) {
    column("what", 1, { rx: -30 * DEG, ry: -0.5, spin: 0.6 }, { rx: -8 * DEG, ry: 0, spin: 0 }, { rx: 14 * DEG, ry: 0.5, spin: -0.6 });
  } else {
    // The same wheel turns over like a coin: a name picker, a decision wheel, a prize wheel.
    const what = find("[data-scene=what]");
    if (what) {
      const { cx, r } = seat(whatStill);
      const y = (t: number) => what.top - h * 0.45 + t * what.height;
      const spot = place(cx, centre, r);
      keys.push({ at: y(0.12), ...spot, ry: 0.7 * Math.PI, rx: -10 * DEG, spin: 0.5 });
      keys.push({ at: y(0.24), ...spot, ry: Math.PI - 0.16, spin: 0.12 });
      keys.push({ at: y(0.38), ...spot, ry: Math.PI + 0.16, spin: 0 });
      keys.push({ at: y(0.5), ...spot, ry: 2 * Math.PI - 0.16, spin: 0.12 });
      keys.push({ at: y(0.64), ...spot, ry: 2 * Math.PI + 0.16, spin: 0 });
      keys.push({ at: y(0.76), ...spot, ry: 3 * Math.PI - 0.16, spin: 0.12 });
      keys.push({ at: y(0.9), ...spot, ry: 3 * Math.PI + 0.14, spin: 0 });
    }
  }

  if (useBeats.length === CABINS.length) {
    const first = useBeats[0];
    if (isColumn) keys.push({ at: first - h * 1.05, ...place(w / 2, -h * 0.4, bigR * 0.36), solid: 0, ry: 4 * Math.PI, rx: 0, spin: 0 });
    keys.push({ at: first - h * 0.45, ...place(hub.cx, hub.cy, bigR * 0.36), solid: 1, ry: 4 * Math.PI - 0.1, rx: -7 * DEG, spin: 0 });
    keys.push({ at: useEnd + h * 0.3, ...place(hub.cx, hub.cy, bigR * 0.36), ry: 4 * Math.PI + 0.1, spin: -5 });
    extras.push(bigWheel(view, { cx: hub.cx, cy: hub.cy, r: bigR }, useBeats, isColumn));
  }

  // Eight equal slices, and the real counts from the fairness study standing on them.
  const fair = find("[data-scene=fair]");
  const fairStill = find("[data-still=fair]");
  if (isColumn && fairStill) {
    // The hub of the big wheel drops into the gap that scrolls up to meet it.
    const r = Math.min(fairStill.width, fairStill.height) * 0.46;
    const at = (cy: number) => fairStill.cy - cy;
    keys.push({ at: at(h * 0.62), ...place(w / 2, h * 0.6, r), ry: 5 * Math.PI, rx: -40 * DEG, spin: 0.9, bars: 0, apart: 0 });
    keys.push({ at: at(h * 0.36), ...place(w / 2, h * 0.38, r), rx: -56 * DEG, spin: 0.2, bars: 1, apart: 0.05 });
    keys.push({ at: at(-h * 0.5), ...place(w / 2, -h * 0.5, r), rx: -48 * DEG, spin: -0.6, bars: 1 });
    keys.push({ at: at(-h * 0.5) + 40, solid: 0 });
  } else if (fair) {
    const { cx, r } = seat(fairStill);
    const y = (t: number) => fair.top - h * 0.5 + t * fair.height;
    const spot = place(cx, centre + r * 0.24, r * 0.98);
    keys.push({ at: y(0.2), ...spot, ry: 5 * Math.PI, rx: -30 * DEG, spin: 1.2, bars: 0, apart: 0 });
    keys.push({ at: y(0.36), ...spot, rx: -58 * DEG, spin: 0.9, bars: 0, apart: 0.06 });
    keys.push({ at: y(0.66), ...spot, rx: -56 * DEG, spin: 0.1, bars: 1, apart: 0.06 });
    // It has crossed to the other side before the next heading comes up there.
    keys.push({ at: fair.top + fair.height - h * 0.98, ...spot, rx: -50 * DEG, spin: -0.5, bars: 1, apart: 0.04 });
  }

  // Three spins in a row. The same name wins twice, because a fair wheel does that.
  const rigged = find("[data-scene=rigged]");
  const riggedStill = find("[data-still=rigged]");
  const repeat = [0, 0, 4 % n];
  if (rigged && riggedStill) {
    const { cx: middle, r: full } = seat(riggedStill);
    // The pointer and the winning slice reach out toward the text; leave them room.
    const r = isColumn ? full : full * 0.86;
    const cx = isColumn ? middle : middle - full * 0.16;
    const y = isColumn ? (t: number) => riggedStill.cy - h * mix(0.92, 0.12, t) : (t: number) => rigged.top - h * 0.62 + t * (rigged.height - h * 0.15);
    const spot = (t: number) => (isColumn ? place(riggedStill.cx, riggedStill.cy - y(t), Math.min(riggedStill.width, riggedStill.height) * 0.46) : place(cx, centre, r));
    const flat = { rx: -8 * DEG, bars: 0, apart: 0 };
    if (isColumn) {
      keys.push({ at: y(0) - h * 0.45, solid: 0, ...place(riggedStill.cx, h * 1.5, r), ...flat, ry: 6 * Math.PI, spin: 0, pointer: 1 });
      keys.push({ at: y(0) - h * 0.42, solid: 1 });
    }
    keys.push({ at: y(0.02), ...spot(0.02), ...flat, ry: 6 * Math.PI + 0.24, spin: 0, pointer: 1, lift: 0 });
    repeat.forEach((index, i) => {
      const from = 0.12 + i * 0.27;
      const spin = landOn(index, n, 2 * (i + 1));
      winners.push({ from: y(from), index });
      keys.push({ at: y(from + 0.15), ...spot(from + 0.15), spin, lift: 0 });
      keys.push({ at: y(from + 0.2), ...spot(from + 0.2), spin, lift: 1 });
      keys.push({ at: y(from + 0.255), ...spot(from + 0.255), spin, lift: i === repeat.length - 1 ? 1 : 0, ry: 6 * Math.PI + 0.24 - i * 0.12 });
    });
    const exit = isColumn ? riggedStill.cy + h * 0.5 : rigged.top + rigged.height - h * 0.5;
    keys.push({ at: exit, ...place(isColumn ? cx : -w * 0.3, isColumn ? -h * 0.5 : h * 0.6, r), lift: 0, pointer: 0 });
    keys.push({ at: exit + 30, solid: 0 });
  }

  const gallery = find("[data-scene=tunnel]");
  if (gallery) extras.push(tunnel(view, gallery, isColumn));

  // Home again beside the questions, and then it turns over into the logo.
  const faq = find("[data-scene=faq]");
  const faqStill = find("[data-still=faq]");
  if (faq && faqStill && !isColumn) {
    const { cx, r } = seat(faqStill);
    const low = h * 0.66;
    keys.push({ at: faq.top - h * 0.95, solid: 0, ...place(-w * 0.25, low, r), ry: 6 * Math.PI, rx: -14 * DEG, spin: 9 });
    keys.push({ at: faq.top - h * 0.9, solid: 1 });
    keys.push({ at: faq.top - h * 0.15, ...place(cx, low, r * 0.86), ry: 6 * Math.PI - 0.3, spin: 0.9 });
    keys.push({ at: faq.top + faq.height - h * 0.85, ...place(cx, low, r * 0.86), ry: 6 * Math.PI + 0.3, spin: 0 });
  }
  const finale = find("[data-still=finale]");
  if (finale) {
    const y = finale.cy - h * 0.5;
    const r = finale.width * 0.48;
    if (isColumn || !faqStill) {
      keys.push({ at: y - h * 0.62, solid: 0, ...place(finale.cx, h * 1.4, r), ry: 6 * Math.PI, rx: 0, spin: 0 });
      keys.push({ at: y - h * 0.6, solid: 1 });
    }
    keys.push({ at: y - h * 0.3, ...place(finale.cx, h * 0.8, r), ry: 6.3 * Math.PI, rx: 0, spin: 0 });
    keys.push({ at: y - h * 0.02, ...place(finale.cx, h * 0.52, r), ry: 7 * Math.PI - 0.1, rx: 0, spin: 0 });
    keys.push({ at: y + h * 0.5, ...place(finale.cx, 0, r), ry: 7 * Math.PI + 0.25 });
    keys.push({ at: y + h, ...place(finale.cx, -h * 0.5, r) });
  }

  const hero: Actor = {
    faces: ["live", "random-name-picker-wheel", "yes-or-no-wheel", "raffle-wheel", "live", "random-name-picker-wheel", "live", "logo"],
    track: makeTrack(keys),
    winners,
    bars: (root.dataset.filmBars ?? "").split(",").map(Number),
  };
  return { actors: [hero], extras };
};

/** A specialty wheel's page: the same wheel as in the tool, all the way down the page. */
const wheelFilm = (root: HTMLElement, view: View): Film => {
  const find = finderIn(root);
  const { width: w, height: h, place, liveSlices: n } = view;
  const isColumn = !window.matchMedia(BESIDE).matches;
  const extras: Extra[] = [];
  const keys: Key[] = [];

  const tool = find("[data-scene=tool] canvas:not(.fx-canvas)");
  if (tool) {
    const hall = find(".fx-hall");
    extras.push(orbit(view, tool, isColumn, hall ? hall.top + hall.height : undefined));
  }

  const actors: Actor[] = [];
  const land = find("[data-still=horizon]");
  if (land) {
    // Seen as through a window that scrolls past, so it never lies under the text around it.
    const y = land.top + land.height - h;
    const lying = landBelow(view, h - land.height * 0.82);
    actors.push({
      faces: ["live"],
      band: [land.top, land.top + land.height],
      track: makeTrack([
        { at: y - land.height * 0.7, ...lying, y: (lying.y ?? 0) - 0.5, spin: 1.7, solid: 1 },
        { at: y, ...lying, spin: 0.8 },
        { at: y + h * 0.95, ...lying, rx: -52 * DEG, y: (lying.y ?? 0) + 0.3, z: (lying.z ?? 0) - 1.1, spin: -0.6 },
        { at: y + h, solid: 0 },
      ]),
    });
  }

  const rows = Array.from(root.querySelectorAll(".dz-row"), boxOf);
  const side = window.matchMedia("(min-width: 900px)").matches ? find(".dz-row > h2") : null;
  if (side && rows.length > 1) {
    const r = Math.min(side.width * 0.45, h * 0.21);
    const cx = side.left + r;
    const cy = h - r * 1.22;
    const spot = place(cx, cy, r);
    const [first, final] = [rows[0], rows[rows.length - 1]];
    keys.push({ at: first.top - h * 0.95, ...place(-w * 0.25, cy, r), solid: 1, ry: 0, rx: -10 * DEG, spin: 7, pointer: 0, apart: 0, lift: 0 });
    keys.push({ at: first.top - h * 0.45, ...spot, spin: 1 });
    // One small act per heading: turn, open, lie down, spin to a name.
    rows.slice(0, -1).forEach((row, i) => {
      const at = row.cy - h * 0.5;
      const act = i % 4;
      const base = -Math.floor(i / 4) * Math.PI * 2;
      if (act === 0) keys.push({ at, ...spot, rx: -12 * DEG, ry: -26 * DEG, spin: base + 0.3, apart: 0, pointer: 0, lift: 0 });
      if (act === 1) keys.push({ at, ...spot, rx: -26 * DEG, ry: 24 * DEG, spin: base - 0.2, apart: 0.14, pointer: 0, lift: 0 });
      if (act === 2) keys.push({ at, ...spot, rx: -60 * DEG, ry: 0, spin: base - 0.6, apart: 0, pointer: 0, lift: 0 });
      if (act === 3) keys.push({ at, ...spot, rx: -8 * DEG, ry: -14 * DEG, spin: base + landOn(0, n, 1), apart: 0, pointer: 1, lift: 1 });
    });
    const end = final.top + final.height - h;
    keys.push({ at: end + h * 0.12, ...spot, lift: 0, pointer: 0, apart: 0 });
    keys.push({ at: end + h * 0.62, ...place(-w * 0.25, cy, r), spin: -Math.floor(rows.length / 4) * Math.PI * 2 + 5 });
  }
  if (keys.length > 0) actors.push({ faces: ["live"], track: makeTrack(keys) });
  return { actors, extras };
};

/** Two wheels beside a page heading that roll off as the reader leaves it, or one that turns through several. */
const headingFilm = (root: HTMLElement, view: View): Film => {
  const h = view.height;
  const actors = Array.from(root.querySelectorAll<HTMLElement>("[data-still]"), (element, i): Actor | null => {
    const box = boxOf(element);
    const faces = (element.dataset.faces ?? "home").split(",");
    if (box.width === 0) return null;
    const r = box.width * 0.46;
    const sign = box.cx < view.width / 2 ? -1 : 1;
    const flips = faces.length - 1;
    return {
      faces,
      track: makeTrack([
        { at: 0, ...view.place(box.cx, box.cy, r), rx: -10 * DEG, ry: sign * -22 * DEG, spin: 0.2 * i },
        { at: Math.max(40, box.cy - h * 0.1), ...view.place(box.cx, h * 0.1, r), rx: 12 * DEG, ry: flips * Math.PI + sign * 14 * DEG, spin: sign * 1.6 },
        { at: box.cy + h * 0.5, ...view.place(box.cx, -h * 0.5, r), spin: sign * 2.6 },
      ]),
    };
  }).filter((actor): actor is Actor => actor !== null);
  return { actors, extras: [] };
};

export const composeFilm = (root: HTMLElement, view: View): Film => {
  if (root.dataset.film === "home") return homeFilm(root, view);
  if (root.dataset.film === "wheel") return wheelFilm(root, view);
  return headingFilm(root, view);
};
