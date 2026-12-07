import { lazyWithPreload, type PreloadableComponent } from "@/lib/lazyWithPreload";

// Lazy load non-critical pages for better initial load performance.
export const About = lazyWithPreload(() => import("./pages/About"));
export const Contact = lazyWithPreload(() => import("./pages/Contact"));
export const Privacy = lazyWithPreload(() => import("./pages/Privacy"));
export const CookiePolicy = lazyWithPreload(() => import("./pages/CookiePolicy"));
export const TutorialAddingImagesToSpinWheels = lazyWithPreload(
  () => import("./pages/TutorialAddingImagesToSpinWheels"),
);
export const CaseStudySchoolUsingSpinWheels = lazyWithPreload(
  () => import("./pages/CaseStudySchoolUsingSpinWheels"),
);
export const CaseStudyCommunityEventUsingSpinWheels = lazyWithPreload(
  () => import("./pages/CaseStudyCommunityEventUsingSpinWheels"),
);
export const ComparisonSpinWheelVsTraditionalMethods = lazyWithPreload(
  () => import("./pages/ComparisonSpinWheelVsTraditionalMethods"),
);
export const WheelOfNamesAlternative = lazyWithPreload(() => import("./pages/WheelOfNamesAlternative"));
export const SpinWheelFairnessStudy = lazyWithPreload(() => import("./pages/SpinWheelFairnessStudy"));
export const PressKit = lazyWithPreload(() => import("./pages/PressKit"));
export const SpinWheelWidget = lazyWithPreload(() => import("./pages/SpinWheelWidget"));
export const ChristmasActivityGenerator = lazyWithPreload(
  () => import("./pages/ChristmasActivityGenerator"),
);
export const DiceRoller = lazyWithPreload(() => import("./pages/DiceRoller"));
export const HowRandomnessWorks = lazyWithPreload(() => import("./pages/HowRandomnessWorks"));
export const Terms = lazyWithPreload(() => import("./pages/Terms"));
export const Disclaimer = lazyWithPreload(() => import("./pages/Disclaimer"));
export const AllSpinWheelsPage = lazyWithPreload(() => import("./pages/AllSpinWheelsPage"));
export const BlogIndex = lazyWithPreload(() => import("./pages/BlogIndex"));
export const NotFound = lazyWithPreload(() => import("./pages/NotFound"));
export const Embed = lazyWithPreload(() => import("./pages/Embed"));
export const ResultPage = lazyWithPreload(() => import("./pages/ResultPage"));

/** Server-rendered paths whose page is lazy. Must match the routes in App.tsx. */
const LAZY_PAGE_BY_PATH: Record<string, PreloadableComponent> = {
  "/about-us": About,
  "/contact-us": Contact,
  "/privacy-policy": Privacy,
  "/cookie-policy": CookiePolicy,
  "/tutorial-adding-images-to-spin-wheels": TutorialAddingImagesToSpinWheels,
  "/case-study-school-using-spin-wheels": CaseStudySchoolUsingSpinWheels,
  "/case-study-community-event-using-spin-wheels": CaseStudyCommunityEventUsingSpinWheels,
  "/comparison-spin-wheel-vs-traditional-methods": ComparisonSpinWheelVsTraditionalMethods,
  "/wheel-of-names-alternative": WheelOfNamesAlternative,
  "/spin-wheel-fairness-study": SpinWheelFairnessStudy,
  "/press-kit": PressKit,
  "/spin-wheel-widget": SpinWheelWidget,
  "/christmas-activity-generator": ChristmasActivityGenerator,
  "/dice-roller": DiceRoller,
  "/how-randomness-works": HowRandomnessWorks,
  "/terms-and-conditions": Terms,
  "/disclaimer": Disclaimer,
  "/all-spin-wheels": AllSpinWheelsPage,
  "/blog": BlogIndex,
};

/** Preload the lazy page for a path, if it has one. Never rejects, so hydration always proceeds. */
export function preloadRouteForPath(pathname: string): Promise<void> {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = LAZY_PAGE_BY_PATH[path];
  return page ? page.preload().catch(() => undefined) : Promise.resolve();
}

/** Exposed for the route-map unit test. */
export const LAZY_PRELOAD_PATHS = Object.keys(LAZY_PAGE_BY_PATH);
