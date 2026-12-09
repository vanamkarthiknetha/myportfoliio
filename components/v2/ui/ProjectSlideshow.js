/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import LoadingImage from "@/components/v2/ui/LoadingImage";

// Crossfading screenshots for a project card.
//   images: [{ src, label }]
// - Advances every INTERVAL ms while on screen; pauses on hover or touch.
// - Only moves to a slide whose image has finished loading.
// - Labelled tabs at the bottom show progress and jump to a slide.
// - Swipe left/right on touch screens.
// - No autoplay under prefers-reduced-motion.
// Lives inside a `relative` media box (see sections/Projects.js).
const INTERVAL = 3800;

const ProjectSlideshow = ({ images, alt, imgClassName = "" }) => {
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(() => images.map(() => false));
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const box = useRef(null);
  const touchX = useRef(null);
  const inView = useInView(box, { margin: "-15% 0px" });

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const markLoaded = useCallback(
    (i) => setLoaded((l) => (l[i] ? l : l.map((v, k) => (k === i ? true : v)))),
    []
  );

  const go = useCallback(
    (dir) =>
      setIndex((i) => {
        // step to the next loaded slide in that direction
        for (let k = 1; k <= images.length; k++) {
          const j = (i + dir * k + images.length) % images.length;
          if (loaded[j]) return j;
        }
        return i;
      }),
    [images.length, loaded]
  );

  const running = inView && !paused && !reduced && loaded[index];

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => go(1), INTERVAL);
    return () => clearTimeout(t);
  }, [running, index, go]);

  return (
    <div
      ref={box}
      className="absolute inset-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - (touchX.current ?? 0);
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchX.current = null;
        setTimeout(() => setPaused(false), 2500);
      }}
    >
      {images.map((img, i) => {
        const shown = i === index;
        const cls = `${imgClassName} transition-[opacity,transform] duration-700 ease-out ${
          shown ? "opacity-100" : "pointer-events-none !opacity-0"
        }`;
        return i === 0 ? (
          // The first slide carries the "Loading preview" placeholder.
          <LoadingImage
            key={img.src}
            src={img.src}
            alt={`${alt}: ${img.label}`}
            className={cls}
            onLoaded={() => markLoaded(0)}
          />
        ) : (
          <img
            key={img.src}
            ref={(el) => el?.complete && el.naturalWidth && markLoaded(i)}
            src={img.src}
            alt={`${alt}: ${img.label}`}
            aria-hidden={!shown}
            loading="lazy"
            decoding="async"
            onLoad={() => markLoaded(i)}
            className={cls}
          />
        );
      })}

      {/* slide tabs */}
      <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
        <div className="flex max-w-full gap-1 overflow-hidden rounded-full border border-lk-sep2 bg-lk-bg0/80 p-1 backdrop-blur">
          {images.map((img, i) => {
            const on = i === index;
            return (
              <button
                key={img.src}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  if (loaded[i]) setIndex(i);
                }}
                aria-label={`Show ${img.label}`}
                aria-current={on}
                className={`relative overflow-hidden whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-xxs uppercase tracking-wider transition-colors ${
                  on ? "bg-lk-bg2 text-lk-fg0" : "text-lk-fg3 hover:text-lk-fg1"
                }`}
              >
                {img.label}
                {on && running && (
                  <span
                    key={`${index}-progress`}
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-px origin-left bg-lk-accent"
                    style={{ animation: `slide-progress ${INTERVAL}ms linear forwards` }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectSlideshow;
