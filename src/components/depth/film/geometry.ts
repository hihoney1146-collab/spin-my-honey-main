/** Triangle meshes for the 3D wheel, built once in code. Interleaved position + normal. */
export type Mesh = { vertices: Float32Array; indices: Uint16Array };

type Builder = {
  vertex: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => number;
  quad: (a: number, b: number, c: number, d: number) => void;
  triangle: (a: number, b: number, c: number) => void;
  build: () => Mesh;
};

const createBuilder = (): Builder => {
  const vertices: number[] = [];
  const indices: number[] = [];
  const triangle: Builder["triangle"] = (a, b, c) => {
    indices.push(a, b, c);
  };
  return {
    vertex: (x, y, z, nx, ny, nz) => {
      const length = Math.hypot(nx, ny, nz) || 1;
      vertices.push(x, y, z, nx / length, ny / length, nz / length);
      return vertices.length / 6 - 1;
    },
    triangle,
    quad: (a, b, c, d) => {
      triangle(a, b, c);
      triangle(a, c, d);
    },
    build: () => ({ vertices: new Float32Array(vertices), indices: new Uint16Array(indices) }),
  };
};

const BEVEL_STEPS = 5;

type OutlinePoint = { x: number; y: number; nx: number; ny: number };

/** Extrude an outline that knows how to inset itself, with rounded front and back edges. */
const extrude = (
  segments: ((inset: number) => OutlinePoint[])[],
  depth: number,
  bevel: number,
  cap: (b: Builder, z: number, facing: 1 | -1) => void,
): Mesh => {
  const b = createBuilder();
  const rings: { inset: number; z: number; tilt: number }[] = [];
  for (let i = 0; i <= BEVEL_STEPS; i++) {
    const a = (i / BEVEL_STEPS) * (Math.PI / 2);
    rings.push({ inset: bevel * (1 - Math.sin(a)), z: depth / 2 - bevel * (1 - Math.cos(a)), tilt: Math.cos(a) });
  }
  for (let i = BEVEL_STEPS; i >= 0; i--) {
    const { inset, z, tilt } = rings[i];
    rings.push({ inset, z: -z, tilt: -tilt });
  }
  for (const segment of segments) {
    let previous: number[] | null = null;
    for (const ring of rings) {
      const side = Math.sqrt(Math.max(0, 1 - ring.tilt * ring.tilt));
      const row = segment(ring.inset).map((p) => b.vertex(p.x, p.y, ring.z, p.nx * side, p.ny * side, ring.tilt));
      if (previous) {
        for (let i = 0; i < row.length - 1; i++) b.quad(previous[i], row[i], row[i + 1], previous[i + 1]);
      }
      previous = row;
    }
  }
  cap(b, depth / 2, 1);
  cap(b, -depth / 2, -1);
  return b.build();
};

export const SLICE_DEPTH = 0.17;
/** The white SPIN hub: 30 of 232 units on the real canvas. */
const HUB_RADIUS = 30 / 232;

/** One slice of an n-slice wheel, pointing up (+y), with softly rounded edges. */
export const sliceMesh = (count: number): Mesh => {
  const inner = HUB_RADIUS + 0.006;
  const outer = 1;
  const gap = 0.005;
  const bevel = Math.min(0.022, 0.4 / count);
  const half = Math.PI / count;
  const arcSteps = Math.max(3, Math.ceil(96 / count));
  const limit = (r: number, inset: number) => half - Math.asin(Math.min(0.99, (gap + inset) / r));
  const arc = (r: number, inset: number, from: number, to: number, sign: 1 | -1): OutlinePoint[] =>
    Array.from({ length: arcSteps + 1 }, (_, i) => {
      const a = from + ((to - from) * i) / arcSteps;
      return { x: Math.sin(a) * r, y: Math.cos(a) * r, nx: Math.sin(a) * sign, ny: Math.cos(a) * sign };
    });
  const edge = (a: number, inset: number, sign: 1 | -1, outward: boolean): OutlinePoint[] => {
    const radii = outward ? [inner + inset, outer - inset] : [outer - inset, inner + inset];
    return radii.map((r) => {
      const angle = sign * limit(r, inset);
      return { x: Math.sin(angle) * r, y: Math.cos(angle) * r, nx: Math.cos(a) * sign, ny: -Math.sin(half) };
    });
  };
  const segments = [
    (d: number) => arc(outer - d, d, limit(outer - d, d), -limit(outer - d, d), 1),
    (d: number) => edge(half, d, -1, false),
    (d: number) => arc(inner + d, d, -limit(inner + d, d), limit(inner + d, d), -1),
    (d: number) => edge(half, d, 1, true),
  ];
  return extrude(segments, SLICE_DEPTH, bevel, (b, z, facing) => {
    const far = arc(outer - bevel, bevel, -limit(outer - bevel, bevel), limit(outer - bevel, bevel), 1);
    const near = arc(inner + bevel, bevel, -limit(inner + bevel, bevel), limit(inner + bevel, bevel), 1);
    const farRow = far.map((p) => b.vertex(p.x, p.y, z, 0, 0, facing));
    const nearRow = near.map((p) => b.vertex(p.x, p.y, z, 0, 0, facing));
    for (let i = 0; i < arcSteps; i++) b.quad(farRow[i], farRow[i + 1], nearRow[i + 1], nearRow[i]);
  });
};

/** Spin a closed profile of (radius, z) points around the wheel's axis. */
const lathe = (profile: readonly (readonly [number, number])[], closed: boolean, steps = 112): Mesh => {
  const b = createBuilder();
  const n = profile.length;
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    const at = (k: number) => profile[closed ? (k + n) % n : clampIndex(k, n)];
    const normalAt = (k: number): [number, number] => {
      const [r0, z0] = at(k - 1);
      const [r1, z1] = at(k + 1);
      return [z1 - z0, r0 - r1];
    };
    const [ra, za] = at(i);
    const [rb, zb] = at(i + 1);
    const na = normalAt(i);
    const nb = normalAt(i + 1);
    let previous: [number, number] | null = null;
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const [sin, cos] = [Math.sin(a), Math.cos(a)];
      const row: [number, number] = [
        b.vertex(sin * ra, cos * ra, za, sin * na[0], cos * na[0], na[1]),
        b.vertex(sin * rb, cos * rb, zb, sin * nb[0], cos * nb[0], nb[1]),
      ];
      if (previous) b.quad(previous[0], row[0], row[1], previous[1]);
      previous = row;
    }
  }
  return b.build();
};

const clampIndex = (k: number, n: number) => Math.min(n - 1, Math.max(0, k));

/** The hub, a low puck standing a little proud of the slices. */
export const hubMesh = (): Mesh => {
  const top = SLICE_DEPTH / 2 + 0.03;
  const round = 0.024;
  const shoulder = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 6) * (Math.PI / 2);
    return [HUB_RADIUS - round * (1 - Math.cos(a)), top - round * (1 - Math.sin(a))] as const;
  });
  return lathe([[0, -SLICE_DEPTH / 2], [HUB_RADIUS, -SLICE_DEPTH / 2], ...shoulder, [HUB_RADIUS * 0.4, top], [0, top]], false, 72);
};

/** A whole wheel in one piece, hub included in its picture. For showing many wheels at once. */
export const discMesh = (): Mesh => {
  const top = SLICE_DEPTH / 2;
  const round = 0.035;
  const shoulder = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2);
    return [1 - round * (1 - Math.cos(a)), top - round * (1 - Math.sin(a))] as const;
  });
  return lathe([[0, -top], [1, -top], [1, -top], ...shoulder, [0.955, top], [0.5, top], [0, top]], false, 56);
};

/** A thin ring of radius 1, for the rims of the big wheel that carries the small ones. */
export const rimMesh = (): Mesh => {
  const tube = 0.017;
  const profile = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [1 + Math.cos(a) * tube, -Math.sin(a) * tube] as const;
  });
  return lathe(profile, true, 120);
};

/** A block from 0 to 1 along z, 1 wide, with softened sides. Scaled into spokes and bars. */
export const blockMesh = (): Mesh => {
  const b = createBuilder();
  const cut = 0.1;
  const outline = [
    [0.5, -0.5 + cut],
    [0.5, 0.5 - cut],
    [0.5 - cut, 0.5],
    [-0.5 + cut, 0.5],
    [-0.5, 0.5 - cut],
    [-0.5, -0.5 + cut],
    [-0.5 + cut, -0.5],
    [0.5 - cut, -0.5],
  ] as const;
  outline.forEach(([x0, y0], i) => {
    const [x1, y1] = outline[(i + 1) % outline.length];
    const [nx, ny] = [y1 - y0, x0 - x1];
    const [p, q, r, s] = [b.vertex(x0, y0, 0, nx, ny, 0), b.vertex(x1, y1, 0, nx, ny, 0), b.vertex(x1, y1, 1, nx, ny, 0), b.vertex(x0, y0, 1, nx, ny, 0)];
    b.quad(p, q, r, s);
  });
  for (const [z, facing] of [
    [0, -1],
    [1, 1],
  ] as const) {
    const row = outline.map(([x, y]) => b.vertex(x, y, z, 0, 0, facing));
    for (let i = 1; i < row.length - 1; i++) b.triangle(row[0], row[i], row[i + 1]);
  }
  return b.build();
};

/** The pointer: the same plain triangle as the real tool, given thickness. Tip at the origin, pointing down. */
export const pointerMesh = (): Mesh => {
  const corners = [
    [-0.115, 0.215],
    [0.115, 0.215],
    [0, 0],
  ] as const;
  const centre = [0, 0.143] as const;
  const place = (i: number, inset: number) => {
    const [x, y] = corners[i % 3];
    const k = 1 - inset / 0.075;
    return [centre[0] + (x - centre[0]) * k, centre[1] + (y - centre[1]) * k] as const;
  };
  const segments = [0, 1, 2].map((i) => (inset: number): OutlinePoint[] => {
    const [ax, ay] = place(i, inset);
    const [bx, by] = place(i + 1, inset);
    const length = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [-(by - ay) / length, (bx - ax) / length];
    return [
      { x: ax, y: ay, nx, ny },
      { x: bx, y: by, nx, ny },
    ];
  });
  return extrude(segments, 0.12, 0.024, (b, z, facing) => {
    const [p, q, r] = [0, 1, 2].map((i) => {
      const [x, y] = place(i, 0.024);
      return b.vertex(x, y, z, 0, 0, facing);
    });
    b.triangle(p, q, r);
  });
};

/** A flat chip of confetti. */
export const chipMesh = (): Mesh => {
  const b = createBuilder();
  for (const facing of [1, -1]) {
    const row = [
      [-0.03, -0.045],
      [0.03, -0.045],
      [0.03, 0.045],
      [-0.03, 0.045],
    ].map(([x, y]) => b.vertex(x, y, facing * 0.004, 0, 0, facing));
    b.quad(row[0], row[1], row[2], row[3]);
  }
  return b.build();
};
