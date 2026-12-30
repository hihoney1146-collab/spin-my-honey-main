const BASE = "/film";
const SITE = "https://onlinespinwheel.fun";

export type FilmShape = "landscape" | "vertical";

type FilmFile = { width: number; src: string; type?: string };

/** Smallest first. The 4K file is AV1, so it stays small; the others play everywhere. */
const FILES: Record<FilmShape, FilmFile[]> = {
  landscape: [
    { width: 1280, src: `${BASE}/spin-wheel-film-720.mp4` },
    { width: 1920, src: `${BASE}/spin-wheel-film-1080.mp4` },
    { width: 3840, src: `${BASE}/spin-wheel-film-2160.mp4`, type: 'video/mp4; codecs="av01.0.12M.08"' },
  ],
  vertical: [
    { width: 720, src: `${BASE}/spin-wheel-film-vertical-720.mp4` },
    { width: 1080, src: `${BASE}/spin-wheel-film-vertical-1080.mp4` },
  ],
};

export const SITE_FILM = {
  name: "The half second before a spin wheel stops",
  description:
    "A 39-second film about Online Spin Wheel: type your names, spin, and see who it lands on. Free, no sign-up, on any screen.",
  poster: { landscape: `${BASE}/poster.webp`, vertical: `${BASE}/poster-vertical.webp` } as Record<FilmShape, string>,
  captions: `${BASE}/captions-en.vtt`,
};

type Connection = { saveData?: boolean; effectiveType?: string; downlink?: number };

/** The sharpest file this screen can show and this connection can carry. */
export function pickFilmFile(shape: FilmShape, boxWidth: number): string {
  const files = FILES[shape];
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  if (connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "")) return files[0].src;

  const ratio = window.devicePixelRatio || 1;
  // Full screen on a laptop, desktop or TV is where 4K shows; a phone screen has no pixels left for it.
  const large = files.find((file) => file.type);
  if (
    large?.type &&
    Math.max(screen.width, screen.height) * ratio >= 2500 &&
    (navigator.hardwareConcurrency ?? 4) >= 4 &&
    (connection?.downlink ?? 0) >= 10 &&
    document.createElement("video").canPlayType(large.type) === "probably"
  ) {
    return large.src;
  }

  // On a computer the film may go full screen, so it starts at 1080p at least.
  return shape === "vertical" && boxWidth * ratio <= files[0].width ? files[0].src : files[1].src;
}

export const siteFilmJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: SITE_FILM.name,
  description: SITE_FILM.description,
  thumbnailUrl: [`${SITE}${SITE_FILM.poster.landscape}`],
  uploadDate: "2026-12-31T00:00:00+05:00",
  duration: "PT39S",
  contentUrl: `${SITE}${FILES.landscape[1].src}`,
  inLanguage: "en",
  isFamilyFriendly: true,
});
