import { hasThumb, smallFaceSrc } from "@/data/wheelFaces";
import { cn } from "@/lib/utils";

/**
 * The small picture shown beside a link to that wheel. Renders nothing for tools without one.
 * The alt text is for image search and site checkers; screen readers skip the picture, since the
 * link beside it already says the name.
 */
export const WheelThumb = ({ slug, name, className }: { slug: string; name: string; className?: string }) =>
  hasThumb(slug) ? (
    <img
      src={smallFaceSrc(slug)}
      alt={`${name} preview`}
      aria-hidden="true"
      width={144}
      height={144}
      loading="lazy"
      decoding="async"
      draggable={false}
      className={cn("dz-thumb shrink-0 select-none", className)}
    />
  ) : null;
