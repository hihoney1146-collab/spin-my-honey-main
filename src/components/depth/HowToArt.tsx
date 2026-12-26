import { Trophy } from "lucide-react";
import { WheelArt } from "@/components/depth/WheelArt";
import { sliceVars } from "@/components/depth/depthVars";

/** Bar widths for the "add your entries" picture, like names of different lengths. */
const ROWS = ["w-3/5", "w-4/5", "w-2/5", "w-3/4", "w-1/2"] as const;

/** Rays around the winner medal. */
const CONFETTI = [0, 1, 2, 3, 4, 5, 6, 7] as const;

const frame = "relative h-36 sm:h-60 md:h-auto overflow-clip";

/** One small picture per homepage step: a list, a wheel, a winner. Decorative, so hidden from assistive tech. */
export const HowToArt = ({ step }: { step: number }) => {
  if (step === 0) {
    return (
      <div aria-hidden="true" className={`${frame} flex items-start md:items-end justify-center px-6 md:px-10`}>
        <div className="w-full max-w-sm rounded-t-3xl bg-white px-6 pt-7 pb-2 rotate-[-3deg] translate-y-4 origin-bottom">
          {ROWS.map((width, i) => (
            <div key={width} className="flex items-center gap-4 border-b border-[hsl(var(--dz-ink)/0.12)] py-3.5 last:border-0">
              <span className="dz-tile h-6 w-6 shrink-0" style={sliceVars(i * 3)} />
              <span className={`h-3 rounded-full bg-[hsl(var(--dz-ink)/0.8)] ${width}`} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (step === 1) {
    return (
      <div aria-hidden="true" className={frame}>
        <span
          className="dz-pointer !bg-[hsl(var(--dz-ink))] left-1/2 -translate-x-1/2 top-4 md:top-8"
        />
        <WheelArt className="!absolute left-1/2 -translate-x-1/2 top-12 md:top-[4.5rem] w-[22rem] md:w-[24rem] lg:w-[29rem] [--dz-rim:var(--dz-ink)]" />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className={`${frame} grid place-items-center`}>
      <div className="relative grid place-items-center h-52 w-52 lg:h-64 lg:w-64 max-sm:scale-[0.6] max-sm:-translate-y-3">
        {CONFETTI.map((i) => (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 h-10 w-3 -ml-1.5 -mt-5 rounded-full bg-white"
            style={{
              transform: `rotate(${i * 45}deg) translateY(${i % 2 ? "-8.6rem" : "-7.6rem"})`,
            }}
          />
        ))}
        <span className="grid place-items-center h-44 w-44 lg:h-48 lg:w-48 rounded-full bg-[hsl(var(--dz-ink))]">
          <Trophy className="h-20 w-20 !text-[hsl(var(--dz-s3))]" strokeWidth={1.6} />
        </span>
      </div>
    </div>
  );
};
