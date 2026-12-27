import type { CSSProperties } from "react";
import { hasThumb, largeFaceSrc, smallFaceSrc, WIDE_FACE_SRC } from "@/data/wheelFaces";
import { cn } from "@/lib/utils";

type WheelFaceProps = {
  face: string;
  /** The homepage wheel across the whole page; the browser then picks a picture sharp enough for the screen. */
  isWide?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** A large picture of one of the site's own wheels. Decorative: the live tool carries the content. */
export const WheelFace = ({ face, isWide = false, className, style }: WheelFaceProps) => (
  <img
    src={largeFaceSrc(face)}
    srcSet={isWide ? `${largeFaceSrc(face)} 1024w, ${WIDE_FACE_SRC} 1980w` : undefined}
    sizes={isWide ? "(min-width: 1140px) 1000px, 88vw" : undefined}
    alt=""
    aria-hidden="true"
    width={640}
    height={640}
    loading="lazy"
    decoding="async"
    draggable={false}
    className={cn("pointer-events-none select-none", className)}
    style={style}
  />
);

/** The small picture shown beside a link to that wheel. Renders nothing for tools without one. */
export const WheelThumb = ({ slug, className }: { slug: string; className?: string }) =>
  hasThumb(slug) ? (
    <img
      src={smallFaceSrc(slug)}
      alt=""
      aria-hidden="true"
      width={144}
      height={144}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("dz-thumb shrink-0 select-none", className)}
    />
  ) : null;
