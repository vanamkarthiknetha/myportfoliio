// LiveKit's page frame: max-w-7xl with 24px gutters.
const Container = ({ children, className = "", id, as: Tag = "div" }) => {
  return (
    <Tag
      id={id}
      className={`relative mx-auto w-full max-w-7xl px-6 ${className}`}
    >
      {children}
    </Tag>
  );
};

export default Container;
