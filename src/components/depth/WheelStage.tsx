import { useEffect, useRef, useState, type RefObject } from "react";

const WAKE_EVENTS = ["scroll", "pointermove", "touchstart", "keydown"] as const;

/**
 * The canvas behind the WheelGallery inside `rootRef`. The 3D code downloads only after the visitor's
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
