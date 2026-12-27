import { useEffect, useState } from "react";
import { WheelThumb } from "@/components/depth/WheelFace";

const TOOL = "[data-scene=tool]";

/** A small wheel in the corner that brings the reader back to the tool. It turns as the page scrolls. */
export const BackToWheel = ({ slug = "random-name-picker-wheel" }: { slug?: string }) => {
  const [isAway, setIsAway] = useState(false);

  useEffect(() => {
    const tool = document.querySelector(TOOL);
    if (!tool) return;
    const watcher = new IntersectionObserver(([entry]) => setIsAway(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    watcher.observe(tool);
    return () => watcher.disconnect();
  }, []);

  return (
    <button
      type="button"
      className="fx-back"
      data-away={isAway || undefined}
      tabIndex={isAway ? 0 : -1}
      aria-hidden={!isAway}
      onClick={() => {
        const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        document.querySelector(TOOL)?.scrollIntoView({ behavior: isCalm ? "auto" : "smooth", block: "start" });
      }}
    >
      <WheelThumb slug={slug} className="fx-back__wheel" />
      <span>Back to the wheel</span>
    </button>
  );
};
