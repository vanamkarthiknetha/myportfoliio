import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineBookOpen, HiOutlineDevicePhoneMobile, HiOutlineCpuChip } from "react-icons/hi2";
import { FaGithub } from "react-icons/fa6";
import WordHeading from "@/components/v2/ui/WordHeading";
import { HOW_STEPS, SOCIAL_LINKS } from "@/components/v2/lib/constants";
import useContributions, { formatCompact } from "@/components/v2/lib/useContributions";

// livekit.com's "How it works": a 300vh scroll track with a sticky card. As
// you scroll, the numbered steps fill in (connector lines grow), and the
// diagram on the right plays one phone call through the voice pipeline.
// `progress` runs 0 → 4 (one unit per step); below lg it advances on a timer.

const STICKY_TOP = 80; // fixed navbar (64px) + breathing room
const TICK_MS = 850; // phones: one quarter-step per tick (3.4s per step)
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const LOG = [
  { at: 0.05, name: "call.started", tone: "text-lk-fg2", text: "inbound · SIP trunk", ts: "00:00.000" },
  { at: 0.4, user: true, text: "Hi, can I book a service for Tuesday at 10?", ts: "00:01.240" },
  { at: 1.05, name: "audio.stream", tone: "text-lk-stt", text: "20 ms frames · VAD: speech", ts: "00:01.260" },
  { at: 1.55, name: "turn.end", tone: "text-lk-fg2", text: "end of turn detected", ts: "00:03.410" },
  { at: 2.05, name: "stt.final", tone: "text-lk-stt", text: '"book a service for tuesday at 10"', ts: "00:03.520" },
  { at: 2.38, name: "llm.tool_call", tone: "text-lk-llm", text: 'check_calendar(day="tue", time="10:00")', ts: "00:03.690" },
  { at: 2.7, name: "tool.result", tone: "text-lk-tool", text: "slot available", ts: "00:03.760" },
  { at: 3.05, name: "tts.first_byte", tone: "text-lk-tts", text: "480 ms after end of turn", ts: "00:03.890" },
  { at: 3.4, agent: true, text: "You're booked for Tuesday at 10. Anything else?", ts: "00:03.900" },
];

const PIPE = [
  { key: "stt", label: "STT", on: "border-lk-stt bg-lk-stt-bg text-lk-stt shadow-[0_0_18px_-4px_#2DD4BF]" },
  { key: "llm", label: "LLM", on: "border-lk-llm bg-lk-llm-bg text-lk-llm shadow-[0_0_18px_-4px_#E879F9]" },
  { key: "tool", label: "Tools", on: "border-lk-tool bg-lk-tool-bg text-lk-tool shadow-[0_0_18px_-4px_#FB7185]" },
  { key: "tts", label: "TTS", on: "border-lk-tts bg-lk-tts-bg text-lk-tts shadow-[0_0_18px_-4px_#A3E635]" },
];

const Wave = ({ active, color = "bg-lk-accent", bars = 14 }) => (
  <div className="flex h-8 items-center gap-[3px]" aria-hidden>
    {Array.from({ length: bars }, (_, i) => (
      <motion.span
        key={i}
        className={`w-[3px] rounded-full ${active ? color : "bg-lk-bg3"}`}
        style={{ height: "100%", originY: 0.5 }}
        animate={active ? { scaleY: [0.25, 0.6 + ((i * 37) % 40) / 100, 0.35, 0.9, 0.25] } : { scaleY: 0.18 }}
        transition={active ? { duration: 0.9 + ((i * 13) % 7) / 10, repeat: Infinity, ease: "easeInOut", delay: (i % 5) * 0.08 } : { duration: 0.3 }}
      />
    ))}
  </div>
);

// The call itself: caller ↔ track ↔ agent, then the session log.
const CallDiagram = ({ progress }) => {
  const step = Math.min(3, Math.floor(progress));
  const frac = progress - step;
  const phase =
    step === 2 ? (frac < 0.34 ? "stt" : frac < 0.67 ? "llm" : "tool") : step === 3 ? "tts" : null;
  const inbound = step === 1;
  const outbound = step === 3;
  const latency = step === 3 ? Math.round(clamp(frac * 2.2, 0, 1) * 480) : step > 3 ? 480 : 0;
  const lines = LOG.filter((l) => progress >= l.at).slice(-7);

  return (
    <div className="flex h-full flex-col gap-4 p-5 lg:p-8">
      {/* caller ↔ agent */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <div className={`flex flex-col justify-between gap-2 rounded-md sm:w-40 sm:flex-none border bg-lk-bg0 p-3 transition-colors duration-300 ${step === 0 || inbound ? "border-lk-accent/60" : "border-lk-sep2"}`}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-lk-fg0">
              <HiOutlineDevicePhoneMobile /> Caller
            </span>
            {step === 0 && (
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lk-accent opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-lk-accent" />
              </span>
            )}
          </div>
          <Wave active={step <= 1} />
          <span className="font-mono text-xxs text-lk-fg3">{step === 0 ? "ringing…" : step <= 1 ? "speaking" : step === 3 ? "listening" : "waiting"}</span>
        </div>

        <div className="relative hidden min-w-0 flex-1 flex-col items-center justify-center sm:flex">
          <span className="mb-2 font-mono text-xxs uppercase tracking-wider text-lk-fg4">
            {outbound ? "← audio out · streaming tts" : inbound ? "audio in · sip / webrtc →" : step === 2 ? "agent processing" : "connecting"}
          </span>
          <div className="relative h-px w-full bg-lk-sep2">
            {(inbound || outbound) &&
              [0, 1, 2, 3].map((i) => (
                <motion.span
                  key={`${step}-${i}`}
                  className={`absolute -top-[3px] h-[7px] w-[7px] rounded-full ${outbound ? "bg-lk-tts shadow-[0_0_8px_#A3E635]" : "bg-lk-accent shadow-[0_0_8px_#1FD5F9]"}`}
                  initial={{ left: outbound ? "100%" : "0%", opacity: 0 }}
                  animate={{ left: outbound ? "0%" : "100%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.35, ease: "linear" }}
                />
              ))}
          </div>
          <span className="mt-2 font-mono text-xxs text-lk-fg4">{step >= 1 ? "p50 · 20 ms frames" : " "}</span>
        </div>

        <div className={`rounded-md sm:w-[15.5rem] sm:flex-none border bg-lk-bg0 p-3 transition-colors duration-300 ${step >= 2 ? "border-lk-accent/60" : "border-lk-sep2"}`}>
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-lk-fg0">
              <HiOutlineCpuChip /> Agent
            </span>
            <span className="font-mono text-xxs text-lk-fg3">{phase ? phase.toUpperCase() : "idle"}</span>
          </div>
          <div className="mt-3 grid grid-cols-4 gap-1.5">
            {PIPE.map((p) => (
              <span
                key={p.key}
                className={`rounded border py-1.5 text-center font-mono text-xxs font-bold uppercase transition-all duration-300 ${
                  phase === p.key ? p.on : "border-lk-sep1 bg-lk-bg1 text-lk-fg4"
                }`}
              >
                {p.label}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between">
            <Wave active={step === 3} color="bg-lk-tts" bars={10} />
            <span className="font-mono text-xs text-lk-fg0">
              {latency}
              <span className="text-lk-fg4"> ms</span>
            </span>
          </div>
        </div>
      </div>

      {/* session log */}
      <div className="flex h-64 flex-col overflow-hidden rounded-md border border-lk-sep1 bg-lk-bg0 lg:h-auto lg:min-h-[15rem] lg:flex-1">
        <div className="flex items-center justify-between border-b border-lk-sep1 px-3 py-2">
          <span className="font-mono text-xxs font-bold uppercase tracking-wider text-lk-fg3">Session log</span>
          <span className="flex items-center gap-1.5 font-mono text-xxs text-lk-fg4">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-lk-success" /> live
          </span>
        </div>
        <ul className="flex flex-1 flex-col justify-end gap-1.5 p-3 font-mono text-[11.5px]">
          <AnimatePresence initial={false}>
            {lines.map((l) => (
              <motion.li
                key={l.ts}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="flex gap-3"
              >
                <span className="flex-none text-lk-fg4">{l.ts}</span>
                {l.user || l.agent ? (
                  <span className={l.user ? "text-lk-fg0" : "text-lk-accent"}>
                    <span className="text-lk-fg4">{l.user ? "caller › " : "agent › "}</span>
                    {l.text}
                  </span>
                ) : (
                  <span className="min-w-0 truncate">
                    <span className={l.tone}>{l.name}</span>
                    <span className="text-lk-fg3"> {l.text}</span>
                  </span>
                )}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </div>
  );
};

// On phones every step shows its detail all the time (no open/close, so the
// card never changes height); only colours change. On desktop the active
// step expands, inside the fixed-height sticky card.
const Steps = ({ progress, onSelect, desktop }) => (
  <ol className="flex w-full flex-col gap-4 lg:gap-5">
    {HOW_STEPS.map((s, i) => {
      const fill = clamp(progress - i, 0, 1);
      const active = Math.min(3, Math.floor(progress)) === i;
      const done = progress >= i + 1 && i < 3;
      return (
        <li key={s.title} className="group flex flex-col gap-1">
          <button type="button" onClick={() => onSelect(i)} className="flex gap-4 text-left">
            <span className="relative">
              <span
                className={`relative flex h-5 w-5 items-center justify-center rounded-full border font-mono text-[10px] font-bold transition-all duration-300 ${
                  active
                    ? "border-lk-accent bg-lk-accent text-lk-bg1 shadow-[0_0_10px_rgba(31,213,249,0.6)]"
                    : done
                    ? "border-lk-accent/60 bg-lk-accent-bg text-lk-accent"
                    : "border-lk-sep2 bg-lk-bg2 text-lk-fg0"
                }`}
              >
                {i + 1}
              </span>
              {i < HOW_STEPS.length - 1 && (
                <span
                  className="absolute left-1/2 top-5 h-[calc(100%+4px)] w-[1.5px] origin-top bg-lk-fg1 ease-linear"
                  style={{
                    transform: `translateX(-50%) translateY(3px) scaleY(${active || done ? fill : 0})`,
                    // desktop follows the scroll directly; phones glide between ticks
                    transition: `transform ${desktop ? 200 : TICK_MS}ms ${desktop ? "ease-out" : "linear"}`,
                  }}
                />
              )}
            </span>
            <span className="-mt-0.5">
              <span
                className={`block text-pretty text-sm font-semibold leading-snug transition-all duration-300 ease-out lg:max-w-xs lg:text-base ${
                  active ? "translate-x-1 text-lk-fg0" : "translate-x-0 text-lk-fg3 group-hover:text-lk-fg1"
                }`}
              >
                {s.title}
              </span>
              {desktop ? (
                // CSS grid-rows open/close, not framer-motion `height: "auto"`:
                // framer measures "auto" by calling window.scrollTo(), which
                // cancels any smooth scroll passing through this section (the
                // navbar's #contact link stopped here).
                <span
                  aria-hidden={!active}
                  className={`grid max-w-xs pl-1 text-sm leading-relaxed text-lk-fg3 transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <span className="overflow-hidden">
                    <span className="block pt-1.5">{s.detail}</span>
                  </span>
                </span>
              ) : (
                <span
                  className={`block pt-1.5 text-xs leading-relaxed transition-colors duration-300 ${
                    active ? "text-lk-fg2" : "text-lk-fg4"
                  }`}
                >
                  {s.detail}
                </span>
              )}
            </span>
          </button>
        </li>
      );
    })}
  </ol>
);

const HowItWorks = () => {
  const track = useRef(null);
  const card = useRef(null);
  const [progress, setProgress] = useState(0);
  const [desktop, setDesktop] = useState(false);
  const contributions = useContributions();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setDesktop(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Desktop: progress follows the scroll position inside the tall track.
  useEffect(() => {
    if (!desktop) return;
    let raf;
    const update = () => {
      raf = null;
      const t = track.current;
      const c = card.current;
      if (!t || !c) return;
      const r = t.getBoundingClientRect();
      const distance = r.height - c.offsetHeight;
      const p = clamp((STICKY_TOP - r.top) / distance, 0, 1);
      setProgress(p * 3.999);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [desktop]);

  // Phones: advance in quarter-step ticks while the card is on screen (a few
  // renders a second, not 60). A tap on a step pauses auto-play briefly.
  const pausedUntil = useRef(0);
  useEffect(() => {
    if (desktop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { threshold: 0.35 });
    if (card.current) io.observe(card.current);
    const t = setInterval(() => {
      if (!visible || Date.now() < pausedUntil.current) return;
      setProgress((p) => {
        const next = Math.round((p + 0.25) * 4) / 4;
        return next >= 4 ? 0 : next;
      });
    }, TICK_MS);
    return () => {
      clearInterval(t);
      io.disconnect();
    };
  }, [desktop]);

  const select = useCallback(
    (i) => {
      if (!desktop) {
        pausedUntil.current = Date.now() + 6000;
        setProgress(i);
        return;
      }
      const t = track.current;
      const c = card.current;
      const top = t.getBoundingClientRect().top + window.scrollY;
      const distance = t.offsetHeight - c.offsetHeight;
      window.scrollTo({ top: top - STICKY_TOP + (distance * (i + 0.35)) / 4, behavior: "smooth" });
    },
    [desktop]
  );

  return (
    <section id="how-it-works" className="scroll-mt-20 pt-24 lg:pt-36">
      <div className="mx-auto w-full max-w-7xl px-6">
        <div ref={track} style={{ height: desktop ? "300vh" : "auto" }}>
          <div
            ref={card}
            className="relative flex flex-col overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg0 lg:sticky lg:h-[min(600px,calc(100vh_-_104px))] lg:flex-row"
            style={{ top: STICKY_TOP }}
          >
            <div aria-hidden className="hero-grid pointer-events-none absolute inset-0 opacity-60" />
            <div className="relative flex flex-col gap-8 p-8 pt-12 lg:w-[24rem] lg:flex-none lg:border-r lg:border-lk-sep1">
              <div className="space-y-2">
                <div className="eyebrow">Voice pipeline</div>
                <WordHeading text="How it works" highlight={["How"]} />
              </div>
              <Steps progress={progress} onSelect={select} desktop={desktop} />
              <div className="z-10 mt-auto flex flex-wrap gap-2">
                <Link href="/blog/ai-voice-latency-sub-500ms" className="btn-secondary btn-sm">
                  <HiOutlineBookOpen className="text-sm" />
                  Read the latency write-up
                </Link>
                <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
                  <FaGithub className="text-sm" />
                  vanamkarthiknetha
                  {contributions ? (
                    <span className="font-mono text-xxs text-lk-fg3">{formatCompact(contributions)}</span>
                  ) : null}
                </a>
              </div>
            </div>
            <div className="relative min-w-0 flex-1 border-t border-lk-sep1 lg:border-t-0">
              <CallDiagram progress={progress} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
