import { createContext, memo, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

/**
 * The site's light/dark theme, stored in localStorage and applied as a class on <html>.
 *
 * Replaces next-themes, whose provider read the OS color scheme in a mount effect even with
 * enableSystem off. That changed the context value just after hydration, while React was still
 * hydrating the route's Suspense boundary at low priority. When the timing was unlucky, React
 * threw the boundary's server HTML away and client-rendered it (React error #421; about 1 load
 * in 6 on /random-hobby-generator-wheel). This provider's value changes only when the theme does.
 *
 * Behavior kept from next-themes with the props the site used (attribute="class",
 * enableSystem={false}): the same inline script, the same storage key, theme undefined during the
 * server render, and cross-tab sync through the storage event.
 */
type ThemeContextValue = {
  theme: string | undefined;
  /** Always equal to `theme`: the site has no "system" option. */
  resolvedTheme: string | undefined;
  setTheme: (theme: string) => void;
  themes: string[];
};

const THEMES = ["light", "dark"];

const ThemeContext = createContext<ThemeContextValue>({
  theme: undefined,
  resolvedTheme: undefined,
  setTheme: () => {},
  themes: [],
});

export const useTheme = () => useContext(ThemeContext);

const readStoredTheme = (storageKey: string): string | undefined => {
  try {
    return localStorage.getItem(storageKey) || undefined;
  } catch {
    return undefined;
  }
};

const applyTheme = (theme: string, defaultTheme: string) => {
  const root = document.documentElement;
  root.classList.remove(...THEMES);
  root.classList.add(theme);
  root.style.colorScheme = THEMES.includes(theme) ? theme : defaultTheme;
};

type ThemeScriptProps = { storageKey: string; defaultTheme: string };

/** Sets the theme class before first paint. Same text next-themes rendered, so the static HTML is unchanged. */
const ThemeScript = memo(({ storageKey, defaultTheme }: ThemeScriptProps) => (
  <script
    dangerouslySetInnerHTML={{
      __html: `!function(){try{var d=document.documentElement,c=d.classList;c.remove('light','dark');var e=localStorage.getItem('${storageKey}');if(e){c.add(e|| '')}else{c.add('${defaultTheme}');}if(e==='light'||e==='dark'||!e)d.style.colorScheme=e||'${defaultTheme}'}catch(t){}}();`,
    }}
  />
));
ThemeScript.displayName = "ThemeScript";

type ThemeProviderProps = {
  children: ReactNode;
  storageKey: string;
  defaultTheme: "light" | "dark";
};

export function ThemeProvider({ children, storageKey, defaultTheme }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<string | undefined>(() =>
    typeof window === "undefined" ? undefined : (readStoredTheme(storageKey) ?? defaultTheme),
  );

  const setTheme = useCallback(
    (next: string) => {
      setThemeState(next);
      try {
        localStorage.setItem(storageKey, next);
      } catch {
        // Storage blocked: the theme still applies for this visit.
      }
    },
    [storageKey],
  );

  useEffect(() => {
    if (theme) applyTheme(theme, defaultTheme);
  }, [theme, defaultTheme]);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey) setThemeState(event.newValue || defaultTheme);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey, defaultTheme]);

  const value = useMemo(() => ({ theme, resolvedTheme: theme, setTheme, themes: THEMES }), [theme, setTheme]);

  return (
    <ThemeContext.Provider value={value}>
      <ThemeScript storageKey={storageKey} defaultTheme={defaultTheme} />
      {children}
    </ThemeContext.Provider>
  );
}
