import { useCallback, useEffect, useRef, useState } from "react";
import { PORTRAIT_QUERY, SITE_FILM, filmStill, lightFilmFile, pickFilmFile, watchFilmPlayback, type FilmShape } from "@/lib/siteFilm";

/** `from` is where to carry on when another file takes over; `paused` keeps a paused film paused. */
type Playing = { src: string; shape: FilmShape; poster: string; from: number; paused?: boolean };

const shapeForScreen = (): FilmShape => (window.matchMedia(PORTRAIT_QUERY).matches ? "portrait" : "landscape");

/**
 * The 68-second tour of the site. Until someone presses play this is a single lazy picture: no <video>
 * element, no player script and not one byte of video. On play it starts in 1080p at 60 frames a second; if
 * the device or the connection cannot keep up, a lighter copy takes over at the same moment of the film.
 * Turning a phone swaps in the film made for that shape, so nothing is ever cut off.
 */
export const SiteFilm = ({ className = "" }: { className?: string }) => {
  const [file, setFile] = useState<Playing | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const play = useCallback(() => {
    const shape = shapeForScreen();
    setFile({ src: pickFilmFile(shape), shape, poster: SITE_FILM.poster[shape], from: 0 });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !file) return;

    const swapTo = (src: string, shape: FilmShape) => {
      const from = video.ended ? 0 : video.currentTime || file.from;
      setFile({ src, shape, poster: filmStill(video) ?? SITE_FILM.poster[shape], from, paused: video.paused });
    };
    const isLight = file.src === lightFilmFile(file.shape);

    const stopWatching = isLight ? undefined : watchFilmPlayback(video, () => swapTo(lightFilmFile(file.shape), file.shape));

    const query = window.matchMedia(PORTRAIT_QUERY);
    const onTurn = () => {
      const shape = shapeForScreen();
      // In full screen the whole film stays in view whatever its shape, and a swap would interrupt it.
      if (shape === file.shape || document.fullscreenElement) return;
      swapTo(isLight ? lightFilmFile(shape) : pickFilmFile(shape), shape);
    };
    query.addEventListener?.("change", onTurn);

    return () => {
      stopWatching?.();
      query.removeEventListener?.("change", onTurn);
    };
  }, [file]);

  const onLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || !file) return;
    if (file.from > 0) video.currentTime = file.from;
    else video.focus({ preventScroll: true });
  };

  return (
    <figure className={`dz-film mx-auto ${className}`} data-shape={file?.shape}>
      <div className="dz-film__frame">
        {file ? (
          <video
            ref={videoRef}
            className="dz-film__media dz-film__video"
            src={file.src}
            poster={file.poster}
            controls
            autoPlay={!file.paused}
            playsInline
            preload="auto"
            aria-label={SITE_FILM.name}
            onLoadedMetadata={onLoadedMetadata}
          >
            <track kind="captions" src={SITE_FILM.captions} srcLang="en" label="English" />
          </video>
        ) : (
          <button type="button" onClick={play} className="dz-film__play" aria-label={`Play video: ${SITE_FILM.name}, with sound`}>
            <picture>
              <source media={PORTRAIT_QUERY} srcSet={SITE_FILM.poster.portrait} width={1080} height={1350} />
              <img
                src={SITE_FILM.poster.landscape}
                alt="Online Spin Wheel, a free random picker, open in a browser with seven names on the wheel"
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="dz-film__media"
              />
            </picture>
            <span aria-hidden="true" className="dz-film__badge">
              <span className="dz-film__disc">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <path d="M7 4.2v15.6a1 1 0 0 0 1.53.85l12.4-7.8a1 1 0 0 0 0-1.7L8.53 3.35A1 1 0 0 0 7 4.2Z" />
                </svg>
              </span>
              <span className="dz-film__label">
                Watch <span className="dz-film__time">1:08</span>
              </span>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
};
