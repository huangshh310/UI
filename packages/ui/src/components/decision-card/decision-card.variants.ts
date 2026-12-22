export const decisionCardVariants =
  "@container/decision box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-[18px] text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const cardAction =
  "m-0 inline-flex min-h-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-1 font-sans text-xs font-medium text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-10 pointer-coarse:min-w-10";
export const optionClass =
  "group/choice relative flex min-h-9 min-w-0 cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-left outline-none hover:bg-muted focus-visible:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11";
export const digitClass =
  "inline-flex size-[22px] shrink-0 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground tabular-nums group-hover/choice:bg-card group-focus-visible/choice:bg-card";
export const cardMotion = `@keyframes decision-reveal {from {background:var(--ui-muted,var(--muted))} to {background:var(--ui-card,var(--card))}}
@media(prefers-reduced-motion:no-preference){[data-slot=decision-card] [data-revealed]{animation:decision-reveal var(--ui-duration-slow) ease-out}}`;
