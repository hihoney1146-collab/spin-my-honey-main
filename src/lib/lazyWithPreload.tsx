import { lazy, type ComponentType } from "react";

export type PreloadableComponent = ComponentType<object> & {
  /** Load the page's code now. After it resolves, the component renders without suspending. */
  preload: () => Promise<void>;
};

/**
 * React.lazy plus a preload() that can be awaited before hydrateRoot.
 *
 * Why: a lazy route that is still downloading when the page hydrates leaves its Suspense boundary
 * dehydrated. Any context change above it in that window (theme, router, toaster) makes React throw
 * away the server HTML for that boundary and client-render it (React error #421). Preloading the
 * current route's code first means the boundary hydrates in the same pass as everything else.
 *
 * The component only switches to the preloaded module if preload() finished before it first
 * rendered, so a mounted lazy page is never swapped (and remounted) later.
 */
export function lazyWithPreload(
  factory: () => Promise<{ default: ComponentType<object> }>,
): PreloadableComponent {
  let Loaded: ComponentType<object> | null = null;
  let pending: Promise<void> | null = null;
  const Lazy = lazy(factory);

  function Preloadable(props: object) {
    const Component = Loaded ?? Lazy;
    return <Component {...props} />;
  }

  return Object.assign(Preloadable, {
    preload: () => {
      pending ??= factory().then(
        (module) => {
          Loaded = module.default;
        },
        (error) => {
          pending = null; // A later try may succeed.
          throw error;
        },
      );
      return pending;
    },
  });
}
