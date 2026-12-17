import { useEffect, useRef } from "react";

// LiveKit's agent "orb": an 11×11 grid of 3px squares. Lit squares turn cyan,
// grow 25% and glow. Each agent state has its own pattern; while speaking the
// lit radius follows `levelRef.current` (0..1). Squares are updated directly
// through refs, so the animation never re-renders React.
const N = 11;
const C = (N - 1) / 2;
const DOTS = Array.from({ length: N * N }, (_, i) => {
  const x = i % N;
  const y = Math.floor(i / N);
  return { x, y, d: Math.hypot(x - C, y - C), a: Math.atan2(y - C, x - C) };
});

const angleDiff = (a, b) => {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
};

const PATTERNS = {
  // a ring that slowly breathes outward
  idle: (dot, t) => Math.abs(dot.d - ((t * 1.6) % 7.5)) < 0.55,
  // a rotating spoke, like a radar sweep
  connecting: (dot, t) => dot.d <= 5.2 && dot.d > 0.5 && angleDiff(dot.a, t * 5) < 0.32,
  // a small core that pulses, waiting for the user
  listening: (dot, t, level) => dot.d <= 1.1 + Math.abs(Math.sin(t * 2.4)) * 0.9 + level * 3,
  // a diagonal band scanning across while the agent thinks
  thinking: (dot, t) => Math.abs(((dot.x + dot.y - t * 9) % 22 + 22) % 22 - 11) < 1.2,
  // the lit radius tracks the voice level, with a little sparkle
  speaking: (dot, t, level, seed) =>
    dot.d <= 0.9 + level * 5.2 && (dot.d < 1.5 || seed[dot.x * N + dot.y] < 0.82),
};

// Optional `pointerRef.current`: { x, y, inside, burstAt, bx, by } in grid
// units. While the pointer is inside, the dots under it light up instead of
// the state pattern; `burstAt` (a performance.now() time) sends a ring out
// from (bx, by).
const pointerLit = (dot, p) => p?.inside && Math.hypot(dot.x - p.x, dot.y - p.y) < 1.7;
const burstLit = (dot, p, now) => {
  if (!p?.burstAt) return false;
  const r = ((now - p.burstAt) / 1000) * 14;
  return r < 16 && Math.abs(Math.hypot(dot.x - p.bx, dot.y - p.by) - r) < 0.7;
};

const AgentVisualizer = ({ state = "idle", levelRef, pointerRef, size = 3, gap = 9, className = "" }) => {
  const refs = useRef([]);
  const root = useRef(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let raf;
    let last = 0;
    const start = performance.now();
    let seed = DOTS.map(() => Math.random());
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // Only animate while on screen: every lit-square change is a DOM mutation,
    // and an endless stream of them bloats Clarity session recordings.
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (root.current) io.observe(root.current);

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const s = stateRef.current;
      const p = pointerRef?.current;
      const fps = s === "speaking" || p?.inside || p?.burstAt ? 18 : 12;
      if (now - last < 1000 / fps) return;
      last = now;
      const t = reduce ? 0 : (now - start) / 1000;
      if (s === "speaking") seed = DOTS.map(() => Math.random());
      const level = levelRef?.current ?? 0;
      const fn = PATTERNS[s] ?? PATTERNS.idle;
      for (let i = 0; i < DOTS.length; i++) {
        const el = refs.current[i];
        if (!el) continue;
        const on =
          (p?.inside ? pointerLit(DOTS[i], p) : fn(DOTS[i], t, level, seed)) || burstLit(DOTS[i], p, now);
        if (el.dataset.on !== String(on)) el.dataset.on = String(on);
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [levelRef, pointerRef]);

  return (
    <div
      ref={root}
      aria-hidden
      className={`grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${N}, 1fr)`, gap }}
    >
      {DOTS.map((_, i) => (
        <span
          key={i}
          ref={(el) => (refs.current[i] = el)}
          data-on="false"
          className="block bg-lk-bg3 transition-all duration-200 ease-out data-[on=true]:scale-125 data-[on=true]:bg-lk-accent data-[on=true]:shadow-[0_0_6.8px_2px_rgba(31,213,249,0.45)]"
          style={{ width: size, height: size }}
        />
      ))}
    </div>
  );
};

export default AgentVisualizer;
