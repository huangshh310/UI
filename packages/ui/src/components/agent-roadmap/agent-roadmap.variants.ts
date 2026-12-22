import { Activity, Check, Pause } from "lucide-react";

export const roadStates = {
  "on-track": { tone: "text-success", icon: Activity },
  "at-risk": { tone: "text-warning", icon: Activity },
  "off-track": { tone: "text-destructive", icon: Activity },
  waiting: { tone: "text-info", icon: Pause },
  done: { tone: "text-info", icon: Check },
};

export const agentRoadmapVariants =
  "box-border w-full min-w-0 rounded-2xl bg-muted px-4 font-sans text-xs leading-4 text-foreground [&_*]:box-border";
export const roadSurface =
  "relative isolate min-w-0 overflow-hidden rounded-2xl bg-card text-card-foreground shadow-sm ring-1 ring-border/65 [--road-ink:oklch(from_var(--ui-palette-blue,var(--ui-info))_0.55_0.13_h)] dark:[--road-ink:oklch(from_var(--ui-palette-blue,var(--ui-info))_0.74_0.12_h)] [--road-late:var(--ui-palette-pink)]";
export const roadButton =
  "group absolute m-0 h-[54px] cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 text-start font-sans text-xs leading-4 text-card-foreground transition-opacity duration-(--ui-duration-normal) outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring motion-reduce:transition-none";
export const roadPanel =
  "absolute z-(--ui-z-popover) m-0 max-h-[calc(100%-12px)] w-[272px] max-w-[calc(100%-16px)] min-w-0 overflow-auto rounded-xl border border-solid border-current/10 bg-foreground p-3 text-xs leading-4 text-background shadow-md";
export const roadStripes =
  "[background-image:repeating-linear-gradient(135deg,currentColor_0_1px,transparent_1px_5px,currentColor_5px_6px,transparent_6px_13px,currentColor_13px_14px,transparent_14px_17px,currentColor_17px_18px,transparent_18px_30px,currentColor_30px_31px,transparent_31px_43px)]";
export const roadMotion = `
@keyframes matt-road-grow {from{transform:scaleX(0)}}
@keyframes matt-road-show {from{opacity:0;transform:translateY(3px)}}
@keyframes matt-road-trace {from{stroke-dashoffset:1}}
@keyframes matt-road-shine {from{transform:translateX(-110%)}to{transform:translateX(110%)}}
@keyframes matt-road-spark {0%,100%{opacity:.4}50%{opacity:1}}
@media (prefers-reduced-motion:no-preference){
  [data-slot=road-bar] {transform-origin:left;animation:matt-road-grow var(--ui-duration-slow) var(--ui-ease-out,ease-out) var(--road-delay) backwards}
  [data-slot=road-name],[data-slot=road-pins] {animation:matt-road-show var(--ui-duration-normal) ease-out calc(var(--road-delay) + var(--ui-duration-normal)) backwards}
  [data-slot=road-link] {stroke-dasharray:1;animation:matt-road-trace var(--ui-duration-slow) ease-out var(--road-links-delay) backwards}
  [data-slot=road-shine] {animation:matt-road-shine calc(var(--ui-duration-slow)*6) ease-in-out infinite}
  [data-slot=road-working] rect {animation:matt-road-spark calc(var(--ui-duration-slow)*4) ease-in-out infinite alternate}
  [data-slot=road-working] rect:nth-child(2n) {animation-delay:calc(-2 * var(--ui-duration-slow))}
  [data-slot=road-working] rect:nth-child(3n) {animation-delay:calc(-1 * var(--ui-duration-slow))}
  [data-slot=road-detail] {animation:matt-road-show var(--ui-duration-fast) ease-out}
}`;
