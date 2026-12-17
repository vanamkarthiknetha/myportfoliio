import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaGithub } from "react-icons/fa6";
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import RollText from "@/components/v2/ui/RollText";
import LoadingImage from "@/components/v2/ui/LoadingImage";
import ProjectSlideshow from "@/components/v2/ui/ProjectSlideshow";
import projects from "@/data/projects/projects";

// Projects as tabs, the same pattern as Experience: one tab per project
// (name + where it was built), and one compact panel with the copy, stack and
// links on the left and the screenshot on the right. Nothing switches on its
// own; the tab row swipes sideways on narrow screens, with edge shadows.
const ITEMS = Object.entries(projects).map(([name, data]) => ({
  name,
  ...data,
  live: data.live && data.live !== "/404" ? data.live : null,
  code: data.code && data.code !== "/404" ? data.code : null,
  img: data.img ? `/projects/${data.img}` : `/projects/${name}.png`,
  tags: data.techstack.split(",").map((t) => t.trim()).filter(Boolean),
}));

const Media = ({ item }) => (
  <div className="dot-grid relative aspect-[2/1] overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg0">
    {item.images?.length > 1 ? (
      <ProjectSlideshow
        images={item.images.map((im) => ({ ...im, src: `/projects/${im.src}` }))}
        alt={item.name}
        imgClassName="absolute inset-0 h-full w-full object-contain p-3"
      />
    ) : (
      <LoadingImage
        src={item.img}
        alt={`${item.name} preview`}
        className="absolute inset-0 h-full w-full object-contain p-3"
      />
    )}
  </div>
);

const Panel = ({ item }) => (
  <div className="grid gap-6 p-5 lg:grid-cols-5 lg:gap-10 lg:p-8">
    <div className="flex flex-col lg:col-span-2">
      <h3 className="font-display text-2xl font-light tracking-tight text-lk-fg0">{item.name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-lk-fg2">{item.desc}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {item.tags.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-5 flex items-center gap-2">
        {item.live ? (
          <a href={item.live} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm group">
            <RollText>Try it out</RollText>
          </a>
        ) : (
          <span className="mono-caps inline-flex h-7 items-center gap-1.5 rounded border border-dashed border-lk-sep2 px-3 text-xxs text-lk-fg4">
            Demo offline
          </span>
        )}
        {item.code && (
          <a href={item.code} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
            <FaGithub />
            Code
          </a>
        )}
      </div>
    </div>
    <div className="min-w-0 lg:col-span-3">
      <Media item={item} />
    </div>
  </div>
);

const Projects = () => {
  const [active, setActive] = useState(0);
  const [edges, setEdges] = useState({ left: false, right: false });
  const tabsRef = useRef(null);

  const updateEdges = () => {
    const el = tabsRef.current;
    if (!el) return;
    const left = el.scrollLeft > 1;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
    setEdges((e) => (e.left === left && e.right === right ? e : { left, right }));
  };

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  const item = ITEMS[active];

  return (
    <section id="projects" className="scroll-mt-20 py-24 lg:py-32">
      <Container>
        <SectionHeading eyebrow="Projects" title="Selected work" highlight={["work"]} />

        <div className="mt-10 overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1">
          <div className="relative">
            <div
              ref={tabsRef}
              onScroll={updateEdges}
              role="tablist"
              aria-label="Projects"
              className="hide-scrollbar flex overflow-x-auto border-b border-lk-sep1"
            >
              {ITEMS.map((it, i) => {
                const on = i === active;
                return (
                  <button
                    key={it.name}
                    role="tab"
                    aria-selected={on}
                    onClick={() => setActive(i)}
                    className={`relative min-w-[9.5rem] flex-none border-r border-lk-sep1 px-4 py-3.5 text-left transition-colors last:border-r-0 lg:flex-1 ${
                      on ? "bg-lk-bg2" : "hover:bg-lk-bg2/60"
                    }`}
                  >
                    <span className={`block truncate text-sm font-semibold ${on ? "text-lk-fg0" : "text-lk-fg3"}`}>
                      {it.name}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-xxs text-lk-fg4">{it.tag}</span>
                    <span className="absolute inset-x-0 bottom-0 h-[2px]">
                      {on && <span className="block h-full bg-lk-accent shadow-[0_0_8px_rgba(31,213,249,0.6)]" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <span
              aria-hidden
              className={`pointer-events-none absolute bottom-px left-0 top-0 w-10 bg-gradient-to-r from-black to-transparent transition-opacity duration-200 ${
                edges.left ? "opacity-100" : "opacity-0"
              }`}
            />
            <span
              aria-hidden
              className={`pointer-events-none absolute bottom-px right-0 top-0 w-16 bg-gradient-to-l from-black via-black/70 to-transparent transition-opacity duration-200 ${
                edges.right ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={item.name}
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              <Panel item={item} />
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
};

export default Projects;
