import { useCallback, useEffect, useRef, useState } from "react";
import { SITE_FILM, filmStill, lightFilmFile, pickFilmFile, watchFilmPlayback, type FilmShape } from "@/lib/siteFilm";

/** `from` is where to carry on, for the light copy that takes over on a device that cannot keep up. */
type Playing = { src: string; shape: FilmShape; poster: string; from: number };

/**
 * The 39-second site film. Until someone presses play this is a single lazy picture: no <video> element,
 * no player script and not one byte of video. On play it starts in 1080p at 60 frames a second; if the
 * device or the connection cannot keep up, a lighter copy takes over at the same moment of the film.
 */
export const SiteFilm = ({ className = "" }: { className?: string }) => {
  const [file, setFile] = useState<Playing | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const play = useCallback(() => {
    const shape: FilmShape = window.matchMedia("(max-width: 639px)").matches ? "vertical" : "landscape";
    setFile({ src: pickFilmFile(shape), shape, poster: SITE_FILM.poster[shape], from: 0 });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !file || file.src === lightFilmFile(file.shape)) return;
    return watchFilmPlayback(video, () => {
      if (video.ended) return;
      setFile({ src: lightFilmFile(file.shape), shape: file.shape, poster: filmStill(video) ?? file.poster, from: video.currentTime });
    });
  }, [file]);

  const onLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video || !file) return;
    if (file.from > 0) video.currentTime = file.from;
    else video.focus({ preventScroll: true });
  };

  return (
    <figure className={`dz-film mx-auto ${className}`}>
      <div className="dz-film__frame">
        {file ? (
          <video
            ref={videoRef}
            className="dz-film__media"
            src={file.src}
            poster={file.poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            aria-label={SITE_FILM.name}
            onLoadedMetadata={onLoadedMetadata}
          >
            <track kind="captions" src={SITE_FILM.captions} srcLang="en" label="English" />
          </video>
        ) : (
          <button type="button" onClick={play} className="dz-film__play" aria-label={`Play video: ${SITE_FILM.name}, 39 seconds, with sound`}>
            <picture>
              <source media="(max-width: 639px)" srcSet={SITE_FILM.poster.vertical} width={810} height={1440} />
              <img
                src={SITE_FILM.poster.landscape}
                alt="Close-up of the site's spin wheel, stopped on the line between Mudabber and Jahangir"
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
                Watch <span className="dz-film__time">0:39</span>
              </span>
            </span>
          </button>
        )}
      </div>
    </figure>
  );
};
