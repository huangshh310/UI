export const agentTimeSplitVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-foreground/[.025] p-0.5 font-sans text-[13px] leading-5 text-foreground ring-1 ring-border ring-inset [&_*]:box-border";
export const splitTile =
  "inline-flex h-7 shrink-0 items-center justify-center bg-card text-card-foreground shadow-xs ring-1 ring-border";
export const splitDim =
  "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none";
const splitColors = [
  "oklch(from var(--ui-info,var(--primary)) max(l,0.65) 0.19 250)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.61) 0.22 303)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.66) 0.22 352)",
  "oklch(from var(--ui-warning,var(--primary)) max(l,0.78) 0.16 87)",
];
export const splitColor = (index: number) =>
  splitColors[index] ?? "var(--ui-muted-foreground,var(--muted-foreground))";
export const splitMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-split-rise{from{transform:scaleY(.08);opacity:0}}
 @keyframes matt-split-shimmer{0%,100%{opacity:1}50%{opacity:.36}}
 [data-slot=time-split-tick]::before{animation:matt-split-rise calc(var(--ui-duration-slow) + var(--ui-duration-instant)*.75) var(--ui-ease-out) calc(var(--split-index) * var(--ui-duration-slow) / 40) backwards}
 [data-slot=time-split-tick][data-live]::before{animation-name:matt-split-rise,matt-split-shimmer;animation-duration:calc(var(--ui-duration-slow)*1.16),calc(var(--ui-duration-slow)*3.6);animation-iteration-count:1,infinite;animation-timing-function:var(--ui-ease-out),ease-in-out;animation-delay:calc(var(--split-index) * var(--ui-duration-slow) / 40),calc(var(--ui-duration-slow)*2);animation-fill-mode:backwards,none}
}`;
