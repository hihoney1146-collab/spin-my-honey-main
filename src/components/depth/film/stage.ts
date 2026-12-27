import { faceSlices, GALLERY_CROP, largeFaceSrc } from "@/data/wheelFaces";
import {
  blockMesh,
  chipMesh,
  discMesh,
  hubMesh,
  pointerMesh,
  rimMesh,
  SLICE_DEPTH,
  sliceMesh,
  type Mesh,
} from "./geometry";
import {
  chain,
  clamp,
  DEG,
  mix,
  multiply,
  noise,
  ramp,
  resetMatrices,
  rotationX,
  rotationY,
  rotationZ,
  scaling,
  translation,
  type Mat4,
} from "./math";
import {
  FRAGMENT,
  HALO_FRAGMENT,
  HALO_VERTEX,
  RAYS_FRAGMENT,
  RAYS_VERTEX,
  SHADOW_FRAGMENT,
  SHADOW_VERTEX,
  VERTEX,
} from "./shaders";
import { REST, sampleTrack, type Pose, type Track } from "./track";

/**
 * The site's own wheels as one continuous 3D film: a single camera, one fixed click-through canvas, and
 * actors whose poses are a pure function of the scroll position.
 *
 * How it stays smooth:
 * - The canvas is pinned and the page is measured only when its layout changes, never while scrolling.
 *   A frame reads one number, the scroll position.
 * - Frames are drawn only when something moved, and create no garbage.
 * - Shaders compile and pictures decode away from the main thread.
 * - It starts below full sharpness, sharpens when the device has time to spare, and gives up sharpness
 *   (then itself) before it gives up smoothness.
 *
 * The faces are never invented here. They are copied from the spin tool's canvas on the same page (so a
 * visitor's own entries show up too), or from pictures of the site's other wheels.
 */

type Drawable = { vao: WebGLVertexArrayObject; count: number };
export type Picture = { texture: WebGLTexture; slices: number };
/** cos and sin of a part's turn on the wheel, or a fixed point of the picture (last value 2). */
type FaceSpot = readonly [number, number, number, number];
type Rgb = readonly [number, number, number];
export type Place = { x: number; y: number; z: number };

/** "live" is the wheel in the tool on this page, "logo" the site's logo, anything else a wheel's slug. */
export type Face = string;

export type Actor = {
  /** Shown only between these two heights on the page. */
  band?: readonly [top: number, bottom: number];
  /** One face per half turn of `ry`, in order. */
  faces: readonly Face[];
  track: Track;
  /** Which slice is lifted from which scroll position on. */
  winners?: readonly { from: number; index: number }[];
  /** Bar heights, one per slice, as shares of the tallest. */
  bars?: readonly number[];
};

export type Extra = { from: number; to: number; draw: (y: number, painter: Painter, now: number) => boolean | void };
export type Film = { actors: Actor[]; extras: Extra[] };

export type View = {
  width: number;
  height: number;
  aspect: number;
  /** Slices on the tool's own wheel, for scenes that let it stop on a name. */
  liveSlices: number;
  isDark: boolean;
  isTouch: boolean;
  /** Where to put a wheel so that it appears at this spot of the screen with this radius, in pixels. */
  place: (cx: number, cy: number, radius: number) => Place;
};

export type Painter = {
  view: View;
  look: { x: number; y: number };
  picture: (face: Face) => Picture | null;
  atlas: (src: string) => Picture | null;
  /** A whole wheel in one piece, from a cell of an atlas or a picture of its own. */
  disc: (options: {
    picture: Picture;
    cell?: readonly [number, number, number, number];
    body: Mat4;
    place: Place;
    size: number;
    fog?: number;
    solid?: number;
    halo?: number;
  }) => void;
  solid: (mesh: "rim" | "block", body: Mat4, place: Place, size: number, color: Rgb, alpha: number) => void;
  rays: (cx: number, cy: number, turn: number, alpha: number) => void;
  /** Keep everything drawn from here on between two heights on the screen, in CSS pixels; null for all of it. */
  crop: (band: readonly [top: number, bottom: number] | null) => void;
};

const WHOLE_PICTURE = [0, 0, 1, 1] as const;
const UPRIGHT: FaceSpot = [1, 0, 0, 0];
/** What an empty slice looks like, in linear light, for dark and light pages. */
const BLANK_DARK: Rgb = [0.052, 0.066, 0.13];
const BLANK_LIGHT: Rgb = [0.93, 0.74, 0.36];
/** The page behind the tool, that far-away wheels fade into. */
const FOG_DARK: Rgb = [0.09, 0.122, 0.247];
const FOG_LIGHT: Rgb = [1, 0.8, 0.22];

const SHADOW_SIZE = 1024;
const MAX_PIXELS = 2_000_000;
const CONFETTI = 56;
const MAX_PIECES = 48;
/** 1 / tan(half the vertical field of view of 36 degrees). */
export const FOCAL = 3.0777;

/** How many pieces to cut a wheel into: one per slice, or equal groups of slices on crowded wheels. */
const piecesFor = (slices: number): number => {
  if (slices <= MAX_PIECES) return slices;
  for (let group = 2; group <= slices / 6; group++) {
    if (slices % group === 0 && slices / group <= MAX_PIECES) return slices / group;
  }
  return MAX_PIECES / 2;
};

/** Decoded away from the main thread; handing an <img> to the graphics card would decode it mid-scroll. */
const decodePicture = async (src: string): Promise<ImageBitmap> => {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`no picture: ${response.status}`);
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
};

/** The logo, drawn onto the same 480-unit square with a 232-unit wheel that the tool uses. */
const drawLogo = async (src: string): Promise<HTMLCanvasElement> => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 960;
  canvas.getContext("2d")?.drawImage(img, 16, 16, 928, 928);
  return canvas;
};

/** Starts compiling; the driver works on its own threads until someone asks for the result. */
const startProgram = (gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram => {
  const program = gl.createProgram();
  if (!program) throw new Error("no program");
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("no shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
};

/** Waits for the programs without stopping the page: asking too early would freeze a scroll for half a second. */
const finishPrograms = async (gl: WebGL2RenderingContext, programs: readonly WebGLProgram[]): Promise<void> => {
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  const isReady = () =>
    !parallel || programs.every((program) => gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR));
  for (let tries = 0; tries < 300 && !isReady(); tries++) {
    await new Promise((resolve) => setTimeout(resolve, 16));
  }
  for (const program of programs) {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
    }
  }
};

const upload = (gl: WebGL2RenderingContext, mesh: Mesh): Drawable => {
  const vao = gl.createVertexArray();
  if (!vao) throw new Error("no vertex array");
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.vertices, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindVertexArray(null);
  return { vao, count: mesh.indices.length };
};

/** Orthographic view from the key light, wide enough for an opened wheel. */
const LIGHT_MATRIX: Mat4 = (() => {
  const forward = [-0.3678, 0.6305, 0.6831];
  const flat = Math.hypot(forward[2], forward[0]);
  const right = [forward[2] / flat, 0, -forward[0] / flat];
  const up = [forward[1] * right[2], forward[2] * right[0] - forward[0] * right[2], -forward[1] * right[0]];
  const s = 1 / 1.75;
  const d = -1 / 3.2;
  return new Float32Array([
    right[0] * s, up[0] * s, forward[0] * d, 0,
    right[1] * s, up[1] * s, forward[1] * d, 0,
    right[2] * s, up[2] * s, forward[2] * d, 0,
    0, 0, 0, 1,
  ]);
})();

/** Chrome can hand out a 3D context that the processor draws, far too slowly to scroll with. */
const isSoftwareDrawn = (gl: WebGL2RenderingContext): boolean => {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
};

/** Frames slower than this, most of the time, drop the picture one step in sharpness, so scrolling stays smooth. */
const SLOW_FRAME_MS = 24;
/** Still this slow at the lowest step: the device is better off with the flat pictures. */
const HOPELESS_FRAME_MS = 45;
const WATCHED_FRAMES = 10;
/** This many fast frames in a row earn one step back up, once. */
const CALM_FRAMES = 90;
/** Share of the full pixel density at each step. */
const SHARPNESS = [1, 0.8, 0.62, 0.48] as const;
/** How quickly the film catches up with the scroll position, per second. High: weight, not delay. */
const FOLLOW = 20;
/** Set once a device proved too slow, so later pages in the same visit keep the flat pictures. */
let isTooSlow = false;

export type FilmHandle = { destroy: () => void };

/** Returns null when the device cannot draw it well; the flat pictures then simply stay. */
export const createStage = async (
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  logoSrc: string,
  compose: (root: HTMLElement, view: View) => Film,
  onVisible: (visible: boolean) => void,
): Promise<FilmHandle | null> => {
  if (isTooSlow) return null;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  if (isSoftwareDrawn(gl)) {
    isTooSlow = true;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return null;
  }

  const program = startProgram(gl, VERTEX, FRAGMENT);
  const shadowProgram = startProgram(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const haloProgram = startProgram(gl, HALO_VERTEX, HALO_FRAGMENT);
  const raysProgram = startProgram(gl, RAYS_VERTEX, RAYS_FRAGMENT);
  await finishPrograms(gl, [program, shadowProgram, haloProgram, raysProgram]);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    body: at("uBody"),
    place: at("uPlace"),
    lens: at("uLens"),
    face: at("uFace"),
    cell: at("uCell"),
    paint: at("uPaint"),
    fog: at("uFog"),
    solid: at("uSolid"),
    shadowed: at("uShadowed"),
  };
  const haloAt = (name: string) => gl.getUniformLocation(haloProgram, name);
  const haloUniforms = {
    body: haloAt("uBody"),
    place: haloAt("uPlace"),
    lens: haloAt("uLens"),
    glow: haloAt("uGlow"),
    amount: haloAt("uAmount"),
    shade: haloAt("uShade"),
  };
  const rayUniforms = {
    centre: gl.getUniformLocation(raysProgram, "uCentre"),
    color: gl.getUniformLocation(raysProgram, "uColor"),
  };
  const shadowBody = gl.getUniformLocation(shadowProgram, "uBody");
  const emptyArray = gl.createVertexArray();

  const shadowMap = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, shadowMap);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  const shadowTarget = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0);
  gl.drawBuffers([gl.NONE]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const parts = {
    hub: upload(gl, hubMesh()),
    pointer: upload(gl, pointerMesh()),
    chip: upload(gl, chipMesh()),
    disc: upload(gl, discMesh()),
    rim: upload(gl, rimMesh()),
    block: upload(gl, blockMesh()),
  };
  const slices = new Map<number, Drawable>();
  const sliceFor = (count: number) => {
    const known = slices.get(count);
    if (known) return known;
    const made = upload(gl, sliceMesh(count));
    slices.set(count, made);
    return made;
  };

  const sharpen = gl.getExtension("EXT_texture_filter_anisotropic");
  let isGone = false;

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  gl.useProgram(program);
  gl.uniform1i(at("uShadowMap"), 0);
  gl.uniform1i(at("uPicture"), 1);
  gl.uniformMatrix4fv(at("uLight"), false, LIGHT_MATRIX);
  gl.useProgram(haloProgram);
  gl.uniform1i(haloAt("uPicture"), 1);
  gl.useProgram(shadowProgram);
  gl.uniformMatrix4fv(gl.getUniformLocation(shadowProgram, "uLight"), false, LIGHT_MATRIX);

  // -------------------------------------------------------------------------------- pictures

  const makePicture = (source: TexImageSource, count: number, reuse?: Picture): Picture | null => {
    const texture = reuse?.texture ?? gl.createTexture();
    if (!texture) return null;
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (sharpen) gl.texParameteri(gl.TEXTURE_2D, sharpen.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.activeTexture(gl.TEXTURE0);
    return { texture, slices: count };
  };

  const pictures = new Map<string, Picture | null>();
  const load = (key: string, source: () => Promise<ImageBitmap | HTMLCanvasElement>, count: number): Picture | null => {
    if (!pictures.has(key)) {
      pictures.set(key, null);
      source()
        .then((picture) => {
          if (!isGone) {
            pictures.set(key, makePicture(picture, count));
            request();
          }
          if (picture instanceof ImageBitmap) picture.close();
        })
        // A picture that cannot load leaves its scene empty; nothing else depends on it.
        .catch(() => undefined);
    }
    return pictures.get(key) ?? null;
  };

  let live: Picture | null = null;
  let liveStamp = "";
  /** The tool's own canvas, copied again only after the tool has redrawn it (it stamps data-face). */
  const livePicture = (): Picture | null => {
    const tool = document.querySelector<HTMLCanvasElement>("canvas[data-face]");
    const stamp = tool?.dataset.face ?? "";
    if (stamp !== liveStamp) {
      liveStamp = stamp;
      const count = Number.parseInt(stamp, 10);
      const before = live?.slices;
      try {
        live = tool && count >= 2 ? makePicture(tool, piecesFor(count), live ?? undefined) : null;
      } catch {
        // An entry picture from another site locks the canvas against copying.
        live = null;
      }
      if (live?.slices !== before) isStale = true;
    }
    return live;
  };

  const fallbackFace = root.dataset.filmFace ?? "home";
  const pictureOf = (face: Face): Picture | null => {
    if (face === "live") return livePicture() ?? pictureOf(fallbackFace);
    if (face === "logo") return load("logo", () => drawLogo(logoSrc), 0);
    return load(face, () => decodePicture(largeFaceSrc(face)), piecesFor(faceSlices(face)));
  };
  const atlas = (src: string) => load(src, () => decodePicture(src), 0);

  // ------------------------------------------------------------------------------------ view

  let isStale = true;
  /** Index into SHARPNESS. Starts one step down: the first scroll must be smooth on any device. */
  let ease = 1;
  let mayRise = true;
  const view: View = {
    width: 1,
    height: 1,
    aspect: 1,
    liveSlices: 7,
    isDark: false,
    isTouch: window.matchMedia("(pointer: coarse)").matches,
    place: (cx, cy, radius) => {
      const depth = (FOCAL * view.height) / (2 * Math.max(1, radius));
      return {
        x: (((cx / view.width) * 2 - 1) * view.aspect * depth) / FOCAL,
        y: ((1 - (cy / view.height) * 2) * depth) / FOCAL,
        z: -depth,
      };
    },
  };
  let film: Film = { actors: [], extras: [] };

  const resize = () => {
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    view.aspect = view.width / Math.max(1, view.height);
    const cap = view.isTouch ? 1.75 : 1.5;
    const density =
      Math.min(window.devicePixelRatio || 1, cap, Math.sqrt(MAX_PIXELS / Math.max(1, view.width * view.height))) *
      SHARPNESS[ease];
    const [w, h] = [Math.round(view.width * density), Math.round(view.height * density)];
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
  };

  // --------------------------------------------------------------------------------- drawing

  const bindPicture = (picture: Picture) => {
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.activeTexture(gl.TEXTURE0);
  };

  const drawMesh = (mesh: Drawable) => {
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  };

  /** Sets up the main program for one object. */
  const begin = (place: Place, size: number, cell: readonly [number, number, number, number], solid: number, fog: number, isShadowed: boolean) => {
    gl.useProgram(program);
    gl.uniform2f(uniforms.lens, FOCAL / view.aspect, FOCAL);
    gl.uniform4f(uniforms.place, place.x, place.y, place.z, size);
    gl.uniform4f(uniforms.cell, cell[0], cell[1], cell[2], cell[3]);
    gl.uniform1f(uniforms.solid, solid);
    gl.uniform1f(uniforms.shadowed, isShadowed ? 1 : 0);
    const shade = view.isDark ? FOG_DARK : FOG_LIGHT;
    gl.uniform4f(uniforms.fog, shade[0], shade[1], shade[2], fog);
    gl.uniform4f(uniforms.paint, 0, 0, 0, 0);
  };

  /** A shadow falls a little below the wheel; on dark pages the wheel lights up what is behind it. */
  const drawHalo = (picture: Picture, body: Mat4, place: Place, size: number, amount: number, isGlow: boolean) => {
    gl.useProgram(haloProgram);
    bindPicture(picture);
    gl.disable(gl.DEPTH_TEST);
    gl.uniform2f(haloUniforms.lens, FOCAL / view.aspect, FOCAL);
    gl.uniformMatrix4fv(haloUniforms.body, false, isGlow ? body : multiply(translation(0.05, -0.1, 0), body));
    gl.uniform4f(haloUniforms.place, place.x, place.y, place.z, size);
    gl.uniform1f(haloUniforms.glow, isGlow ? 1 : 0);
    gl.uniform1f(haloUniforms.amount, amount);
    gl.uniform3f(haloUniforms.shade, 0.28, 0.16, 0.02);
    gl.bindVertexArray(emptyArray);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
  };

  /** How much of the fill each slice takes; the rest is the wait before its turn. */
  const SLICE_SHARE = 0.34;

  type DrawPart = (mesh: Drawable, body: Mat4, face: FaceSpot, blank: number) => void;
  /** Draw the whole wheel once; called for the shadow pass and again for the visible pass. */
  const drawWheel = (pose: Pose, ry: number, count: number, winner: number, bars: readonly number[] | undefined, draw: DrawPart) => {
    const base = multiply(rotationX(pose.rx), rotationY(ry));
    const disc = multiply(base, rotationZ(pose.spin));
    const step = (Math.PI * 2) / count;
    /** A spot in the middle of slice i, near its outer edge: that slice's plain color. */
    const colorOf = (i: number): FaceSpot => {
      const a = -(i + 0.5) * step;
      return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, 2];
    };
    const mesh = sliceFor(count);

    for (let i = 0; i < count; i++) {
      const start = (1 - SLICE_SHARE) * (i / Math.max(1, count - 1));
      const t = clamp((pose.fill - start) / SLICE_SHARE);
      const rise = pose.blank > 0 ? Math.sin(ramp(t, 0, 1) * Math.PI) * pose.blank : 0;
      // The first name is on the wheel from the start, so the wheel is never empty.
      const blank = i === 0 ? 0 : pose.blank * (1 - ramp(t, 0.12, 0.5));
      const lift = i === winner ? pose.lift : 0;
      const outward = pose.apart + rise * 0.06 + lift * 0.2;
      const mid = 0.58;
      // The mesh points up; on the canvas, slice 0 starts at the right and they run clockwise.
      const turn = -(i + 0.5) * step - Math.PI / 2;
      let body = multiply(multiply(disc, rotationZ(turn)), translation(0, outward + mid, rise * 0.45 + lift * 0.42));
      if (rise > 0 || lift > 0) body = multiply(body, rotationX(rise * -0.2 - lift * 0.12));
      draw(mesh, multiply(body, translation(0, -mid, 0)), [Math.cos(turn), Math.sin(turn), 0, 0], blank);
      const share = bars?.[i];
      if (share && pose.bars > 0.004) {
        const grown = ramp(pose.bars, i * 0.06, i * 0.06 + 0.55);
        const width = Math.min(0.24, 2.4 / count);
        const bar = multiply(multiply(disc, rotationZ(turn)), translation(0, 0.68 + pose.apart, SLICE_DEPTH / 2 - 0.02));
        draw(parts.block, multiply(bar, scaling(width, width, Math.max(0.001, 0.95 * share * grown))), colorOf(i), 0);
      }
    }

    draw(parts.hub, disc, UPRIGHT, 0);

    if (pose.pointer > 0.01) {
      // On the right, tip over the wheel's edge, in the color of the slice it points at: like the tool.
      const passed = (((pose.spin / step) % count) + count) % count;
      const flick = pose.lift > 0 ? 0 : Math.sin((passed % 1) * Math.PI) * 0.16 * clamp(pose.pointer);
      const back = (1 - pose.pointer) * 0.7 + pose.lift * 0.3;
      draw(
        parts.pointer,
        chain(
          base,
          translation(0.95 + back, 0, 0.17),
          rotationZ(-Math.PI / 2),
          translation(0, 0.2, 0),
          rotationZ(flick),
          translation(0, -0.2, 0),
          scaling(1.15 * clamp(pose.pointer * 1.6)),
        ),
        colorOf(Math.floor(passed) % count),
        0,
      );
    }

    if (pose.confetti > 0.001 && pose.confetti < 0.999) {
      const t = pose.confetti;
      for (let i = 0; i < CONFETTI; i++) {
        const angle = noise(i, 7) * Math.PI * 2;
        const speed = 0.6 + noise(i, 8) * 1.7;
        // Starts as a loose ring, so the burst never hides the winning name.
        const out = 0.42 + 0.58 * (1 - (1 - t) ** 2.4);
        draw(
          parts.chip,
          chain(
            translation(
              0.6 + Math.cos(angle) * speed * out,
              0.15 + Math.sin(angle) * speed * out * 0.9 - t * t * 1.4,
              0.5 + (noise(i, 9) - 0.2) * 1.8 * out,
            ),
            rotationX(t * 14 * (noise(i, 10) - 0.5) + i),
            rotationY(t * 16 * (noise(i, 11) - 0.5) + i * 2),
            scaling(1.3 * clamp((1 - t) * 5) * clamp(t * 12)),
          ),
          colorOf(i % count),
          0,
        );
      }
    }
  };

  const drawShadowPart: DrawPart = (mesh, body) => {
    gl.uniformMatrix4fv(shadowBody, false, body);
    drawMesh(mesh);
  };
  const drawVisiblePart: DrawPart = (mesh, body, face, blank) => {
    const empty = view.isDark ? BLANK_DARK : BLANK_LIGHT;
    gl.uniform4f(uniforms.paint, empty[0], empty[1], empty[2], blank);
    gl.uniformMatrix4fv(uniforms.body, false, body);
    gl.uniform4f(uniforms.face, face[0], face[1], face[2], face[3]);
    drawMesh(mesh);
  };

  /** Nothing of it can be on screen. `reach` is its radius with everything that sticks out. */
  const isOutside = (place: Place, reach: number): boolean => {
    const depth = -place.z;
    if (depth < -reach) return true;
    const near = Math.max(depth, 0.01) + reach;
    return (Math.abs(place.x) - reach) * (FOCAL / view.aspect) > near || (Math.abs(place.y) - reach) * FOCAL > near;
  };

  const painter: Painter = {
    view,
    look: { x: 0, y: 0 },
    picture: pictureOf,
    atlas,
    crop: (band) => {
      if (!band) {
        gl.disable(gl.SCISSOR_TEST);
        return;
      }
      const scale = canvas.height / view.height;
      const [top, bottom] = band.map((edge) => Math.round(Math.min(view.height, Math.max(0, edge)) * scale));
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, canvas.height - bottom, canvas.width, Math.max(0, bottom - top));
    },
    disc: ({ picture, cell = WHOLE_PICTURE, body, place, size, fog = 0, solid = 1, halo = 0 }) => {
      if (solid <= 0.01 || isOutside(place, size * 1.1)) return;
      if (halo > 0) drawHalo(picture, body, place, size, halo * solid, view.isDark);
      begin(place, size, cell, solid, fog, false);
      bindPicture(picture);
      gl.uniformMatrix4fv(uniforms.body, false, body);
      gl.uniform4f(uniforms.face, 1, 0, 0, 0);
      drawMesh(parts.disc);
    },
    solid: (mesh, body, place, size, color, alpha) => {
      if (alpha <= 0.01) return;
      begin(place, size, WHOLE_PICTURE, alpha, 0, false);
      gl.uniform4f(uniforms.paint, color[0], color[1], color[2], 1);
      gl.uniformMatrix4fv(uniforms.body, false, body);
      gl.uniform4f(uniforms.face, 0, 0, 0, 2);
      drawMesh(parts[mesh]);
    },
    rays: (cx, cy, turn, alpha) => {
      if (alpha <= 0.01) return;
      gl.useProgram(raysProgram);
      gl.disable(gl.DEPTH_TEST);
      gl.uniform4f(rayUniforms.centre, (cx / view.width) * 2 - 1, 1 - (cy / view.height) * 2, view.aspect, turn);
      const [r, g, b] = view.isDark ? [0.13, 0.17, 0.33] : [1, 0.735, 0.1];
      gl.uniform4f(rayUniforms.color, r, g, b, alpha);
      gl.bindVertexArray(emptyArray);
      gl.drawArrays(gl.TRIANGLES, 0, 36);
      gl.enable(gl.DEPTH_TEST);
    },
  };

  const pose: Pose = { ...REST };
  /** Returns true when the actor was drawn. */
  const drawActor = (actor: Actor, y: number): boolean => {
    sampleTrack(actor.track, y, pose);
    const reach = 1.35 + pose.apart + pose.bars * 0.6 + (pose.confetti > 0 && pose.confetti < 1 ? 1.6 : 0);
    // Turning with the mouse, less when it fills the screen.
    const give = clamp(-pose.z / 4);
    pose.rx += painter.look.y * 0.12 * give;
    pose.ry += painter.look.x * 0.18 * give;
    const turns = Math.round(pose.ry / Math.PI);
    const face = actor.faces[clamp(turns, 0, actor.faces.length - 1)];
    // The next face loads early, so it is there when the wheel turns over.
    const next = actor.faces[turns + 1];
    if (next) pictureOf(next);
    if (pose.solid <= 0.01 || isOutside(pose, reach)) return false;
    const picture = pictureOf(face);
    if (!picture) return false;
    const ry = pose.ry - turns * Math.PI;
    const tilt = multiply(multiply(rotationX(pose.rx), rotationY(ry)), rotationZ(pose.spin));

    if (picture.slices === 0) {
      painter.disc({ picture, body: tilt, place: pose, size: 1, solid: pose.solid, halo: 0.42 });
      return true;
    }

    let winner = 0;
    for (const w of actor.winners ?? []) if (y >= w.from) winner = w.index;
    const isParted = pose.lift > 0.01 || pose.apart > 0.01 || pose.bars > 0.01 || pose.pointer > 0.05 || (pose.blank > 0 && pose.fill < 1);
    if (isParted) {
      const isCropped = gl.isEnabled(gl.SCISSOR_TEST);
      gl.disable(gl.SCISSOR_TEST);
      gl.disable(gl.BLEND);
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
      gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(shadowProgram);
      drawWheel(pose, ry, picture.slices, winner, actor.bars, drawShadowPart);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.enable(gl.BLEND);
      if (isCropped) gl.enable(gl.SCISSOR_TEST);
    }
    drawHalo(picture, tilt, pose, 1, 0.4 * pose.solid * (1 - pose.blank * (1 - pose.fill) * 0.6), view.isDark);
    begin(pose, 1, WHOLE_PICTURE, pose.solid, 0, isParted);
    bindPicture(picture);
    drawWheel(pose, ry, picture.slices, winner, actor.bars, drawVisiblePart);
    return true;
  };

  // ------------------------------------------------------------------------------------- loop

  const mouse = { x: 0, y: 0 };
  let eased = Number.NaN;
  let frame = 0;
  let last = 0;
  let isShown = false;

  let watched = 0;
  let slow = 0;
  let hopeless = 0;
  let calm = 0;
  /** Returns false when the film gave up and handed the page back to the flat pictures. */
  const keepPace = (elapsed: number): boolean => {
    calm = elapsed > SLOW_FRAME_MS ? 0 : calm + 1;
    watched += 1;
    if (elapsed > SLOW_FRAME_MS) slow += 1;
    if (elapsed > HOPELESS_FRAME_MS) hopeless += 1;
    if (watched < WATCHED_FRAMES) return true;
    const isStruggling = slow > WATCHED_FRAMES * 0.5;
    const isHopeless = hopeless > WATCHED_FRAMES * 0.6;
    watched = 0;
    slow = 0;
    hopeless = 0;
    if (!isStruggling) return true;
    mayRise = false;
    if (ease < SHARPNESS.length - 1) {
      ease += 1;
      resize();
      return true;
    }
    if (!isHopeless) return true;
    isTooSlow = true;
    canvas.style.visibility = "hidden";
    onVisible(false);
    destroy();
    return false;
  };

  const measure = () => {
    isStale = false;
    view.isDark = document.documentElement.classList.contains("dark");
    view.liveSlices = pictureOf("live")?.slices ?? 7;
    film = compose(root, view);
  };

  const tick = (now: number) => {
    frame = 0;
    // Only frames that follow straight on from another drawn frame say anything about speed.
    if (last && isShown && now - last < 1000 && !keepPace(now - last)) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    livePicture();
    if (isStale) measure();
    resetMatrices();

    const scroll = window.scrollY;
    if (Number.isNaN(eased) || Math.abs(scroll - eased) > view.height * 2.5) eased = scroll;
    eased = mix(eased, scroll, 1 - Math.exp(-dt * FOLLOW));
    if (Math.abs(eased - scroll) < 0.3) eased = scroll;
    const lookFollow = 1 - Math.exp(-dt * 6);
    painter.look.x = mix(painter.look.x, mouse.x, lookFollow);
    painter.look.y = mix(painter.look.y, mouse.y, lookFollow);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let drew = false;
    let isMoving = false;
    for (const extra of film.extras) {
      if (eased < extra.from || eased > extra.to) continue;
      if (extra.draw(eased, painter, now)) isMoving = true;
      drew = true;
    }
    for (const actor of film.actors) {
      // Page heights, so the edge follows the page itself and not the eased camera.
      if (actor.band) painter.crop([actor.band[0] - scroll, actor.band[1] - scroll]);
      if (drawActor(actor, eased)) drew = true;
      if (actor.band) painter.crop(null);
    }

    if (drew !== isShown) {
      isShown = drew;
      canvas.style.visibility = drew ? "visible" : "hidden";
    }

    const isLooking = Math.abs(painter.look.x - mouse.x) + Math.abs(painter.look.y - mouse.y) > 0.006;
    if (eased !== scroll || (drew && (isMoving || isLooking))) {
      request();
      return;
    }
    last = 0;
    // At rest is the moment to redraw sharper, if the last stretch left time to spare.
    if (mayRise && calm > CALM_FRAMES && ease > 0) {
      mayRise = false;
      ease -= 1;
      resize();
      request();
    }
  };
  const request = () => {
    if (!frame && !isGone) frame = requestAnimationFrame(tick);
  };

  const onLayout = () => {
    resize();
    isStale = true;
    request();
  };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !isShown) return;
    mouse.x = (e.clientX / view.width) * 2 - 1;
    mouse.y = (e.clientY / view.height) * 2 - 1;
    request();
  };
  const onLost = (e: Event) => {
    e.preventDefault();
    onVisible(false);
    destroy();
  };
  const destroy = () => {
    isGone = true;
    cancelAnimationFrame(frame);
    layout.disconnect();
    theme.disconnect();
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", onLayout);
    window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    // Browsers allow only a few live 3D contexts; hand this one back when the page changes.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  // Content above can change height (entries added, FAQ opened) without a scroll event.
  const layout = new ResizeObserver(onLayout);
  layout.observe(root);
  const theme = new MutationObserver(onLayout);
  theme.observe(document.documentElement, { attributeFilter: ["class"] });
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", onLayout);
  window.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  // The flat pictures step aside once the first wheel can really be drawn.
  const first = async () => {
    measure();
    for (let tries = 0; tries < 200 && !isGone; tries++) {
      const face = film.actors[0]?.faces[0];
      if (!face || pictureOf(face)) break;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    if (isGone) return;
    onVisible(true);
    request();
  };
  void first();
  return { destroy };
};

/** The cell of a wheel in one of the all-wheels pictures. */
export const atlasCell = (index: number, columns: number, rows: number) => {
  const margin = (GALLERY_CROP - 1) / 2;
  return [
    ((index % columns) - margin) / columns,
    (Math.floor(index / columns) - margin) / rows,
    GALLERY_CROP / columns,
    GALLERY_CROP / rows,
  ] as const;
};

export { DEG };
