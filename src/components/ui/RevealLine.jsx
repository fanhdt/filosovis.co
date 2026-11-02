function RevealLine({ className = "", delay = 0, tone = "bg-foreground" }) {
  return <span aria-hidden="true" data-reveal="line" data-delay={delay || undefined} className={`bg-primary block h-px origin-left ${tone} ${className}`} />;
}

export default RevealLine;
