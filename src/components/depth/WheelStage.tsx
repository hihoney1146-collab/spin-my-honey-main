import { useEffect, useRef, useState, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { WheelFace } from "@/components/depth/WheelFace";
import type { StageName } from "@/components/depth/wheel3d/poses";

type WheelStageProps = {
  name: StageName;
  /** Which of the site's wheels to show. "flip" turns through all of them; the others use the first. */
  faces?: readonly [string, ...string[]];
  /** Show the spin tool's own wheel from this page, with the visitor's entries. */
  live?: boolean;
  className?: string;
};

/**
 * A square on the page that holds a 3D copy of one of the site's wheels. It shows a flat picture of the
 * same wheel until the 3D scene has drawn, and keeps it where 3D is unavailable or motion is reduced.
 */
export const WheelStage = ({ name, faces = ["home"], live = false, className }: WheelStageProps) => (
  <div
    aria-hidden="true"
    data-wheel-stage={name}
    data-wheel-faces={faces.join(",")}
    data-wheel-source={live ? "live" : undefined}
    className={cn("dz-stage relative aspect-square", className)}
  >
    <WheelFace face={faces[0]} className="dz-stage__flat" />
  </div>
);

const WAKE_EVENTS = ["scroll", "pointermove", "touchstart", "keydown"] as const;

/**
 * The canvas behind every WheelStage inside `rootRef`. The 3D code downloads only after the visitor's
 * first scroll, touch or mouse move, so it costs nothing while the page and the spin tool load.
 */
export const WheelSceneCanvas = ({ rootRef }: { rootRef: RefObject<HTMLElement> }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    // Zero width: this scene is hidden at the current screen size, so never download it.
    if (!canvas || !root || canvas.clientWidth === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let isActive = true;
    let destroy: (() => void) | undefined;
    const sleep = () => WAKE_EVENTS.forEach((name) => window.removeEventListener(name, wake));
    const wake = () => {
      sleep();
      import("@/components/depth/wheel3d/scene")
        .then(({ createWheelScene }) => (isActive ? createWheelScene(canvas, root, setIsLive) : null))
        .then((scene) => {
          if (isActive) destroy = scene?.destroy;
          else scene?.destroy();
        })
        // Decoration only: if it cannot load or compile, the flat pictures stay in place.
        .catch(() => setIsLive(false));
    };
    WAKE_EVENTS.forEach((name) => window.addEventListener(name, wake, { passive: true }));
    if (window.scrollY > 0) wake();

    return () => {
      isActive = false;
      sleep();
      destroy?.();
    };
  }, [rootRef]);

  useEffect(() => {
    rootRef.current?.toggleAttribute("data-wheel-live", isLive);
  }, [isLive, rootRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className="dz-scene" />;
};

/** Two of the site's wheels, whole, on either side of a centered page heading when there is room for them. */
export const HeadingWheels = ({ faces }: { faces: readonly [string, string] }) => {
  const rootRef = useRef<HTMLDivElement>(null);
  return (
    <div ref={rootRef} className="hidden min-[1180px]:block absolute inset-y-0 left-[calc(50%-50vw)] w-screen pointer-events-none">
      <WheelSceneCanvas rootRef={rootRef} />
      <WheelStage name="tilt" faces={[faces[0]]} className="!absolute w-[min(19vw,20rem)] top-0 left-[max(1.5vw,calc(50%-46rem))]" />
      <WheelStage name="tilt" faces={[faces[1]]} className="!absolute w-[min(19vw,20rem)] top-6 right-[max(1.5vw,calc(50%-46rem))]" />
    </div>
  );
};
