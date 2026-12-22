export const approvalGatesVariants =
  "@container relative box-border mx-auto flex w-full max-w-[560px] min-w-0 flex-col gap-3.5 font-sans text-[13px] leading-5 text-foreground [&_*]:box-border";
export const gatePanel = "rounded-xl bg-card shadow-xs ring-1 ring-border";
export const gatePill =
  "inline-flex h-5 shrink-0 items-center gap-1 rounded-[5px] bg-warning/16 px-1.5 text-[11.5px] leading-4 font-medium text-warning";
export const gateBadge =
  "inline-flex h-[21px] shrink-0 items-center gap-1 rounded-[5px] px-1.5 text-[11.5px] leading-4 font-medium";
export const gateGhost =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-transparent px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";
export const gateSolid =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card-foreground px-3 font-sans text-[13px] leading-5 font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98] motion-reduce:transition-none dark:bg-foreground dark:text-background";
export const gateOutline =
  "m-0 inline-flex h-[29px] shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border-0 bg-card px-2.5 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs ring-1 ring-border outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const gateMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-gate-rise{from{opacity:0;translate:0 8px;scale:.99}}
 @keyframes matt-gate-in{from{opacity:0;translate:0 -6px}}
 @keyframes matt-gate-pulse{50%{opacity:.35}}
 [data-slot=gate-card]{animation:matt-gate-rise var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=gate-pill]::before{animation:matt-gate-pulse calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=gate-decided]{animation:matt-gate-in var(--ui-duration-normal) var(--ui-ease-out)}
}`;
