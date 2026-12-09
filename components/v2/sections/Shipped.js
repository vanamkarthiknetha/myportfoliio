import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import { highlightMetrics } from "@/components/v2/sections/Experience";
import exp from "@/data/about/exp";

// livekit.com's testimonial marquee (cards drift left, pause on hover, swipe on
// mobile). There are no invented quotes here: every card is a line of shipped
// work from data/about/exp.json, labelled with where it shipped.
const shortOrg = (org = "") => org.replace(/\s*\(.*\)\s*/, "");

const CARDS = Object.entries(exp)
  .flatMap(([role, d]) =>
    d.sections
      ? d.sections
          .filter((s) => s.title !== "How I work")
          .map((s) => ({ org: shortOrg(d.org), role, area: s.title, text: s.points[0] }))
      : (d.points ?? []).slice(0, 2).map((p) => ({ org: shortOrg(d.org), role, area: null, text: p }))
  )
  .slice(0, 12);

const Card = ({ c }) => (
  <div className="flex w-[calc(100vw*0.75)] flex-none snap-start flex-col md:w-[420px]">
    <div className="flex flex-1 select-none flex-col justify-between gap-5 rounded-lg border border-lk-sep1 bg-lk-bg1 p-5 transition-colors duration-300 hover:border-lk-sep2">
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-xl font-normal tracking-tight text-lk-fg0">{c.org}</span>
        <span className="mono-caps rounded-full border border-lk-sep1 px-2 py-0.5 text-xxs text-lk-fg4">Shipped</span>
      </div>
      <p className="line-clamp-5 text-[15px] leading-relaxed text-lk-fg1">{highlightMetrics(c.text)}</p>
      <div className="text-sm text-lk-fg3">
        <strong className="font-semibold text-lk-fg0">{c.area ?? c.role}</strong>
        {c.area && <span> · {c.role}</span>}
      </div>
    </div>
  </div>
);

const Shipped = () => (
  <section id="shipped" className="flex flex-col gap-10 py-24 lg:py-36">
    <Container>
      <SectionHeading
        eyebrow="Shipped in production"
        title="From one-line fixes to whole platforms"
        highlight={["fixes", "whole", "platforms"]}
        action={
          <a href="#experience" className="btn-secondary">
            Read the full story
          </a>
        }
      />
    </Container>
    <div className="group/marquee hide-scrollbar relative snap-x overflow-x-scroll py-3 [scroll-padding-left:24px] motion-safe:md:overflow-x-hidden">
      <div className="relative flex min-w-fit flex-row gap-4 px-6 motion-safe:md:animate-marquee motion-safe:md:px-2 group-hover/marquee:[animation-play-state:paused]">
        {[...CARDS, ...CARDS].map((c, i) => (
          <div key={i} aria-hidden={i >= CARDS.length} className={i >= CARDS.length ? "hidden md:flex" : "flex"}>
            <Card c={c} />
          </div>
        ))}
      </div>
      {/* edge fades */}
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 hidden w-24 bg-gradient-to-r from-lk-bg0 to-transparent md:block" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-24 bg-gradient-to-l from-lk-bg0 to-transparent md:block" />
    </div>
  </section>
);

export default Shipped;
