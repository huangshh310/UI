export const blockedOnYouVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [&_*]:box-border [--blocked-l:.59] dark:[--blocked-l:.76]";
export const blockedPink =
  "[--blocked-pink:oklch(from_var(--ui-destructive,var(--destructive))_l_c_355)]";
export const blockedWait =
  "absolute top-0 flex h-full min-w-px origin-left cursor-pointer appearance-none items-center justify-center overflow-hidden rounded-md border-0 bg-(--blocked-pink)/5 p-0 font-sans text-xs font-medium text-(--blocked-pink) shadow-xs ring-1 ring-(--blocked-pink)/15 ring-inset outline-none hover:ring-(--blocked-pink)/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[popup-open]:ring-(--blocked-pink)";
export const blockedHatch =
  "pointer-events-none absolute inset-0 [background-image:repeating-linear-gradient(-45deg,currentColor_0_1.5px,transparent_1.5px_5px)] opacity-[.14]";
export const blockedWork =
  "absolute top-0 flex h-full origin-left items-center overflow-hidden rounded-md bg-(--blocked-color)/10 text-xs shadow-xs ring-1 ring-(--blocked-color)/15 ring-inset";
export const blockedPanel =
  "box-border max-h-(--available-height) max-w-(--available-width) overflow-auto rounded-xl bg-popover p-3 font-sans text-[13px] leading-5 text-popover-foreground tabular-nums shadow-md ring-1 ring-border outline-none [&_*]:box-border";
export const blockedAction =
  "h-8 cursor-pointer appearance-none rounded-lg border-0 px-3 font-sans text-[13px] font-medium shadow-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
const blockedHues = [255, 302, 181, 60, 250, 145];
export function blockedColor(index: number) {
  const n = index % blockedHues.length;
  return `oklch(var(--blocked-l) ${n === 4 ? 0.04 : 0.15} ${blockedHues[n]})`;
}
export const blockedMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-blocked-enter{from{transform:scaleX(0)}}
@keyframes matt-blocked-light{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
@keyframes matt-blocked-dot{50%{opacity:.2}}
@keyframes matt-blocked-stripes{to{background-position:14.142px 0}}
@keyframes matt-blocked-open{from{opacity:0;translate:0 3px}}
[data-slot=blocked-work],[data-slot=blocked-wait]{animation:matt-blocked-enter var(--ui-duration-slow) var(--ui-ease-out)}
[data-slot=blocked-wait][data-live] [data-slot=blocked-stripes]{animation:matt-blocked-stripes calc(var(--ui-duration-slow)*4) linear infinite}
[data-slot=blocked-sweep]{animation:matt-blocked-light calc(var(--ui-duration-slow)*6) ease-in-out infinite}
[data-slot=blocked-working] rect{animation:matt-blocked-dot calc(var(--ui-duration-slow)*4) ease-in-out infinite}
[data-slot=blocked-working] rect:nth-child(2n){animation-delay:calc(-2*var(--ui-duration-slow))}
[data-slot=blocked-working] rect:nth-child(3n){animation-delay:calc(-1*var(--ui-duration-slow))}
[data-slot=blocked-detail]{animation:matt-blocked-open var(--ui-duration-fast) var(--ui-ease-out)}
}`;
