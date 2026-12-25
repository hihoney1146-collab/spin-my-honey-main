import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { getAllWheelRecords } from "@/lib/wheelPages";
import { BLOG_INDEX_PATH } from "@/lib/siteInternalLinks";
import {
  hasDedicatedWheelMode,
  isNoindexWheelSlug,
  INDEXED_WHEEL_COUNT_PHASE_C,
  isWheelIndexableSlug,
} from "@/data/wheelIndexPolicy";
import { ArrowLeft } from "lucide-react";

const SITE_ORIGIN = "https://onlinespinwheel.fun";

function groupWheelsByCategory(
  wheels: ReturnType<typeof getAllWheelRecords>,
): { category: string; wheels: ReturnType<typeof getAllWheelRecords> }[] {
  const map = new Map<string, ReturnType<typeof getAllWheelRecords>>();
  for (const w of wheels) {
    const cat = w.category?.trim() || "Other";
    const list = map.get(cat) ?? [];
    list.push(w);
    map.set(cat, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, items]) => ({
      category,
      wheels: items.sort((x, y) => x.title.localeCompare(y.title)),
    }));
}

function WheelCategoryCards({
  groups,
  keyPrefix,
  dashed = false,
}: {
  groups: ReturnType<typeof groupWheelsByCategory>;
  keyPrefix: string;
  dashed?: boolean;
}) {
  return (
    <>
      {groups.map(({ category, wheels: categoryWheels }) => (
        <Card
          key={`${keyPrefix}-${category}`}
          className={`dz-rise dz-plate rounded-[1.5rem] p-5 md:p-7 ${dashed ? "border-dashed" : ""}`}
        >
          <h3 className="text-base md:text-lg font-semibold mb-3 text-foreground border-b border-border/60 pb-2">
            {category}
            <span className="text-sm font-normal text-muted-foreground ml-2">
              ({categoryWheels.length})
            </span>
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
            {categoryWheels.map((w) => (
              <li key={w.slug}>
                <Link
                  to={`/${w.slug}`}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-2 group py-1"
                >
                  <span className="group-hover:underline">{w.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}

const AllSpinWheelsPage = () => {
  const wheels = getAllWheelRecords();
  const indexed = wheels.filter((w) => isWheelIndexableSlug(w.slug));
  const withMode = indexed.filter((w) => hasDedicatedWheelMode(w.slug));
  const topicWheels = indexed.filter((w) => !hasDedicatedWheelMode(w.slug));
  const extras = wheels.filter((w) => isNoindexWheelSlug(w.slug));
  const groupedWithMode = groupWheelsByCategory(withMode);
  const groupedTopic = groupWheelsByCategory(topicWheels);
  const groupedExtras = groupWheelsByCategory(extras);
  const categories = groupWheelsByCategory(indexed).map((g) => g.category);

  return (
    <>
      <Helmet>
        <title>{`All ${INDEXED_WHEEL_COUNT_PHASE_C} Free Specialty Spin Wheels | Online Spin Wheel`}</title>
        <meta
          name="description"
          content={`Browse ${INDEXED_WHEEL_COUNT_PHASE_C} free specialty spin wheels: raffles, classrooms, weighted yes/no, dinner and movie filters, and more. Extra bookmark-only tools sit in a separate list.`}
        />
        <link rel="canonical" href={`${SITE_ORIGIN}/all-spin-wheels`} />
        <meta property="og:title" content={`All ${INDEXED_WHEEL_COUNT_PHASE_C} Free Specialty Spin Wheels | Online Spin Wheel`} />
        <meta
          property="og:description"
          content={`Browse ${INDEXED_WHEEL_COUNT_PHASE_C} indexed specialty wheels plus bookmark-only extras.`}
        />
        <meta property="og:url" content={`${SITE_ORIGIN}/all-spin-wheels`} />
        <meta property="og:image" content={`${SITE_ORIGIN}/og-image.png`} />
      </Helmet>

      <article className="container mx-auto px-4 py-8 md:py-12 max-w-5xl">
        <nav className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </nav>

        <div className="dz-horizon pb-12 md:pb-16">
        <h1 className="dz-display text-3xl sm:text-4xl md:text-6xl font-bold mb-5 text-gray-900 dark:text-white">
          All specialty spin wheels
        </h1>
        <p className="text-lg text-muted-foreground mb-6 max-w-3xl">
          Browse {indexed.length} indexed specialty wheels.{" "}
          {topicWheels.length === 0 ? (
            <>
              Each one adds its own controls to the spinner, such as filters,
              weights, a birth-date helper or winner proof links.
            </>
          ) : (
            <>
              {withMode.length} of them add their own controls to the spinner, such
              as filters, weights, a birth-date helper or winner proof links. The
              other {topicWheels.length} are topic wheels: the standard spinner
              loaded with a ready-made list for that topic, which you can edit
              before you spin.
            </>
          )}{" "}
          Extra bookmark-only tools sit in a separate list below and are not in
          search. Prefer a blank slate? Use the{" "}
          <Link to="/" className="text-primary underline underline-offset-2">
            homepage spinner
          </Link>
          .
        </p>
        </div>

        <Card className="dz-rise rounded-[1.5rem] p-5 md:p-7 mb-10 border-primary/25 bg-primary/5">
          <h2 className="text-lg font-bold mb-3">Popular tools</h2>
          <p className="text-sm text-muted-foreground mb-4">
            High-intent tools for raffles and prize draws, classrooms, and
            name-picker comparisons:
          </p>
          <ul className="grid sm:grid-cols-2 gap-2 text-sm">
            <li>
              <Link to="/raffle-wheel" className="text-primary font-medium hover:underline">
                Raffle &amp; prize wheel, tickets, labels, proof links
              </Link>
            </li>
            <li>
              <Link to="/classroom-spinner" className="text-primary font-medium hover:underline">
                Classroom spinner, teacher hub
              </Link>
            </li>
            <li>
              <Link to="/random-name-picker-wheel" className="text-primary font-medium hover:underline">
                Random name picker
              </Link>
            </li>
            <li>
              <Link to="/wheel-of-names-alternative" className="text-primary font-medium hover:underline">
                Wheel of Names alternative
              </Link>
            </li>
          </ul>
        </Card>

        <div className="prose prose-neutral dark:prose-invert max-w-none mb-8 space-y-4 text-muted-foreground">
          <p>
            Not sure where to start? Use the{" "}
            <Link to="/" className="text-primary hover:underline font-medium">
              main spin wheel
            </Link>{" "}
            for a blank slate, or jump to a specialty wheel when you already know the
            format: classroom name picker, weighted yes/no, raffle tickets, dinner
            filters, or team splits.
          </p>
          <p>
            Specialty wheels are grouped by category below.
            {categories.length > 0 ? (
              <>
                {" "}
                Indexed tools currently cover{" "}
                {categories.slice(0, 5).join(", ")}
                {categories.length > 5 ? ", and more" : ""}.
              </>
            ) : null}{" "}
            Each wheel runs in your browser; your list stays on your device unless you
            choose to share results yourself.
          </p>
          <p>
            For deeper guides, fair giveaways, classroom pickers, Secret Santa, and
            meeting icebreakers, see our{" "}
            <Link to={BLOG_INDEX_PATH} className="text-primary hover:underline font-medium">
              blog
            </Link>
            . If you embed a wheel on another site, use our{" "}
            <Link to="/embed" className="text-primary hover:underline font-medium">
              embed widget
            </Link>{" "}
            (widget pages are not indexed as main content).
          </p>
          <h2 className="text-xl font-semibold text-foreground mt-6 mb-2">
            How to choose the right wheel
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Names or people:</strong> look for
              classroom, team, or giveaway pickers.
            </li>
            <li>
              <strong className="text-foreground">Yes or no decisions:</strong> use a
              two-option or decision wheel instead of a long name list.
            </li>
            <li>
              <strong className="text-foreground">Numbers or ranges:</strong> pick a
              random number wheel when you need digits, not labels.
            </li>
            <li>
              <strong className="text-foreground">Giveaways:</strong> use the raffle
              or winner picker when you need multi-winner draws and proof links.
            </li>
          </ul>
        </div>

        <div className="space-y-8" id="wheels-with-own-controls">
          <h2 className="dz-display text-xl md:text-3xl font-bold text-foreground">
            Wheels with their own controls ({withMode.length})
          </h2>
          <WheelCategoryCards groups={groupedWithMode} keyPrefix="mode" />
        </div>

        {topicWheels.length > 0 ? (
          <div className="space-y-8 mt-12" id="topic-wheels">
            <h2 className="dz-display text-xl md:text-3xl font-bold text-foreground">
              Topic wheels with a ready-made list ({topicWheels.length})
            </h2>
            <p className="text-sm text-muted-foreground max-w-3xl">
              These use the standard spinner with a starter list for one topic. You
              can add, remove or edit entries before you spin, the same way as on
              the homepage wheel.
            </p>
            <WheelCategoryCards groups={groupedTopic} keyPrefix="topic" />
          </div>
        ) : null}

        {extras.length > 0 ? (
          <div className="space-y-8 mt-12">
            <h2 className="text-lg font-semibold text-foreground">
              More tools, live but not in search ({extras.length})
            </h2>
            <p className="text-sm text-muted-foreground max-w-3xl">
              These URLs still work for bookmarks but are kept out of search. Each
              one is the standard spinner with a starter list for its topic.
            </p>
            <WheelCategoryCards groups={groupedExtras} keyPrefix="extra" dashed />
          </div>
        ) : null}
      </article>
    </>
  );
};

export default AllSpinWheelsPage;
