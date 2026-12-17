import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiChevronDown, HiOutlineArrowUpRight } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import exp from "@/data/about/exp";
import edu from "@/data/about/edu";
import { CGPA } from "@/components/v2/lib/constants";
import { trackEvent } from "@/components/v2/lib/analytics";

// LiveKit's "Built for every kind of agent" tabs, used for the career story:
// one tab per role, a progress bar that auto-advances until you interact,
// and a panel with the summary on the left and the work on the right.
const AUTO_MS = 9000;

// Tint metrics (300–500ms, 1M+, 99.9%+, 3×, 10,000+ …) without touching the
// data. Bare numbers ("382 Communications", "OAuth2") are left alone.
const METRIC_RE =
  /(\d[\d.,]*(?:\s?[–-]\s?\d[\d.,]*)?(?:ms|×|x|%|M|K|k)?\+?|\d+(?=\s+concurrent))/g;
const isMetric = (t) =>
  /^\d/.test(t) && /(ms|×|x|%|[MKk]|[–-]\d|,\d|\+|^150$)/.test(t);
export const highlightMetrics = (text) =>
  text.split(METRIC_RE).map((part, i) =>
    part && isMetric(part) ? (
      <span key={i} className="font-mono text-[0.92em] text-lk-accent">
        {part}
      </span>
    ) : (
      part
    )
  );

const year = (d = "") => (d.match(/\d{4}/g) || []).join(" – ");

const ROLES = Object.entries(exp).map(([role, data]) => ({
  key: role,
  role,
  ...data,
  sections: data.sections ?? [{ title: null, points: data.points ?? [] }],
}));

const TABS = [
  ...ROLES.map((r) => ({ key: r.key, label: r.org, sub: year(r.duration) })),
  { key: "education", label: "Education", sub: "2022 – 2026" },
];

const PointList = ({ points }) => (
  <ul className="space-y-2.5">
    {points.map((p, i) => (
      <li key={i} className="flex gap-3 text-sm leading-relaxed text-lk-fg1">
        <span aria-hidden className="mt-[0.6em] h-1 w-1 flex-none bg-lk-accent" />
        <span>{highlightMetrics(p)}</span>
      </li>
    ))}
  </ul>
);

// Headed sections become an accordion; a flat list shows 4 points + "more".
const Work = ({ role }) => {
  const [open, setOpen] = useState(0);
  const [all, setAll] = useState(false);
  const headers = useRef([]);
  const headed = role.sections.length > 1 || role.sections[0].title;

  if (!headed) {
    const points = role.sections[0].points;
    const shown = all ? points : points.slice(0, 4);
    return (
      <div>
        <PointList points={shown} />
        {points.length > 4 && (
          <button
            type="button"
            onClick={() => setAll((v) => !v)}
            className="btn-ghost btn-sm -ml-3 mt-4 font-mono uppercase tracking-wider text-lk-accent"
          >
            {all ? "Show less" : `Show ${points.length - 4} more`}
            <HiChevronDown className={`transition-transform ${all ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
    );
  }

  // Opening a section below a tall open one collapses the one above, which
  // pulls the tapped header up and off screen. Hold the tapped header where it
  // was while the collapse animates.
  const toggle = (i) => {
    const next = open === i ? -1 : i;
    const el = headers.current[i];
    const pinned = next === i && open !== -1 && open < i && el;
    const start = pinned ? el.getBoundingClientRect().top : 0;
    setOpen(next);
    if (!pinned) return;
    const until = performance.now() + 400;
    const hold = () => {
      const d = el.getBoundingClientRect().top - start;
      if (d) window.scrollTo({ top: window.scrollY + d, behavior: "instant" });
      if (performance.now() < until) requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  };

  return (
    <div className="divide-y divide-lk-sep1 rounded-lg border border-lk-sep1 [overflow-anchor:none]">
      {role.sections.map((s, i) => {
        const isOpen = open === i;
        return (
          <div key={s.title}>
            <button
              ref={(n) => (headers.current[i] = n)}
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-lk-bg2"
            >
              <span className="flex items-center gap-3">
                <span className="font-mono text-xxs text-lk-fg4">{String(i + 1).padStart(2, "0")}</span>
                <span className={`text-sm font-semibold ${isOpen ? "text-lk-fg0" : "text-lk-fg1"}`}>{s.title}</span>
              </span>
              <span className="flex items-center gap-3">
                <span className="font-mono text-xxs text-lk-fg4">{s.points.length}</span>
                <HiChevronDown className={`text-lk-fg3 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-1">
                    <PointList points={s.points} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

const RolePanel = ({ role }) => (
  <div className="grid gap-8 p-6 lg:grid-cols-5 lg:gap-12 lg:p-8">
    <div className="space-y-5 lg:col-span-2">
      <div>
        <p className="eyebrow !text-xs">{role.duration}{role.type ? ` · ${role.type}` : ""}</p>
        <h3 className="mt-3 font-display text-2xl font-light tracking-tight text-lk-fg0 lg:text-3xl">
          {role.role}
        </h3>
        {role.orgUrl ? (
          <a
            href={role.orgUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("experience_org_click", { org: role.org })}
            className="group mt-1 inline-flex items-center gap-1 text-base text-lk-accent hover:underline"
          >
            {role.org}
            <HiOutlineArrowUpRight className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
        ) : (
          <p className="mt-1 text-base text-lk-accent">{role.org}</p>
        )}
      </div>
      {role.summary && (
        <p className="text-base leading-relaxed text-lk-fg1">{highlightMetrics(role.summary)}</p>
      )}
      {role.technologies && (
        <div className="flex flex-wrap gap-1.5">
          {role.technologies.map((t) => (
            <span key={t} className="chip">{t}</span>
          ))}
        </div>
      )}
      {role.links?.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {role.links.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
              {l.name}
              <HiOutlineArrowUpRight className="btn-arrow btn-arrow-ne" />
            </a>
          ))}
        </div>
      )}
    </div>
    <div className="min-w-0 lg:col-span-3">
      <Work role={role} />
    </div>
  </div>
);

const EducationPanel = () => {
  const b = edu["B.Tech"];
  const m = b.branch.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  return (
    <div className="grid gap-8 p-6 lg:grid-cols-5 lg:gap-12 lg:p-8">
      <div className="space-y-3 lg:col-span-2">
        <p className="eyebrow !text-xs">{b.duration}</p>
        <h3 className="font-display text-2xl font-light tracking-tight text-lk-fg0 lg:text-3xl">B.Tech, {m ? m[1] : b.branch}</h3>
        {m && <p className="text-base text-lk-accent">Specialisation: {m[2]}</p>}
        <p className="text-base text-lk-fg1">{b.inst_name}</p>
      </div>
      <div className="grid grid-cols-2 gap-px self-start overflow-hidden rounded-lg border border-lk-sep1 bg-lk-sep1 lg:col-span-3">
        {[
          { v: CGPA, l: "CGPA" },
          { v: "4 yrs", l: "Programme" },
          { v: "CSE", l: "Department" },
          { v: "Cyber", l: "Security track" },
        ].map((s) => (
          <div key={s.l} className="bg-lk-bg1 p-5">
            <div className="font-mono text-lg text-lk-fg0">{s.v}</div>
            <div className="mono-caps text-xxs font-bold text-lk-fg4">{s.l}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Experience = () => {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [edges, setEdges] = useState({ left: false, right: false });
  const ref = useRef(null);
  const tabsRef = useRef(null);

  // The tab row scrolls sideways on narrow screens with no scrollbar. Shade
  // whichever edge has hidden tabs, and keep the active tab in view.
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

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.3 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const running = auto && !paused && inView;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % TABS.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [running, active]);

  useEffect(() => {
    const el = tabsRef.current;
    const btn = el?.children[active];
    if (!el || !btn) return;
    const left = btn.offsetLeft;
    const right = left + btn.offsetWidth;
    if (left < el.scrollLeft) el.scrollTo({ left, behavior: "smooth" });
    else if (right > el.scrollLeft + el.clientWidth)
      el.scrollTo({ left: right - el.clientWidth, behavior: "smooth" });
  }, [active]);

  const choose = (i) => {
    setAuto(false);
    setActive(i);
  };

  const tab = TABS[active];
  const role = ROLES.find((r) => r.key === tab.key);

  return (
    <section id="experience" className="scroll-mt-20 py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Career"
          title="Shipped at startups, in production"
          highlight={["production"]}
          description="Five roles, from backend internships to owning a voice AI stack end to end. Every one shipped to real users."
        />

        <div
          ref={ref}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          className="mt-12 overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1"
        >
          <div className="relative">
          <div
            ref={tabsRef}
            onScroll={updateEdges}
            role="tablist"
            aria-label="Roles"
            className="hide-scrollbar flex overflow-x-auto border-b border-lk-sep1"
          >
            {TABS.map((t, i) => {
              const on = i === active;
              return (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={on}
                  onClick={() => choose(i)}
                  className={`relative min-w-[9.5rem] flex-none lg:flex-1 border-r border-lk-sep1 px-4 py-3.5 text-left transition-colors last:border-r-0 ${
                    on ? "bg-lk-bg2" : "hover:bg-lk-bg2/60"
                  }`}
                >
                  <span className={`block truncate text-sm font-semibold ${on ? "text-lk-fg0" : "text-lk-fg3"}`}>
                    {t.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-xxs text-lk-fg4">{t.sub}</span>
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-transparent">
                    {on && (
                      <motion.span
                        key={`${active}-${running}`}
                        className="block h-full origin-left bg-lk-accent shadow-[0_0_8px_rgba(31,213,249,0.6)]"
                        initial={{ scaleX: running ? 0 : 1 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: running ? AUTO_MS / 1000 : 0, ease: "linear" }}
                      />
                    )}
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
              key={tab.key}
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {role ? <RolePanel role={role} /> : <EducationPanel />}
            </motion.div>
          </AnimatePresence>
        </div>
      </Container>
    </section>
  );
};

export default Experience;
