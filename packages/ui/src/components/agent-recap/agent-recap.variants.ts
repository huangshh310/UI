import { CircleCheck, TriangleAlert, UserRound } from "lucide-react";

export const recapKinds = {
  needs: { label: "待处理", icon: UserRound, dot: "bg-warning" },
  failed: { label: "失败", icon: TriangleAlert, dot: "bg-destructive" },
  done: { label: "已完成", icon: CircleCheck, dot: "bg-muted-foreground" },
};

export const agentRecapVariants =
  "@container box-border w-full min-w-0 rounded-2xl border border-solid border-border bg-card px-[15px] pt-[15px] pb-[11px] font-sans text-xs leading-4 text-card-foreground shadow-sm [&_*]:box-border";
export const recapButton =
  "h-6 min-w-0 cursor-pointer truncate rounded-md border-0 bg-transparent px-2 py-0 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring active:bg-muted aria-disabled:cursor-wait motion-reduce:transition-none";
export const recapCard =
  "relative flex h-[90px] min-w-0 flex-col justify-between rounded-xl border border-solid border-border bg-card p-2 shadow-xs transition-shadow duration-(--ui-duration-fast) hover:shadow-sm focus-within:shadow-sm motion-reduce:transition-none";
export const recapAnimations = `
@keyframes matt-recap-sweep { from { clip-path: inset(0 100% 0 0) } to { clip-path: inset(0) } }
@keyframes matt-recap-enter { from { opacity: 0; transform: translateY(4px); filter: blur(3px) } }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="agent-recap"][data-replay="true"] [data-slot="recap-curve"] {
    animation: matt-recap-sweep var(--recap-replay) cubic-bezier(.333, 1, .667, 1) backwards;
  }
  [data-slot="agent-recap"][data-replay="true"] [data-slot="recap-card"] {
    animation: matt-recap-enter var(--ui-duration-normal) var(--ui-ease-out, ease-out) backwards;
    animation-delay: var(--recap-delay);
  }
  [data-slot="recap-card"]:focus-within { opacity: 1 !important; transform: none !important; filter: none !important }
}`;
