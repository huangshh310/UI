export const beliefTrailVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-6 text-muted-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border [--bt-blue:oklch(from_var(--ui-info,var(--primary))_0.61_0.18_255)] [--bt-pink:oklch(from_var(--ui-destructive,var(--destructive))_0.64_0.22_353)] dark:[--bt-blue:oklch(from_var(--ui-info,var(--primary))_0.72_0.16_255)] dark:[--bt-pink:oklch(from_var(--ui-destructive,var(--destructive))_0.74_0.19_353)]";
export const trailTones = {
  up: "text-(--bt-blue)",
  down: "text-(--bt-pink)",
  even: "text-muted-foreground",
};
export const trailInk =
  "color-mix(in oklch,currentColor 72%,var(--ui-card-foreground,var(--foreground)))";
export const trailChip =
  "inline-flex h-[22px] min-w-0 items-center gap-1.5 rounded-md bg-foreground/[.05] px-1.5 text-[12.5px] leading-5 text-card-foreground no-underline outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-foreground/[.065]";
export const trailMotion = `@media (prefers-reduced-motion: no-preference){
 @keyframes matt-belief-draw{from{stroke-dashoffset:1}}
 @keyframes matt-belief-flow{from{stroke-dashoffset:.19}to{stroke-dashoffset:-1;opacity:0}}
 @keyframes matt-belief-in{from{opacity:0;translate:0 3px;filter:blur(2px)}}
 @keyframes matt-belief-pulse{50%{opacity:.32}}
 [data-slot=belief-wire]{stroke-dasharray:1;animation:matt-belief-draw var(--ui-duration-slow) var(--ui-ease-standard)}
 [data-slot=belief-spark]{display:block;animation:matt-belief-flow var(--ui-duration-slow) var(--ui-ease-standard) both}
 [data-slot=belief-appear]{animation:matt-belief-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=belief-loading], [data-slot=belief-reading] rect{animation:matt-belief-pulse calc(var(--ui-duration-slow)*4) ease-in-out infinite}
 [data-slot=belief-reading] rect:nth-child(even){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=belief-reading] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
