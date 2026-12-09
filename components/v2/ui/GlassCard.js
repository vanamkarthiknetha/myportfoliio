// The site's card: LiveKit's bg1 panel with a 1px separator border. Hovering
// lifts it to bg2, scales it by 1%, and a faint cyan spotlight follows the
// cursor. Pass `interactive={false}` for static panels.
const GlassCard = ({
  children,
  className = "",
  as: Tag = "div",
  interactive = true,
  onMouseMove,
  ...rest
}) => {
  const handleMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
    onMouseMove?.(e);
  };

  return (
    <Tag
      onMouseMove={interactive ? handleMove : onMouseMove}
      className={`group card overflow-hidden ${
        interactive ? "card-hover" : ""
      } ${className}`}
      {...rest}
    >
      {interactive && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(380px circle at var(--mx, 50%) var(--my, 50%), rgba(31,213,249,0.06), transparent 65%)",
          }}
        />
      )}
      {children}
    </Tag>
  );
};

export default GlassCard;
