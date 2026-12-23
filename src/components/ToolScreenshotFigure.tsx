import { SCREENSHOT_CAPTURED_ON, type ToolScreenshot } from "@/lib/pageImages";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-22" -> "December 22, 2026" without Date parsing, so SSR and the browser always agree. */
const formatCaptureDate = (iso: string): string => {
  const [year, month, day] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
};

type ToolScreenshotFigureProps = {
  shot: ToolScreenshot;
  className?: string;
};

/** A real screenshot of the tool in use, with its caption and capture date. */
export const ToolScreenshotFigure = ({ shot, className = "" }: ToolScreenshotFigureProps) => {
  const capturedOn = shot.capturedOn ?? SCREENSHOT_CAPTURED_ON;
  return (
    <figure className={`mx-auto max-w-3xl ${className}`}>
      <div className="relative">
        <img
          src={shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          loading="lazy"
          decoding="async"
          className="h-auto w-full rounded-lg border border-border/60 bg-muted/20"
        />
        {/* The image shows real buttons, so say plainly that it is a picture, not the tool. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 rounded-md border border-border bg-background px-2 py-1 text-xs font-semibold uppercase tracking-wide text-foreground shadow-sm"
        >
          Screenshot
        </span>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground leading-relaxed">
        {shot.caption} Screenshot taken on{" "}
        <time dateTime={capturedOn}>{formatCaptureDate(capturedOn)}</time>.
      </figcaption>
    </figure>
  );
};
