import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView } from "framer-motion";
import Container from "@/components/v2/ui/Container";
import WordHeading from "@/components/v2/ui/WordHeading";
import { INTEGRATIONS, SCALE_BADGES, SCALE_STATS } from "@/components/v2/lib/constants";

// livekit.com's "Enterprise grade infrastructure": badges whose meter bars
// light up one by one, mono count-up stats, and a rotating globe inside a
// spinning ring. LiveKit lists its regions beside the globe; this lists the
// providers and integrations I've shipped against.

const Meter = ({ label, delay }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  const [lit, setLit] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let n = 0;
    let iv;
    const t = setTimeout(() => {
      iv = setInterval(() => {
        n += 1;
        setLit(n);
        if (n >= 6) clearInterval(iv);
      }, 110);
    }, delay);
    return () => {
      clearTimeout(t);
      clearInterval(iv);
    };
  }, [inView, delay]);

  const done = lit >= 6;
  return (
    <div ref={ref} className="flex min-w-0 flex-row items-center gap-3 rounded-md border border-lk-sep1 bg-lk-bg1 px-3 py-2.5 sm:flex-col sm:items-start sm:gap-1.5 sm:py-3">
      <div className="flex flex-none gap-[5px] py-1 lg:gap-1">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className="h-2.5 w-1 rounded-[1px] transition-all duration-200 lg:w-[3px]"
            style={{
              backgroundColor: i < lit ? "#1FD5F9" : "#012A32",
              boxShadow: i < lit ? "0 0 6px rgba(31,213,249,0.7)" : "none",
            }}
          />
        ))}
      </div>
      <div className={`mono-caps min-w-0 text-xxs font-bold leading-snug transition-colors duration-200 ${done ? "text-lk-fg0" : "text-lk-fg4"}`}>
        {label} <span className={done ? "text-lk-accent" : "text-transparent"}>✓</span>
      </div>
    </div>
  );
};

const CountUp = ({ to, decimals = 0, prefix = "", suffix = "" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.23, 1, 0.32, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, to]);
  return (
    <span ref={ref}>
      {prefix}
      {v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      <span>{suffix}</span>
    </span>
  );
};

// Dotted globe on a canvas: a Fibonacci sphere rotating about the y axis,
// with a few pulsing markers.
const MARKERS = [
  [17.4, 78.5], // India
  [37.8, -122.4], // US West
  [40.7, -74], // US East
  [51.5, -0.1], // Europe
  [25.2, 55.3], // UAE
  [1.35, 103.8], // Singapore
];

const Globe = () => {
  const canvasRef = useRef(null);
  const wrap = useRef(null);
  const inView = useInView(wrap, { margin: "100px" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !inView) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvas.clientWidth;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const N = 1400;
    const pts = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }
    const marks = MARKERS.map(([lat, lng]) => {
      const phi = (lat * Math.PI) / 180;
      const lam = (lng * Math.PI) / 180;
      return [Math.cos(phi) * Math.cos(lam), Math.sin(phi), Math.cos(phi) * Math.sin(lam)];
    });

    const R = size * 0.42;
    const cx = size / 2;
    const cy = size / 2;
    const tilt = 0.35;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf;
    let rot = -1.2;

    const project = ([x, y, z]) => {
      const cr = Math.cos(rot);
      const sr = Math.sin(rot);
      const x1 = x * cr - z * sr;
      const z1 = x * sr + z * cr;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const y1 = y * ct - z1 * st;
      const z2 = y * st + z1 * ct;
      return [cx + x1 * R, cy - y1 * R, z2];
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, size, size);
      for (const p of pts) {
        const [sx, sy, z] = project(p);
        if (z < -0.15) continue;
        const a = 0.08 + Math.max(0, z) * 0.45;
        ctx.fillStyle = `rgba(204,204,204,${a})`;
        ctx.fillRect(sx, sy, 1.4, 1.4);
      }
      marks.forEach((m, i) => {
        const [sx, sy, z] = project(m);
        if (z < 0) return;
        const pulse = (Math.sin(time / 600 + i) + 1) / 2;
        ctx.beginPath();
        ctx.fillStyle = `rgba(31,213,249,${0.15 + pulse * 0.2})`;
        ctx.arc(sx, sy, 6 + pulse * 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "#1FD5F9";
        ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    const loop = (time) => {
      raf = requestAnimationFrame(loop);
      if (!reduce) rot += 0.0025;
      draw(time);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView]);

  return (
    <div ref={wrap} className="relative mx-auto aspect-square w-full max-w-[520px]">
      {/* spinning ring: a conic sweep masked to a thin circle */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-3 animate-spin-slow rounded-full"
        style={{
          backgroundImage:
            "conic-gradient(from 0deg, #1F1F1F 0%, #1F1F1F 46%, #999999 50%, #1F1F1F 54%, #1F1F1F 100%)",
        }}
      >
        <div className="absolute inset-px rounded-full bg-lk-bg0" />
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-label="Rotating globe" role="img" />
    </div>
  );
};

const Scale = () => (
  <section id="scale" className="scroll-mt-20 py-24 lg:py-36">
    <Container>
      <div className="grid items-center gap-12 lg:grid-cols-5">
        <div className="space-y-8 lg:col-span-2">
          <div className="space-y-3">
            <div className="eyebrow">Built for scale</div>
            <WordHeading text="Production grade, at real volume" highlight={["Production", "grade"]} />
            <p className="pt-1 text-sm leading-relaxed text-lk-fg2 lg:text-base">
              Voice agents that answer, transfer, retry and stay compliant on
              live phone lines, measured in millions of minutes.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {SCALE_BADGES.map((b, i) => (
              <Meter key={b} label={b} delay={i * 450} />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-6 border-t border-lk-sep1">
            {SCALE_STATS.map((s) => (
              <div key={s.label} className="flex h-[76px] flex-col justify-center border-b border-lk-sep1">
                <div className="font-mono text-lg font-normal leading-tight text-lk-fg0">
                  <CountUp {...s} />
                </div>
                <div className="mono-caps text-xxs font-bold text-lk-fg4">{s.label}</div>
              </div>
            ))}
            <div className="flex h-[76px] flex-col justify-center border-b border-lk-sep1">
              <div className="font-mono text-lg font-normal leading-tight text-lk-fg0">
                <CountUp to={INTEGRATIONS.length} suffix="+" />
              </div>
              <div className="mono-caps text-xxs font-bold text-lk-fg4">Providers integrated</div>
            </div>
          </div>
        </div>

        <div className="relative lg:col-span-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
          >
            <Globe />
          </motion.div>
          <ul className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-lk-sep1 bg-lk-sep1 sm:grid-cols-4">
            {INTEGRATIONS.map((name) => (
              <li
                key={name}
                className="mono-caps bg-lk-bg0 px-3 py-2.5 text-center text-xs text-lk-fg3 transition-colors duration-200 hover:bg-lk-bg1 hover:text-lk-accent"
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  </section>
);

export default Scale;
