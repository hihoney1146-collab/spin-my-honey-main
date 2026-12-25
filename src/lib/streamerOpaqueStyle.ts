import type { CSSProperties } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useStreamerMode } from "./useStreamerMode";

/**
 * Streamer Mode overrides --foreground/--card-foreground/--muted-foreground/
 * --popover-foreground site-wide (see Layout.tsx) so text sitting directly on
 * the chroma background stays readable. Any element with its own opaque,
 * never-chroma background (a Card, its text, its buttons) must not inherit
 * that override, or its text keeps the chroma-adaptive color against a
 * background that never changed. This restores the site's real, un-adapted
 * theme colors on such an element. Values mirror src/index.css's :root and
 * .dark tokens; update both places together if the theme palette changes.
 */
export const REAL_THEME_FOREGROUND_STYLE: Record<"light" | "dark", CSSProperties> = {
  light: {
    color: "hsl(240 10% 15%)",
    "--foreground": "240 10% 15%",
    "--card-foreground": "240 10% 15%",
    "--popover-foreground": "240 10% 15%",
    "--muted-foreground": "240 4% 46%",
  } as CSSProperties,
  dark: {
    color: "hsl(0 0% 98%)",
    "--foreground": "0 0% 98%",
    "--card-foreground": "0 0% 98%",
    "--popover-foreground": "0 0% 98%",
    "--muted-foreground": "240 5% 70%",
  } as CSSProperties,
};

/** `REAL_THEME_FOREGROUND_STYLE` for the live theme, or undefined outside Streamer Mode. */
export function useStreamerOpaqueStyle(): CSSProperties | undefined {
  const { streamerMode } = useStreamerMode();
  const { resolvedTheme } = useTheme();
  return streamerMode
    ? REAL_THEME_FOREGROUND_STYLE[resolvedTheme === "light" ? "light" : "dark"]
    : undefined;
}
