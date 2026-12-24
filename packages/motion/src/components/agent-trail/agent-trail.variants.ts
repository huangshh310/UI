import { cn } from "@matt-ui/utils";
import type { AgentTrailSurface, TrailStepState, TrailSubstepState } from "./agent-trail.types.js";

export const AT_SPRING = {
  type: "spring",
  stiffness: 420,
  damping: 34,
  mass: 0.85,
} as const;

export const AGENT_TRAIL_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-at-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-at-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-at-spark {
  0% { stroke-dashoffset: 24; opacity: 0; }
  12% { opacity: 1; }
  85% { opacity: 1; }
  100% { stroke-dashoffset: -100; opacity: 0; }
}
@keyframes matt-at-halo {
  0% { transform: scale(1); opacity: 0.65; }
  75% { transform: scale(2.8); opacity: 0; }
  100% { transform: scale(2.8); opacity: 0; }
}
[data-slot="at-spinner"] {
  transform-origin: center;
  animation: matt-at-spin 0.9s linear infinite;
}
[data-slot="at-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-trail-strong) 25%,
    var(--ui-trail) 50%,
    var(--ui-trail-strong) 75%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-at-shimmer 2s linear infinite;
}
[data-slot="at-spark"] {
  stroke-dasharray: 24 100;
  animation: matt-at-spark 1.9s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}
[data-slot="at-halo"] {
  animation: matt-at-halo 1.8s cubic-bezier(0.2, 0.7, 0.3, 1) infinite;
}
}`;

export const atRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atCardClass = (surface: AgentTrailSurface) =>
  cn(
    "relative w-full rounded-xl bg-card px-2 pt-1 pb-2.5 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_12px_30px_-14px_rgba(0,0,0,0.16)]",
  );

export const atStateWrapClass = (surface: AgentTrailSurface) =>
  cn(
    "w-full rounded-xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const atStemClass = (edge: "top" | "bottom", completed: boolean) =>
  cn(
    "pointer-events-none absolute left-1/2 w-[1.5px] -translate-x-1/2",
    edge === "top" ? "top-0 h-2" : "bottom-0 h-2",
    completed ? "bg-trail" : "bg-border-strong",
  );

export const atStepTitleClass = (state: TrailStepState) =>
  cn(
    "min-w-0 flex-1 truncate text-left text-[13px] leading-5",
    state === "running" || state === "waiting"
      ? "font-medium text-foreground"
      : state === "failed"
        ? "font-medium text-destructive"
        : state === "declined"
          ? "text-muted-foreground line-through"
          : "text-muted-foreground",
  );

export const atSubstepDotClass = (state: TrailSubstepState, parentDone: boolean) =>
  cn(
    "relative z-10 inline-block size-[5px] shrink-0 rounded-full",
    state === "running"
      ? "bg-trail"
      : state === "failed"
        ? "bg-destructive"
        : state === "pending"
          ? "border border-border-strong bg-card"
          : parentDone
            ? "bg-trail"
            : "bg-muted-foreground",
  );

export const atSubstepTitleClass = (state: TrailSubstepState) =>
  cn(
    "min-w-0 flex-1 truncate text-xs leading-4",
    state === "running"
      ? "font-medium text-foreground"
      : state === "failed"
        ? "font-medium text-destructive"
        : "text-muted-foreground",
  );

export const AT_CLS = {
  header: "flex h-9 items-center justify-between gap-2 px-2",
  headerTitle: "min-w-0 flex-1 truncate text-[13px] leading-5 font-medium text-foreground",
  agentPill:
    "inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-[5px] bg-secondary/80 px-2 text-[11px] leading-none font-medium text-foreground",
  counter: "shrink-0 text-xs font-medium text-muted-foreground tabular-nums",
  stepRow: "relative flex h-8 items-center gap-2 rounded-lg px-2",
  stepToggleBtn:
    "flex h-full min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent px-1 -mx-1 text-left outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stepStaticBody: "flex h-full min-w-0 flex-1 items-center gap-2",
  toolChip:
    "inline-flex size-5 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground",
  duration: "shrink-0 text-xs text-muted-foreground tabular-nums",
  runningVerb: "shrink-0 text-xs font-medium text-trail-strong",
  gatePendingBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-warning-soft px-1.5 py-0.5 text-[11px] leading-4 font-medium text-warning",
  gateWaitingBtn:
    "inline-flex h-[22px] shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-[5px] border-0 bg-warning-soft px-1.5 text-[11px] leading-none font-medium text-warning outline-none transition-colors duration-(--ui-duration-fast) hover:bg-warning-soft/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  failedBadge:
    "inline-flex shrink-0 items-center rounded-[5px] bg-destructive-soft px-1.5 py-0.5 text-[11px] leading-4 font-medium text-destructive",
  foldBtn:
    "inline-flex h-5 cursor-pointer appearance-none items-center rounded border-0 bg-transparent px-1 text-[11px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  substepDetail: "shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums",
  drawerCard:
    "my-1 ml-7 mr-1 rounded-lg border border-border bg-secondary/50 px-2.5 py-2 text-xs text-foreground",
  declineBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border border-border bg-card px-2.5 text-[11px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  approveBtn:
    "inline-flex h-6 cursor-pointer appearance-none items-center rounded-md border-0 bg-primary px-2.5 text-[11px] leading-none font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
