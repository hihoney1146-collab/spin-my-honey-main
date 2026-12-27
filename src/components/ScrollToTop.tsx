import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** How long a link to a section waits for a page that is still loading. */
const SECTION_WAIT_MS = 3000;

/** A new page starts at its top, or at the section its link names. */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const until = performance.now() + SECTION_WAIT_MS;
    let frame = 0;
    const seek = () => {
      const section = document.getElementById(hash.slice(1));
      if (section) section.scrollIntoView();
      else if (performance.now() < until) frame = requestAnimationFrame(seek);
    };
    seek();
    return () => cancelAnimationFrame(frame);
  }, [pathname, hash]);

  return null;
}
