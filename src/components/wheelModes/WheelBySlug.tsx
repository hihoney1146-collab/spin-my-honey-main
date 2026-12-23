import { Suspense } from "react";
import { SpinWheel } from "@/components/SpinWheel";
import { WHEEL_MODES } from "./wheelModeRegistry";

type WheelBySlugProps = {
  slug: string;
  presetOptionLabels?: string[];
  compactEmbed?: boolean;
};

export function WheelBySlug({
  slug,
  presetOptionLabels,
  compactEmbed = false,
}: WheelBySlugProps) {
  const entry = WHEEL_MODES[slug];
  if (entry) {
    const Mode = entry.component as React.ComponentType<{
      presetOptionLabels?: string[];
      compactEmbed?: boolean;
    }>;
    const props =
      entry.props === "none"
        ? {}
        : entry.props === "preset"
          ? { presetOptionLabels }
          : { presetOptionLabels, compactEmbed };
    // Preloaded before hydration on a direct visit, so this only waits after in-app
    // navigation; the min height keeps the page below from jumping while it loads.
    return (
      <Suspense fallback={<div className="min-h-[520px]" aria-busy="true" />}>
        <Mode {...props} />
      </Suspense>
    );
  }
  return (
    <SpinWheel
      key={slug}
      presetOptionLabels={presetOptionLabels}
      shareEnabled={!compactEmbed}
      streamerToggle={!compactEmbed}
      compactEmbed={compactEmbed}
    />
  );
}
