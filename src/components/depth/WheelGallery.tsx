import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { GalleryHover } from "@/components/depth/wheel3d/scene";

type WheelGalleryProps = {
  /** The name shown over a wheel, by slug. */
  labels: Record<string, string>;
};

/** Same names as in wheel3d/scene, which is only downloaded later. */
const HOVER_EVENT = "wheelhover";
const OPEN_EVENT = "wheelopen";

/**
 * Every specialty wheel of the site, rolling past on a 3D drum as the page scrolls. It needs a
 * WheelSceneCanvas around it; until that draws (or without 3D) it is one flat picture of the wheels.
 * A shortcut for mouse and touch only: the plain list of links beside it carries the same wheels.
 */
export const WheelGallery = ({ labels }: WheelGalleryProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<GalleryHover | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const onHover = (e: Event) => setHover((e as CustomEvent<GalleryHover | null>).detail);
    const onOpen = (e: Event) => navigate(`/${(e as CustomEvent<string>).detail}`);
    element.addEventListener(HOVER_EVENT, onHover);
    element.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      element.removeEventListener(HOVER_EVENT, onHover);
      element.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [navigate]);

  return (
    <div ref={ref} aria-hidden="true" data-wheel-gallery="" className="dz-gallery">
      <picture>
        <source media="(max-width: 767px)" srcSet="/wheels/all-sm.webp" width={2200} height={600} />
        <img
          src="/wheels/all.webp"
          alt=""
          width={3740}
          height={1020}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="dz-gallery__flat"
        />
      </picture>
      {hover ? (
        <Link
          to={`/${hover.slug}`}
          tabIndex={-1}
          draggable={false}
          className="dz-gallery__link"
          style={{ left: hover.x, top: hover.y, width: hover.r * 2, height: hover.r * 2 }}
        >
          <span className="dz-gallery__label">{labels[hover.slug] ?? hover.slug}</span>
        </Link>
      ) : null}
    </div>
  );
};
