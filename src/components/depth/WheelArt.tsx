import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type WheelArtProps = {
  /** Number of equal slices to draw. */
  slices?: number;
  /** Draw every slice in this one color instead of the palette. */
  color?: string;
  /** Ink rim with pegs. Off for very small icons. */
  rim?: boolean;
  hub?: boolean;
  /** "view": turns as it scrolls past. "page": turns with the whole page. */
  turn?: "view" | "page" | "none";
  className?: string;
  faceClassName?: string;
  style?: CSSProperties;
};

const PALETTE = 8;

/** Equal conic slices, cycling the palette. Avoids the first and last slice sharing a color. */
const faceGradient = (slices: number): string => {
  const step = 360 / slices;
  const stops = Array.from({ length: slices }, (_, i) => {
    const isLast = i === slices - 1;
    const color = isLast && slices > 1 && i % PALETTE === 0 ? 3 : (i % PALETTE) + 1;
    return `hsl(var(--dz-s${color})) ${+(i * step).toFixed(3)}deg ${+((i + 1) * step).toFixed(3)}deg`;
  });
  return `conic-gradient(${stops.join(", ")})`;
};

/**
 * Decorative flat wheel drawn with CSS gradients: no canvas, no images, no JavaScript.
 * It is never the real tool and carries no content, so it is hidden from assistive technology.
 */
export const WheelArt = ({
  slices = 8,
  color,
  rim = true,
  hub = true,
  turn = "view",
  className,
  faceClassName,
  style,
}: WheelArtProps) => (
  <span aria-hidden="true" className={cn("dz-wheel", rim && "dz-wheel--rim", className)} style={style}>
    <span
      className={cn(
        "dz-wheel__face",
        turn === "view" && "dz-turn",
        turn === "page" && "dz-turn--page",
        faceClassName,
      )}
      style={{ "--face": color ?? faceGradient(slices) } as CSSProperties}
    />
    {hub ? <span className="dz-wheel__hub" /> : null}
  </span>
);
