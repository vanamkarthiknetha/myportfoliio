import { useEffect } from "react";

// Smooth-scrolls same-page `#id` links. This replaces `scroll-behavior: smooth`
// in CSS, which breaks scrolling in Clarity session replays. Sections keep their
// `scroll-mt-*` offsets, since scrollIntoView honours scroll-margin.
const useSmoothHashLinks = () => {
  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank") return;
      const url = new URL(a.href, window.location.href);
      if (!url.hash || url.pathname !== window.location.pathname || url.search !== window.location.search) return;
      let el;
      try {
        el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      } catch {
        return;
      }
      if (!el) return;
      e.preventDefault();
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      if (url.hash !== window.location.hash) window.history.pushState(window.history.state, "", url.hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
};

export default useSmoothHashLinks;
