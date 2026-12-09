import {
  HiOutlineInformationCircle,
  HiOutlineLightBulb,
  HiOutlineExclamationTriangle,
  HiOutlineExclamationCircle,
} from "react-icons/hi2";

/**
 * Docs-style aside for MDX posts.
 *
 *   <Callout type="tip" title="Pro tip">Keep posts short.</Callout>
 *   <Callout>Defaults to a neutral "note".</Callout>
 */
const TONES = {
  note: { icon: HiOutlineInformationCircle, label: "Note", bar: "bg-lk-accent", accent: "text-lk-accent", bg: "bg-lk-accent-bg" },
  tip: { icon: HiOutlineLightBulb, label: "Tip", bar: "bg-lk-tts", accent: "text-lk-tts", bg: "bg-lk-tts-bg/60" },
  warning: { icon: HiOutlineExclamationTriangle, label: "Warning", bar: "bg-amber-400", accent: "text-amber-300", bg: "bg-amber-400/[0.06]" },
  important: { icon: HiOutlineExclamationCircle, label: "Important", bar: "bg-lk-tool", accent: "text-lk-tool", bg: "bg-lk-tool-bg/60" },
};

const Callout = ({ type = "note", title, children }) => {
  const tone = TONES[type] ?? TONES.note;
  const Icon = tone.icon;
  return (
    <div className={`relative my-7 overflow-hidden rounded-lg border border-lk-sep1 ${tone.bg} py-4 pl-5 pr-4`}>
      <span aria-hidden className={`absolute inset-y-0 left-0 w-[3px] ${tone.bar}`} />
      <p className={`mb-1.5 flex items-center gap-2 font-mono text-xxs font-bold uppercase tracking-wider ${tone.accent}`}>
        <Icon className="text-sm" />
        {title || tone.label}
      </p>
      <div className="text-[15px] leading-relaxed text-lk-fg1 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
        {children}
      </div>
    </div>
  );
};

export default Callout;
