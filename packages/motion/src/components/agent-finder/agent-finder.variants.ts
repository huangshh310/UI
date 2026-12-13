export const agentFinderVariants =
  "@container/finder isolate box-border w-full min-w-0 overflow-hidden rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-md ring-1 ring-border [&_*]:box-border";
export const finderFocus =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring";
export const finderButton =
  "inline-flex h-7 min-w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:cursor-default disabled:opacity-40 [&_svg]:size-4";
export const finderColumns =
  "grid grid-cols-[minmax(0,1fr)_64px] items-center @min-[340px]/files:grid-cols-[minmax(0,1fr)_72px_72px] @min-[496px]/files:grid-cols-[minmax(0,1fr)_80px_124px_72px]";
export const finderSelection =
  "[--finder-blue:oklch(from_var(--ui-primary,var(--primary))_l_c_252)]";
export const finderDot = {
  running: "bg-(--finder-blue)",
  waiting: "bg-warning",
  done: "bg-success",
  failed: "bg-destructive",
  idle: "",
};
export const finderMotion = `[data-slot="agent-finder"] [data-finder-highlight]{background-color:oklch(from var(--finder-blue) min(l,0.51) c h)}
@keyframes ui-finder-enter{from{opacity:0;transform:translateY(3px)}}
@media(prefers-reduced-motion:no-preference){[data-slot="agent-finder"] [role="option"]{animation:ui-finder-enter var(--ui-duration-normal) var(--ui-ease-out) backwards}}
@keyframes ui-finder-progress{from{transform:translateX(-100%)}to{transform:translateX(300%)}}
@media(prefers-reduced-motion:no-preference){[data-slot="agent-finder"] [data-indeterminate]{animation:ui-finder-progress calc(4 * var(--ui-duration-slow)) linear infinite}}`;
