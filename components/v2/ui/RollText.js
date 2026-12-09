// The label inside LiveKit's primary CTA: on hover the text rolls up and an
// identical copy rolls in from below. Use inside a `.btn` (it relies on the
// button's `group`).
const RollText = ({ children }) => (
  <span className="relative inline-flex overflow-hidden">
    <span className="invisible">{children}</span>
    <span className="absolute inset-0 flex flex-col transition-transform duration-200 ease-out group-hover:-translate-y-full">
      <span className="flex h-full items-center">{children}</span>
      <span className="flex h-full items-center">{children}</span>
    </span>
  </span>
);

export default RollText;
