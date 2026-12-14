const pixels = [true, true, false, true, false, true, false, true, true];

export function AgentGlyph({ className = "text-trail-strong" }: { className?: string }) {
  return (
    <span aria-hidden className={`grid size-4 shrink-0 grid-cols-3 gap-[2px] ${className}`}>
      {pixels.map((on, i) => (
        <i className={on ? "rounded-xs bg-current" : "rounded-xs bg-current opacity-20"} key={i} />
      ))}
    </span>
  );
}
