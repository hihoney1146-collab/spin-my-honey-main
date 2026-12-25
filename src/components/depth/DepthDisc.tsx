import { cn } from "@/lib/utils";

type DepthDiscMotion = "separate" | "settle" | "none";

type DepthDiscProps = {
  /** "separate": layers pull apart as the parent .dz-timeline section scrolls. "settle": they come back together. */
  motion?: DepthDiscMotion;
  /** "tilted" shows the stack from the side; "flat" is a calmer, near top-down pose. */
  pose?: "tilted" | "flat";
  showChip?: boolean;
  className?: string;
};

const MOTION_CLASS: Record<DepthDiscMotion, string> = {
  separate: "dz-disc--separate",
  settle: "dz-disc--settle",
  none: "",
};

/**
 * Decorative 3D wheel made of stacked CSS layers (rim, slices, ring, hub, pointer, result chip).
 * Pure CSS: no canvas, no WebGL, no JavaScript. It is never the real tool and carries no content,
 * so it is hidden from assistive technology.
 */
export const DepthDisc = ({ motion = "none", pose = "tilted", showChip = true, className }: DepthDiscProps) => (
  <div className={cn("dz-disc-stage", className)} aria-hidden="true">
    <div className={cn("dz-disc", pose === "flat" && "dz-disc--flat", MOTION_CLASS[motion])}>
      <span className="dz-disc__shadow" />
      <span className="dz-disc__rim" />
      <span className="dz-disc__slices" />
      <span className="dz-disc__ring" />
      <span className="dz-disc__hub" />
      <span className="dz-disc__pointer" />
      {showChip ? <span className="dz-disc__chip" /> : null}
    </div>
  </div>
);
