/* eslint-disable @next/next/no-img-element */
import { useCallback, useRef, useState } from "react";

// An <img> that shows a placeholder until the file has downloaded: a small
// pulsing dot matrix (the agent visualizer's look) with "Loading preview", and
// a slow shimmer. The image then fades in. Useful for heavy GIFs on mobile.
//
// The page is pre-rendered, so the browser can finish loading the image before
// React attaches onLoad. The ref callback catches that case via `complete`.
const LoadingImage = ({ src, alt, className = "", loading = "lazy", label = "Loading preview", onLoaded }) => {
  const [state, setState] = useState("loading"); // loading | loaded | error
  const loadedCb = useRef(onLoaded);
  loadedCb.current = onLoaded;

  const done = useCallback((ok) => {
    setState(ok ? "loaded" : "error");
    if (ok) loadedCb.current?.();
  }, []);

  const ref = useCallback(
    (el) => {
      if (el && el.complete) done(Boolean(el.naturalWidth));
    },
    [done]
  );

  return (
    <>
      {state !== "loaded" && (
        <div
          aria-hidden={state === "loading" ? undefined : true}
          role={state === "loading" ? "status" : undefined}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden"
        >
          {state === "loading" && (
            <span
              aria-hidden
              className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/[0.04] to-transparent"
            />
          )}
          <span aria-hidden className="grid grid-cols-3 gap-[5px]">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <span
                key={i}
                className={`h-[5px] w-[5px] ${
                  state === "error" ? "bg-lk-bg3" : "animate-pulse bg-lk-accent"
                }`}
                style={{ animationDelay: `${((i % 3) + Math.floor(i / 3)) * 120}ms` }}
              />
            ))}
          </span>
          <span className="font-mono text-xxs uppercase tracking-wider text-lk-fg4">
            {state === "error" ? "Preview unavailable" : label}
          </span>
        </div>
      )}
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        onLoad={() => done(true)}
        onError={() => done(false)}
        className={`transition-opacity duration-500 ${state === "loaded" ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </>
  );
};

export default LoadingImage;
