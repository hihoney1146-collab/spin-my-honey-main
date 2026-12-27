import { hasThumb, smallFaceSrc } from "@/data/wheelFaces";
import { cn } from "@/lib/utils";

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
