function MaskText({ children, delay = 0, className = "" }) {
  return (
    <span data-reveal="mask" data-delay={delay || undefined} className={`my-[-0.12em] block overflow-hidden py-[0.12em] ${className}`}>
      <span className="block">{children}</span>
    </span>
  );
}

export default MaskText;
