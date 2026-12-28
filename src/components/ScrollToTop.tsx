import { useEffect, useLayoutEffect, useRef } from "react";

/** How long a link to a section waits for a page that is still loading. */
const SECTION_WAIT_MS = 3000;

const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * A new page starts at its top, or at the section its link names. Both happen before the page is
 * painted, so nobody sees it move.
 */
export function ScrollToTop({ pathname, hash }: { pathname: string; hash: string }) {
  const firstPage = useRef(true);

  useBeforePaint(() => {
    const isFirst = firstPage.current;
    firstPage.current = false;
    // The browser has already placed the first page, and the visitor may have scrolled it since.
    if (isFirst && (!hash || window.scrollY > 0)) return;
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }
    const until = performance.now() + SECTION_WAIT_MS;
    let frame = 0;
    const seek = () => {
      const section = document.getElementById(hash.slice(1));
      if (section) section.scrollIntoView({ behavior: "instant" });
      else if (performance.now() < until) frame = requestAnimationFrame(seek);
    };
    seek();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}
