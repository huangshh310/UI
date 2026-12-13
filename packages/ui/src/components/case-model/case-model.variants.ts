export const caseModelVariants =
  "relative isolate box-border w-full min-w-0 font-sans text-[13px] leading-5 text-card-foreground tabular-nums [&_*]:box-border [--case-blue:oklch(from_var(--ui-info,var(--primary))_0.62_0.16_245)] dark:[--case-blue:oklch(from_var(--ui-info,var(--primary))_0.76_0.14_245)]";
export const caseButton =
  "cursor-pointer appearance-none border-0 bg-transparent p-0 font-sans text-inherit outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
export const caseInset = "bg-foreground/[.025] dark:bg-foreground/[.05]";
export const caseTray = "bg-card shadow-sm ring-1 ring-border";
export const caseColors = [
  "var(--case-blue)",
  "var(--ui-primary,var(--primary))",
  "var(--ui-destructive,var(--destructive))",
  "var(--ui-success,var(--success))",
];
export const caseMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-case-fade{from{opacity:0;transform:translateY(3px)}}
@keyframes matt-case-flow{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes matt-case-work{0%{transform:translateX(-110%)}100%{transform:translateX(110%)}}
@keyframes matt-case-mark{50%{opacity:.18}}
[data-slot=case-panel],[data-slot=case-detail],[data-slot=case-arrived]{animation:matt-case-fade var(--ui-duration-normal) var(--ui-ease-out)}
[data-slot=case-light]{animation:matt-case-flow calc(var(--ui-duration-slow)*2) ease-out both}
[data-slot=case-wave]{animation:matt-case-work calc(var(--ui-duration-slow)*5) ease-in-out infinite}
[data-slot=case-active] rect{animation:matt-case-mark calc(var(--ui-duration-slow)*3) ease-in-out infinite}
[data-slot=case-active] rect:nth-child(2n){animation-delay:calc(-1*var(--ui-duration-slow))}
[data-slot=case-active] rect:nth-child(3n){animation-delay:calc(-2*var(--ui-duration-slow))}
[data-slot=case-model] [data-paused] :is([data-slot=case-wave],[data-slot=case-active] rect,[data-slot=case-light]){animation-play-state:paused}
}`;
