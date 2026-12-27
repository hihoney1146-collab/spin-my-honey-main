import { faceSlices, GALLERY_COLUMNS, GALLERY_CROP, GALLERY_ROWS, GALLERY_WHEELS, largeFaceSrc } from "@/data/wheelFaces";
import { drumRadius, GALLERY_RADIUS, galleryWheel } from "./gallery";
import { chipMesh, discMesh, hubMesh, pointerMesh, sliceMesh, type Mesh } from "./geometry";
import {
  chain,
  clamp,
  mix,
  multiply,
  ramp,
  rotationX,
  rotationY,
  rotationZ,
  scaling,
  translation,
  type Mat4,
} from "./math";
import { flipFace, sliceFill, stagePose, travelPose, type Pose, type StageName } from "./poses";
import { FRAGMENT, HALO_FRAGMENT, HALO_VERTEX, SHADOW_FRAGMENT, SHADOW_VERTEX, VERTEX } from "./shaders";

/**
 * The site's own wheels in 3D: one fixed, click-through canvas that draws a lit wheel into every
 * [data-wheel-stage] box on the page. The faces are never invented here. They are copied from the spin
 * tool's canvas on the same page (so a visitor's own entries show up too), or from pictures of the
 * site's other wheels. Decorative only; the tool itself is untouched.
 *
 * It draws a frame only when something moved, stops when no box is on screen, and never writes to
 * the layout, so scrolling stays native.
 */

type Drawable = { vao: WebGLVertexArrayObject; count: number };
type Box = { x: number; y: number; r: number };
type Stage = { name: StageName; element: HTMLElement; faces: string[]; isLive: boolean };
type Picture = { texture: WebGLTexture; slices: number };
/** cos and sin of a part's turn on the wheel, or a fixed point of the picture (last value 2). */
type FaceSpot = readonly [number, number, number, number];

/** What the page is told about the wheel under the mouse in the gallery, in pixels inside its box. */
export type GalleryHover = { slug: string; x: number; y: number; r: number };
/** Sent on the gallery element: the wheel under the mouse (or null), and a wheel that was tapped. */
export const GALLERY_HOVER_EVENT = "wheelhover";
export const GALLERY_OPEN_EVENT = "wheelopen";

type Hit = { index: number; x: number; y: number; r: number; z: number };
type Gallery = {
  element: HTMLElement;
  picture: Picture | null;
  /** The image being turned into a texture, so it happens once. */
  pending: HTMLImageElement | null;
  hits: Hit[];
  /** How far each wheel has come forward under the mouse, 0 to 1. */
  pop: number[];
  mouse: { x: number; y: number } | null;
  told: string;
};

const WHOLE_PICTURE = [0, 0, 1, 1] as const;
/** What an empty slice looks like, in linear light, for dark and light pages. */
const BLANK_DARK = [0.052, 0.066, 0.13] as const;
const BLANK_LIGHT = [0.93, 0.74, 0.36] as const;

const SHADOW_SIZE = 1024;
const MAX_PIXELS = 2_000_000;
const CONFETTI = 64;
const MAX_PIECES = 48;

/** How many pieces to cut a wheel into: one per slice, or equal groups of slices on crowded wheels. */
const piecesFor = (slices: number): number => {
  if (slices <= MAX_PIECES) return slices;
  for (let group = 2; group <= slices / 6; group++) {
    if (slices % group === 0 && slices / group <= MAX_PIECES) return slices / group;
  }
  return MAX_PIECES / 2;
};

/** Repeatable randomness, so scrolling back and forth replays the same motion. */
const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/**
 * The picture at `src`, decoded away from the main thread. Handing an <img> to the graphics card instead
 * would decode it on the spot, in the middle of a scroll.
 */
const decodePicture = async (src: string): Promise<ImageBitmap> => {
  const response = await fetch(src);
  if (!response.ok) throw new Error(`no picture: ${response.status}`);
  return createImageBitmap(await response.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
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
const lightMatrix = (): Mat4 => {
  const forward = [-0.42, 0.72, 0.78].map((v) => v / Math.hypot(0.42, 0.72, 0.78));
  const right = [forward[2], 0, -forward[0]].map((v) => v / Math.hypot(forward[2], forward[0]));
  const up = [
    forward[1] * right[2] - forward[2] * right[1],
    forward[2] * right[0] - forward[0] * right[2],
    forward[0] * right[1] - forward[1] * right[0],
  ];
  const s = 1 / 1.75;
  const d = -1 / 3.2;
  return new Float32Array([
    right[0] * s, up[0] * s, forward[0] * d, 0,
    right[1] * s, up[1] * s, forward[1] * d, 0,
    right[2] * s, up[2] * s, forward[2] * d, 0,
    0, 0, 0, 1,
  ]);
};

/** Chrome can hand out a 3D context that the processor draws, far too slowly to scroll with. */
const isSoftwareDrawn = (gl: WebGL2RenderingContext): boolean => {
  const info = gl.getExtension("WEBGL_debug_renderer_info");
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
  return /swiftshader|llvmpipe|softpipe|basic render|software/i.test(name);
};

/** Frames slower than this, most of the time, drop the picture one step in sharpness, so scrolling stays smooth. */
const SLOW_FRAME_MS = 27;
/** Still this slow at the lowest step: the device is better off with the flat pictures. */
const HOPELESS_FRAME_MS = 45;
const WATCHED_FRAMES = 12;
/** Share of the full pixel density at each step. */
const SHARPNESS = [1, 0.72, 0.5] as const;
/** Set once a device proved too slow, so later pages in the same visit keep the flat pictures. */
let isTooSlow = false;

export type WheelScene = { destroy: () => void };

/** Returns null when the device cannot draw it well; the flat pictures then simply stay. */
export const createWheelScene = async (
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  onVisible: (visible: boolean) => void,
): Promise<WheelScene | null> => {
  if (isTooSlow) return null;
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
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
  await finishPrograms(gl, [program, shadowProgram, haloProgram]);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    model: at("uModel"),
    light: at("uLight"),
    place: at("uPlace"),
    face: at("uFace"),
    gloss: at("uGloss"),
    cell: at("uCell"),
    blank: at("uBlank"),
    blankColor: at("uBlankColor"),
    solid: at("uSolid"),
    shadowed: at("uShadowed"),
  };
  const haloAt = (name: string) => gl.getUniformLocation(haloProgram, name);
  const haloUniforms = { model: haloAt("uModel"), place: haloAt("uPlace"), glow: haloAt("uGlow"), amount: haloAt("uAmount") };
  const haloQuad = gl.createVertexArray();
  const shadowUniforms = {
    model: gl.getUniformLocation(shadowProgram, "uModel"),
    light: gl.getUniformLocation(shadowProgram, "uLight"),
  };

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
  };
  const slices = new Map<number, Drawable>();
  const sliceFor = (count: number) => {
    const known = slices.get(count);
    if (known) return known;
    const made = upload(gl, sliceMesh(count));
    slices.set(count, made);
    return made;
  };
  const light = lightMatrix();

  const sharpen = gl.getExtension("EXT_texture_filter_anisotropic");
  let isGone = false;

  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.useProgram(program);
  gl.uniform1i(at("uShadowMap"), 0);
  gl.uniform1i(at("uPicture"), 1);
  gl.useProgram(haloProgram);
  gl.uniform1i(haloAt("uPicture"), 1);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const makePicture = (source: TexImageSource, slices: number, reuse?: Picture): Picture | null => {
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
    return { texture, slices };
  };

  const pictures = new Map<string, Picture | null>();
  const pictureOf = (face: string): Picture | null => {
    if (!pictures.has(face)) {
      pictures.set(face, null);
      decodePicture(largeFaceSrc(face))
        .then((source) => {
          if (!isGone) {
            pictures.set(face, makePicture(source, piecesFor(faceSlices(face))));
            request();
          }
          source.close();
        })
        // A picture that cannot load leaves its stage flat.
        .catch(() => undefined);
    }
    return pictures.get(face) ?? null;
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
      const isUsable = tool !== null && count >= 2;
      try {
        live = isUsable ? makePicture(tool, piecesFor(count), live ?? undefined) : null;
      } catch {
        // An entry picture from another site locks the canvas against copying.
        live = null;
      }
    }
    return live;
  };

  /** Draw the whole wheel once; called for the shadow pass and again for the visible pass. */
  const drawWheel = (
    pose: Pose,
    count: number,
    draw: (mesh: Drawable, model: Mat4, face: FaceSpot, gloss: number, blank: number) => void,
  ) => {
    const body = chain(rotationX(pose.rx), rotationY(pose.ry));
    const disc = multiply(body, rotationZ(pose.spin));
    const step = (Math.PI * 2) / count;
    /** The first name on the wheel: it is there from the start, and it wins the how-to spin. */
    const winner = 0;
    /** A spot in the middle of slice i, near its outer edge: that slice's plain color. */
    const colorOf = (i: number): FaceSpot => {
      const a = -(i + 0.5) * step;
      return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, 2];
    };

    for (let i = 0; i < count; i++) {
      const { rise, blank } = sliceFill(pose, i, count);
      const lift = i === winner ? pose.lift : 0;
      const outward = pose.apart + rise * 0.035 + lift * 0.2;
      const mid = 0.58;
      // The mesh points up; on the canvas, slice 0 starts at the right and they run clockwise.
      const turn = -(i + 0.5) * step - Math.PI / 2;
      const model = chain(
        disc,
        rotationZ(turn),
        translation(0, outward + mid, rise * 0.24 + lift * 0.42),
        rotationX(rise * -0.14 - lift * 0.12),
        translation(0, -mid, 0),
      );
      draw(sliceFor(count), model, [Math.cos(turn), Math.sin(turn), 0, 0], 1, blank);
    }

    if (pose.hub > 0.01) draw(parts.hub, multiply(disc, scaling(pose.hub)), [1, 0, 0, 0], 1, 0);

    if (pose.pointer > 0.01) {
      // On the right, tip over the wheel's edge, in the color of the slice it points at: like the tool.
      const passed = (((pose.spin / step) % count) + count) % count;
      const flick = pose.lift > 0 ? 0 : Math.sin((passed % 1) * Math.PI) * 0.14 * clamp(pose.pointer);
      const back = (1 - pose.pointer) * 0.7 + pose.lift * 0.3;
      draw(
        parts.pointer,
        chain(
          body,
          translation(0.95 + back, 0, 0.17),
          rotationZ(-Math.PI / 2),
          translation(0, 0.2, 0),
          rotationZ(flick),
          translation(0, -0.2, 0),
          scaling(1.05 * clamp(pose.pointer * 1.6)),
        ),
        colorOf(Math.floor(passed) % count),
        1,
        0,
      );
    }

    if (pose.confetti > 0 && pose.confetti < 1) {
      const t = pose.confetti;
      for (let i = 0; i < CONFETTI; i++) {
        const angle = noise(i, 7) * Math.PI * 2;
        const speed = 0.6 + noise(i, 8) * 1.4;
        // Starts as a loose ring, so the burst never hides the winning name.
        const out = 0.42 + 0.58 * (1 - (1 - t) ** 2.4);
        const model = chain(
          translation(
            0.6 + Math.cos(angle) * speed * out,
            0.15 + Math.sin(angle) * speed * out * 0.9 - t * t * 1.4,
            0.5 + (noise(i, 9) - 0.2) * 1.3 * out,
          ),
          rotationX(t * 14 * (noise(i, 10) - 0.5) + i),
          rotationY(t * 16 * (noise(i, 11) - 0.5) + i * 2),
          scaling(1.15 * clamp((1 - t) * 5) * clamp(t * 12)),
        );
        draw(parts.chip, model, colorOf(i % count), 0.5, 0);
      }
    }
  };

  const isDark = () => document.documentElement.classList.contains("dark");

  /** The wheel's own light on what is behind it. `glow` 0 makes it a shadow instead. */
  const drawHalo = (box: Box, pose: Pose, picture: Picture, glow: number, amount: number) => {
    gl.useProgram(haloProgram);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    // A shadow falls a little below the wheel; light spreads evenly.
    const drop = translation(0.05 * (1 - glow), -0.09 * (1 - glow), 0);
    gl.uniformMatrix4fv(haloUniforms.model, false, chain(drop, rotationX(pose.rx), rotationY(pose.ry), rotationZ(pose.spin)));
    gl.uniform4f(haloUniforms.place, ...placeOf(box));
    gl.uniform1f(haloUniforms.glow, glow);
    gl.uniform1f(haloUniforms.amount, amount);
    gl.bindVertexArray(haloQuad);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
  };

  /** Puts a box's centre and radius into clip space, for the vertex stages. */
  const placeOf = (box: Box) =>
    [(box.r * 2) / width, (box.r * 2) / height, (box.x / width) * 2 - 1, 1 - (box.y / height) * 2] as const;

  const render = (box: Box, pose: Pose, picture: Picture, hasGlow: boolean) => {
    const count = picture.slices;
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowTarget);
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shadowProgram);
    gl.uniformMatrix4fv(shadowUniforms.light, false, light);
    drawWheel(pose, count, (mesh, model) => {
      gl.uniformMatrix4fv(shadowUniforms.model, false, model);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    });

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    drawHalo(box, pose, picture, hasGlow ? 1 : 0, (hasGlow ? 0.42 : 0.34) * (1 - pose.blank * (1 - pose.fill) * 0.6));
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(uniforms.light, false, light);
    gl.uniform4f(uniforms.place, ...placeOf(box));
    gl.uniform4f(uniforms.cell, ...WHOLE_PICTURE);
    gl.uniform3fv(uniforms.blankColor, isDark() ? BLANK_DARK : BLANK_LIGHT);
    gl.uniform1f(uniforms.solid, 1);
    gl.uniform1f(uniforms.shadowed, 1);
    drawWheel(pose, count, (mesh, model, face, gloss, blank) => {
      gl.uniform1f(uniforms.blank, blank);
      gl.uniformMatrix4fv(uniforms.model, false, model);
      gl.uniform4f(uniforms.face, face[0], face[1], face[2], face[3]);
      gl.uniform1f(uniforms.gloss, gloss);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    });
  };

  /** Turns the gallery's flat picture into a texture once it has loaded, off the main thread if possible. */
  const loadGallery = (gallery: Gallery) => {
    const img = gallery.element.querySelector("img");
    if (!img || gallery.pending === img) return;
    gallery.pending = img;
    const convert = async () => {
      const source = await decodePicture(img.currentSrc || img.src).catch(() => null);
      if (!source) return;
      if (!isGone) {
        gallery.picture = makePicture(source, 1);
        request();
      }
      source.close();
    };
    if (img.complete && img.naturalWidth > 0) void convert();
    else {
      // It is lazy; near enough to be drawn is near enough to fetch.
      img.loading = "eager";
      img.addEventListener("load", () => void convert(), { once: true });
    }
  };

  /** Draws every wheel of the site on one drum. Returns true while a wheel is still easing in or out. */
  const renderGallery = (gallery: Gallery, picture: Picture, rect: DOMRect, through: number, follow: number): boolean => {
    const gap = rect.height / (GALLERY_ROWS + 0.12);
    const box: Box = { x: rect.left + rect.width / 2 + eased.lookX * gap * -0.12, y: rect.top - top + rect.height / 2, r: gap };
    const radius = drumRadius(rect.width, gap);
    const size = [1 / GALLERY_COLUMNS, 1 / GALLERY_ROWS] as const;
    const margin = (GALLERY_CROP - 1) / 2;
    const mouse = gallery.mouse;
    // Last frame's positions are close enough to tell which wheel the mouse is on.
    const hit = mouse
      ? gallery.hits.filter((h) => Math.hypot(h.x - mouse.x, h.y - mouse.y) < h.r).sort((a, b) => b.z - a.z)[0]
      : undefined;
    let isEasing = false;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform4f(uniforms.place, ...placeOf(box));
    gl.uniform4f(uniforms.face, 1, 0, 0, 0);
    gl.uniform1f(uniforms.gloss, 1);
    gl.uniform1f(uniforms.blank, 0);
    gl.uniform1f(uniforms.shadowed, 0);
    gl.enable(gl.BLEND);
    gl.bindVertexArray(parts.disc.vao);

    gallery.hits = [];
    for (let i = 0; i < GALLERY_WHEELS.length; i++) {
      const target = hit?.index === i ? 1 : 0;
      const pop = Math.abs(gallery.pop[i] - target) < 0.004 ? target : mix(gallery.pop[i], target, follow);
      gallery.pop[i] = pop;
      if (pop !== target) isEasing = true;
      const wheel = galleryWheel(i, through, radius);
      if (wheel.solid <= 0) continue;
      const z = wheel.z + pop * 0.32;
      const grown = GALLERY_RADIUS * (1 + pop * 0.08);
      const model = chain(
        translation(wheel.x, wheel.y, z),
        rotationY(wheel.turn * (1 - pop) + eased.lookX * 0.16),
        rotationX(eased.lookY * 0.12),
        rotationZ(wheel.roll),
        scaling(grown),
      );
      const [column, row] = [i % GALLERY_COLUMNS, Math.floor(i / GALLERY_COLUMNS)];
      gl.uniform4f(uniforms.cell, (column - margin) * size[0], (row - margin) * size[1], size[0] * GALLERY_CROP, size[1] * GALLERY_CROP);
      gl.uniform1f(uniforms.solid, wheel.solid);
      gl.uniformMatrix4fv(uniforms.model, false, model);
      gl.drawElements(gl.TRIANGLES, parts.disc.count, gl.UNSIGNED_SHORT, 0);
      if (wheel.solid > 0.5) {
        const w = 1 - z / 5;
        gallery.hits.push({
          index: i,
          x: box.x - rect.left + (wheel.x * gap) / w,
          y: rect.height / 2 - (wheel.y * gap) / w,
          r: (grown * gap) / w,
          z,
        });
      }
    }
    gl.disable(gl.BLEND);

    const now = hit && gallery.hits.find((h) => h.index === hit.index);
    const told = now ? `${now.index} ${now.x.toFixed(0)} ${now.y.toFixed(0)} ${now.r.toFixed(0)}` : "";
    if (told !== gallery.told) {
      gallery.told = told;
      const detail: GalleryHover | null = now ? { slug: GALLERY_WHEELS[now.index], x: now.x, y: now.y, r: now.r } : null;
      gallery.element.dispatchEvent(new CustomEvent(GALLERY_HOVER_EVENT, { detail }));
    }
    return isEasing;
  };

  const galleries: Gallery[] = Array.from(root.querySelectorAll<HTMLElement>("[data-wheel-gallery]"), (element) => ({
    element,
    picture: null,
    pending: null,
    hits: [],
    pop: GALLERY_WHEELS.map(() => 0),
    mouse: null,
    told: "",
  }));

  const stages: Stage[] = Array.from(root.querySelectorAll<HTMLElement>("[data-wheel-stage]"), (element) => ({
    name: element.dataset.wheelStage as StageName,
    element,
    faces: (element.dataset.wheelFaces ?? "home").split(","),
    isLive: element.dataset.wheelSource === "live",
  }));
  const steps = Array.from(root.querySelectorAll<HTMLElement>("[data-wheel-step]"));

  let width = 0;
  let height = 0;
  let top = 0;
  /** Index into SHARPNESS; goes up after a run of slow frames. */
  let ease = 0;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    top = canvas.offsetTop;
    const cap = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
    const density =
      Math.min(window.devicePixelRatio || 1, cap, Math.sqrt(MAX_PIXELS / Math.max(1, width * height))) * SHARPNESS[ease];
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
  };

  const boxOf = (element: HTMLElement): (Box & { through: number; visible: boolean }) | null => {
    const rect = element.getBoundingClientRect();
    if (rect.width === 0) return null;
    const y = rect.top - top;
    return {
      x: rect.left + rect.width / 2,
      y: y + rect.height / 2,
      r: (rect.width / 2) * 0.9,
      through: clamp((height - y) / (height + rect.height)),
      visible: y > -rect.height * 1.4 && y < height + rect.height * 0.4,
    };
  };

  /** 0, 1, 2 as each how-to step crosses the reading line; fractions in between. */
  const readStep = (): number => {
    if (steps.length === 0) return 0;
    const line = top + height * 0.55;
    const centres = steps.map((el) => {
      const rect = el.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });
    for (let i = 0; i < centres.length - 1; i++) {
      if (line < centres[i + 1]) return i + (line - centres[i]) / (centres[i + 1] - centres[i]);
    }
    const last = centres.length - 1;
    return last + (line - centres[last]) / Math.max(1, centres[last] - centres[last - 1]);
  };

  // Eased copies of the inputs, so wheel-notch scrolling and mouse moves feel weighted.
  const eased = { step: Number.NaN, lookX: 0, lookY: 0, scroll: Number.NaN };
  const look = { x: 0, y: 0 };
  let frame = 0;
  let last = 0;
  let shown = false;

  let watched = 0;
  let slow = 0;
  let hopeless = 0;
  /** Returns false when the scene gave up and handed the page back to the flat pictures. */
  const keepPace = (elapsed: number): boolean => {
    watched += 1;
    if (elapsed > SLOW_FRAME_MS) slow += 1;
    if (elapsed > HOPELESS_FRAME_MS) hopeless += 1;
    if (watched < WATCHED_FRAMES) return true;
    const isStruggling = slow > WATCHED_FRAMES * 0.6;
    const isHopeless = hopeless > WATCHED_FRAMES * 0.6;
    watched = 0;
    slow = 0;
    hopeless = 0;
    if (!isStruggling) return true;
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

  const tick = (now: number) => {
    frame = 0;
    // Only frames that follow straight on from another drawn frame say anything about speed.
    if (last && shown && now - last < 1000 && !keepPace(now - last)) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    const follow = 1 - Math.exp(-dt * 11);

    const step = readStep();
    const scroll = window.scrollY;
    if (Number.isNaN(eased.step) || Math.abs(scroll - eased.scroll) > height * 2) {
      eased.step = step;
      eased.scroll = scroll;
    }
    eased.step = mix(eased.step, step, follow);
    eased.scroll = mix(eased.scroll, scroll, follow);
    eased.lookX = mix(eased.lookX, look.x, follow * 0.5);
    eased.lookY = mix(eased.lookY, look.y, follow * 0.5);
    const lag = (scroll - eased.scroll) / Math.max(1, height);

    const boxes = stages.map((stage) => ({ stage, box: boxOf(stage.element) }));
    const intro = boxes.find((b) => b.stage.name === "intro")?.box;
    const story = boxes.find((b) => b.stage.name === "story")?.box;
    const travel = ramp(eased.step, -1.35, -0.4);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    let drew = false;
    const pictureFor = (stage: Stage, face = stage.faces[0]): Picture | null =>
      (stage.isLive ? livePicture() : null) ?? pictureOf(face);
    const isGlowing = isDark();
    const paint = (box: Box, pose: Pose, picture: Picture, hasGlow = isGlowing) => {
      render(box, { ...pose, rx: pose.rx + eased.lookY * 0.14, ry: pose.ry + eased.lookX * 0.2 }, picture, hasGlow);
      drew = true;
    };

    for (const { stage, box } of boxes) {
      if (!box?.visible) continue;
      const through = clamp(box.through - lag * 0.5);
      if (stage.name === "flip") {
        const flip = flipFace(through, stage.faces.length);
        const picture = pictureOf(stage.faces[flip.index]);
        // Fetch the next picture early, so it is there when the coin turns.
        const next = stage.faces[flip.index + 1];
        if (next) pictureOf(next);
        if (picture) paint(box, { ...stagePose("flip", through, 0, picture.slices), ry: flip.ry }, picture);
        continue;
      }
      const picture = pictureFor(stage);
      if (!picture) continue;
      if (stage.name === "intro" && story) {
        // Intro and how-to share one wheel, which flies from the first box to the second.
        if (travel >= 1) continue;
        paint(
          {
            x: mix(box.x, story.x, travel),
            y: mix(box.y, Math.min(story.y, height * 0.95), travel),
            r: mix(box.r, story.r, travel),
          },
          travelPose(through, eased.step, travel, picture.slices),
          picture,
        );
      } else if (stage.name === "story") {
        if (travel < 1 && intro?.visible) continue;
        paint(box, stagePose("story", through, eased.step, picture.slices), picture);
      } else {
        // "equal" sits on a band of color in both themes, so it always throws a shadow.
        paint(box, stagePose(stage.name, through, eased.step, picture.slices), picture, isGlowing && stage.name !== "equal");
      }
    }

    let isEasing = false;
    for (const gallery of galleries) {
      const rect = gallery.element.getBoundingClientRect();
      const y = rect.top - top;
      if (rect.width === 0 || y > height * 2 || y < -rect.height) continue;
      loadGallery(gallery);
      if (!gallery.picture || y > height) continue;
      const through = clamp((height - y) / (height + rect.height) - lag * 0.5);
      if (renderGallery(gallery, gallery.picture, rect, through, follow)) isEasing = true;
      gallery.element.toggleAttribute("data-drawn", true);
      drew = true;
    }

    if (drew !== shown) {
      shown = drew;
      canvas.style.visibility = drew ? "visible" : "hidden";
    }
    if (drew) onVisible(true);

    const settling =
      isEasing ||
      Math.abs(eased.step - step) > 0.0008 ||
      Math.abs(eased.scroll - scroll) > 0.4 ||
      Math.abs(eased.lookX - look.x) + Math.abs(eased.lookY - look.y) > 0.004;
    if (settling && drew) request();
    else last = 0;
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const onResize = () => {
    resize();
    request();
  };
  const onPointer = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !shown) return;
    look.x = (e.clientX / width) * 2 - 1;
    look.y = (e.clientY / height) * 2 - 1;
    request();
  };
  const mouseIn = (gallery: Gallery, e: MouseEvent) => {
    const rect = gallery.element.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };
  const listening = new AbortController();
  for (const gallery of galleries) {
    const on = { signal: listening.signal };
    gallery.element.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      gallery.mouse = mouseIn(gallery, e);
      request();
    }, on);
    gallery.element.addEventListener("pointerleave", () => {
      gallery.mouse = null;
      request();
    }, on);
    // With a mouse, the page lays a real link over the wheel; this is for taps.
    gallery.element.addEventListener("click", (e) => {
      if (e.target instanceof Element && e.target.closest("a")) return;
      const spot = mouseIn(gallery, e);
      const tapped = gallery.hits.filter((h) => Math.hypot(h.x - spot.x, h.y - spot.y) < h.r).sort((a, b) => b.z - a.z)[0];
      if (tapped) gallery.element.dispatchEvent(new CustomEvent(GALLERY_OPEN_EVENT, { detail: GALLERY_WHEELS[tapped.index] }));
    }, on);
  }
  const onLost = (e: Event) => {
    e.preventDefault();
    onVisible(false);
    destroy();
  };
  const destroy = () => {
    isGone = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    themeObserver.disconnect();
    listening.abort();
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    // Browsers allow only a few live 3D contexts; hand this one back when the page changes.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };

  // Content above can change height (entries added, FAQ opened) without a scroll event.
  const observer = new ResizeObserver(request);
  observer.observe(root);
  const themeObserver = new MutationObserver(request);
  themeObserver.observe(document.documentElement, { attributeFilter: ["class"] });
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  request();
  return { destroy };
};

