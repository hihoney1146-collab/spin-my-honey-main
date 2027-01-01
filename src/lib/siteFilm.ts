const BASE = "/film";
const SITE = "https://onlinespinwheel.fun";

export type FilmShape = "landscape" | "portrait";

type FilmFile = { width: number; src: string };

/** Light copy (30 fps) first, then the 60 fps one. All H.264, which phones and laptops decode in hardware. */
const FILES: Record<FilmShape, FilmFile[]> = {
  landscape: [
    { width: 1280, src: `${BASE}/site-tour-720p30.mp4` },
    { width: 1920, src: `${BASE}/site-tour-1080p60.mp4` },
  ],
  portrait: [
    { width: 720, src: `${BASE}/site-tour-portrait-720p30.mp4` },
    { width: 1080, src: `${BASE}/site-tour-portrait-1080p60.mp4` },
  ],
};

export const SITE_FILM = {
  name: "Online Spin Wheel: everything you can do, in 68 seconds",
  description:
    "A 68-second tour of Online Spin Wheel: paste your names, set the spin time, pick a winner, share the wheel, and try 33 more wheels for teachers, creators, Secret Santa and everyday choices. Free, no sign-up, on any screen.",
  poster: { landscape: `${BASE}/site-tour.webp`, portrait: `${BASE}/site-tour-portrait.webp` } as Record<FilmShape, string>,
  captions: `${BASE}/site-tour-en.vtt`,
};

/** Phones held upright get the 4:5 film. Everything else, a phone on its side included, gets the 16:9 one. */
export const PORTRAIT_QUERY = "(max-width: 639px) and (orientation: portrait)";

type Connection = { saveData?: boolean; effectiveType?: string };

export const lightFilmFile = (shape: FilmShape): string => FILES[shape][0].src;

/** The sharpest file this screen can show and this connection can carry. */
export function pickFilmFile(shape: FilmShape): string {
  const files = FILES[shape];
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  // A film in a small frame may still go full screen, so only a slow connection gets the light copy up front.
  if (connection?.saveData || /2g|3g/.test(connection?.effectiveType ?? "")) return files[0].src;

  return files[1].src;
}

const CHECK_MS = 1000;
/** Share of frames a device may miss in one second before that second counts as rough. */
const ROUGH = 0.12;

/**
 * Watches a playing film and calls `onRough` once when this device keeps missing frames, or when the
 * connection keeps running dry. Returns the clean-up.
 */
export function watchFilmPlayback(video: HTMLVideoElement, onRough: () => void): () => void {
  let total = 0;
  let dropped = 0;
  let rough = 0;
  let stalls = 0;
  let done = false;

  const giveUp = () => {
    if (done) return;
    done = true;
    stop();
    onRough();
  };
  const onWaiting = () => {
    // The wait before the first frame and the one after a seek are normal.
    if (video.currentTime > 0.5 && !video.seeking && ++stalls >= 2) giveUp();
  };
  const timer = window.setInterval(() => {
    const quality = video.getVideoPlaybackQuality?.();
    if (!quality) return;
    const seen = quality.totalVideoFrames - total;
    const missed = quality.droppedVideoFrames - dropped;
    total = quality.totalVideoFrames;
    dropped = quality.droppedVideoFrames;
    if (video.paused || video.seeking || document.hidden || seen < 15) return;
    rough = missed / seen > ROUGH ? rough + 1 : Math.max(0, rough - 1);
    if (rough >= 2) giveUp();
  }, CHECK_MS);
  const stop = () => {
    window.clearInterval(timer);
    video.removeEventListener("waiting", onWaiting);
  };

  video.addEventListener("waiting", onWaiting);
  return stop;
}

/** The frame on screen right now, to hold while another file loads. */
export function filmStill(video: HTMLVideoElement): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = Math.min(1280, video.videoWidth);
  canvas.height = Math.round((canvas.width * video.videoHeight) / video.videoWidth);
  try {
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

export const siteFilmJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "VideoObject",
  name: SITE_FILM.name,
  description: SITE_FILM.description,
  thumbnailUrl: [`${SITE}${SITE_FILM.poster.landscape}`],
  uploadDate: "2027-01-01T00:00:00+05:00",
  duration: "PT1M8S",
  contentUrl: `${SITE}${FILES.landscape[1].src}`,
  inLanguage: "en",
  isFamilyFriendly: true,
});
