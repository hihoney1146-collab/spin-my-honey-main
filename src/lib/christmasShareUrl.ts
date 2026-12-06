import { base64UrlToUtf8, utf8ToBase64Url } from "./base64Url";
import { CHRISTMAS_MODES, type ChristmasMode } from "@/data/christmasActivities";

const MAX_ENCODED_LEN = 4000;
const VALID_MODES = new Set<string>(CHRISTMAS_MODES.map((m) => m.id));

export type ChristmasShareState = {
  mode: ChristmasMode;
  plan: string[];
};

/**
 * The generated plan's own text is encoded directly, not bank indices, so a
 * shared link keeps showing exactly what was generated even if the activity
 * banks are edited later.
 */
export function buildChristmasPlanShareUrl(state: ChristmasShareState): string | null {
  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://onlinespinwheel.fun";
  if (state.plan.length === 0) return null;
  const encoded = utf8ToBase64Url(state.plan.join("|"));
  if (encoded.length > MAX_ENCODED_LEN) return null;
  const params = new URLSearchParams();
  params.set("mode", state.mode);
  params.set("p", encoded);
  return `${origin}/christmas-activity-generator?${params.toString()}`;
}

export function parseChristmasPlanShareParams(search: string): ChristmasShareState | null {
  const params = new URLSearchParams(search);
  const mode = params.get("mode");
  const p = params.get("p");
  if (!mode || !p || !VALID_MODES.has(mode)) return null;
  try {
    const plan = base64UrlToUtf8(p)
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    if (plan.length === 0) return null;
    return { mode: mode as ChristmasMode, plan };
  } catch {
    return null;
  }
}

export function stripChristmasShareParamsFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("p") && !url.searchParams.has("mode")) return;
  url.searchParams.delete("p");
  url.searchParams.delete("mode");
  const qs = url.searchParams.toString();
  window.history.replaceState(null, "", `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`);
}
