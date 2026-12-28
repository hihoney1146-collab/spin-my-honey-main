import { useEffect, useState, type ReactNode } from "react";
import { Routes, useLocation } from "react-router-dom";
import { ScrollToTop } from "@/components/ScrollToTop";
import { loadRouteForPath } from "@/lazyPages";
import { usePagePrefetch } from "@/hooks/usePagePrefetch";

/**
 * <Routes> that stays on the current page until the next page's code has arrived.
 *
 * Switching at once showed an empty page for a moment: the footer and the logo above it jumped into
 * view, and the new page then scrolled up from there.
 */
export function PageSwitch({ children }: { children: ReactNode }) {
  const target = useLocation();
  const [arrived, setArrived] = useState(target);
  const waiting = target.pathname !== arrived.pathname;
  // Same page with another hash, query or state: nothing to load.
  const shown = waiting ? arrived : target;

  useEffect(() => {
    let stale = false;
    void loadRouteForPath(target.pathname).then((loaded) => {
      if (stale) return;
      // After a new release the old page's file names are gone. A normal page load gets the new ones.
      if (loaded) setArrived(target);
      else if (waiting) window.location.reload();
    });
    return () => {
      stale = true;
    };
  }, [target, waiting]);

  usePagePrefetch(shown.pathname);

  return (
    <>
      <ScrollToTop pathname={shown.pathname} hash={shown.hash} />
      {waiting ? <div className="dz-wait" role="status" aria-label="Loading page" /> : null}
      <Routes location={shown}>{children}</Routes>
    </>
  );
}
