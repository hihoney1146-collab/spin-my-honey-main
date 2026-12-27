import { useEffect, useRef, useState, type RefObject } from "react";
import logo from "@/assets/logo.svg";
import { cn } from "@/lib/utils";
import { WheelFace } from "@/components/depth/WheelFace";

type FilmStillProps = {
  /** The scene this box belongs to; see film/scenes.ts. */
  name: string;
  /** Which of the site's wheels stands here. With several, the 3D wheel turns through them. */
  faces?: readonly [string, ...string[]];
  className?: string;
};

/**
 * The box a wheel of the film fills on the page. It holds a flat picture of the same wheel, which shows
 * until the film runs, and stays where 3D is unavailable or motion is reduced.
 */
export const FilmStill = ({ name, faces = ["home"], className }: FilmStillProps) => (
  <div aria-hidden="true" data-still={name} data-faces={faces.join(",")} className={cn("fx-still", className)}>
    {faces[0] === "logo" ? (
      <img src={logo} alt="" width={640} height={640} loading="lazy" decoding="async" className="fx-still__flat" />
    ) : (
      <WheelFace face={faces[0]} className="fx-still__flat" />
    )}
  </div>
);

const WAKE_EVENTS = ["scroll", "pointermove", "touchstart", "keydown"] as const;
/** After the page has loaded and gone quiet, so the film never competes with the tool. */
const IDLE_MS = 1200;

/**
 * The canvas of the 3D film for everything inside `rootRef` (which names its film in data-film). The code
 * downloads once the page is idle, or at the visitor's first scroll, touch or mouse move.
 */
export const FilmCanvas = ({ rootRef }: { rootRef: RefObject<HTMLElement> }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    // Zero width: hidden at the current screen size, so never download it.
    if (!canvas || !root || canvas.clientWidth === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let isActive = true;
    let destroy: (() => void) | undefined;
    let timer = 0;
    const sleep = () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", settle);
      WAKE_EVENTS.forEach((name) => window.removeEventListener(name, wake));
    };
    const wake = () => {
      sleep();
      Promise.all([import("@/components/depth/film/stage"), import("@/components/depth/film/scenes")])
        .then(([{ createStage }, { composeFilm }]) =>
          isActive ? createStage(canvas, root, logo, composeFilm, (visible) => isActive && setIsLive(visible)) : null,
        )
        .then((film) => {
          if (isActive) destroy = film?.destroy;
          else film?.destroy();
        })
        // Decoration only: if it cannot load or compile, the flat pictures stay in place.
        .catch(() => setIsLive(false));
    };
    const settle = () => {
      timer = window.setTimeout(wake, IDLE_MS);
    };
    WAKE_EVENTS.forEach((name) => window.addEventListener(name, wake, { passive: true }));
    if (window.scrollY > 0) wake();
    else if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle);

    return () => {
      isActive = false;
      sleep();
      destroy?.();
    };
  }, [rootRef]);

  useEffect(() => {
    rootRef.current?.toggleAttribute("data-film-live", isLive);
  }, [isLive, rootRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="fx-canvas" />;
};

/** Two of the site's wheels, whole, on either side of a centered page heading when there is room for them. */
export const HeadingWheels = ({ faces }: { faces: readonly [string, string] }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={rootRef}
      data-film="heading"
      className="hidden min-[1180px]:block absolute inset-y-0 left-[calc(50%-50vw)] w-screen pointer-events-none"
    >
      <FilmCanvas rootRef={rootRef} />
      <FilmStill name="a" faces={[faces[0]]} className="!absolute w-[min(19vw,20rem)] top-0 left-[max(1.5vw,calc(50%-46rem))]" />
      <FilmStill name="b" faces={[faces[1]]} className="!absolute w-[min(19vw,20rem)] top-6 right-[max(1.5vw,calc(50%-46rem))]" />
    </div>
  );
};
