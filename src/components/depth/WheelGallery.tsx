import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { tunnelHits, type TunnelHit } from "@/components/depth/film/hits";

type WheelGalleryProps = {
  /** The name shown over a wheel, by slug. */
  labels: Record<string, string>;
};

/**
 * The window through which the reader flies past every specialty wheel. The film draws them; until it runs
 * (or without 3D) this is one flat picture of the wheels. A shortcut for mouse and touch only: the plain
 * list of links below it carries the same wheels.
 */
export const WheelGallery = ({ labels }: WheelGalleryProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<TunnelHit | null>(null);
  const navigate = useNavigate();

  /** The canvas is pinned to the screen, so a wheel's place on it is a place on the screen. */
  const hitAt = (e: { clientX: number; clientY: number }) => tunnelHits.find((h) => Math.hypot(h.x - e.clientX, h.y - e.clientY) < h.r);

  useEffect(() => {
    if (!hover) return;
    const clear = () => setHover(null);
    window.addEventListener("scroll", clear, { passive: true, once: true });
    return () => window.removeEventListener("scroll", clear);
  }, [hover]);

  const onMove = (e: ReactPointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const hit = hitAt(e);
    const box = ref.current?.getBoundingClientRect();
    if (!hit || !box) {
      if (hover) setHover(null);
      return;
    }
    if (hover?.slug !== hit.slug) setHover({ ...hit, x: hit.x - box.left, y: hit.y - box.top });
  };

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="fx-tunnel__view"
      onPointerMove={onMove}
      onPointerLeave={() => setHover(null)}
      onClick={(e) => {
        // With a mouse there is a real link over the wheel; this is for taps.
        if (e.target instanceof Element && e.target.closest("a")) return;
        const hit = hitAt(e);
        if (hit) navigate(`/${hit.slug}`);
      }}
    >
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
          className="fx-tunnel__flat"
        />
      </picture>
      {hover ? (
        <Link
          to={`/${hover.slug}`}
          tabIndex={-1}
          draggable={false}
          className="fx-tunnel__link"
          style={{ left: hover.x, top: hover.y, width: hover.r * 2, height: hover.r * 2 }}
        >
          <span>{labels[hover.slug] ?? hover.slug}</span>
        </Link>
      ) : null}
    </div>
  );
};
