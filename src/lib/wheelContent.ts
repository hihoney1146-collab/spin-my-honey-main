import type { WheelUniqueContent } from "@/data/wheelUniqueContent";

/**
 * Per-wheel page copy, one JSON chunk per slug (written from src/data/wheelUniqueContent.ts
 * by scripts/generate-wheel-content-chunks.mjs). Importing wheelUniqueContent.ts directly
 * put every wheel's copy, about 325 KB of source, on every wheel page.
 *
 * main.tsx preloads the current slug before hydrating (preloadRouteForPath), so the page
 * renders without waiting. After in-app navigation it suspends until
 * the chunk arrives, inside the route's Suspense boundary (readWheelUniqueContent). The server render waits the
 * same way (renderToPipeableStream onAllReady).
 */
const loaders = import.meta.glob<WheelUniqueContent>("../generated/wheelContent/*.json", {
  import: "default",
});

const cache = new Map<string, WheelUniqueContent | null>();
const pending = new Map<string, Promise<void>>();

/** Load a wheel's copy now. Never rejects; an unknown or failing slug caches null. */
export function preloadWheelContent(slug: string): Promise<void> {
  if (cache.has(slug)) return Promise.resolve();
  const existing = pending.get(slug);
  if (existing) return existing;
  const loader = loaders[`../generated/wheelContent/${slug}.json`];
  if (!loader) {
    cache.set(slug, null);
    return Promise.resolve();
  }
  const promise = loader()
    .then((content) => {
      cache.set(slug, content);
    })
    .catch(() => {
      cache.set(slug, null);
    })
    .finally(() => {
      pending.delete(slug);
    });
  pending.set(slug, promise);
  return promise;
}

/**
 * The wheel's copy, suspending (throwing the load promise) until it is available.
 * Not a hook (no React state), so it may be called after an early return.
 */
export function readWheelUniqueContent(slug: string): WheelUniqueContent | null {
  if (cache.has(slug)) return cache.get(slug) ?? null;
  throw preloadWheelContent(slug);
}
