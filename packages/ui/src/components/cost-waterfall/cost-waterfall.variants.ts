export const waterfallShell =
  "@container box-border w-full min-w-0 overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border";
export const waterfallGrid =
  "grid grid-cols-[minmax(0,1fr)_42px_42px] items-center gap-x-1.5 px-3 @min-[520px]:gap-x-3 @min-[520px]:px-4 @min-[520px]:grid-cols-[188px_minmax(0,1fr)_52px_50px] @min-[720px]:grid-cols-[222px_minmax(0,1fr)_44px_44px_52px_50px]";
export const waterfallFocus =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export const waterfallButton =
  "m-0 cursor-pointer rounded-md border-0 bg-transparent p-0 font-sans text-inherit leading-5 transition-colors duration-(--ui-duration-fast) hover:bg-foreground/5 pointer-coarse:min-h-11";
export const waterfallRule = "border-0 border-b border-solid border-border";
export const waterfallLabel =
  "text-[10px] leading-4 font-medium tracking-[.04em] text-muted-foreground uppercase";
export const barStyles = {
  llm: "border-context-file/45 bg-context-file/10 text-context-file",
  agent: "border-foreground/10 bg-foreground/5 text-muted-foreground",
  tool: "border-trail/40 bg-trail/10 text-trail",
  failed: "border-destructive/50 bg-destructive/10 text-destructive",
  credit: "border-success/50 bg-success/10 text-success",
};
export const waterfallMotion = `
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-cost-sweep { from {transform:translateX(-110%)} to {transform:translateX(310%)} }
@keyframes matt-cost-row { from {transform:translateY(3px);opacity:0} }
}
`;
