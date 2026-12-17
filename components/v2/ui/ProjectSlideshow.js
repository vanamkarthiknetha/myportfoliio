/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import LoadingImage from "@/components/v2/ui/LoadingImage";

// Crossfading screenshots for a project card.
//   images: [{ src, label }]
// - Plays like a GIF: a quick cut every INTERVAL ms while on screen, no
//   controls, no pause on hover (a swipe still steps through on touch).
// - Only moves to a slide whose image has finished loading.
// - No autoplay under prefers-reduced-motion.
// Lives inside a `relative` media box (see sections/Projects.js).
const INTERVAL = 1400;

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
        const cls = `${imgClassName} transition-[opacity,transform] duration-200 ease-out ${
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

    </div>
  );
};

export default ProjectSlideshow;
