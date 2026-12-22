/**
 * LatencyRange 的样式定义。
 */
export const latencyRangeVariants = {
  frame:
    "ui-ltrc @container isolate mx-auto grid box-border w-full min-w-0 max-w-[500px] grid-cols-[minmax(0,1fr)_auto] rounded-2xl bg-muted/60 p-0.5 font-sans text-sm leading-5 text-foreground shadow-xs ring-1 ring-border [&_*]:box-border [--ui-ltrc-pink:var(--ui-context-user,var(--context-user))] [--ui-ltrc-orange:var(--ui-conflict,var(--conflict))] [--ui-ltrc-blue:var(--ui-trail,var(--trail))] [--ui-ltrc-bar:color-mix(in_oklab,var(--ui-ltrc-blue)_19%,var(--ui-context-tool,var(--context-tool))_12%)] dark:[--ui-ltrc-bar:color-mix(in_oklab,var(--ui-ltrc-blue)_45%,var(--ui-context-tool,var(--context-tool))_20%)]",
  action:
    "relative col-start-2 row-start-1 m-0 mr-2.5 inline-flex h-7 max-w-[42cqw] cursor-pointer appearance-none items-center justify-center gap-1.5 self-center rounded-md border-0 bg-card px-2.5 py-0 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-muted motion-reduce:transition-none pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0",
  chart:
    "relative min-w-0 rounded-xl px-2.5 pt-4 select-none has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset @min-[400px]:px-3.5",
  shift:
    "transition-transform duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
  bar: "absolute left-0 h-full -translate-x-1/2 overflow-hidden transition-[clip-path,scale,opacity,background-color] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none starting:scale-y-0",
  tip: "pointer-events-none absolute z-(--ui-z-tooltip) w-32 max-w-full rounded-lg bg-popover px-2.5 py-2 text-xs leading-[18px] text-popover-foreground shadow-md ring-1 ring-border [overflow-wrap:anywhere]",
};
