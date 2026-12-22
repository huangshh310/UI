const benchAccent = "[--wb-blue:var(--ui-palette-blue)]";
export const agentWorkbenchVariants = `@container relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 text-foreground ${benchAccent} [&_*]:box-border`;
export const benchCard =
  "relative min-w-0 rounded-xl bg-card text-card-foreground shadow-xs ring-1 ring-border dark:bg-muted/50";
export const benchInset =
  "rounded-lg bg-foreground/[.035] shadow-[inset_0_0_0_1px_var(--ui-border,var(--border))] dark:bg-foreground/5";
export const benchTrigger =
  "absolute inset-0 m-0 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none hover:ring-1 hover:ring-foreground/20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring data-popup-open:ring-1 data-popup-open:ring-foreground/20";
export const benchPanel = `box-border max-h-(--available-height) w-[max(228px,var(--anchor-width))] max-w-[calc(100vw-16px)] overflow-auto rounded-xl bg-popover p-3 font-sans text-xs leading-4 text-popover-foreground shadow-lg ring-1 ring-border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring ${benchAccent} [&_*]:box-border`;
export const benchMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-bench-flow{from{stroke-dashoffset:.28}to{stroke-dashoffset:-1}}
 @keyframes matt-bench-twinkle{50%{opacity:.25}}
 @keyframes matt-bench-enter{from{opacity:0;translate:0 4px}}
 @keyframes matt-bench-spin{to{transform:rotate(360deg)}}
 [data-slot=workbench-light]{animation:matt-bench-flow calc(var(--ui-duration-slow)*3.5) linear infinite}
 [data-slot=workbench-working] rect{animation:matt-bench-twinkle calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=workbench-working] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=workbench-working] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
 [data-slot=workbench-detail],[data-slot=workbench-step]{animation:matt-bench-enter var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=workbench-spin]{animation:matt-bench-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
}`;
