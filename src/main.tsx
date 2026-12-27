import { startTransition } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.tsx";
import { preloadRouteForPath } from "./lazyPages";
import "./index.css";
import "./styles/depth.css";
import "./styles/film.css";

const rootEl = document.getElementById("root")!;

/**
 * Share links (?e=, ?d=) change what the wheel renders on the very first
 * client render, so they can never match the static HTML. Render those fresh instead of hydrating.
 */
const hasRenderAffectingParams = (() => {
  try {
    const params = new URLSearchParams(window.location.search);
    return ["e", "d"].some((key) => params.has(key));
  } catch {
    return false;
  }
})();

// Server-rendered pages (data-ssr) are hydrated; client-only shells (/embed, /result, 404, legacy stubs) render fresh.
if (rootEl.dataset.ssr === "true" && !hasRenderAffectingParams) {
  // Load the current lazy page's code first so its Suspense boundary hydrates with the rest of the page.
  // Without this, an update during the download window caused React error #421 (boundary client-rendered).
  void preloadRouteForPath(window.location.pathname).then(() => {
    // Hydrate as a transition so React works in small time slices instead of one long task.
    startTransition(() => {
      hydrateRoot(rootEl, <App />);
    });
  });
} else {
  createRoot(rootEl).render(<App />);
}
