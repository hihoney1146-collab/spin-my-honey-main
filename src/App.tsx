import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { LayoutWrapper } from "@/components/LayoutWrapper";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ScrollToTop } from "@/components/ScrollToTop";
import { StaticJsonLdHandoff } from "@/components/StaticJsonLdHandoff";
import { Suspense, useLayoutEffect, type ElementType } from "react";
import Index from "./pages/Index";
// Lazy pages live in lazyPages.ts so main.tsx can preload the current one before hydrating (see lazyWithPreload).
import {
  About,
  Contact,
  Privacy,
  CookiePolicy,
  TutorialAddingImagesToSpinWheels,
  CaseStudySchoolUsingSpinWheels,
  CaseStudyCommunityEventUsingSpinWheels,
  ComparisonSpinWheelVsTraditionalMethods,
  WheelOfNamesAlternative,
  SpinWheelFairnessStudy,
  PressKit,
  SpinWheelWidget,
  ChristmasActivityGenerator,
  DiceRoller,
  HowRandomnessWorks,
  Terms,
  Disclaimer,
  AllSpinWheelsPage,
  AuthorRajaJahangir,
  AuthorArmghanaZeeshan,
  AuthorZohaZeeshan,
  AuthorFaisalZahir,
  BlogIndex,
  NotFound,
  Embed,
  ResultPage,
  WheelProgrammaticPage,
  BlogPost,
} from "./lazyPages";
import { ReferralTracker } from "./components/ReferralTracker";
import { CookieConsent } from "./components/CookieConsent";
import { PageLoadingFallback } from "./components/PageLoadingFallback";

const queryClient = new QueryClient();

type AppRouterProps = {
  Router: ElementType;
  routerProps?: Record<string, unknown>;
};

export const AppTree = ({ Router, routerProps = {} }: AppRouterProps) => {
  return (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider defaultTheme="light" storageKey="onlinespinwheel-theme">
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ReferralTracker />
        <Router {...routerProps}>
          <ScrollToTop />
          <StaticJsonLdHandoff />
          <CookieConsent />
          <Routes>
            <Route element={<LayoutWrapper />}>
              <Route path="/" element={<Index />} />
              <Route
                path="/about-us"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <About />
                  </Suspense>
                }
              />
              <Route
                path="/contact-us"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Contact />
                  </Suspense>
                }
              />
              <Route
                path="/privacy-policy"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Privacy />
                  </Suspense>
                }
              />
              <Route
                path="/cookie-policy"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <CookiePolicy />
                  </Suspense>
                }
              />
              <Route
                path="/spin-wheel-free"
                element={<Navigate to="/all-spin-wheels" replace />}
              />
              <Route
                path="/spin-wheel-picker"
                element={<Navigate to="/all-spin-wheels" replace />}
              />
              <Route
                path="/how-to-use-spin-wheels-in-classrooms"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/how-to-create-fair-giveaways-with-spin-wheels"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/how-to-use-spin-wheels-for-team-building"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/how-to-organize-events-with-random-selection"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/how-to-make-decisions-faster-with-spin-wheels"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/tutorial-creating-your-first-spin-wheel"
                element={<Navigate to="/tutorial-adding-images-to-spin-wheels" replace />}
              />
              <Route
                path="/tutorial-customizing-spin-wheel-colors"
                element={<Navigate to="/tutorial-adding-images-to-spin-wheels" replace />}
              />
              <Route
                path="/tutorial-managing-spin-wheel-entries"
                element={<Navigate to="/tutorial-adding-images-to-spin-wheels" replace />}
              />
              <Route
                path="/tutorial-advanced-spin-wheel-features"
                element={<Navigate to="/tutorial-adding-images-to-spin-wheels" replace />}
              />
              <Route
                path="/case-study-corporate-event-using-spin-wheels"
                element={<Navigate to="/blog" replace />}
              />
              <Route
                path="/tutorial-adding-images-to-spin-wheels"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <TutorialAddingImagesToSpinWheels />
                  </Suspense>
                }
              />
              <Route
                path="/case-study-school-using-spin-wheels"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <CaseStudySchoolUsingSpinWheels />
                  </Suspense>
                }
              />
              <Route
                path="/case-study-community-event-using-spin-wheels"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <CaseStudyCommunityEventUsingSpinWheels />
                  </Suspense>
                }
              />
              <Route
                path="/comparison-spin-wheel-vs-traditional-methods"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <ComparisonSpinWheelVsTraditionalMethods />
                  </Suspense>
                }
              />
              <Route
                path="/wheel-of-names-alternative"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <WheelOfNamesAlternative />
                  </Suspense>
                }
              />
              <Route
                path="/spin-wheel-fairness-study"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <SpinWheelFairnessStudy />
                  </Suspense>
                }
              />
              <Route
                path="/press-kit"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <PressKit />
                  </Suspense>
                }
              />
              <Route
                path="/spin-wheel-widget"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <SpinWheelWidget />
                  </Suspense>
                }
              />
              <Route
                path="/christmas-activity-generator"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <ChristmasActivityGenerator />
                  </Suspense>
                }
              />
              <Route
                path="/dice-roller"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <DiceRoller />
                  </Suspense>
                }
              />
              <Route
                path="/how-randomness-works"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <HowRandomnessWorks />
                  </Suspense>
                }
              />
              <Route
                path="/terms-and-conditions"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Terms />
                  </Suspense>
                }
              />
              <Route
                path="/disclaimer"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <Disclaimer />
                  </Suspense>
                }
              />
              <Route
                path="/all-spin-wheels"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <AllSpinWheelsPage />
                  </Suspense>
                }
              />
              <Route
                path="/blog"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <BlogIndex />
                  </Suspense>
                }
              />
              <Route
                path="/blog/:slug"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <BlogPost />
                  </Suspense>
                }
              />
              <Route
                path="/author/raja-jahangir"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <AuthorRajaJahangir />
                  </Suspense>
                }
              />
              <Route
                path="/author/armghana-zeeshan"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <AuthorArmghanaZeeshan />
                  </Suspense>
                }
              />
              <Route
                path="/author/zoha-zeeshan"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <AuthorZohaZeeshan />
                  </Suspense>
                }
              />
              <Route
                path="/author/faisal-zahir"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <AuthorFaisalZahir />
                  </Suspense>
                }
              />
              <Route path="/team/content" element={<Navigate to="/author/raja-jahangir" replace />} />
              <Route path="/team/ceo" element={<Navigate to="/author/armghana-zeeshan" replace />} />
              <Route path="/team/co-founder" element={<Navigate to="/author/zoha-zeeshan" replace />} />
              <Route path="/team/marketing" element={<Navigate to="/author/faisal-zahir" replace />} />
              <Route path="/team/social" element={<Navigate to="/about-us" replace />} />
              {/* Consolidated doorway pages → canonical targets (edge 301s live in vercel.json) */}
              <Route
                path="/exercise-spin-wheel"
                element={<Navigate to="/exercise-picker-wheel" replace />}
              />
              <Route
                path="/date-night-idea-wheel"
                element={<Navigate to="/date-night-wheel" replace />}
              />
              <Route
                path="/what-movie-should-i-watch-wheel"
                element={<Navigate to="/movie-picker-wheel" replace />}
              />
              <Route
                path="/giveaway-winner-picker-wheel"
                element={<Navigate to="/winner-picker-wheel" replace />}
              />
              <Route
                path="/zodiac-sign-wheel-game"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route
                path="/zodiac-wheel-dates"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route
                path="/zodiac-wheel-planets"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route
                path="/wheel-of-fortune-zodiac"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route
                path="/egyptian-zodiac-wheel"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route path="/prize-wheel" element={<Navigate to="/raffle-wheel" replace />} />
              <Route
                path="/instagram-wheel-picker"
                element={<Navigate to="/winner-picker-wheel" replace />}
              />
              <Route
                path="/fast-food-wheel"
                element={<Navigate to="/dinner-picker-wheel" replace />}
              />
              <Route
                path="/breakfast-picker-wheel"
                element={<Navigate to="/dinner-picker-wheel?meal=breakfast" replace />}
              />
              <Route
                path="/lunch-picker-wheel"
                element={<Navigate to="/dinner-picker-wheel?meal=lunch" replace />}
              />
              <Route
                path="/horror-movie-picker-wheel"
                element={<Navigate to="/movie-picker-wheel" replace />}
              />
              <Route
                path="/daily-horoscope-wheel"
                element={<Navigate to="/zodiac-sign-wheel" replace />}
              />
              <Route
                path="/pick-out-of-a-hat-generator"
                element={<Navigate to="/random-name-picker-wheel" replace />}
              />
              <Route path="/random-word-generator-wheel" element={<Navigate to="/" replace />} />
              <Route path="/random-animal-picker-wheel" element={<Navigate to="/" replace />} />
              <Route path="/random-day-picker-wheel" element={<Navigate to="/" replace />} />
              <Route path="/what-to-draw-wheel" element={<Navigate to="/" replace />} />
              <Route path="/family-game-night-picker-wheel" element={<Navigate to="/" replace />} />
              <Route path="/bedtime-story-picker-wheel" element={<Navigate to="/" replace />} />
              <Route path="/fortnite-drop-location-wheel" element={<Navigate to="/" replace />} />
              <Route path="/roblox-game-picker-wheel" element={<Navigate to="/" replace />} />
              <Route path="/random-travel-destination-wheel" element={<Navigate to="/random-country-wheel" replace />} />
              <Route
                path="/result/:id"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <ResultPage />
                  </Suspense>
                }
              />
              <Route
                path="/:slug"
                element={
                  <Suspense fallback={<PageLoadingFallback />}>
                    <WheelProgrammaticPage />
                  </Suspense>
                }
              />
            </Route>
            <Route
              path="/embed/:slug"
              element={
                <Suspense fallback={<PageLoadingFallback />}>
                  <Embed />
                </Suspense>
              }
            />
            <Route
              path="/embed"
              element={<Navigate to="/embed/random-name-picker-wheel" replace />}
            />
            <Route path="/about" element={<Navigate to="/about-us" replace />} />
            <Route path="/contact" element={<Navigate to="/contact-us" replace />} />
            <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
            <Route path="/terms" element={<Navigate to="/terms-and-conditions" replace />} />
            <Route
              path="*"
              element={
                <Suspense fallback={<PageLoadingFallback />}>
                  <NotFound />
                </Suspense>
              }
            />
          </Routes>
        </Router>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
  );
};

const App = () => {
  useLayoutEffect(() => {
    document.getElementById("root")?.setAttribute("data-app-ready", "true");
  }, []);

  return <AppTree Router={BrowserRouter} />;
};

export default App;
