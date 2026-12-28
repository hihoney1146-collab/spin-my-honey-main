import { useEffect } from "react";
import { WheelProgrammaticPage, preloadRouteForPath } from "@/lazyPages";

type Connection = { saveData?: boolean; effectiveType?: string };

/** The page a link inside this site opens, if it is one. */
function linkedPath(link: HTMLAnchorElement | null | undefined): string | null {
  if (!link || link.origin !== window.location.origin || link.target === "_blank") return null;
  return link.pathname === window.location.pathname ? null : link.pathname;
}

/** Loads started ahead of time run two at a time, so a link the visitor opens does not queue behind them. */
const MAX_AHEAD = 2;
const queue: Array<() => Promise<void>> = [];
let running = 0;

function loadAhead(load: () => Promise<void>): void {
  queue.push(load);
  while (running < MAX_AHEAD && queue.length > 0) runNext();
}

function runNext(): void {
  const load = queue.shift();
  if (!load) return;
  running += 1;
  void load()
    .catch(() => undefined)
    .then(() => {
      running -= 1;
      runNext();
    });
}

/**
 * Loads the pages behind links before they are opened: a link under the finger or pointer at once,
 * and links on the screen after the visitor's first touch or scroll (not on data saver or 2G).
 */
export function usePagePrefetch(pathname: string): void {
  useEffect(() => {
    const press = (event: Event) => {
      const target = event.target;
      const path = target instanceof Element ? linkedPath(target.closest("a")) : null;
      if (path) void preloadRouteForPath(path);
    };
    document.addEventListener("pointerdown", press, { passive: true });
    document.addEventListener("pointerover", press, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", press);
      document.removeEventListener("pointerover", press);
    };
  }, []);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    if (connection?.saveData || /2g/.test(connection?.effectiveType ?? "")) return;
    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          const path = linkedPath(entry.target as HTMLAnchorElement);
          if (path) loadAhead(() => preloadRouteForPath(path));
        }
      },
      { rootMargin: "200px" },
    );
    const start = () => {
      stopWaiting();
      // Most links open a wheel page, and those share this code.
      loadAhead(() => WheelProgrammaticPage.preload());
      document.querySelectorAll<HTMLAnchorElement>("a[href^='/']").forEach((link) => observer.observe(link));
    };
    const first = ["touchstart", "scroll", "pointermove", "keydown"];
    const stopWaiting = () => first.forEach((type) => window.removeEventListener(type, start));
    first.forEach((type) => window.addEventListener(type, start, { passive: true }));

    return () => {
      stopWaiting();
      observer.disconnect();
      queue.length = 0;
    };
  }, [pathname]);
}
