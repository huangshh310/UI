import type { MachineState } from "./agent-state-machine.types.js";
export const agentStateMachineVariants =
  "relative isolate box-border w-full min-w-0 rounded-2xl bg-card font-sans text-[13px] leading-4 text-card-foreground shadow-sm ring-1 ring-border/65 [&_*]:box-border dark:bg-muted/45";
export const machineTrigger =
  "absolute m-0 cursor-pointer appearance-none border-0 p-0 font-sans tabular-nums shadow-xs ring-1 ring-border outline-none transition-[opacity,box-shadow,background-color] duration-(--ui-duration-fast) hover:ring-foreground/25 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring aria-expanded:ring-foreground/25 motion-reduce:transition-none";
export const machinePanel =
  "box-border w-[256px] max-w-[calc(100vw-16px)] overflow-auto rounded-xl border border-solid border-border bg-popover/95 p-3 font-sans text-xs leading-4 wrap-anywhere text-popover-foreground shadow-lg outline-none backdrop-blur-sm [max-height:var(--available-height)] [&_*]:box-border";
export const machineMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-machine-enter {from{opacity:0;transform:translateY(4px)}}
@keyframes matt-machine-work {50% {opacity:.28}}
[data-slot=machine-node],[data-slot=machine-detail]{animation:matt-machine-enter var(--ui-duration-normal) var(--ui-ease-out) backwards}
[data-slot=machine-working] rect {animation:matt-machine-work calc(var(--ui-duration-slow)*3) infinite}
[data-slot=machine-working] rect:nth-child(2n){animation-delay:calc(-1 * var(--ui-duration-slow))}
[data-slot=machine-working] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
export function machineTone(kind: MachineState["kind"]) {
  switch (kind) {
    case "waiting":
      return "text-warning";
    case "error":
      return "text-destructive";
    case "final":
      return "text-success";
    default:
      return "text-info";
  }
}
export function machineSurface(kind: MachineState["kind"]) {
  switch (kind) {
    case "waiting":
      return "bg-[color-mix(in_oklab,var(--ui-warning)_8%,var(--ui-card))] ring-warning/50 dark:bg-[color-mix(in_oklab,var(--ui-warning)_14%,var(--ui-muted))]";
    case "error":
      return "bg-[color-mix(in_oklab,var(--ui-destructive)_8%,var(--ui-card))] ring-destructive/50 dark:bg-[color-mix(in_oklab,var(--ui-destructive)_14%,var(--ui-muted))]";
    case "final":
      return "bg-[color-mix(in_oklab,var(--ui-success)_8%,var(--ui-card))] ring-success/50 dark:bg-[color-mix(in_oklab,var(--ui-success)_14%,var(--ui-muted))]";
    default:
      return "bg-[color-mix(in_oklab,var(--ui-palette-blue)_7%,var(--ui-card))] ring-palette-blue/50 dark:bg-[color-mix(in_oklab,var(--ui-palette-blue)_14%,var(--ui-muted))]";
  }
}
