const MAX_SHARE_ENTRIES = 120;
const MAX_ENCODED_LEN = 1800;

import { base64UrlToUtf8, utf8ToBase64Url } from "./base64Url";

export type WheelShareState = {
  entries: string[];
  duration?: number;
};

// Unicode-safe: names in any script (Urdu, Arabic, Chinese, emoji) must survive the round trip.
const toBase64Url = utf8ToBase64Url;
const fromBase64Url = base64UrlToUtf8;

/** Encode wheel labels into a compact share token (pipe-separated, base64url). */
export function encodeWheelEntries(entries: string[]): string | null {
  const labels = entries
    .map((e) => e.trim())
    .filter(Boolean);
  // Too many to fit: say so (null) rather than share a link that silently drops names.
  if (labels.length === 0 || labels.length > MAX_SHARE_ENTRIES) return null;
  const raw = labels.join("|");
  const encoded = toBase64Url(raw);
  if (encoded.length > MAX_ENCODED_LEN) return null;
  return encoded;
}

export function decodeWheelEntries(token: string): string[] | null {
  try {
    const raw = fromBase64Url(token);
    const labels = raw
      .split("|")
      .map((s) => s.trim())
      .filter(Boolean);
    return labels.length > 0 ? labels.slice(0, MAX_SHARE_ENTRIES) : null;
  } catch {
    return null;
  }
}

export function buildWheelShareUrl(
  pathname: string,
  state: WheelShareState,
): string | null {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://onlinespinwheel.fun";
  const e = encodeWheelEntries(state.entries);
  if (!e) return null;
  const params = new URLSearchParams();
  params.set("e", e);
  if (state.duration != null && state.duration !== 8) {
    params.set("d", String(state.duration));
  }
  return `${origin}${pathname}?${params.toString()}`;
}

export function parseWheelShareParams(
  search: string,
): WheelShareState | null {
  const params = new URLSearchParams(search);
  const e = params.get("e");
  if (!e) return null;
  const entries = decodeWheelEntries(e);
  if (!entries) return null;
  const durationRaw = params.get("d");
  const duration = durationRaw ? Number(durationRaw) : undefined;
  return {
    entries,
    duration: Number.isFinite(duration) ? duration : undefined,
  };
}

/**
 * After hydrating from an inbound ?e= / ?d= link, strip those params from the
 * address bar without a reload. Leaves other params (e.g. ?reveal=) intact.
 */
export function stripShareEntryParamsFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (!url.searchParams.has("e") && !url.searchParams.has("d")) return;
  url.searchParams.delete("e");
  url.searchParams.delete("d");
  const qs = url.searchParams.toString();
  const next = `${url.pathname}${qs ? `?${qs}` : ""}${url.hash}`;
  window.history.replaceState(null, "", next);
}
