import { useState, useRef, useEffect, useCallback } from "react";
import { useTheme } from "@/components/ThemeProvider";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import {
  Trash2,
  Play,
  Shuffle,
  ArrowUpDown,
  Check,
  Minus,
  RotateCcw,
  PartyPopper,
  X,
  Image as ImageIcon,
  ListPlus,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ListX,
  Sparkles,
  Trophy,
  Clock3,
} from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { gtagEvent } from "@/lib/analytics";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { shuffle } from "@/lib/secureShuffle";
import {
  buildWheelShareUrl,
  parseWheelShareParams,
  stripShareEntryParamsFromUrl,
} from "@/lib/wheelShareUrl";
import { useStreamerMode } from "@/lib/useStreamerMode";
import { StreamerControls } from "@/components/StreamerControls";
import { ResultProofActions } from "@/components/ResultProofActions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getWheelBulkPlaceholder } from "@/data/wheelBulkPlaceholders";
import { REAL_THEME_FOREGROUND_STYLE } from "@/lib/streamerOpaqueStyle";
import {
  contrastForeground,
  contrastForegroundHslTriplet,
  readableOnSurface,
} from "@/lib/contrastColor";
import {
  playSpinWheelClickSound,
  playSpinWheelSliderSound,
  playSpinWheelTick,
  playSpinWheelWinSound,
  stopAllSpinWheelSounds,
  warmUpSpinWheelAudio,
} from "@/lib/spinWheelSound";

interface WheelEntry {
  id: string;
  text: string;
  color: string;
  active: boolean;
  imageUrl?: string;
}

const defaultColors = [
  "#e74c3c", // Red
  "#e67e22", // Orange
  "#f39c12", // Yellow
  "#2ecc71", // Green
  "#1abc9c", // Cyan
  "#3498db", // Blue
  "#9b59b6", // Purple
  "#e91e63", // Pink
];

const fewEntryColors: Record<number, string[]> = {
  1: ["#3498db"],
  2: ["#e74c3c", "#3498db"],
  3: ["#e74c3c", "#2ecc71", "#3498db"],
  4: ["#e74c3c", "#2ecc71", "#3498db", "#f39c12"],
};

const MAX_ENTRY_TEXT_LEN = 20;
const MAX_BULK_LINES = 400;
const ENTRIES_PAGE_SIZE = 10;
const SPIN_DURATION_STORAGE_KEY = "spinWheelDurationSeconds";
const DEFAULT_SPIN_DURATION_SECONDS = 7;
const MIN_SPIN_DURATION_SECONDS = 3;
const MAX_SPIN_DURATION_SECONDS = 60;

/** Logical coordinate space for all drawing; buffer is this × DPR × display scale. */
const WHEEL_LOGICAL_PX = 480;
const MAX_CANVAS_DPR = 3;
/** Hard ceiling on the canvas backing store (largest wheel 660 CSS px x DPR 3 is 1,980). */
const MAX_CANVAS_BACKING_PX = 2048;

const formatSpinDuration = (seconds: number) => {
  if (seconds >= 60) {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${minutes}:${String(secs).padStart(2, "0")}` : `${minutes} min`;
  }
  return `${seconds}s`;
};

const readSavedSpinDurationSeconds = () => {
  if (typeof window === "undefined") return DEFAULT_SPIN_DURATION_SECONDS;

  const saved = window.localStorage.getItem(SPIN_DURATION_STORAGE_KEY);
  const parsed = saved ? Number(saved) : DEFAULT_SPIN_DURATION_SECONDS;

  if (!Number.isFinite(parsed)) return DEFAULT_SPIN_DURATION_SECONDS;

  return Math.min(
    MAX_SPIN_DURATION_SECONDS,
    Math.max(MIN_SPIN_DURATION_SECONDS, Math.round(parsed)),
  );
};

function syncCanvasPhysicalSize(canvas: HTMLCanvasElement): number {
  // clientWidth is the layout width, which a CSS rotate() does not change. The rotated
  // bounding box (getBoundingClientRect) is up to 1.41x wider, which made the backing
  // size depend on the wheel's resting angle.
  const cssW = canvas.clientWidth;
  if (!cssW || !Number.isFinite(cssW) || cssW < 1) {
    return 0;
  }
  const dpr =
    typeof window !== "undefined"
      ? Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR)
      : 1;
  const px = Math.min(MAX_CANVAS_BACKING_PX, Math.max(2, Math.round(cssW * dpr)));
  if (canvas.width !== px || canvas.height !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  return px / WHEEL_LOGICAL_PX;
}

const MIN_LABEL_FONT_COMPACT = 12;
const MIN_LABEL_FONT_DEFAULT = 14;

type SliceLabelLayout = {
  lines: string[];
  fontSize: number;
};

function measureLabelWidth(ctx: CanvasRenderingContext2D, text: string) {
  return ctx.measureText(text).width;
}

function truncateLabelWithEllipsis(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
) {
  if (measureLabelWidth(ctx, text) <= maxWidth) return text;
  let label = text;
  while (label.length > 1 && measureLabelWidth(ctx, `${label}…`) > maxWidth) {
    label = label.slice(0, -1);
  }
  return `${label}…`;
}

function wrapLabelTwoLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] | null {
  const words = text.trim().split(/\s+/);
  if (words.length < 2) return null;
  let best: string[] | null = null;
  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(" ");
    const line2 = words.slice(i).join(" ");
    if (
      measureLabelWidth(ctx, line1) <= maxWidth &&
      measureLabelWidth(ctx, line2) <= maxWidth
    ) {
      best = [line1, line2];
    }
  }
  return best;
}

function layoutSliceLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxFontSize: number,
  minFontSize: number,
  entryCount: number,
): SliceLabelLayout {
  let fontSize = maxFontSize;
  ctx.font = `bold ${fontSize}px 'Inter', sans-serif`;

  while (fontSize > minFontSize && measureLabelWidth(ctx, text) > maxWidth) {
    fontSize -= 1;
    ctx.font = `bold ${fontSize}px 'Inter', sans-serif`;
  }

  if (measureLabelWidth(ctx, text) <= maxWidth) {
    return { lines: [text], fontSize };
  }

  fontSize = minFontSize;
  ctx.font = `bold ${fontSize}px 'Inter', sans-serif`;

  if (entryCount <= 12) {
    const wrapped = wrapLabelTwoLines(ctx, text, maxWidth);
    if (wrapped) {
      return { lines: wrapped, fontSize };
    }
  }

  return {
    lines: [truncateLabelWithEllipsis(ctx, text, maxWidth)],
    fontSize,
  };
}

function drawSliceLabelText(
  ctx: CanvasRenderingContext2D,
  labelRadius: number,
  layout: SliceLabelLayout,
) {
  const { lines, fontSize } = layout;
  ctx.font = `bold ${fontSize}px 'Inter', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#FFFFFF";
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2, fontSize * 0.14);
  ctx.strokeStyle = "rgba(0, 0, 0, 0.75)";
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;

  const lineHeight = fontSize * 1.12;
  const yOffsets = lines.length === 2 ? [-lineHeight / 2, lineHeight / 2] : [0];

  lines.forEach((line, index) => {
    const y = yOffsets[index] ?? 0;
    ctx.strokeText(line, labelRadius, y);
    ctx.fillText(line, labelRadius, y);
  });
}

export type SpinWheelProps = {
  /** When set, seeds wheel slices from CSV/programmatic pages and skips global localStorage load/save. */
  presetOptionLabels?: string[];
  /** Remove the winning entry automatically after each spin. */
  autoRemoveWinner?: boolean;
  /** Called when a spin completes with the winning label. */
  onWinnerSelected?: (name: string, context?: { entryCount: number }) => void;
  /** Override spin button label (e.g. classroom fullscreen). */
  spinButtonLabel?: string;
  className?: string;
  /** Enable verifiable /result/<id> proof link after a spin. */
  resultProofSlug?: string;
  /** Show Copy link control (default true). Does not write share params into the address bar. */
  shareEnabled?: boolean;
  /** Show streamer mode toggle (default true). */
  streamerToggle?: boolean;
  /** Hide entries panel (embed iframe). */
  compactEmbed?: boolean;
  /** Start the desktop entries list expanded (filter wheels that rebuild the pool). */
  entriesListDefaultExpanded?: boolean;
  /** Controlled entry labels — keeps Manage Entries in sync with a parent mode card. */
  entryLabels?: string[];
  /** Called when entries change inside Manage Entries (edit, remove, shuffle, etc.). */
  onEntryLabelsChange?: (labels: string[]) => void;
  /** Hide bulk-add when the mode card owns roster paste. */
  hideBulkPaste?: boolean;
  /** Slice color for a label (e.g. "Blue" -> a blue hex). When set, new
   *  entries use it instead of the default palette, and the 2 to 4 entry
   *  palette override is skipped so the colors stay true. A colour picked by
   *  hand in Manage Entries still wins for that entry. */
  colorForLabel?: (label: string) => string | undefined;
};

function labelsFromEntries(entries: WheelEntry[]): string[] {
  return entries.filter((entry) => entry.active).map((entry) => entry.text);
}

/** Slice color for a new entry: the mode's own color for this label if it has
 *  one (e.g. the color wheel paints "Blue" blue), else the default palette. */
function newEntryColor(
  text: string,
  index: number,
  colorForLabel?: (label: string) => string | undefined,
): string {
  return colorForLabel?.(text) ?? defaultColors[index % defaultColors.length];
}

function mergeEntriesFromLabels(
  prev: WheelEntry[],
  labels: string[],
  colorForLabel?: (label: string) => string | undefined,
): WheelEntry[] {
  const prevByText = new Map<string, WheelEntry>();
  for (const entry of prev) {
    if (!prevByText.has(entry.text)) prevByText.set(entry.text, entry);
  }

  return labels.map((text, i) => {
    const existing = prevByText.get(text);
    if (existing) {
      return { ...existing, active: true };
    }
    return {
      id: `sync-${i}-${Math.random().toString(36).slice(2, 9)}`,
      text,
      color: newEntryColor(text, i, colorForLabel),
      active: true,
    };
  });
}

function entriesFromLabels(
  labels: string[],
  colorForLabel?: (label: string) => string | undefined,
): WheelEntry[] {
  return labels.map((text, i) => ({
    id: `share-${i + 1}`,
    text,
    color: newEntryColor(text, i, colorForLabel),
    active: true,
  }));
}

export const SpinWheel = ({
  presetOptionLabels,
  autoRemoveWinner = false,
  onWinnerSelected,
  spinButtonLabel,
  className,
  resultProofSlug,
  shareEnabled = true,
  streamerToggle = true,
  compactEmbed = false,
  entriesListDefaultExpanded = false,
  entryLabels,
  onEntryLabelsChange,
  hideBulkPaste = false,
  colorForLabel,
}: SpinWheelProps = {}) => {
  const colorForLabelRef = useRef(colorForLabel);
  colorForLabelRef.current = colorForLabel;
  const isControlled =
    entryLabels !== undefined && onEntryLabelsChange !== undefined;
  const onEntryLabelsChangeRef = useRef(onEntryLabelsChange);
  onEntryLabelsChangeRef.current = onEntryLabelsChange;

  const { resolvedTheme } = useTheme();
  const location = useLocation();
  const bulkPlaceholder = getWheelBulkPlaceholder(location.pathname);
  const { streamerMode: streamFromUrl, setStreamerMode: setStreamParam, streamBg, setStreamBg } =
    useStreamerMode();
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPrefersReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const usePreset =
    isControlled ||
    (Array.isArray(entryLabels) && entryLabels.length > 0) ||
    (Array.isArray(presetOptionLabels) && presetOptionLabels.length > 0);

  const shareFromUrl = shareEnabled ? parseWheelShareParams(location.search) : null;
  const streamerMode =
    streamerToggle && (Boolean(shareFromUrl?.stream) || streamFromUrl);
  // Scoped to controls that keep their own opaque background (textarea,
  // outline buttons, spin timer box, entry rows) so they stay on the real
  // theme colors instead of the chroma-adaptive ones. See the constant above.
  const opaqueThemeStyle = streamerMode
    ? REAL_THEME_FOREGROUND_STYLE[resolvedTheme === "light" ? "light" : "dark"]
    : undefined;
  // Chroma-adaptive foreground for text that sits directly on the
  // transparent Manage Entries card (labels, headings), scoped to the card
  // itself rather than inherited as a blanket `color`, so it does not leak
  // into the opaque controls above that must keep opaqueThemeStyle instead.
  const chromaCardStyle = streamerMode
    ? ({
        borderColor: "var(--stream-fg)",
        "--foreground": contrastForegroundHslTriplet(streamBg),
        "--card-foreground": contrastForegroundHslTriplet(streamBg),
        "--muted-foreground": contrastForegroundHslTriplet(streamBg),
        "--popover-foreground": contrastForegroundHslTriplet(streamBg),
      } as React.CSSProperties)
    : undefined;

  const [entries, setEntries] = useState<WheelEntry[]>(() => {
    if (shareFromUrl?.entries?.length) {
      return entriesFromLabels(shareFromUrl.entries, colorForLabel);
    }
    if (Array.isArray(entryLabels) && entryLabels.length > 0) {
      return entriesFromLabels(entryLabels, colorForLabel);
    }
    if (
      Array.isArray(presetOptionLabels) &&
      presetOptionLabels.length > 0
    ) {
      return entriesFromLabels(presetOptionLabels, colorForLabel);
    }
    // Defaults for server render and the first client render; saved entries load after mount.
    return [
      { id: "1", text: "Jahangir", color: defaultColors[0], active: true },
      { id: "2", text: "Mudabber", color: defaultColors[1], active: true },
      { id: "3", text: "Faisal", color: defaultColors[2], active: true },
      { id: "4", text: "Jacob", color: defaultColors[3], active: true },
      { id: "5", text: "Casey", color: defaultColors[4], active: true },
      { id: "6", text: "Sila", color: defaultColors[5], active: true },
      { id: "7", text: "Huda", color: defaultColors[6], active: true },
    ];
  });

  const [bulkPasteText, setBulkPasteText] = useState("");
  const emitLabelChange = useCallback(
    (next: WheelEntry[]) => {
      if (isControlled && onEntryLabelsChangeRef.current) {
        onEntryLabelsChangeRef.current(labelsFromEntries(next));
      }
    },
    [isControlled],
  );

  // Compute the next list outside the state updater: calling the parent's setState from inside an
  // updater (the old approach) runs during render and caused "Maximum update depth exceeded" loops
  // when entry names were edited on controlled wheels.
  const commitEntries = useCallback(
    (updater: WheelEntry[] | ((prev: WheelEntry[]) => WheelEntry[])) => {
      const prev = entriesRef.current;
      const next = typeof updater === "function" ? updater(prev) : updater;
      entriesRef.current = next;
      setEntries(next);
      emitLabelChange(next);
    },
    [emitLabelChange],
  );

  useEffect(() => {
    if (!isControlled || !entryLabels) return;
    setEntries((prev) => {
      const current = labelsFromEntries(prev);
      if (
        current.length === entryLabels.length &&
        current.every((text, index) => text === entryLabels[index])
      ) {
        return prev;
      }
      return mergeEntriesFromLabels(prev, entryLabels, colorForLabelRef.current);
    });
  }, [entryLabels, isControlled]);

  const [entriesPageIndex, setEntriesPageIndex] = useState(0);
  /** Large screens: entries list starts collapsed so the panel does not overlap page content */
  const [desktopEntriesListExpanded, setDesktopEntriesListExpanded] = useState(
    entriesListDefaultExpanded,
  );
  /** Stream layout: entries panel collapsed by default */
  const [streamEntriesExpanded, setStreamEntriesExpanded] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);
  const [showWinnerDialog, setShowWinnerDialog] = useState(false);
  const [winnerColor, setWinnerColor] = useState<string>("");
  const [winnerId, setWinnerId] = useState<string>("");
  const onWinnerSelectedRef = useRef(onWinnerSelected);
  onWinnerSelectedRef.current = onWinnerSelected;
  const [spinDurationSeconds, setSpinDurationSeconds] = useState(() =>
    shareFromUrl?.duration != null
      ? shareFromUrl.duration
      : DEFAULT_SPIN_DURATION_SECONDS,
  );
  const [lastSpinEntryCount, setLastSpinEntryCount] = useState(0);
  const [storageReady, setStorageReady] = useState(false);

  // Restore saved entries/duration in the browser only (keeps server HTML and first client render identical).
  useEffect(() => {
    if (!usePreset && !shareFromUrl?.entries?.length) {
      try {
        const saved = localStorage.getItem("spinWheelEntries");
        if (saved) {
          const parsed = JSON.parse(saved) as WheelEntry[];
          setEntries(
            parsed.map((entry) => ({
              ...entry,
              active: entry.active !== undefined ? entry.active : true,
            })),
          );
        }
      } catch (e) {
        console.error("Failed to parse saved entries:", e);
      }
    }
    if (shareFromUrl?.duration == null) {
      setSpinDurationSeconds(readSavedSpinDurationSeconds());
    }
    setStorageReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<HTMLDivElement>(null);
  const [loadedImages, setLoadedImages] = useState<
    Map<string, HTMLImageElement>
  >(new Map());
  const continuousSpinRef = useRef<number | null>(null);
  const spinAnimationRef = useRef<number | null>(null);
  const rotationRef = useRef<number>(rotation);
  const entriesRef = useRef<WheelEntry[]>(entries);
  const loadedImagesRef = useRef<Map<string, HTMLImageElement>>(loadedImages);
  const sliceColorsRef = useRef<string[]>([]);
  const lastSliderTickRef = useRef(0);
  const lastSliderValueRef = useRef(spinDurationSeconds);

  const isSpinningRef = useRef(false);
  const spinAbortRef = useRef(false);
  const spinTimeoutsRef = useRef<number[]>([]);

  const warmUpAudio = () => {
    warmUpSpinWheelAudio();
  };

  const clearSpinTimeouts = () => {
    spinTimeoutsRef.current.forEach((id) => window.clearTimeout(id));
    spinTimeoutsRef.current = [];
  };

  const scheduleSpinTimeout = (fn: () => void, delayMs: number) => {
    const id = window.setTimeout(fn, delayMs);
    spinTimeoutsRef.current.push(id);
    return id;
  };

  const triggerHaptic = (style: "light" | "medium" | "heavy" = "light") => {
    try {
      if (typeof navigator.vibrate === "function") {
        const ms = style === "heavy" ? 80 : style === "medium" ? 40 : 15;
        navigator.vibrate(ms);
      }
    } catch {
      /* vibration unsupported */
    }
  };

  const playSoundEffect = (type: "tick" | "win" | "click", volume?: number) => {
    try {
      if (type === "tick") {
        playSpinWheelTick(volume ?? 0.5);
        triggerHaptic("light");
      } else if (type === "win") {
        playSpinWheelWinSound();
        triggerHaptic("heavy");
      } else if (type === "click") {
        playSpinWheelClickSound();
        triggerHaptic("medium");
      }
    } catch {
      /* audio optional */
    }
  };

  const handleSpinDurationChange = (value: number[]) => {
    const nextDuration = value[0] ?? DEFAULT_SPIN_DURATION_SECONDS;
    setSpinDurationSeconds(nextDuration);

    if (nextDuration === lastSliderValueRef.current) return;
    lastSliderValueRef.current = nextDuration;

    const now = performance.now();
    if (now - lastSliderTickRef.current < 35) return;
    lastSliderTickRef.current = now;

    playSpinWheelSliderSound(
      nextDuration,
      MIN_SPIN_DURATION_SECONDS,
      MAX_SPIN_DURATION_SECONDS,
    );
    triggerHaptic("light");
  };

  useEffect(() => {
    spinAbortRef.current = false;
    stopAllSpinWheelSounds();
    return () => {
      spinAbortRef.current = true;
      isSpinningRef.current = false;
      if (spinAnimationRef.current !== null) {
        cancelAnimationFrame(spinAnimationRef.current);
        spinAnimationRef.current = null;
      }
      clearSpinTimeouts();
      stopAllSpinWheelSounds(true);
    };
  }, []);

  // Report each result exactly once. Editing the entries after a spin must not re-announce the winner
  // (that duplicated session-history rows and re-removed same-named entries).
  const lastSpinEntryCountRef = useRef(lastSpinEntryCount);
  lastSpinEntryCountRef.current = lastSpinEntryCount;
  useEffect(() => {
    if (!winner || !winnerId) return;
    onWinnerSelectedRef.current?.(winner, {
      entryCount: lastSpinEntryCountRef.current,
    });
  }, [winner, winnerId]);

  useEffect(() => {
    if (!winner || !winnerId) return;
    if (autoRemoveWinner && entries.length > 2) {
      const timer = window.setTimeout(() => {
        commitEntries((prev) => prev.filter((entry) => entry.id !== winnerId));
        setShowWinnerDialog(false);
        setWinner(null);
        setWinnerId("");
        setWinnerColor("");
      }, 1200);
      return () => window.clearTimeout(timer);
    }
  }, [winner, winnerId, autoRemoveWinner, entries.length]);

  useEffect(() => {
    if (!storageReady) return;
    localStorage.setItem(
      SPIN_DURATION_STORAGE_KEY,
      String(spinDurationSeconds),
    );
  }, [spinDurationSeconds, storageReady]);

  const incrementSpinCounter = () => {
    fetch("/api/spin-counter", {
      method: "POST",
      headers: { Accept: "application/json" },
      cache: "no-store",
    })
      .catch(() => {
        /* Counter is optional; the wheel must keep working offline or locally. */
      });
  };

  // Save entries to localStorage whenever they change (skip preset/programmatic wheels)
  useEffect(() => {
    if (!usePreset && storageReady) {
      localStorage.setItem("spinWheelEntries", JSON.stringify(entries));
    }
    entriesRef.current = entries;
  }, [entries, usePreset, storageReady]);

  // Inbound ?e= / ?d= hydrate React state on mount; then strip those params from the bar.
  useEffect(() => {
    if (!shareEnabled) return;
    stripShareEntryParamsFromUrl();
  }, [shareEnabled]);

  // Wheels whose list is owned by a parent (name picker, team generator, filters...) would otherwise
  // replace shared entries with their own defaults. Hand the shared names to the parent once, after the
  // parent's own mount effects have run (hence the zero-delay timer).
  useEffect(() => {
    if (!isControlled) return;
    const sharedLabels = shareFromUrl?.entries;
    if (!sharedLabels?.length) return;
    const id = window.setTimeout(() => {
      onEntryLabelsChangeRef.current?.(sharedLabels);
    }, 0);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyShareLink = async () => {
    const labels = entries.filter((e) => e.active).map((e) => e.text);
    const url = buildWheelShareUrl(location.pathname, {
      entries: labels,
      duration: spinDurationSeconds,
      stream: streamerMode,
      streamBg: streamerMode ? streamBg : undefined,
    });
    if (!url) {
      toast.error(
        labels.filter((l) => l.trim()).length === 0
          ? "Add at least one entry before copying a link."
          : "This wheel has too many or too long entries to fit in a link.",
      );
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      toast.error("Could not copy automatically. Your browser blocked clipboard access.");
      return;
    }
    toast.success("Wheel link copied, bookmark or send to your class.");
    gtagEvent("wheel_share_link_copied", { event_category: "engagement" });
  };

  useEffect(() => {
    if (streamerMode) {
      setStreamEntriesExpanded(false);
    }
  }, [streamerMode]);

  const toggleStreamerMode = (on: boolean) => {
    setStreamParam(on);
    gtagEvent("streamer_mode_toggle", {
      event_category: "engagement",
      event_label: on ? "on" : "off",
    });
  };

  // Update refs whenever state changes
  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  useEffect(() => {
    loadedImagesRef.current = loadedImages;
  }, [loadedImages]);

  useEffect(() => {
    const maxPage = Math.max(0, Math.ceil(entries.length / ENTRIES_PAGE_SIZE) - 1);
    setEntriesPageIndex((p) => Math.min(p, maxPage));
  }, [entries.length]);

  // Redraw static wheel when entries or images change; ResizeObserver handles resize
  useEffect(() => {
    drawWheel();
    setCanvasRotation(rotationRef.current);
    updatePointerColor(rotationRef.current);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => requestAnimationFrame(drawWheel));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [entries, loadedImages, resolvedTheme]);

  // Continuous slow idle spin, CSS transform only, zero canvas work
  useEffect(() => {
    const active = entries.filter((e) => e.active);
    // Empty wheel (watermark): spin forever. Single active slice: no idle spin.
    const idleSpinAllowed = active.length === 0 || active.length >= 2;

    if (prefersReducedMotion || isSpinning || !idleSpinAllowed) {
      if (continuousSpinRef.current !== null) {
        cancelAnimationFrame(continuousSpinRef.current);
        continuousSpinRef.current = null;
      }
      return;
    }

    let deg = rotationRef.current;
    const tick = () => {
      deg = (deg + 0.15) % 360;
      rotationRef.current = deg;
      setCanvasRotation(deg);
      updatePointerColor(deg);
      continuousSpinRef.current = requestAnimationFrame(tick);
    };
    continuousSpinRef.current = requestAnimationFrame(tick);

    return () => {
      if (continuousSpinRef.current !== null) {
        cancelAnimationFrame(continuousSpinRef.current);
        continuousSpinRef.current = null;
      }
    };
  }, [isSpinning, entries, prefersReducedMotion]);

  // Preload images when entries change
  useEffect(() => {
    const newImages = new Map<string, HTMLImageElement>();
    let loadedCount = 0;
    const entriesToLoad = entries.filter((e) => e.imageUrl);

    if (entriesToLoad.length === 0) {
      setLoadedImages(newImages);
      return;
    }

    entriesToLoad.forEach((entry) => {
      if (entry.imageUrl) {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          newImages.set(entry.id, img);
          loadedCount++;
          if (loadedCount === entriesToLoad.length) {
            setLoadedImages(new Map(newImages));
          }
        };
        img.onerror = () => {
          loadedCount++;
          if (loadedCount === entriesToLoad.length) {
            setLoadedImages(new Map(newImages));
          }
        };
        img.src = entry.imageUrl;
      }
    });
  }, [entries.map((e) => e.id + e.imageUrl).join(",")]);

  // Draw the static wheel face (thin outer stroke + slices + text + hub) onto the
  // visible canvas. Called only when entries/images change, never during animation.
  // Rotation is handled entirely by CSS transform on the canvas element.
  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const scale = syncCanvasPhysicalSize(canvas);
    if (scale <= 0) return;
    const cssW = canvas.clientWidth;
    const minLabelFont =
      cssW > 0 && cssW < WHEEL_LOGICAL_PX
        ? MIN_LABEL_FONT_COMPACT
        : MIN_LABEL_FONT_DEFAULT;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) {
      ctx.imageSmoothingQuality = "high";
    }

    const size = WHEEL_LOGICAL_PX;
    const centerX = size / 2;
    const centerY = size / 2;
    const radius = Math.min(centerX, centerY) - 8;

    const curEntries = entriesRef.current;
    const curImages = loadedImagesRef.current;
    const isDark =
      resolvedTheme === "dark" ||
      (resolvedTheme !== "light" &&
        document.documentElement.classList.contains("dark"));

    const activeEntries = curEntries.filter((e) => e.active);
    if (activeEntries.length === 0) {
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = isDark ? "#1e293b" : "#f8fafc";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = isDark ? "#475569" : "#94a3b8";
      ctx.stroke();

      // Centered watermark only (no separate hint copy)
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(-Math.PI / 5.5);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const wmPx = Math.round(radius * 0.3);
      ctx.font = `800 ${wmPx}px Inter, system-ui, sans-serif`;
      ctx.fillStyle = isDark ? "rgba(248, 250, 252, 0.055)" : "rgba(15, 23, 42, 0.045)";
      ctx.fillText("ADD", 0, -wmPx * 0.42);
      ctx.fillText("ENTRIES", 0, wmPx * 0.42);
      ctx.restore();

      sliceColorsRef.current = [];
      return;
    }

    const entryCount = activeEntries.length;
    const maxFontForSlice = Math.floor(
      2 * radius * Math.sin(Math.PI / entryCount) * 0.28,
    );
    const segmentFontPx = Math.min(
      Math.round(radius * 0.12),
      Math.max(minLabelFont, maxFontForSlice),
    );
    const spinFontPx = Math.round(segmentFontPx * 0.55);
    const sliceAngle = (2 * Math.PI) / entryCount;

    // Build slice-color lookup for pointer
    const colors: string[] = [];
    activeEntries.forEach((entry, i) => {
      colors.push(
        entryCount <= 4 && fewEntryColors[entryCount] && !colorForLabel
          ? fewEntryColors[entryCount][i]
          : entry.color,
      );
    });
    sliceColorsRef.current = colors;

    ctx.save();
    ctx.translate(centerX, centerY);

    activeEntries.forEach((entry, index) => {
      const startAngle = index * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();

      const sliceColor = colors[index];
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      gradient.addColorStop(0, sliceColor);
      gradient.addColorStop(1, adjustColorBrightness(sliceColor, -20));
      ctx.fillStyle = gradient;
      ctx.fill();

      // Image
      const img = entry.imageUrl ? curImages.get(entry.id) : null;
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, startAngle, endAngle);
        ctx.closePath();
        ctx.clip();
        const sliceCenterAngle = startAngle + sliceAngle / 2;
        const innerRadius = 45;
        const sliceWidth = radius - innerRadius;
        const arcLength = sliceAngle * radius;
        const imgCenterDistance = innerRadius + sliceWidth / 2;
        const imgCenterX = Math.cos(sliceCenterAngle) * imgCenterDistance;
        const imgCenterY = Math.sin(sliceCenterAngle) * imgCenterDistance;
        const imgAspect = img.width / img.height;
        const sliceAspect = arcLength / sliceWidth;
        let drawWidth: number, drawHeight: number;
        if (imgAspect > sliceAspect) {
          drawHeight = sliceWidth * 1.4;
          drawWidth = drawHeight * imgAspect;
        } else {
          drawWidth = arcLength * 1.4;
          drawHeight = drawWidth / imgAspect;
        }
        ctx.translate(imgCenterX, imgCenterY);
        ctx.rotate(Math.PI);
        ctx.translate(-imgCenterX, -imgCenterY);
        ctx.globalAlpha = 0.9;
        ctx.drawImage(img, imgCenterX - drawWidth / 2, imgCenterY - drawHeight / 2, drawWidth, drawHeight);
        ctx.restore();
      }

      // Slice border, thin divider
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
      ctx.stroke();

      // Text, auto-scaled — flip upright on left/bottom half (matches spin-wheel-preview.svg)
      ctx.save();
      let labelAngle = startAngle + sliceAngle / 2;
      let labelRadius = radius * 0.62;
      if (labelAngle > Math.PI / 2 && labelAngle < (3 * Math.PI) / 2) {
        labelAngle += Math.PI;
        labelRadius = -labelRadius;
      }
      ctx.rotate(labelAngle);
      const maxTextWidth = radius * 0.52;
      const labelLayout = layoutSliceLabel(
        ctx,
        entry.text,
        maxTextWidth,
        segmentFontPx,
        minLabelFont,
        entryCount,
      );
      drawSliceLabelText(ctx, labelRadius, labelLayout);
      ctx.restore();
    });

    // Thin outer rim (stroke only, no thick filled donut)
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(15, 23, 42, 0.28)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Center hub, drop shadow only in dark mode (light mode: no glow under wheel)
    const hubUseShadow = isDark;
    ctx.shadowColor = hubUseShadow ? "rgba(0,0,0,0.2)" : "transparent";
    ctx.shadowBlur = hubUseShadow ? 10 : 0;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, 2 * Math.PI);
    const hubGrad = ctx.createRadialGradient(0, -10, 0, 0, 0, 30);
    hubGrad.addColorStop(0, "#ffffff");
    hubGrad.addColorStop(1, "#e2e8f0");
    ctx.fillStyle = hubGrad;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, 2 * Math.PI);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    ctx.stroke();

    // "SPIN" text
    ctx.fillStyle = "#475569";
    ctx.font = `800 ${spinFontPx}px 'Inter', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SPIN", 0, 0);

    ctx.restore();
  };

  // Update pointer color based on current rotation (no canvas work)
  const updatePointerColor = (deg: number) => {
    const ptr = pointerRef.current;
    if (!ptr) return;
    const colors = sliceColorsRef.current;
    if (colors.length === 0) return;
    const sliceArc = 360 / colors.length;
    const normAngle = ((360 - deg) % 360 + 360) % 360;
    const hitIndex = Math.floor(normAngle / sliceArc) % colors.length;
    ptr.style.borderRightColor = colors[hitIndex];
  };

  // Apply CSS rotation to the canvas (GPU-composited, zero canvas redraws)
  const setCanvasRotation = (deg: number) => {
    const canvas = canvasRef.current;
    if (canvas) {
      // translateZ(0) promotes a crisp composited layer when rotating (avoids softening).
      canvas.style.transform = `rotate(${deg}deg) translateZ(0)`;
    }
  };

  // Helper to darken colors for gradient
  const adjustColorBrightness = (hex: string, percent: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const B = ((num >> 8) & 0x00ff) + amt;
    const G = (num & 0x0000ff) + amt;
    return (
      "#" +
      (
        0x1000000 +
        (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
        (B < 255 ? (B < 1 ? 0 : B) : 255) * 0x100 +
        (G < 255 ? (G < 1 ? 0 : G) : 255)
      )
        .toString(16)
        .slice(1)
    );
  };

  const addBulkEntries = () => {
    const parsed = bulkPasteText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .map((line) => line.slice(0, MAX_ENTRY_TEXT_LEN));

    if (parsed.length === 0) {
      toast.error("Add at least one line with text.");
      return;
    }

    const lines = parsed.slice(0, MAX_BULK_LINES);
    if (parsed.length > MAX_BULK_LINES) {
      toast.message(`Only the first ${MAX_BULK_LINES} lines were added.`);
    }

    if (isControlled) {
      const current = labelsFromEntries(entries);
      commitEntries(
        mergeEntriesFromLabels(entries, [...current, ...lines], colorForLabel),
      );
      setBulkPasteText("");
      playSoundEffect("click");
      toast.success(`Added ${lines.length} entr${lines.length === 1 ? "y" : "ies"}.`);
      return;
    }

    commitEntries((prev) => {
      let colorIdx = prev.length;
      const additions: WheelEntry[] = lines.map((text, i) => ({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 9)}`,
        text,
        color: defaultColors[colorIdx++ % defaultColors.length],
        active: true,
      }));
      return [...prev, ...additions];
    });
    setBulkPasteText("");
    playSoundEffect("click");
    toast.success(`Added ${lines.length} entr${lines.length === 1 ? "y" : "ies"}.`);

    if (typeof window !== "undefined") {
      (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag?.(
        "event",
        "wheel_customized",
        {
          event_category: "engagement",
          event_label: "bulk_added_options",
          value: lines.length,
        },
      );
    }
  };

  const removeEntry = (id: string) => {
    if (entries.length > 2) {
      commitEntries(entries.filter((entry) => entry.id !== id));
      playSoundEffect("click");
      toast.success("Entry removed!");
    } else {
      toast.error("You need at least 2 entries!");
    }
  };

  const updateEntry = (id: string, text: string) => {
    const capped = text.slice(0, MAX_ENTRY_TEXT_LEN);
    const labelColor = colorForLabel?.(capped);
    commitEntries(
      entries.map((entry) =>
        entry.id === id
          ? { ...entry, text: capped, ...(labelColor ? { color: labelColor } : {}) }
          : entry,
      ),
    );
  };

  const updateEntryColor = (id: string, color: string) => {
    setEntries(
      entries.map((entry) => (entry.id === id ? { ...entry, color } : entry))
    );
    playSoundEffect("click");
  };

  const updateEntryImage = (id: string, imageUrl: string) => {
    setEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, imageUrl: imageUrl || undefined } : entry
      )
    );
    playSoundEffect("click");
  };

  const toggleEntry = (id: string) => {
    commitEntries(
      entries.map((entry) =>
        entry.id === id ? { ...entry, active: !entry.active } : entry,
      ),
    );
    playSoundEffect("click");
  };

  const shuffleEntries = () => {
    const shuffled = shuffle(entries);
    commitEntries(shuffled);
    playSoundEffect("click");
    toast.success("Entries shuffled!");
  };

  const sortEntries = () => {
    const sorted = [...entries].sort((a, b) => a.text.localeCompare(b.text));
    commitEntries(sorted);
    playSoundEffect("click");
    toast.success("Entries sorted alphabetically!");
  };

  const resetEntries = () => {
    if (isControlled && entryLabels?.length) {
      commitEntries(entriesFromLabels(entryLabels, colorForLabel));
    } else {
      const reset = [
        { id: "1", text: "Jahangir", color: defaultColors[0], active: true },
        { id: "2", text: "Mudabber", color: defaultColors[1], active: true },
        { id: "3", text: "Faisal", color: defaultColors[2], active: true },
        { id: "4", text: "Jacob", color: defaultColors[3], active: true },
        { id: "5", text: "Casey", color: defaultColors[4], active: true },
        { id: "6", text: "Sila", color: defaultColors[5], active: true },
        { id: "7", text: "Huda", color: defaultColors[6], active: true },
      ];
      commitEntries(reset);
    }
    setWinner(null);
    setWinnerId("");
    setWinnerColor("");
    setShowWinnerDialog(false);
    setEntriesPageIndex(0);
    setSpinDurationSeconds(DEFAULT_SPIN_DURATION_SECONDS);
    lastSliderValueRef.current = DEFAULT_SPIN_DURATION_SECONDS;
    rotationRef.current = 0;
    setRotation(0);
    setCanvasRotation(0);
    playSoundEffect("click");
    toast.success("Wheel reset to defaults!");
  };

  const clearAllEntries = () => {
    if (entries.length === 0) return;
    if (
      !window.confirm(
        "Remove every entry from the wheel? Use Reset afterward if you want the sample names back.",
      )
    ) {
      return;
    }
    commitEntries([]);
    setWinner(null);
    setWinnerId("");
    setWinnerColor("");
    setShowWinnerDialog(false);
    setEntriesPageIndex(0);
    rotationRef.current = 0;
    setRotation(0);
    setCanvasRotation(0);
    playSoundEffect("click");
    toast.success("All entries cleared.");
  };

  const removeWinner = () => {
    if (winnerId && entries.length > 2) {
      commitEntries(entries.filter((entry) => entry.id !== winnerId));
      playSoundEffect("click");
      toast.success(`${winner} removed from the wheel!`);
      setShowWinnerDialog(false);
      setWinner(null);
      setWinnerId("");
      setWinnerColor("");
    } else if (entries.length <= 2) {
      toast.error("Cannot remove - at least 2 entries are required!");
    }
  };

  const spinWheel = () => {
    const activeEntries = entries.filter((entry) => entry.active);
    if (isSpinningRef.current || activeEntries.length < 2) return;

    warmUpAudio();
    spinAbortRef.current = false;
    stopAllSpinWheelSounds();
    clearSpinTimeouts();

    // Stop continuous spin
    if (continuousSpinRef.current !== null) {
      cancelAnimationFrame(continuousSpinRef.current);
      continuousSpinRef.current = null;
    }

    // Block via ref immediately (no React render), then sync state
    isSpinningRef.current = true;
    setIsSpinning(true);
    setWinner(null);
    setLastSpinEntryCount(activeEntries.length);
    incrementSpinCounter();
    triggerHaptic("medium");

    // Track spin event
    gtagEvent("wheel_spin", {
      event_category: "engagement",
      event_label: "user_spun_wheel",
    });

    // WheelOfNames-style physics: moderate rotations, smooth cubic deceleration
    const durationSeconds = prefersReducedMotion
      ? Math.min(1.2, spinDurationSeconds)
      : spinDurationSeconds;
    const spins = prefersReducedMotion
      ? 1.2 + cryptoRandom() * 0.4
      : durationSeconds * 1.35 + 1.8 + cryptoRandom() * 2.4;
    const extraDegrees = cryptoRandom() * 360;
    const totalRotation = spins * 360 + extraDegrees;

    const startRotation = rotationRef.current;
    const duration = durationSeconds * 1000;
    const startTime = performance.now();

    const sliceAngle = 360 / activeEntries.length;
    let lastSegmentIndex = -1;

    const getCurrentSegment = (rot: number): number => {
      return Math.floor(((360 - rot) % 360 + 360) % 360 / sliceAngle) % activeEntries.length;
    };

    // Smooth power curve, feels like real friction
    const ease = (t: number): number => 1 - Math.pow(1 - t, 3.5);

    const animate = (now: number) => {
      if (spinAbortRef.current) return;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = ease(progress);

      const newRotation = (startRotation + totalRotation * easedProgress) % 360;
      rotationRef.current = newRotation;

      // Tick on EVERY segment crossing, volume fades as wheel slows
      const currentSegment = getCurrentSegment(newRotation);
      if (currentSegment !== lastSegmentIndex) {
        const speed = 1 - progress; // 1 at start, 0 at end
        const volume = 0.15 + speed * 0.45; // louder when fast, softer when slow
        playSoundEffect("tick", volume);
        // Pointer bounce
        const ptr = pointerRef.current;
        if (ptr) {
          ptr.style.transform = "translateY(-50%) translateX(30%) scale(0.85)";
          requestAnimationFrame(() => {
            ptr.style.transform = "translateY(-50%) translateX(30%) scale(1)";
          });
        }
        lastSegmentIndex = currentSegment;
      }

      setCanvasRotation(newRotation);
      updatePointerColor(newRotation);

      if (progress < 1) {
        spinAnimationRef.current = requestAnimationFrame(animate);
      } else {
        // Animation complete
        const finalRotation = newRotation % 360;
        const winningIndex = getCurrentSegment(finalRotation);
        const winningEntry = activeEntries[winningIndex];

        // Sync CSS rotation + pointer, then update React state
        rotationRef.current = finalRotation;
        setCanvasRotation(finalRotation);
        updatePointerColor(finalRotation);
        setRotation(finalRotation);
        setWinner(winningEntry.text);
        // Use the color the slice was actually painted with. Wheels with 2 to 4 slices
        // paint from fewEntryColors, not entry.color, so entry.color could differ.
        setWinnerColor(sliceColorsRef.current[winningIndex] ?? winningEntry.color);
        setWinnerId(winningEntry.id);
        isSpinningRef.current = false;
        setIsSpinning(false);
        spinAnimationRef.current = null;

        scheduleSpinTimeout(() => {
          if (spinAbortRef.current) return;
          playSoundEffect("win");
          setShowWinnerDialog(true);

          // Confetti respects prefers-reduced-motion
          if (!prefersReducedMotion) {
            // Left side party popper
            confetti({
              particleCount: 100,
              spread: 60,
              origin: { x: 0.2, y: 0.6 },
              angle: 60,
              colors: ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#54a0ff"],
            });

            // Right side party popper
            confetti({
              particleCount: 100,
              spread: 60,
              origin: { x: 0.8, y: 0.6 },
              angle: 120,
              colors: ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#54a0ff"],
            });

            // Center burst
            scheduleSpinTimeout(() => {
              confetti({
                particleCount: 150,
                spread: 100,
                origin: { y: 0.5 },
                colors: ["#ff6b6b", "#feca57", "#48dbfb", "#ff9ff3", "#54a0ff"],
              });
            }, 200);
          }
        }, 300);
      }
    };

    spinAnimationRef.current = requestAnimationFrame(animate);
  };

  const activeEntries = entries.filter((entry) => entry.active);
  const segmentColors = activeEntries.map((e) => e.color);
  const entriesTotalPages = Math.max(1, Math.ceil(entries.length / ENTRIES_PAGE_SIZE));
  const pagedEntries = entries.slice(
    entriesPageIndex * ENTRIES_PAGE_SIZE,
    entriesPageIndex * ENTRIES_PAGE_SIZE + ENTRIES_PAGE_SIZE,
  );
  const isDarkSurface =
    resolvedTheme === "dark" ||
    (resolvedTheme !== "light" &&
      typeof document !== "undefined" &&
      document.documentElement.classList.contains("dark"));
  const cardSurfaceHex = isDarkSurface ? "#23232A" : "#ffffff";
  const winnerTextOnColor = winnerColor
    ? contrastForeground(winnerColor)
    : "#FFFFFF";
  const winnerTextOnCard = winnerColor
    ? readableOnSurface(winnerColor, cardSurfaceHex)
    : undefined;

  return (
    <>
      {/* Grid on lg+: wheel + panel share the row (no extra empty strip next to the scrollbar). */}
      <div
        className={`w-full px-4 sm:px-6 lg:px-6 xl:px-8 grid grid-cols-1 ${
          streamerMode || compactEmbed
            ? ""
            : "lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_400px] 2xl:grid-cols-[minmax(0,1fr)_420px]"
        } gap-8 lg:gap-5 xl:gap-6 items-start ${className ?? ""}`}
      >
        <div className="flex flex-col items-center justify-center gap-3 sm:gap-4 w-full min-w-0">
        {streamerToggle && !compactEmbed ? (
          <StreamerControls
            streamerMode={streamerMode}
            onStreamerModeChange={toggleStreamerMode}
            streamBg={streamBg}
            onStreamBgChange={setStreamBg}
            onCopyLink={copyShareLink}
            shareEnabled={shareEnabled}
            segmentColors={segmentColors}
          />
        ) : null}
        {/* Wheel Card */}
        <button
          type="button"
          className="w-full max-w-[380px] xs:max-w-[420px] sm:max-w-[500px] md:max-w-[560px] lg:max-w-[580px] xl:max-w-[620px] 2xl:max-w-[660px] mx-auto relative block rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed"
          onClick={spinWheel}
          onTouchStart={warmUpAudio}
          onPointerDown={warmUpAudio}
          disabled={isSpinning || activeEntries.length < 2}
          aria-label="Spin the wheel"
        >
          {/* The canvas spins with a CSS rotate(). A rotated square's bounding box is up to
              1.41x wider than the square, which made phones scroll sideways. This wrapper is
              exactly the canvas's size and clips only the transparent corners of the rotated box.
              The pointer below stays outside it on purpose, so it is not clipped. */}
          <span className="block w-full overflow-hidden rounded-full">
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Spin wheel showing your entries. Use the Spin the Wheel button below to spin."
              // Inline width keeps the layout size independent of the backing size even if the
              // stylesheet fails to load; without it each redraw doubled the canvas (DPR 2).
              style={{ width: "100%" }}
              className={`w-full h-auto max-w-full aspect-square block rounded-full touch-manipulation [transform-origin:center] [image-rendering:auto] ${isSpinning || activeEntries.length < 2
                ? "cursor-not-allowed"
                : "cursor-pointer"
                }`}
            />
          </span>
          {/* Pointer, pure HTML, bounces on each tick */}
          <div
            ref={pointerRef}
            className={`absolute top-1/2 right-0 -translate-y-1/2 translate-x-[30%] w-0 h-0 pointer-events-none dark:drop-shadow-[2px_2px_3px_rgba(0,0,0,0.45)] ${activeEntries.length === 0 ? "opacity-0" : "opacity-100"}`}
            style={{
              borderTop: "18px solid transparent",
              borderBottom: "18px solid transparent",
              borderRight: "36px solid #ef4444",
              transition: "transform 80ms ease-out, border-right-color 60ms",
              willChange: "transform",
            }}
          />
        </button>

        {/* Spin Button */}
        <div className="w-full max-w-[380px] xs:max-w-[420px] sm:max-w-[500px] md:max-w-[560px] lg:max-w-[580px] xl:max-w-[620px] 2xl:max-w-[660px] mx-auto space-y-2">
          <Button
            onClick={spinWheel}
            onTouchStart={warmUpAudio}
            onPointerDown={warmUpAudio}
            disabled={isSpinning || activeEntries.length < 2}
            size="lg"
            className={
              streamerMode
                ? "text-sm sm:text-base lg:text-lg font-bold px-6 sm:px-8 lg:px-10 py-3 sm:py-4 h-auto w-full rounded-xl border-2 !bg-transparent hover:!bg-transparent hover:!opacity-90 shadow-none touch-manipulation tracking-wide !text-[color:var(--stream-fg)] !border-[color:var(--stream-fg)] hover:!text-[color:var(--stream-fg)] [&_svg]:!text-[color:var(--stream-fg)]"
                : "text-sm sm:text-base lg:text-lg font-bold px-6 sm:px-8 lg:px-10 py-3 sm:py-4 h-auto bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground w-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none rounded-xl border-t border-white/20 relative overflow-hidden group touch-manipulation tracking-wide"
            }
            style={
              streamerMode
                ? {
                    color: "var(--stream-fg)",
                    borderColor: "var(--stream-fg)",
                    backgroundColor: "transparent",
                  }
                : undefined
            }
          >
            {!streamerMode ? (
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
            ) : null}
            {isSpinning ? (
              <>
                <div className="animate-spin mr-2.5 h-4 w-4 sm:h-5 sm:w-5 border-[3px] border-white/30 border-t-white rounded-full relative z-10" />
                <span className="relative z-10">Spinning...</span>
              </>
            ) : (
              <>
                <Play className="mr-2.5 h-4 w-4 sm:h-5 sm:w-5 fill-current relative z-10" />
                <span className="relative z-10">{spinButtonLabel ?? "SPIN THE WHEEL"}</span>
              </>
            )}
          </Button>

          {activeEntries.length < 2 && (
            <div
              className="flex items-center justify-center gap-2"
              style={streamerMode ? { color: "var(--stream-fg)" } : undefined}
            >
              {!streamerMode ? (
                <div className="w-1.5 h-1.5 rounded-full bg-destructive animate-pulse" />
              ) : null}
              <p className={`text-xs font-medium ${streamerMode ? "" : "text-destructive"}`}>
                Add at least 2 active entries to spin
              </p>
            </div>
          )}
        </div>

        {/* Winner Display */}
        {winner && !streamerMode ? (
          <Card
            className="w-full max-w-[380px] xs:max-w-[420px] sm:max-w-[500px] md:max-w-[560px] lg:max-w-[580px] xl:max-w-[620px] 2xl:max-w-[660px] mx-auto border-2 shadow-2xl animate-in fade-in zoom-in-95 duration-500 relative overflow-hidden backdrop-blur-xl"
            style={{
              background: `linear-gradient(135deg, ${winnerColor}24 0%, hsl(var(--card) / 0.96) 44%, ${winnerColor}18 100%)`,
              borderColor: winnerColor,
              boxShadow: `0 22px 70px ${winnerColor}22, inset 0 1px 0 rgba(255,255,255,0.16)`,
            }}
          >
            <div
              className="absolute inset-x-0 top-0 h-1"
              style={{ backgroundColor: winnerColor }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-white/12 via-transparent to-black/5" />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-60 motion-safe:animate-[pulse_2.8s_ease-in-out_infinite]" />

            <div className="relative z-10 flex flex-col items-center px-4 py-4 sm:px-6 sm:py-5">
              <div
                className="mb-3 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[11px] font-black uppercase tracking-wide shadow-sm"
                style={{
                  color: winnerTextOnCard,
                  borderColor: `${winnerColor}66`,
                  backgroundColor: `${winnerColor}16`,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Winner selected
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              </div>

              <div className="flex w-full items-center justify-center gap-3">
                <div
                  className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:flex"
                  style={{
                    color: winnerTextOnCard,
                    borderColor: `${winnerColor}55`,
                    backgroundColor: `${winnerColor}14`,
                  }}
                >
                  <PartyPopper className="h-5 w-5" aria-hidden="true" />
                </div>

                <div className="min-w-0 text-center">
                  <p
                    className="text-2xl font-black leading-tight tracking-normal sm:text-3xl lg:text-4xl"
                    style={{
                      color: winnerTextOnCard,
                      textShadow: `0 0 22px ${winnerColor}33`,
                    }}
                  >
                    {winner}
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground sm:text-sm">
                    <Trophy
                      className="h-4 w-4"
                      style={{ color: winnerTextOnCard }}
                      aria-hidden="true"
                    />
                    <span>Final pick</span>
                  </div>
                </div>

                <div
                  className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border sm:flex"
                  style={{
                    color: winnerTextOnCard,
                    borderColor: `${winnerColor}55`,
                    backgroundColor: `${winnerColor}14`,
                  }}
                >
                  <PartyPopper className="h-5 w-5" aria-hidden="true" />
                </div>
              </div>
            </div>
          </Card>
        ) : null}

        </div>

        {/* Controls Section, sidebar on desktop; collapsible below wheel in stream mode */}
        {!compactEmbed ? (
        <>
        {streamerMode ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full max-w-[660px] mx-auto gap-2 border-2 !bg-transparent hover:!bg-transparent hover:!opacity-90 shadow-none !text-[color:var(--stream-fg)] !border-[color:var(--stream-fg)] hover:!text-[color:var(--stream-fg)] [&_svg]:!text-[color:var(--stream-fg)]"
            style={{
              color: "var(--stream-fg)",
              borderColor: "var(--stream-fg)",
              backgroundColor: "transparent",
            }}
            onClick={() => setStreamEntriesExpanded((v) => !v)}
            aria-expanded={streamEntriesExpanded}
          >
            Manage entries ({activeEntries.length})
            <ChevronDown
              className={`h-4 w-4 transition-transform ${streamEntriesExpanded ? "rotate-180" : ""}`}
            />
          </Button>
        ) : null}
        <div
          className={`w-full min-w-0 ${streamerMode ? "max-w-[660px] mx-auto mt-2" : "mt-8 lg:mt-0 lg:z-40"} ${streamerMode && !streamEntriesExpanded ? "hidden" : ""}`}
        >
        <Card
          className={`p-4 lg:p-6 border shadow-xl relative overflow-hidden w-full flex flex-col rounded-2xl ${
            streamerMode
              ? "bg-transparent"
              : "bg-card/95 border-border/50 backdrop-blur-xl"
          }`}
          style={chromaCardStyle}
        >
          {/* Header */}
          <div className="mb-4 relative z-10 flex-shrink-0">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 lg:h-6 bg-primary rounded-full shadow-[0_0_10px_rgba(var(--primary),0.5)]" />
                <h2 className="text-base lg:text-lg font-bold text-foreground tracking-tight">
                  Manage Entries
                </h2>
              </div>
              <Badge
                variant="secondary"
                className="text-xs font-semibold px-2.5 py-0.5 bg-primary text-primary-foreground border-0"
              >
                {activeEntries.length} Active
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground ml-3.5 font-medium">
              {hideBulkPaste
                ? "Edit entries in the list below"
                : "Paste entries below or edit them in the list"}
            </p>
          </div>

          <Separator className="mb-3 lg:mb-4 flex-shrink-0" />

          {/* Bulk paste, one entry per line */}
          {!hideBulkPaste ? (
          <div className="mb-3 lg:mb-4 relative z-10 flex-shrink-0">
            <label className="text-[10px] lg:text-[11px] font-bold text-foreground/80 mb-1.5 lg:mb-2 flex items-center gap-1.5 uppercase tracking-wide">
              <div className="w-1 h-1 rounded-full bg-primary" />
              Bulk add entries
            </label>
            <p className="text-[10px] text-muted-foreground mb-2 leading-snug">
              {bulkPlaceholder.hint} Longer names are trimmed to {MAX_ENTRY_TEXT_LEN} characters. Up
              to {MAX_BULK_LINES} lines at once.
            </p>
            <Textarea
              value={bulkPasteText}
              onChange={(e) => setBulkPasteText(e.target.value)}
              placeholder={bulkPlaceholder.sample}
              rows={5}
              className="min-h-[120px] lg:min-h-[160px] text-xs lg:text-sm border-2 border-border focus-visible:border-primary bg-background/80 backdrop-blur-sm resize-y font-medium leading-relaxed placeholder:text-muted-foreground/70"
              aria-label="Paste multiple wheel entries, one per line"
              style={opaqueThemeStyle}
            />
            <Button
              type="button"
              onClick={addBulkEntries}
              disabled={isSpinning}
              variant="outline"
              size="sm"
              className="mt-2 w-full h-9 lg:h-10 text-xs lg:text-sm font-semibold border-2 border-primary/35 bg-background text-foreground shadow-sm hover:bg-primary/10 hover:text-foreground hover:border-primary/55 [&_svg]:text-foreground dark:border-border dark:hover:border-primary/40"
              style={opaqueThemeStyle}
            >
              <ListPlus className="h-3.5 w-3.5 lg:h-4 lg:w-4 mr-1.5" />
              Add all lines to wheel
            </Button>
          </div>
          ) : null}

          {/* Action Buttons */}
          <div className="mb-3 lg:mb-4 relative z-10 flex-shrink-0">
            <label className="text-[10px] lg:text-[11px] font-bold text-foreground/80 mb-1.5 lg:mb-2 flex items-center gap-1.5 uppercase tracking-wide">
              <div className="w-1 h-1 rounded-full bg-primary" />
              Quick Actions
            </label>
            <div className="grid grid-cols-2 gap-1.5 lg:gap-2">
              <Button
                onClick={shuffleEntries}
                disabled={isSpinning}
                variant="outline"
                size="sm"
                className="h-8 lg:h-9 text-[10px] lg:text-[11px] font-bold hover:bg-blue-50 hover:border-blue-500 hover:text-blue-600 transition-all border-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                style={opaqueThemeStyle}
              >
                <Shuffle className="h-3 w-3 lg:h-3.5 lg:w-3.5 mr-0.5 lg:mr-1" />
                Shuffle
              </Button>
              <Button
                onClick={sortEntries}
                disabled={isSpinning}
                variant="outline"
                size="sm"
                className="h-8 lg:h-9 text-[10px] lg:text-[11px] font-bold hover:bg-purple-50 hover:border-purple-500 hover:text-purple-600 transition-all border-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                style={opaqueThemeStyle}
              >
                <ArrowUpDown className="h-3 w-3 lg:h-3.5 lg:w-3.5 mr-0.5 lg:mr-1" />
                Sort
              </Button>
              <Button
                onClick={resetEntries}
                disabled={isSpinning}
                variant="outline"
                size="sm"
                className="h-8 lg:h-9 text-[10px] lg:text-[11px] font-bold hover:bg-amber-50 hover:border-amber-500 hover:text-amber-700 transition-all border-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                style={opaqueThemeStyle}
              >
                <RotateCcw className="h-3 w-3 lg:h-3.5 lg:w-3.5 mr-0.5 lg:mr-1" />
                Reset
              </Button>
              <Button
                onClick={clearAllEntries}
                disabled={isSpinning || entries.length === 0}
                variant="outline"
                size="sm"
                className="h-8 lg:h-9 text-[10px] lg:text-[11px] font-bold hover:bg-red-50 hover:border-red-500 hover:text-red-600 transition-all border-2 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                style={opaqueThemeStyle}
              >
                <ListX className="h-3 w-3 lg:h-3.5 lg:w-3.5 mr-0.5 lg:mr-1" />
                Clear all
              </Button>
            </div>
          </div>

          {/* Spin timer */}
          <div className="mb-3 lg:mb-4 relative z-10 flex-shrink-0">
            <label
              htmlFor="spin-duration-slider"
              className="mb-1.5 lg:mb-2 flex items-center gap-1.5 text-[10px] lg:text-[11px] font-bold text-foreground/80 uppercase tracking-wide"
            >
              <div className="w-1 h-1 rounded-full bg-primary" />
              Spin timer
            </label>
            <div
              className="rounded-xl border-2 border-border bg-background/80 px-3 py-2.5 shadow-sm"
              style={opaqueThemeStyle}
            >
              <p
                className="mb-2 text-center text-xl font-bold tabular-nums text-primary"
                aria-live="polite"
                aria-atomic="true"
                data-testid="spin-duration-value"
              >
                {formatSpinDuration(spinDurationSeconds)}
              </p>
              <div className="flex items-center gap-3">
                <Clock3
                  className="h-4 w-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <Slider
                  id="spin-duration-slider"
                  value={[spinDurationSeconds]}
                  min={MIN_SPIN_DURATION_SECONDS}
                  max={MAX_SPIN_DURATION_SECONDS}
                  step={1}
                  disabled={isSpinning}
                  onPointerDown={warmUpAudio}
                  onTouchStart={warmUpAudio}
                  onKeyDown={warmUpAudio}
                  onValueChange={handleSpinDurationChange}
                  aria-valuetext={formatSpinDuration(spinDurationSeconds)}
                  aria-label="Wheel spin timer in seconds"
                  className="flex-1 py-2"
                />
              </div>
              <div className="mt-1 flex items-center justify-between pl-7 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
                <span>{formatSpinDuration(MIN_SPIN_DURATION_SECONDS)} fast</span>
                <span>{formatSpinDuration(MAX_SPIN_DURATION_SECONDS)} max</span>
              </div>
            </div>
          </div>

          <Separator className="mb-3 lg:mb-4 flex-shrink-0" />

          {/* Entries List, paginated; lg+ collapsible header so the panel stays short and avoids overlapping page content */}
          <div className="relative z-10 flex flex-col">
            <div className="lg:hidden text-[10px] font-bold text-foreground/80 mb-1.5 flex items-center justify-between uppercase tracking-wide flex-shrink-0">
              <span className="flex items-center gap-1.5">
                <div className="w-1 h-1 rounded-full bg-primary" />
                Entries List
              </span>
              <span
                className="text-muted-foreground font-bold text-[9px] bg-muted px-1.5 py-0.5 rounded-full"
                style={opaqueThemeStyle}
              >
                {entries.length} Total
              </span>
            </div>
            <button
              type="button"
              id="entries-list-heading"
              aria-expanded={desktopEntriesListExpanded}
              aria-controls="entries-list-panel"
              aria-label={
                desktopEntriesListExpanded
                  ? "Collapse entries list"
                  : "Expand entries list"
              }
              onClick={() => setDesktopEntriesListExpanded((o) => !o)}
              className="hidden lg:flex text-[11px] font-bold text-foreground/80 mb-2 w-full items-center justify-between gap-2 uppercase tracking-wide flex-shrink-0 rounded-lg text-left cursor-pointer px-2 py-1.5 -mx-2 hover:bg-muted/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <span className="flex items-center gap-1.5 min-w-0">
                <div className="w-1 h-1 rounded-full bg-primary flex-shrink-0" />
                <span className="truncate">Entries List</span>
                <span className="text-[9px] font-normal normal-case text-muted-foreground truncate">
                  {desktopEntriesListExpanded ? "Hide" : "Expand"}
                </span>
              </span>
              <span className="flex items-center gap-1.5 flex-shrink-0">
                <span
                  className="text-muted-foreground font-bold text-[10px] bg-muted px-2 py-0.5 rounded-full"
                  style={opaqueThemeStyle}
                >
                  {entries.length} Total
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${desktopEntriesListExpanded ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </span>
            </button>

            <div
              id="entries-list-panel"
              role="region"
              aria-label="Entries list"
              className={
                desktopEntriesListExpanded
                  ? "block"
                  : "max-lg:block lg:hidden"
              }
            >
            {entries.length === 0 ? (
              <div className="text-center py-6 lg:py-8 px-3 lg:px-4 border-2 border-dashed border-primary/30 rounded-lg bg-primary/5 backdrop-blur-sm">
                <div className="text-3xl lg:text-4xl mb-2 lg:mb-3 animate-bounce">
                  🎯
                </div>
                <p className="text-xs lg:text-sm font-bold text-foreground mb-1 lg:mb-1.5">
                  No Entries Yet
                </p>
                <p className="text-[10px] lg:text-[11px] text-muted-foreground leading-relaxed">
                  Paste one name per line here, then tap Add all lines to wheel
                </p>
              </div>
            ) : (
              <>
                {entriesTotalPages > 1 && (
                  <div className="flex items-center justify-between gap-2 mb-2 flex-shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 px-2 lg:px-2.5"
                      disabled={entriesPageIndex <= 0}
                      onClick={() => setEntriesPageIndex((p) => Math.max(0, p - 1))}
                      aria-label="Previous page of entries"
                      style={opaqueThemeStyle}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="text-[10px] lg:text-[11px] font-semibold text-muted-foreground tabular-nums">
                      Page {entriesPageIndex + 1} of {entriesTotalPages}
                      <span className="text-muted-foreground font-normal">
                        {" "}
                        · {entriesPageIndex * ENTRIES_PAGE_SIZE + 1} to{" "}
                        {Math.min(
                          (entriesPageIndex + 1) * ENTRIES_PAGE_SIZE,
                          entries.length,
                        )}
                      </span>
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-8 px-2 lg:px-2.5"
                      disabled={entriesPageIndex >= entriesTotalPages - 1}
                      onClick={() =>
                        setEntriesPageIndex((p) =>
                          Math.min(entriesTotalPages - 1, p + 1),
                        )
                      }
                      aria-label="Next page of entries"
                      style={opaqueThemeStyle}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}

                <div className="space-y-2">
              {pagedEntries.map((entry, index) => (
                <div
                  key={entry.id}
                  className={`group flex items-center gap-2 p-2 rounded-lg border transition-all duration-200 ${entry.active
                    ? "bg-card border-border/50 hover:border-primary/30 hover:shadow-sm"
                    : "bg-muted/30 border-transparent opacity-60 hover:opacity-80"
                    }`}
                  style={opaqueThemeStyle}
                >
                  {/* Entry Number (global index) */}
                  <div className="flex items-center justify-center min-w-[20px] lg:min-w-[24px] h-5 lg:h-6 rounded-md bg-muted border border-border flex-shrink-0">
                    <span className="text-[9px] lg:text-[10px] font-bold text-foreground">
                      {entriesPageIndex * ENTRIES_PAGE_SIZE + index + 1}
                    </span>
                  </div>

                  {/* Toggle Active Button */}
                  <Button
                    onClick={() => toggleEntry(entry.id)}
                    size="icon"
                    variant="ghost"
                    className={`h-6 w-6 lg:h-7 lg:w-7 flex-shrink-0 transition-all rounded-md ${entry.active
                      ? "text-green-600 hover:text-white hover:bg-green-500 border border-green-300"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted border border-border"
                      }`}
                    title={entry.active ? "Deactivate" : "Activate"}
                    aria-label={
                      entry.active
                        ? `Deactivate entry ${entry.text || "untitled"}`
                        : `Activate entry ${entry.text || "untitled"}`
                    }
                  >
                    {entry.active ? (
                      <Check className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                    ) : (
                      <Minus className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                    )}
                  </Button>

                  {/* Color Picker */}
                  <div className="relative w-4 h-4 lg:w-5 lg:h-5 flex-shrink-0">
                    <div
                      className="w-4 h-4 lg:w-5 lg:h-5 rounded-full border-2 border-white dark:border-border shadow-sm ring-1 ring-black/10 transition-transform group-hover:scale-110 cursor-pointer overflow-hidden"
                      style={{ backgroundColor: entry.color }}
                    >
                      <input
                        type="color"
                        value={entry.color}
                        onChange={(e) =>
                          updateEntryColor(entry.id, e.target.value)
                        }
                        className="w-full h-full opacity-0 cursor-pointer"
                        title="Change color"
                        aria-label={`Color for entry ${entry.text || "untitled"}`}
                        disabled={!entry.active}
                      />
                    </div>
                  </div>

                  {/* Image Upload Button */}
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      aria-label={
                        entry.imageUrl
                          ? "Change image for this wheel entry"
                          : "Add image to this wheel entry"
                      }
                      title={
                        entry.imageUrl
                          ? "Change image for this wheel entry"
                          : "Add image to this wheel entry"
                      }
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const dataUrl = event.target?.result as string;
                            updateEntryImage(entry.id, dataUrl);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                      id={`image-upload-${entry.id}`}
                      disabled={!entry.active}
                    />
                    <label
                      htmlFor={`image-upload-${entry.id}`}
                      className={`h-6 w-6 lg:h-7 lg:w-7 flex-shrink-0 transition-all rounded-md flex items-center justify-center cursor-pointer ${entry.imageUrl
                        ? "text-blue-600 hover:text-white hover:bg-blue-500 border border-blue-300"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent"
                        } ${!entry.active ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      title={entry.imageUrl ? "Change image" : "Add image"}
                    >
                      <span className="sr-only">
                        {entry.imageUrl
                          ? `Change image for ${entry.text || "untitled"}`
                          : `Add image for ${entry.text || "untitled"}`}
                      </span>
                      <ImageIcon className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                    </label>
                  </div>

                  {/* Remove Image Button */}
                  {entry.imageUrl && entry.active && (
                    <Button
                      onClick={() => updateEntryImage(entry.id, "")}
                      size="icon"
                      variant="ghost"
                      className="h-6 w-6 lg:h-7 lg:w-7 flex-shrink-0 text-red-600 hover:text-white hover:bg-red-500 border border-transparent hover:border-red-400 rounded-md"
                      title="Remove image"
                      aria-label={`Remove image from ${entry.text || "untitled"}`}
                    >
                      <X className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                    </Button>
                  )}

                  {/* Entry Text Input */}
                  <Input
                    value={entry.text}
                    onChange={(e) => updateEntry(entry.id, e.target.value)}
                    maxLength={MAX_ENTRY_TEXT_LEN}
                    className={`flex-1 border-0 bg-transparent focus-visible:ring-1 focus-visible:ring-primary/50 px-1.5 lg:px-2 py-1 h-auto text-xs lg:text-sm font-semibold ${entry.active ? "text-foreground" : "text-muted-foreground"
                      }`}
                    disabled={!entry.active}
                    placeholder="Entry name"
                    aria-label={`Entry name ${entriesPageIndex * ENTRIES_PAGE_SIZE + index + 1}`}
                  />

                  {/* Remove Button */}
                  <Button
                    onClick={() => removeEntry(entry.id)}
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6 lg:h-7 lg:w-7 text-muted-foreground hover:text-white hover:bg-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all flex-shrink-0 border border-transparent hover:border-red-400 rounded-md"
                    title="Remove"
                    aria-label={`Remove entry ${entry.text || "untitled"}`}
                  >
                    <Trash2 className="h-3 w-3 lg:h-3.5 lg:w-3.5" aria-hidden="true" />
                  </Button>
                </div>
              ))}
                </div>
              </>
            )}
            </div>
          </div>
        </Card>
        </div>
        </>
        ) : null}
      </div>

      {/* Winner Dialog */}
      <Dialog open={showWinnerDialog} onOpenChange={setShowWinnerDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-center text-xl lg:text-2xl font-bold">
              🎉 We Have a Winner! 🎉
            </DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 lg:gap-6 py-4 lg:py-6">
            <div className="flex items-center gap-3 lg:gap-4">
              <PartyPopper className="h-10 w-10 lg:h-12 lg:w-12 text-yellow-500 animate-bounce" />
              <div
                className="px-6 py-4 lg:px-8 lg:py-6 rounded-xl shadow-2xl border-4 border-white transform hover:scale-105 transition-transform"
                style={{ backgroundColor: winnerColor }}
              >
                <p
                  className="text-2xl lg:text-3xl font-bold text-center drop-shadow-lg"
                  style={{ color: winnerTextOnColor }}
                >
                  {winner}
                </p>
              </div>
              <PartyPopper
                className="h-10 w-10 lg:h-12 lg:w-12 text-yellow-500 animate-bounce"
                style={{ animationDelay: "0.2s" }}
              />
            </div>
            <p className="text-base lg:text-lg text-muted-foreground text-center">
              Congratulations! 🎊
            </p>
            {resultProofSlug && winner ? (
              <ResultProofActions
                winners={[winner]}
                entryCount={lastSpinEntryCount}
                sourceSlug={resultProofSlug}
              />
            ) : null}
            <div className="flex gap-2 lg:gap-3 w-full">
              <Button
                onClick={() => setShowWinnerDialog(false)}
                size="lg"
                variant="outline"
                className="flex-1 text-sm lg:text-base"
              >
                Close
              </Button>
              {entries.length > 2 && (
                <Button
                  onClick={removeWinner}
                  size="lg"
                  variant="destructive"
                  className="flex-1 text-sm lg:text-base"
                >
                  <Trash2 className="mr-2 h-3.5 w-3.5 lg:h-4 lg:w-4" />
                  Remove Winner
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
