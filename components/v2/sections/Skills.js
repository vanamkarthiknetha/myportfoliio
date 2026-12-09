/* eslint-disable @next/next/no-img-element */
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { HiMagnifyingGlass, HiXMark } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import { EXTRA_SKILLS, SKILLS_ORDER } from "@/components/v2/lib/constants";
import skillsData from "@/data/about/skills";

// The "SDKs and tools" block from docs.livekit.io: grouped link lists in
// bordered cards. Adds a filter box and category tabs.
const ALL = { ...skillsData, ...EXTRA_SKILLS };
const label = (s) => (typeof s === "string" ? s : s.label);
const slug = (s) => (typeof s === "string" ? s : s.slug);
const CATEGORIES = SKILLS_ORDER.filter((c) => ALL[c]);
const TOTAL = CATEGORIES.reduce((n, c) => n + ALL[c].skills.length, 0);

const Skills = () => {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const q = query.trim().toLowerCase();

  const groups = useMemo(
    () =>
      CATEGORIES.filter((c) => cat === "All" || c === cat)
        .map((c) => ({
          name: c,
          skills: ALL[c].skills.filter((s) => !q || label(s).toLowerCase().includes(q)),
        }))
        .filter((g) => g.skills.length > 0),
    [cat, q]
  );
  const count = groups.reduce((n, g) => n + g.skills.length, 0);

  return (
    <section id="skills" className="scroll-mt-20 py-24 lg:py-32">
      <Container>
        <SectionHeading
          eyebrow="Skills and tools"
          title="Everything I build with"
          highlight={["build"]}
          description="From the phone line to the database. Filter it, or pick a layer."
        />

        <div className="mt-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="hide-scrollbar -mx-6 flex gap-1 overflow-x-auto px-6 lg:mx-0 lg:px-0">
            {["All", ...CATEGORIES].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`relative shrink-0 rounded-md px-3 py-1.5 text-sm font-semibold transition-colors ${
                  cat === c ? "text-lk-fg0" : "text-lk-fg3 hover:text-lk-fg1"
                }`}
              >
                {cat === c && (
                  <motion.span
                    layoutId="skills-tab"
                    className="absolute inset-0 rounded-md border border-lk-sep2 bg-lk-bg2"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
                <span className="relative">{c}</span>
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-64">
            <HiMagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lk-fg4" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter, e.g. SIP or Redis"
              aria-label="Filter skills"
              className="field h-9 py-0 pl-9 pr-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-lk-fg3 hover:text-lk-fg0"
              >
                <HiXMark />
              </button>
            )}
          </div>
        </div>

        <p className="mono-caps mt-5 text-xxs font-bold text-lk-fg4">
          {count} of {TOTAL} tools
        </p>

        <motion.div layout className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {groups.map((g) => (
              <motion.div
                key={g.name}
                layout
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="card overflow-hidden"
              >
                <div className="flex items-center justify-between border-b border-lk-sep1 px-4 py-3">
                  <h3 className="mono-caps text-xxs font-bold text-lk-fg2">{g.name}</h3>
                  <span className="font-mono text-xxs text-lk-fg4">
                    {String(g.skills.length).padStart(2, "0")}
                  </span>
                </div>
                <ul className="p-1.5">
                  {g.skills.map((s) => (
                    <li
                      key={label(s)}
                      className="group/skill flex items-center gap-2.5 rounded px-2.5 py-1.5 text-sm text-lk-fg1 transition-colors hover:bg-lk-bg2 hover:text-lk-fg0"
                    >
                      {/* Missing icon → hide the <img>, show a small cyan square. */}
                      <span className="flex h-5 w-5 flex-none items-center justify-center after:hidden after:h-1 after:w-1 after:bg-lk-accent after:content-[''] data-[missing]:after:block">
                        <img
                          src={`/skills/${g.name}/${slug(s)}.svg`}
                          alt=""
                          loading="lazy"
                          className="h-4 w-4 opacity-80 grayscale transition-all duration-200 group-hover/skill:opacity-100 group-hover/skill:grayscale-0"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            e.currentTarget.parentElement.dataset.missing = "1";
                          }}
                        />
                      </span>
                      <span className="truncate">{label(s)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {groups.length === 0 && (
          <p className="mt-6 text-sm text-lk-fg3">
            Nothing matches &ldquo;{query}&rdquo;.{" "}
            <button type="button" onClick={() => setQuery("")} className="text-lk-accent hover:underline">
              Clear the filter
            </button>
          </p>
        )}
      </Container>
    </section>
  );
};

export default Skills;
