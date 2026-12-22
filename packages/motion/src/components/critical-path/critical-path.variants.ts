export const rowHeight = 36;
export const criticalPathVariants =
  "@container/path relative isolate mx-auto box-border w-full min-w-0 max-w-[756px] rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border select-none [&_*]:box-border";
export const resetClass =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 bg-card px-2 py-0 font-[inherit] font-medium text-inherit shadow-sm ring-1 ring-border outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:text-muted-foreground disabled:shadow-none disabled:ring-0";
export const spanClass =
  "@container/bar group/bar absolute m-0 flex h-[22px] min-w-px touch-pan-y appearance-none items-center justify-center rounded-sm border-0 p-0 text-left font-[inherit] whitespace-nowrap outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const pathStyles = `
[data-slot=critical-path] {
 --cp-ink:var(--ui-card-foreground,var(--card-foreground));
 --cp-card:var(--ui-card,var(--card));
 --cp-blue:var(--ui-info,var(--primary));
 --cp-green:var(--ui-success,var(--primary));
}
[data-slot=critical-path] [data-cp-kind] {
 --tone:var(--cp-ink); --tint:7%; --stroke:15%;
 cursor:grab;
 color:color-mix(in oklab,var(--tone) 76%,var(--cp-ink));
 background:color-mix(in oklab,var(--tone) var(--tint),var(--cp-card));
 box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--tone) var(--stroke),transparent);
}
[data-slot=critical-path] [data-cp-kind=llm] {--tone:oklch(from var(--cp-blue) l c 282)}
[data-slot=critical-path] [data-cp-kind=tool] {--tone:oklch(from var(--cp-green) l c 215)}
[data-slot=critical-path] [data-cp-kind=failed] {--tone:var(--ui-destructive,var(--destructive))}
[data-slot=critical-path] [data-critical=false]:not(:hover,:focus-visible,[aria-pressed=true]) {
 --tint:3%; --stroke:8%; color:var(--ui-muted-foreground,var(--muted-foreground));
}
[data-slot=critical-path] [data-cp-kind]:is(:hover,:focus-visible,[aria-pressed=true]) {--tint:11%;--stroke:45%}
[data-slot=critical-path] [data-cp-kind]:active {cursor:grabbing}
[data-slot=critical-path] [data-resize] {width:min(45%,10px);right:-2px;cursor:ew-resize;touch-action:none}
@media(pointer:coarse){[data-slot=critical-path] [data-resize]{width:min(55%,22px);right:-3px}}
@keyframes critical-grow {from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media(prefers-reduced-motion:no-preference){
 [data-slot=critical-path] [data-cp-kind] {
 transform-origin:left; animation:critical-grow var(--ui-duration-normal) var(--ui-ease-out) backwards;
 transition:background-color var(--ui-duration-fast),color var(--ui-duration-fast),box-shadow var(--ui-duration-fast);
 }
}
`;
