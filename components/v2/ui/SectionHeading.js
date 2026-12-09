import { motion } from "framer-motion";
import WordHeading from "@/components/v2/ui/WordHeading";

// Eyebrow + word-reveal headline + optional description, with an optional
// action pinned right on wide screens (LiveKit's "View all customers" layout).
const SectionHeading = ({
  eyebrow,
  title,
  highlight = [],
  description,
  action,
  align = "left",
  className = "",
}) => {
  const center = align === "center";
  return (
    <div
      className={`flex flex-col gap-5 ${
        action ? "md:flex-row md:items-end md:justify-between" : ""
      } ${center ? "items-center text-center" : ""} ${className}`}
    >
      <div className={`max-w-2xl space-y-3 ${center ? "mx-auto" : ""}`}>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <WordHeading text={title} highlight={highlight} />
        {description && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="pt-1 text-sm leading-relaxed text-lk-fg2 lg:text-base"
          >
            {description}
          </motion.p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

export default SectionHeading;
