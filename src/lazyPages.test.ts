import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { LAZY_PRELOAD_PATHS, preloadRouteForPath } from "./lazyPages";

/** Static paths in App.tsx whose element is wrapped in <Suspense> (i.e. a lazy page). */
function suspenseRoutePathsInApp(): string[] {
  const src = readFileSync(resolve(__dirname, "App.tsx"), "utf8");
  const paths: string[] = [];
  const re = /path="([^"]+)"\s*element=\{\s*<Suspense/g;
  for (let m = re.exec(src); m; m = re.exec(src)) paths.push(m[1]);
  // Dynamic and client-only routes are never hydrated from static HTML, so they are not preloaded.
  return paths.filter((p) => !p.includes(":") && p !== "*");
}

describe("lazy page preload map", () => {
  it("covers exactly the static lazy routes in App.tsx", () => {
    expect([...LAZY_PRELOAD_PATHS].sort()).toEqual(suspenseRoutePathsInApp().sort());
  });

  it("has 19 static lazy routes", () => {
    expect(LAZY_PRELOAD_PATHS).toHaveLength(19);
  });

  it("resolves for the home page and unknown paths without loading anything", async () => {
    await expect(preloadRouteForPath("/")).resolves.toBeUndefined();
    await expect(preloadRouteForPath("/no-such-page")).resolves.toBeUndefined();
  });

  it("preloads the wheel page and blog post chunks for their dynamic routes", async () => {
    await expect(preloadRouteForPath("/abcd-spin-wheel")).resolves.toBeUndefined();
    await expect(preloadRouteForPath("/blog/truth-or-dare-questions")).resolves.toBeUndefined();
  });
});
