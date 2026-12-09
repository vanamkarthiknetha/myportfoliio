import { useEffect, useState } from "react";

/**
 * "On this page" rail, docs.livekit.io style: a vertical line with the active
 * heading marked by a cyan bar. `toc` is `[{ depth, id, text }]` built at
 * build time, so ids match rehype-slug's anchors.
 */
const TableOfContents = ({ toc = [] }) => {
  const [activeId, setActiveId] = useState(null);

  useEffect(() => {
    const headings = toc.map((t) => document.getElementById(t.id)).filter(Boolean);
    if (!headings.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-88px 0px -65% 0px", threshold: 0 }
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [toc]);

  if (!toc.length) return null;

  return (
    <nav aria-label="On this page" className="text-[13px]">
      <p className="mb-3 font-mono text-xxs font-bold uppercase tracking-wider text-lk-fg3">On this page</p>
      <ul className="border-l border-lk-sep1">
        {toc.map((item) => {
          const on = activeId === item.id;
          return (
            <li key={item.id} className="relative">
              {on && <span aria-hidden className="absolute -left-px top-0 h-full w-[2px] bg-lk-accent" />}
              <a
                href={`#${item.id}`}
                style={{ paddingLeft: `${0.85 + (item.depth - 2) * 0.75}rem` }}
                className={`block py-1.5 leading-snug transition-colors ${
                  on ? "text-lk-fg0" : "text-lk-fg3 hover:text-lk-fg1"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TableOfContents;
