import type { CSSProperties } from "react";
import { hasThumb, largeFaceSrc, smallFaceSrc } from "@/data/wheelFaces";
import { cn } from "@/lib/utils";

type WheelFaceProps = {
  face: string;
  className?: string;
  style?: CSSProperties;
};

/** A large picture of one of the site's own wheels. Decorative: the live tool carries the content. */
export const WheelFace = ({ face, className, style }: WheelFaceProps) => (
  <img
    src={largeFaceSrc(face)}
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
