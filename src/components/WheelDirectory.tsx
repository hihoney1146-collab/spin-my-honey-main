import { Link } from "react-router-dom";
import { WheelThumb } from "@/components/depth/WheelFace";
import { WheelGallery } from "@/components/depth/WheelGallery";
import { getWheelsGroupedByCategory, type WheelPageRecord } from "@/lib/wheelPages";
import { hasDedicatedWheelMode } from "@/data/wheelIndexPolicy";

const labelOf = (w: WheelPageRecord): string => (w.keywordPrimary || w.h1 || w.slug).trim();

/**
 * Homepage wheel directory: indexed specialty wheels grouped by category.
 */
export function WheelDirectory() {
  const groups = getWheelsGroupedByCategory({ indexableOnly: true });
  const allItems = groups.flatMap((g) => g.items);
  const total = allItems.length;
  const withMode = allItems.filter((w) => hasDedicatedWheelMode(w.slug)).length;

  const labels = Object.fromEntries(allItems.map((w) => [w.slug, labelOf(w)]));

  return (
    <section
      id="browse-indexed-wheels"
      aria-labelledby="wheel-directory-heading"
      className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20 overflow-clip"
    >
      <div className="max-w-6xl mx-auto">
        <header className="relative z-[3] max-w-3xl">
          <h2
            id="wheel-directory-heading"
            className="dz-display text-4xl sm:text-5xl md:text-6xl text-foreground"
          >
            Indexed specialty wheels
          </h2>
          <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">
            Explore {total} indexed specialty spin wheels, organized by category.{" "}
            {withMode === total
              ? "Each one adds its own controls, such as filters, weights or calculators."
              : `${withMode} of them add their own controls, such as filters, weights or calculators. The rest start from a ready-made list you can edit.`}
          </p>
        </header>
      </div>

      <WheelGallery labels={labels} />

      <div className="max-w-6xl mx-auto">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
          {groups.map(({ category, items }) => (
            <div
              key={category}
              className="dz-plate break-inside-avoid mb-4 p-6"
            >
              <h3 className="text-xl font-bold text-foreground mb-3 leading-tight">
                {category}
              </h3>
              <nav className="flex-1 min-h-0" aria-label={`${category} spin wheels`}>
                <ul className="flex flex-col">
                  {items.map((w) => {
                    return (
                      <li key={w.slug}>
                        <Link
                          to={`/${w.slug}`}
                          className="flex items-center gap-3 -mx-3 px-3 py-1.5 text-base leading-snug text-foreground/90 no-underline rounded-xl transition-colors duration-150 hover:bg-muted hover:text-foreground"
                        >
                          <WheelThumb slug={w.slug} name={labelOf(w)} className="w-9 h-9" />
                          {labelOf(w)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
