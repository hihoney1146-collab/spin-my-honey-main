import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import logo from "@/assets/logo.svg";
import oldLogo from "@/assets/logo-2026-pinwheel.png";
import { readCookieConsent } from "@/lib/consentStorage";

const STORAGE_KEY = "logo-news-2026-12";
/** A visitor who neither closes it nor follows it sees the card on this many page loads, then never again. */
const MAX_VIEWS = 2;
/** After this day the logo is not news, and the card never shows. */
const LAST_DAY = Date.UTC(2027, 0, 31);
const FIRST_WAIT_MS = 2500;
const GAP = 12;
/** The wheel is round and fills 232 of its button's 240 units, so the card fits in the corner beside its curve. */
const WHEEL_GAP = 4;
const WHEEL_SHARE = 232 / 240;

/** The card may never cover these: the wheel, its button and ads. */
const KEEP_CLEAR = "main canvas:not(.fx-canvas), button.dz-spin, .adsbygoogle, .fx-back[data-away]";
/** While one of these is open (the winner, cookies, the menu) the card stays out of the way entirely. */
const WINDOWS = "[role=dialog], [role=alertdialog]";
/** It also waits for a spot free of these before it first appears. */
const AVOID_AT_FIRST = "main h1, main button, main input, main textarea, main select, footer a";

type Spot = "logo" | "left" | "right";

const readViews = (): number => {
  try {
    return Number(localStorage.getItem(STORAGE_KEY)) || 0;
  } catch {
    // Without storage it could not remember being closed, so it stays away.
    return MAX_VIEWS;
  }
};

const writeViews = (views: number) => {
  try {
    localStorage.setItem(STORAGE_KEY, String(views));
  } catch {
    /* private mode */
  }
};

/** True when a box on screen touches none of the elements `selector` finds. The wheel counts as a circle. */
const isFree = (box: { left: number; top: number; right: number; bottom: number }, selector: string): boolean =>
  Array.from(document.querySelectorAll<HTMLElement>(selector)).every((element) => {
    const isWheel = element instanceof HTMLCanvasElement;
    // The canvas reaches past the wheel to leave room for its shadow; the button around it does not.
    const rect = ((isWheel && element.closest("button")) || element).getBoundingClientRect();
    // The wheel's button is square; its round canvas is what counts.
    if (rect.width === 0 || rect.height === 0 || element.querySelector("canvas")) return true;
    if (isWheel) {
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const nearX = Math.max(box.left, Math.min(x, box.right));
      const nearY = Math.max(box.top, Math.min(y, box.bottom));
      return Math.hypot(nearX - x, nearY - y) > (rect.width / 2) * WHEEL_SHARE + WHEEL_GAP;
    }
    return (
      rect.right + GAP <= box.left || rect.left - GAP >= box.right || rect.bottom + GAP <= box.top || rect.top - GAP >= box.bottom
    );
  });

const spotBox = (spot: Spot, width: number, height: number) => {
  const wide = window.innerWidth >= 768;
  const edge = wide ? 24 : GAP;
  const header = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
  const logoLeft = (document.querySelector("header .dz-logo")?.getBoundingClientRect().left ?? edge) - 6;
  const left = { logo: logoLeft, left: edge, right: document.documentElement.clientWidth - edge - width }[spot];
  const top = spot === "logo" ? header + GAP : window.innerHeight - edge - height;
  return { left, top, right: left + width, bottom: top + height };
};

/**
 * A small card that shows returning visitors the new logo. It opens under the logo itself, or in a
 * bottom corner, whichever is free, steps aside when the wheel or an ad scrolls under it, and never
 * takes focus. It is added in the browser only, so it is not part of the page's text.
 */
export const LogoNews = () => {
  const { pathname } = useLocation();
  const cardRef = useRef<HTMLElement>(null);
  const [isDone, setIsDone] = useState(true);
  const [spot, setSpot] = useState<Spot | null>(null);
  const [isAside, setIsAside] = useState(false);
  const [logoLeft, setLogoLeft] = useState<number>();
  const shown = useRef(false);

  useEffect(() => {
    setIsDone(Date.now() > LAST_DAY || readViews() >= MAX_VIEWS);
  }, []);

  // The About page tells the whole story next to a large logo, so the card would only cover it.
  const isStoryPage = pathname.startsWith("/about-us");

  useEffect(() => {
    if (isDone || isStoryPage) return;
    let settle = 0;
    let afterCookies = 0;

    const place = () => {
      const card = cardRef.current;
      if (!card) return;
      const [width, height] = [card.offsetWidth, card.offsetHeight];
      const isMobile = window.innerWidth < 768;
      const isWaiting = document.querySelector(WINDOWS) !== null;
      const spots: Spot[] = isMobile ? ["left"] : ["logo", "left", "right"];
      setLogoLeft(spotBox("logo", width, height).left);
      setSpot((current) => {
        if (current) {
          setIsAside(isWaiting || !isFree(spotBox(current, width, height), KEEP_CLEAR));
          return current;
        }
        // The cookie choice comes first.
        if (isWaiting || !readCookieConsent()) return null;
        const free = spots.find((s) => isFree(spotBox(s, width, height), `${KEEP_CLEAR}, ${AVOID_AT_FIRST}`)) ?? null;
        if (free && !shown.current) {
          shown.current = true;
          writeViews(readViews() + 1);
        }
        return free;
      });
    };
    const placeSoon = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(place, 180);
    };

    // The cookie window takes a moment to close, and closing it is not a scroll.
    const placeAfterCookies = () => {
      window.clearTimeout(afterCookies);
      afterCookies = window.setTimeout(place, 1200);
    };

    const first = window.setTimeout(() => {
      place();
      window.addEventListener("scroll", placeSoon, { passive: true });
      window.addEventListener("resize", placeSoon);
    }, FIRST_WAIT_MS);
    window.addEventListener("cookie-consent-changed", placeAfterCookies);
    // The winner window opens without a scroll.
    const dialogs = new MutationObserver(placeSoon);
    dialogs.observe(document.body, { childList: true });

    return () => {
      window.clearTimeout(first);
      window.clearTimeout(settle);
      window.clearTimeout(afterCookies);
      dialogs.disconnect();
      window.removeEventListener("scroll", placeSoon);
      window.removeEventListener("resize", placeSoon);
      window.removeEventListener("cookie-consent-changed", placeAfterCookies);
    };
  }, [isDone, isStoryPage, pathname]);

  if (isDone || isStoryPage) return null;

  const close = () => {
    writeViews(MAX_VIEWS);
    setIsDone(true);
  };

  return (
    <aside
      ref={cardRef}
      aria-label="Our new logo"
      data-spot={spot ?? undefined}
      data-aside={isAside || undefined}
      className="dz-news"
      style={spot === "logo" ? { left: logoLeft } : undefined}
    >
      <span className="dz-news__mark" aria-hidden="true">
        <img src={oldLogo} alt="" width={64} height={64} className="dz-news__old" />
        <img src={logo} alt="" width={64} height={64} className="dz-news__new" />
      </span>
      <div className="min-w-0">
        <p className="dz-font text-lg font-extrabold leading-tight text-foreground">We have a new logo</p>
        <p className="mt-0.5 text-sm leading-snug text-muted-foreground">
          Same wheels, same fair spins.{" "}
          <Link
            to="/about-us#logo"
            onClick={close}
            className="font-semibold text-primary underline underline-offset-2 whitespace-nowrap"
          >
            Why we changed it
          </Link>
        </p>
      </div>
      <button
        type="button"
        onClick={close}
        aria-label="Close the logo news"
        className="dz-news__close"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </aside>
  );
};
