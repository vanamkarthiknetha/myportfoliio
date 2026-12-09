import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { COMPANIES } from "@/components/v2/lib/constants";

// LiveKit's "Powering billions of calls in production for:" strip: a bordered
// row of cells. Each wordmark rises in on load, one cell after another. If
// COMPANIES has more names than cells, the cells also rotate, one at a time.
const CELLS = 5;
const ROTATES = COMPANIES.length > CELLS;

const LogoStrip = () => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!ROTATES) return;
    const t = setInterval(() => setTick((v) => v + 1), 1100);
    return () => clearInterval(t);
  }, []);

  // Each tick advances exactly one cell, so the strip ripples left to right.
  const nameFor = (cell) => {
    const turns = ROTATES ? Math.floor((tick + CELLS - 1 - cell) / CELLS) : 0;
    return COMPANIES[(cell + turns * CELLS) % COMPANIES.length];
  };

  const cells = Math.min(CELLS, COMPANIES.length);

  return (
    <section aria-label="Companies" className="border-y border-lk-sep1">
      <div className="grid grid-cols-2 overflow-hidden lg:mx-auto lg:max-w-7xl lg:grid-cols-6">
        <div className="flex h-16 items-center justify-center border-r border-lk-sep1 lg:border-l">
          <p className="px-4 text-center text-sm font-semibold text-lk-fg1 lg:text-left">
            Shipped to production at:
          </p>
        </div>
        {Array.from({ length: cells }, (_, cell) => {
          const name = nameFor(cell);
          return (
            <div
              key={cell}
              className="relative h-16 overflow-hidden border-t border-lk-sep1 odd:border-r lg:border-r lg:border-t-0"
            >
              {/* Names rise in on load (staggered), then on each rotation. */}
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={name}
                  initial={{ opacity: 0, y: "40%" }}
                  animate={{ opacity: 1, y: "0%" }}
                  exit={{ opacity: 0, y: "-40%" }}
                  transition={{ duration: 0.5, delay: tick === 0 ? 0.3 + cell * 0.08 : 0, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute inset-0 flex items-center justify-center whitespace-nowrap px-3 font-display text-[17px] font-normal tracking-tight text-lk-fg2 transition-colors hover:text-lk-fg0"
                >
                  {name}
                </motion.span>
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LogoStrip;
