import { Link } from "react-router-dom";
import { sliceVars, staggerVars } from "@/components/depth/depthVars";
import { getWheelsGroupedByCategory } from "@/lib/wheelPages";
import { hasDedicatedWheelMode } from "@/data/wheelIndexPolicy";

/**
 * Homepage wheel directory: indexed specialty wheels grouped by category.
 */
export function WheelDirectory() {
  const groups = getWheelsGroupedByCategory({ indexableOnly: true });
  const allItems = groups.flatMap((g) => g.items);
  const total = allItems.length;
  const withMode = allItems.filter((w) => hasDedicatedWheelMode(w.slug)).length;

  return (
    <section
      id="browse-indexed-wheels"
      aria-labelledby="wheel-directory-heading"
      className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 md:py-24 bg-muted/20 border-t border-border/60 overflow-clip"
    >
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 md:mb-10 text-center lg:text-left max-w-3xl lg:max-w-none mx-auto lg:mx-0">
          <h2
            id="wheel-directory-heading"
            className="dz-display text-2xl sm:text-3xl md:text-5xl font-bold text-foreground"
          >
            Indexed specialty wheels
          </h2>
          <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
            Explore {total} indexed specialty spin wheels, organized by category.{" "}
            {withMode === total
              ? "Each one adds its own controls, such as filters, weights or calculators."
              : `${withMode} of them add their own controls, such as filters, weights or calculators. The rest start from a ready-made list you can edit.`}
          </p>
        </header>

        <div className="dz-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6 lg:gap-7">
          {groups.map(({ category, items }, groupIndex) => (
            <div
              key={category}
              style={staggerVars(groupIndex % 4)}
              className="dz-plate dz-lift flex flex-col h-full p-5 sm:p-6"
            >
              <h3 className="flex items-center gap-3 text-base sm:text-lg font-semibold text-foreground mb-4 pb-3 border-b border-border/60 leading-snug">
                <span aria-hidden="true" className="dz-tile w-3 h-3 rounded-full shrink-0" style={sliceVars(groupIndex)} />
                {category}
              </h3>
              <nav className="flex-1 min-h-0" aria-label={`${category} spin wheels`}>
                <ul className="flex flex-col gap-2 sm:gap-2.5">
                  {items.map((w) => {
                    const label = (w.keywordPrimary || w.h1 || w.slug).trim();
                    return (
                      <li key={w.slug}>
                        <Link
                          to={`/${w.slug}`}
                          className="inline-block text-sm leading-snug text-foreground/85 no-underline decoration-2 underline-offset-[3px] rounded-sm transition-colors duration-200 hover:text-blue-600 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:text-blue-400"
                        >
                          {label}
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
