import { motion, useReducedMotion } from "framer-motion";

// LiveKit's headline: one <span> per word, revealed in sequence when it scrolls
// into view. Words listed in `highlight` turn cyan with a teal glow.
//
//   <WordHeading as="h2" text="The complete stack for voice" highlight={["complete"]} />
const clean = (w) => w.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();

const WordHeading = ({
  text,
  words,
  highlight = [],
  as = "h2",
  size = "section",
  className = "",
  delay = 0,
  immediate = false,
}) => {
  const reduce = useReducedMotion();
  const list = words ?? text.split(" ");
  const hl = new Set(highlight.map(clean));
  const Tag = motion[as] ?? motion.h2;
  const sizes = {
    hero: "text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-7xl",
    split: "text-[2.6rem] leading-[1.05] sm:text-6xl lg:text-[3.5rem] xl:text-[4.25rem]",
    section: "text-3xl leading-tight lg:text-4xl",
    large: "text-4xl leading-[1.1] lg:text-5xl",
  };

  const container = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.06, delayChildren: delay } },
  };
  const word = reduce
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 10, filter: "blur(6px)" },
        visible: {
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          transition: { duration: 0.5, ease: [0.23, 1, 0.32, 1] },
        },
      };

  const viewProps = immediate
    ? { initial: "hidden", animate: "visible" }
    : { initial: "hidden", whileInView: "visible", viewport: { once: true, margin: "-60px" } };

  return (
    <Tag
      variants={container}
      {...viewProps}
      className={`text-pretty font-display font-light tracking-tight text-lk-fg0 ${sizes[size]} ${className}`}
    >
      {list.map((w, i) => (
        <motion.span
          key={`${w}-${i}`}
          variants={word}
          className={`inline-block ${hl.has(clean(w)) ? "word-glow" : ""}`}
        >
          {w}
          {i < list.length - 1 && "\u00A0"}
        </motion.span>
      ))}
    </Tag>
  );
};

export default WordHeading;
