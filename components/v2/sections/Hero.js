import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { FaLinkedinIn } from "react-icons/fa6";
import {
  HiMicrophone,
  HiOutlineArrowRight,
  HiOutlineArrowUp,
  HiOutlineSpeakerWave,
  HiOutlineSpeakerXMark,
  HiPhone,
  HiPhoneXMark,
} from "react-icons/hi2";
import AgentVisualizer from "@/components/v2/ui/AgentVisualizer";
import WordHeading from "@/components/v2/ui/WordHeading";
import RollText from "@/components/v2/ui/RollText";
import useVoiceAgent from "@/components/v2/lib/useVoiceAgent";
import { SUGGESTIONS } from "@/components/v2/lib/agentKnowledge";
import { HERO, SOCIAL_LINKS } from "@/components/v2/lib/constants";
import { trackEvent } from "@/components/v2/lib/analytics";

// Two-column hero: copy on the left, the agent console on the right. The
// console has a fixed height and scrolls its transcript internally, so
// starting a call or asking questions never shifts the page layout.

const STATE_LABEL = {
  idle: "Ready",
  connecting: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};

const clock = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const CORNERS = [
  { left: "0%", top: "0%" },
  { left: "100%", top: "0%" },
  { left: "100%", top: "100%" },
  { left: "0%", top: "100%" },
];

// LiveKit's agent orb: an 11×11 dot grid on a separator-grey plate with four
// blurred cyan lights. On hover they fade in; during a call they orbit.
const Orb = ({ agent }) => {
  const { state, active, levelRef, start } = agent;
  return (
    <button
      type="button"
      onClick={active ? undefined : () => start()}
      disabled={active}
      aria-label={active ? `Agent ${STATE_LABEL[state]}` : "Talk to Karthik's voice agent"}
      className={`group relative rounded-lg bg-lk-bg1 disabled:cursor-default ${active ? "" : "cursor-pointer"}`}
    >
      <span aria-hidden className="absolute -inset-1 -z-10 overflow-hidden rounded-[8px] bg-lk-sep1">
        {CORNERS.map((pos, i) => (
          <motion.span
            key={i}
            className={`absolute h-[35px] w-[35px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lk-accent blur-[17.5px] transition-opacity duration-500 ${
              active ? "opacity-90" : "opacity-0 group-hover:opacity-70"
            }`}
            initial={pos}
            animate={
              active
                ? {
                    left: [0, 1, 2, 3, 4].map((k) => CORNERS[(i + k) % 4].left),
                    top: [0, 1, 2, 3, 4].map((k) => CORNERS[(i + k) % 4].top),
                  }
                : pos
            }
            transition={active ? { duration: 6, repeat: Infinity, ease: "linear" } : { duration: 0.6 }}
          />
        ))}
        <span className="absolute inset-[1.5px] rounded-[6.5px] bg-lk-bg1" />
      </span>
      <AgentVisualizer state={state} levelRef={levelRef} size={4} gap={10} className="m-4" />
    </button>
  );
};

const Transcript = ({ agent }) => {
  const scroller = useRef(null);
  const { transcript, interim, state, active } = agent;

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [transcript, interim, state]);

  return (
    // Not an aria-live region while the agent talks: screen readers and
    // read-aloud tools would speak the same answer again in the system voice.
    // When muted, the text is the only output, so it is announced.
    <div ref={scroller} aria-live={agent.muted ? "polite" : "off"} className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm">
      {!active && transcript.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
          <p className="max-w-xs text-sm leading-relaxed text-lk-fg2">
            Ask where I&apos;ve built voice AI, what I build with, or how to
            reach me. It answers out loud.
          </p>
          <button type="button" onClick={() => agent.start()} className="btn-primary group">
            <HiPhone />
            <RollText>Start a call</RollText>
          </button>
        </div>
      )}
      {active && transcript.length === 0 && (
        <p className="font-mono text-xs text-lk-fg4">Connecting to agent…</p>
      )}
      {transcript.map((m) =>
        m.role === "user" ? (
          <div key={m.id} className="flex justify-end">
            <p className="max-w-[85%] rounded-lg rounded-br-sm bg-lk-bg3 px-3 py-2 text-lk-fg0">{m.text}</p>
          </div>
        ) : (
          <div key={m.id} className="max-w-[94%]">
            <span className="mb-1 block font-mono text-xxs font-bold uppercase tracking-wider text-lk-accent">Agent</span>
            <p className="leading-relaxed text-lk-fg1">
              {m.text.split(/\s+/).slice(0, m.shown).join(" ")}
              {m.shown < m.text.split(/\s+/).length && <span className="caret ml-0.5 text-lk-accent">▍</span>}
            </p>
          </div>
        )
      )}
      {state === "thinking" && (
        <div className="flex gap-1 pt-1" aria-label="Agent is thinking">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-1.5 w-1.5 rounded-full bg-lk-fg3"
              animate={{ opacity: [0.2, 1, 0.2] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
        </div>
      )}
      {interim && (
        <div className="flex justify-end">
          <p className="max-w-[85%] rounded-lg border border-dashed border-lk-sep2 px-3 py-2 text-lk-fg3">{interim}</p>
        </div>
      )}
    </div>
  );
};

// The fixed-size console: header, orb, transcript, suggestions, input.
const AgentConsole = ({ agent }) => {
  const [text, setText] = useState("");
  const { state, active, micOn, micSupported, muted } = agent;

  const askOrStart = (q) => (active ? agent.ask(q) : agent.start(q));

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    askOrStart(text);
    setText("");
  };

  return (
    <div className="flex h-[36rem] flex-col overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.9)] sm:h-[38rem]">
      {/* header */}
      <div className="flex h-12 flex-none items-center justify-between border-b border-lk-sep1 px-4">
        <span className="flex min-w-0 items-center gap-2">
          <span className={`h-1.5 w-1.5 flex-none rounded-full ${active ? "live-dot bg-lk-success" : "bg-lk-accent"}`} />
          <span className="hidden whitespace-nowrap font-mono text-xxs font-bold uppercase tracking-wider text-lk-fg2 sm:inline">
            Karthik&apos;s agent ·
          </span>
          <span className="whitespace-nowrap font-mono text-xxs uppercase tracking-wider text-lk-fg3">
            {STATE_LABEL[state]}
            {active && ` · ${clock(agent.seconds)}`}
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={agent.toggleMute}
            aria-label={muted ? "Unmute agent voice" : "Mute agent voice"}
            className="btn-ghost btn-sm btn-icon w-7"
          >
            {muted ? <HiOutlineSpeakerXMark /> : <HiOutlineSpeakerWave />}
          </button>
          <button
            type="button"
            onClick={agent.end}
            disabled={!active}
            className="btn btn-sm border-red-500/30 bg-red-500/10 text-red-300 hover:border-red-500/60 hover:bg-red-500/20 disabled:border-lk-sep1 disabled:bg-transparent disabled:text-lk-fg4 disabled:opacity-100"
          >
            <HiPhoneXMark />
            End
          </button>
        </span>
      </div>

      {/* orb */}
      <div className="dot-grid relative flex h-56 flex-none items-center justify-center border-b border-lk-sep1 sm:h-60">
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}
          style={{ background: "radial-gradient(closest-side, rgba(31,213,249,0.10), transparent)" }}
        />
        <Orb agent={agent} />
      </div>

      <Transcript agent={agent} />

      {/* suggestions */}
      <div className="hide-scrollbar flex flex-none gap-1.5 overflow-x-auto border-t border-lk-sep1 px-4 py-2.5">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => askOrStart(s)}
            className="shrink-0 rounded-full border border-lk-sep1 bg-lk-bg0 px-3 py-1 text-xs text-lk-fg2 transition-colors hover:border-lk-accent/50 hover:text-lk-fg0"
          >
            {s}
          </button>
        ))}
      </div>

      {/* input */}
      <form onSubmit={submit} className="flex flex-none items-center gap-2 border-t border-lk-sep1 p-2">
        {micSupported && (
          <button
            type="button"
            onClick={micOn ? agent.stopMic : active ? agent.startMic : () => agent.start()}
            aria-label={micOn ? "Stop listening" : "Ask with your voice"}
            aria-pressed={micOn}
            className={`btn btn-icon flex-none ${
              micOn ? "border-lk-accent bg-lk-accent-bg text-lk-accent" : "border-lk-sep1 bg-lk-bg2 text-lk-fg1 hover:text-lk-fg0"
            }`}
          >
            <HiMicrophone className={micOn ? "live-dot" : ""} />
          </button>
        )}
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={micOn ? "Listening… speak now" : "Ask about Karthik's work…"}
          aria-label="Ask the agent a question"
          className="h-9 min-w-0 flex-1 bg-transparent px-2 text-sm text-lk-fg0 outline-none placeholder:text-lk-fg4"
        />
        <button type="submit" aria-label="Send" disabled={!text.trim()} className="btn-primary btn-icon flex-none">
          <HiOutlineArrowUp />
        </button>
      </form>
    </div>
  );
};


// The call console is switched off for now: the hero shows only the orb,
// cycling through the agent's states on its own. Set this to true to bring
// back "Talk to my agent" and the full console.
const AGENT_ENABLED = false;

const SHOWCASE_STATES = ["speaking", "listening", "thinking", "speaking", "idle"];
const SHOWCASE_MS = 3200;

// A fake voice level for the "speaking" pattern: AgentVisualizer reads
// levelRef.current every frame, so a getter gives it a moving value.
const fakeLevel = {
  get current() {
    const t = performance.now() / 1000;
    return 0.45 + 0.3 * Math.sin(t * 7) + 0.2 * Math.sin(t * 13.3);
  },
};

const OrbShowcase = () => {
  const [i, setI] = useState(0);
  const pointer = useRef({ inside: false, x: 0, y: 0, burstAt: 0, bx: 0, by: 0 });
  const grid = useRef(null);

  // Pointer position in grid units (0..10 across the 11×11 dots).
  const toGrid = (e) => {
    const r = grid.current?.getBoundingClientRect();
    if (!r) return null;
    return {
      x: ((e.clientX - r.left) / r.width) * 11 - 0.5,
      y: ((e.clientY - r.top) / r.height) * 11 - 0.5,
    };
  };
  // A "Connect on LinkedIn" pill follows the mouse over this area; the
  // whole area is the link. Touch has no hover, so a tap just opens it.
  const [hover, setHover] = useState(false);
  const area = useRef(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 500, damping: 40, mass: 0.4 });
  const sy = useSpring(py, { stiffness: 500, damping: 40, mass: 0.4 });

  const onMove = (e) => {
    const mouse = e.pointerType === "mouse";
    const g = toGrid(e);
    if (g) {
      const over = g.x > -1 && g.x < 11 && g.y > -1 && g.y < 11;
      Object.assign(pointer.current, g, { inside: mouse && over });
    }
    const r = area.current?.getBoundingClientRect();
    if (!r || !mouse) return;
    px.set(e.clientX - r.left + 14);
    py.set(e.clientY - r.top + 14);
    if (!hover) {
      sx.jump(px.get());
      sy.jump(py.get());
      setHover(true);
    }
  };
  const onLeave = () => {
    pointer.current.inside = false;
    setHover(false);
  };
  const onTap = (e) => {
    const g = e.clientX || e.clientY ? toGrid(e) : { x: 5, y: 5 };
    if (g) Object.assign(pointer.current, { burstAt: performance.now(), bx: g.x, by: g.y });
    trackEvent("hero_linkedin_click");
  };

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % SHOWCASE_STATES.length), SHOWCASE_MS);
    return () => clearInterval(t);
  }, []);

  const state = SHOWCASE_STATES[i];

  return (
    // No panel: the dots sit straight on the page and fade out from the box.
    <a
      ref={area}
      href={SOCIAL_LINKS.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Connect with me on LinkedIn"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={onTap}
      className="relative flex h-[17rem] cursor-pointer flex-col items-center justify-center sm:h-[30rem]"
    >
      {/* A square area behind the box: dots fade out toward its edges (two
          linear masks intersected give a soft square), with a dim glow. */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 aspect-square h-full -translate-x-1/2 -translate-y-1/2">
        <div
          className="dot-grid absolute inset-0"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 30%, black 70%, transparent), linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 30%, black 70%, transparent), linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
            maskComposite: "intersect",
            WebkitMaskComposite: "source-in",
          }}
        />
        <motion.div
          className="absolute inset-[22%] rounded-3xl bg-lk-accent/[0.07] blur-3xl"
          animate={{ opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      {/* Smaller on phones, where it sits above the headline. */}
      <div className="scale-[0.72] sm:scale-100">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.23, 1, 0.32, 1] }}
          className="relative"
        >
          {/* soft cyan halo outside the box, breathing */}
          <motion.span
            aria-hidden
            className="pointer-events-none absolute -inset-6 rounded-2xl bg-lk-accent/10 blur-2xl"
            animate={{ opacity: [0.4, 0.75, 0.4] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          />
          <div
            className="relative block touch-manipulation rounded-lg bg-lk-bg1 p-7 shadow-[0_0_30px_-10px_rgba(31,213,249,0.25)] transition-transform duration-200 active:scale-[0.98] sm:p-8"
          >
          <span aria-hidden className="absolute -inset-[3px] -z-10 overflow-hidden rounded-[10px] bg-lk-sep2">
            {CORNERS.map((pos, k) => (
              <motion.span
                key={k}
                className="absolute h-[70px] w-[70px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lk-accent opacity-60 blur-[18px]"
                initial={pos}
                animate={{
                  left: [0, 1, 2, 3, 4].map((m) => CORNERS[(k + m) % 4].left),
                  top: [0, 1, 2, 3, 4].map((m) => CORNERS[(k + m) % 4].top),
                }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />
            ))}
            <span className="absolute inset-[2px] rounded-[8px] bg-lk-bg1" />
          </span>
          {/* Padding on the box, not margin on the grid: a vertical margin would
              collapse through the box and leave the dots touching top and bottom. */}
          <div ref={grid}>
            <AgentVisualizer state={state} levelRef={fakeLevel} pointerRef={pointer} size={6} gap={14} />
          </div>
          </div>
        </motion.div>
      </div>
      <AnimatePresence>
        {hover && (
          <motion.span
            aria-hidden
            style={{ x: sx, y: sy }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.15 }}
            className="pointer-events-none absolute left-0 top-0 z-10 flex items-center gap-1.5 whitespace-nowrap rounded-full bg-lk-accent px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-black"
          >
            <FaLinkedinIn className="text-[0.95em]" />
            Connect on LinkedIn
          </motion.span>
        )}
      </AnimatePresence>
    </a>
  );
};

const Hero = () => {
  const agent = useVoiceAgent();
  const consoleRef = useRef(null);

  // On phones the console sits below the headline, so the left-hand
  // "Talk to my agent" button also scrolls it into view. `scroll-mt-20` on
  // the console keeps it clear of the fixed navbar.
  const talk = () => {
    agent.start();
    if (window.matchMedia("(max-width: 1023px)").matches) {
      consoleRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section id="home" className="relative overflow-x-clip pb-20 pt-28 sm:pt-32 lg:pb-28">
      <div aria-hidden className="hero-grid pointer-events-none absolute inset-x-0 top-0 h-[54rem]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div className="flex flex-col items-start">
          <WordHeading
            as="h1"
            size="split"
            immediate
            delay={0.15}
            words={HERO.words}
            highlight={HERO.highlight}
          />

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="max-w-xl pt-6 text-base text-lk-fg1 lg:text-lg"
          >
            {HERO.sub}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.75 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            {/* Both states render the same-size button, so nothing moves. */}
            {!AGENT_ENABLED || agent.active ? (
              <a href="#experience" className="btn-primary btn-lg group w-48">
                <RollText>Explore my work</RollText>
                <HiOutlineArrowRight className="btn-arrow" />
              </a>
            ) : (
              <button type="button" onClick={talk} className="btn-primary btn-lg group w-48">
                <HiPhone />
                <RollText>Talk to my agent</RollText>
              </button>
            )}
            <a
              href={!AGENT_ENABLED || agent.active ? "#contact" : "#experience"}
              className="group inline-flex h-11 items-center gap-1.5 rounded-md px-4 text-[15px] font-semibold text-lk-fg1 transition-colors hover:bg-lk-bg2 hover:text-lk-fg0"
            >
              {!AGENT_ENABLED || agent.active ? "Get in touch" : "Explore my work"}
              <HiOutlineArrowRight className="transition-transform group-hover:translate-x-0.5" />
            </a>
          </motion.div>
        </div>

        <motion.div
          ref={consoleRef}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease: [0.23, 1, 0.32, 1] }}
          className="order-first min-w-0 scroll-mt-20 lg:order-none"
        >
          {AGENT_ENABLED ? <AgentConsole agent={agent} /> : <OrbShowcase />}
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
