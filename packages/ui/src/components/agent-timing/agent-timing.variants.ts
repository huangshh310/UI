export const agentTimingVariants =
  "@container relative isolate box-border min-w-0 w-full rounded-2xl bg-card px-4 pt-3.5 pb-2.5 font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-sm ring-1 ring-border [--timing-l:.59] dark:[--timing-l:.76] [&_*]:box-border";
export const timingStepButton =
  "absolute m-0 cursor-pointer appearance-none overflow-hidden rounded-sm border-0 bg-transparent p-0 text-left font-sans text-[11px] leading-4 outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring";
export const timingTipClass =
  "pointer-events-none absolute z-(--ui-z-popover) box-border grid w-[170px] max-w-full gap-0.5 rounded-xl bg-popover/95 px-3 py-2 text-xs leading-4 wrap-anywhere text-popover-foreground shadow-md ring-1 ring-border backdrop-blur-sm";
export const timingInk =
  "color-mix(in oklch,currentColor 58%,var(--ui-card-foreground,var(--foreground)))";
export const timingStates = { thinking: "思考中", tool: "工具调用", waiting: "等待确认" };
const timingHues = [254, 305, 219, 162, 350, 60];
export function timingColor(index: number) {
  const hue = timingHues[index % timingHues.length];
  return `oklch(var(--timing-l) ${index < 2 ? 0.17 : 0.13} ${hue})`;
}
export const timingMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-timing-tip {from{opacity:0;translate:0 3px}}
 @keyframes matt-timing-handoff {from{stroke-dashoffset:1}}
 @keyframes matt-timing-work {50%{opacity:.24}}
 [data-slot=timing-detail]{animation:matt-timing-tip var(--ui-duration-fast) var(--ui-ease-out)}
 [data-slot=timing-transfer]{animation:matt-timing-handoff var(--ui-duration-slow) var(--ui-ease-out)}
 [data-slot=timing-live] rect{animation:matt-timing-work calc(var(--ui-duration-slow)*3) ease-in-out infinite}
 [data-slot=timing-live] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=timing-live] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
