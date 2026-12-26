import { faceSlices, largeFaceSrc } from "@/data/wheelFaces";
import { chipMesh, hubMesh, pointerMesh, sliceMesh, type Mesh } from "./geometry";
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
import { flipFace, stagePose, travelPose, type Pose, type StageName } from "./poses";
import { FRAGMENT, SHADOW_FRAGMENT, SHADOW_VERTEX, VERTEX } from "./shaders";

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

const SHADOW_SIZE = 1024;
const MAX_PIXELS = 2_600_000;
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

/** Repeatable scatter, so scrolling back and forth replays the same motion. */
const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

const compile = (gl: WebGL2RenderingContext, vertex: string, fragment: string): WebGLProgram => {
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
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "link failed");
  }
  return program;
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

/** Orthographic view from the key light, wide enough for loose slices. */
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

/** A frame slower than this, most of the time, means the device is struggling. */
const SLOW_FRAME_MS = 42;
const WATCHED_FRAMES = 12;
/** Set once a device proved too slow, so later pages in the same visit keep the flat pictures. */
let isTooSlow = false;

export type WheelScene = { destroy: () => void };

/** Returns null when the device cannot draw it well; the flat pictures then simply stay. */
export const createWheelScene = (
  canvas: HTMLCanvasElement,
  root: HTMLElement,
  onVisible: (visible: boolean) => void,
): WheelScene | null => {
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

  const program = compile(gl, VERTEX, FRAGMENT);
  const shadowProgram = compile(gl, SHADOW_VERTEX, SHADOW_FRAGMENT);
  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = { model: at("uModel"), light: at("uLight"), place: at("uPlace"), face: at("uFace"), gloss: at("uGloss") };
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
      const img = new Image();
      img.onload = () => {
        if (isGone) return;
        pictures.set(face, makePicture(img, piecesFor(faceSlices(face))));
        request();
      };
      img.src = largeFaceSrc(face);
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
    draw: (mesh: Drawable, model: Mat4, face: FaceSpot, gloss: number) => void,
  ) => {
    const body = chain(rotationX(pose.rx), rotationY(pose.ry));
    const disc = multiply(body, rotationZ(pose.spin));
    const step = (Math.PI * 2) / count;
    /** The first name on the wheel: it wins the how-to spin, and stays in view while the others fly. */
    const winner = 0;
    /** A spot in the middle of slice i, near its outer edge: that slice's plain color. */
    const colorOf = (i: number): FaceSpot => {
      const a = -(i + 0.5) * step;
      return [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0, 2];
    };

    for (let i = 0; i < count; i++) {
      const loose = clamp(pose.scatter * 1.7 - noise(i, 1) * 0.7);
      const flown = loose * loose * (i === winner ? 0.3 : 1);
      const lift = i === winner ? pose.lift : 0;
      const outward = pose.apart + flown * (0.6 + noise(i, 2) * 0.75) + lift * 0.1;
      const mid = 0.58;
      // The mesh points up; on the canvas, slice 0 starts at the right and they run clockwise.
      const turn = -(i + 0.5) * step - Math.PI / 2;
      const model = chain(
        disc,
        rotationZ(turn),
        translation((noise(i, 3) - 0.5) * 1.0 * flown, outward + mid, flown * (noise(i, 4) * 2.1 - 1.0) + lift * 0.6),
        rotationX(flown * (noise(i, 5) - 0.5) * 5 - lift * 0.2),
        rotationY(flown * (noise(i, 6) - 0.5) * 4),
        translation(0, -mid, 0),
      );
      draw(sliceFor(count), model, [Math.cos(turn), Math.sin(turn), 0, 0], 1);
    }

    if (pose.hub > 0.01) draw(parts.hub, multiply(disc, scaling(pose.hub)), [1, 0, 0, 0], 1);

    if (pose.pointer > 0.01) {
      // On the right, tip over the wheel's edge, in the color of the slice it points at: like the tool.
      const passed = (((pose.spin / step) % count) + count) % count;
      const flick = pose.lift > 0 ? 0 : Math.sin((passed % 1) * Math.PI) * 0.14 * clamp(pose.pointer);
      const back = (1 - pose.pointer) * 0.7 + pose.lift * 0.2;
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
        draw(parts.chip, model, colorOf(i % count), 0.5);
      }
    }
  };

  const render = (box: Box, pose: Pose, picture: Picture) => {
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
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, picture.texture);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniformMatrix4fv(uniforms.light, false, light);
    gl.uniform4f(uniforms.place, (box.r * 2) / width, (box.r * 2) / height, (box.x / width) * 2 - 1, 1 - (box.y / height) * 2);
    drawWheel(pose, count, (mesh, model, face, gloss) => {
      gl.uniformMatrix4fv(uniforms.model, false, model);
      gl.uniform4f(uniforms.face, face[0], face[1], face[2], face[3]);
      gl.uniform1f(uniforms.gloss, gloss);
      gl.bindVertexArray(mesh.vao);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    });
  };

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
  /** Fewer pixels, after a first run of slow frames. */
  let isEased = false;
  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    top = canvas.offsetTop;
    const cap = window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
    const density = isEased
      ? 0.8
      : Math.min(window.devicePixelRatio || 1, cap, Math.sqrt(MAX_PIXELS / Math.max(1, width * height)));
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
  /** Returns false when the scene gave up and handed the page back to the flat pictures. */
  const keepPace = (elapsed: number): boolean => {
    watched += 1;
    if (elapsed > SLOW_FRAME_MS) slow += 1;
    if (watched < WATCHED_FRAMES) return true;
    const isStruggling = slow > WATCHED_FRAMES * 0.6;
    watched = 0;
    slow = 0;
    if (!isStruggling) return true;
    if (!isEased) {
      isEased = true;
      resize();
      return true;
    }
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
    // On small screens loose slices stay closer together, clear of the text.
    const reach = width < 1024 ? 0.45 : 1;
    const paint = (box: Box, pose: Pose, picture: Picture) => {
      render(box, { ...pose, scatter: pose.scatter * reach, rx: pose.rx + eased.lookY * 0.14, ry: pose.ry + eased.lookX * 0.2 }, picture);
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
        paint(box, stagePose(stage.name, through, eased.step, picture.slices), picture);
      }
    }

    if (drew !== shown) {
      shown = drew;
      canvas.style.visibility = drew ? "visible" : "hidden";
    }
    if (drew) onVisible(true);

    const settling =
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
  const onLost = (e: Event) => {
    e.preventDefault();
    onVisible(false);
    destroy();
  };
  const destroy = () => {
    isGone = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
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
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);

  resize();
  request();
  return { destroy };
};

