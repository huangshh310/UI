import { cn } from "@matt-ui/utils";
import type { AgentMonitorSurface, AgentRunStep, MonitorRunState } from "./agent-monitor.types.js";

export const AM_SPRING = {
  type: "spring",
  stiffness: 430,
  damping: 34,
  mass: 0.85,
} as const;

export const AGENT_MONITOR_CSS = `[data-slot="am-seg-failed"] {
  background-image: repeating-linear-gradient(
    -45deg,
    var(--ui-destructive) 0 4px,
    var(--ui-muted) 4px 8px
  );
}
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-am-pulse {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
@keyframes matt-am-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-am-flow {
  from { background-position: 120% 0; }
  to { background-position: -80% 0; }
}
[data-slot="am-dot-pulse"] {
  animation: matt-am-pulse 1.4s ease-in-out infinite;
}
[data-slot="am-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 28%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 72%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-am-shimmer 2.1s linear infinite;
}
[data-slot="am-seg-running"] {
  background-image: linear-gradient(
    90deg,
    var(--ui-info) 0%,
    var(--ui-palette-cyan) 50%,
    var(--ui-info) 100%
  );
  background-size: 200% 100%;
  animation: matt-am-flow 1.6s linear infinite;
}
[data-slot="am-seg-waiting"] {
  animation: matt-am-pulse 1.5s ease-in-out infinite;
}
}`;

export const amRootClass = (className?: string) =>
  cn(
    "relative box-border inline-flex max-w-full flex-col items-start font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const amCardClass = (surface: AgentMonitorSurface) =>
  cn(
    "relative w-[340px] max-w-full rounded-[14px] bg-card px-3.5 pt-3.5 pb-2.5 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_12px_30px_-14px_rgba(0,0,0,0.18)]",
  );

export const amFoldedClass = (surface: AgentMonitorSurface) =>
  cn(
    "relative flex h-[44px] w-[340px] max-w-full cursor-pointer items-center gap-2 rounded-[13px] bg-card px-2.5 text-card-foreground transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs hover:border-border-strong"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_4px_14px_-6px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_6px_18px_-6px_rgba(0,0,0,0.18)]",
  );

export const amStateWrapClass = (surface: AgentMonitorSurface) =>
  cn(
    "w-[340px] max-w-full rounded-[14px] bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

const STATE_BADGE_MAP: Record<MonitorRunState, string> = {
  idle: "bg-secondary text-muted-foreground",
  running: "bg-info-soft text-info",
  waiting: "bg-warning-soft text-warning",
  paused: "bg-secondary text-foreground",
  finished: "bg-success-soft text-success",
  failed: "bg-destructive-soft text-destructive",
  cancelled: "bg-secondary text-muted-foreground",
};

const STATE_DOT_MAP: Record<MonitorRunState, string> = {
  idle: "bg-muted-foreground",
  running: "bg-info",
  waiting: "bg-warning",
  paused: "bg-muted-foreground",
  finished: "bg-success",
  failed: "bg-destructive",
  cancelled: "bg-muted-foreground",
};

const SEGMENT_CLASS_MAP: Record<AgentRunStep["state"], string> = {
  done: "bg-foreground/75",
  running: "bg-info",
  failed: "bg-destructive",
  queued: "bg-muted",
};

export const amStateBadgeClass = (state: MonitorRunState) =>
  cn(
    "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium",
    STATE_BADGE_MAP[state],
  );

export const amStateDotClass = (state: MonitorRunState) =>
  cn("inline-block size-[6px] shrink-0 rounded-[1px]", STATE_DOT_MAP[state]);

export const amWellClass = (state: MonitorRunState) =>
  cn(
    "mt-2.5 flex min-h-[36px] items-center gap-2 rounded-[10px] px-2 py-1.5",
    state === "waiting" && "bg-warning-soft text-foreground",
    state === "failed" && "bg-destructive-soft/80 text-foreground",
    state !== "waiting" && state !== "failed" && "bg-secondary/75 text-foreground",
  );

export const amSegmentClass = (
  stepState: AgentRunStep["state"],
  dimmed: boolean,
  selected: boolean,
) =>
  cn(
    "h-full min-w-[6px] cursor-pointer appearance-none rounded-[3px] border-0 p-0 outline-none transition-opacity duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
    SEGMENT_CLASS_MAP[stepState],
    dimmed && "opacity-35",
    selected && "ring-1 ring-ring ring-offset-1 ring-offset-card",
  );

export const amStepRowClass = (dimmed: boolean, selected: boolean) =>
  cn(
    "flex h-[26px] w-full cursor-pointer appearance-none items-center gap-2 rounded-[7px] border-0 bg-transparent px-1.5 text-left text-xs text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    dimmed && "opacity-35",
    selected && "bg-secondary",
  );

export const AM_CLS = {
  iconBtn:
    "inline-flex size-[22px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  ghostBtn:
    "inline-flex h-[26px] cursor-pointer appearance-none items-center gap-1 rounded-[7px] border border-border bg-card px-2 text-[11px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  primaryBtn:
    "inline-flex h-[26px] cursor-pointer appearance-none items-center gap-1 rounded-[7px] border-0 bg-primary px-2.5 text-[11px] leading-none font-medium text-primary-foreground outline-none transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  linkBtn:
    "inline-flex h-[22px] cursor-pointer appearance-none items-center gap-0.5 rounded-[5px] border-0 bg-transparent px-1 text-[11px] leading-none font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  kbd: "ml-0.5 font-mono text-[10px] opacity-70",
  scrollFade:
    "pointer-events-none absolute right-0 bottom-0 left-0 h-5 bg-gradient-to-t from-card to-transparent",
  detailBox:
    "mt-2 rounded-[10px] border border-border bg-secondary/50 p-2.5 text-xs text-foreground",
  outputBox:
    "mt-2 max-h-[96px] overflow-auto rounded-[7px] border border-border bg-card px-2 py-1.5 font-mono text-[11px] leading-4 text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  avatar:
    "inline-flex size-[26px] shrink-0 items-center justify-center overflow-hidden rounded-[8px] border border-border bg-secondary text-xs font-semibold text-foreground",
  avatarCompact:
    "inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-[7px] border border-border bg-secondary text-[11px] font-semibold text-foreground",
  foldedLeadBtn:
    "flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-[8px] border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  stackItem:
    "relative inline-flex size-6 items-center justify-center rounded-full border border-border bg-secondary text-muted-foreground ring-2 ring-card transition-transform duration-(--ui-duration-fast) motion-reduce:transform-none motion-reduce:transition-none",
  stackItemActive:
    "relative inline-flex size-6 -translate-y-1 items-center justify-center rounded-full border border-border-strong bg-card text-foreground shadow-xs transition-transform duration-(--ui-duration-fast) motion-reduce:transform-none motion-reduce:transition-none",
  stepsScroll:
    "max-h-[82px] space-y-0.5 overflow-y-auto pr-0.5 pb-2 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  wellBoxInfo:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] border border-border bg-card text-info",
  wellBoxOk:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-success-soft text-success",
  wellBoxErr:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-destructive text-destructive-foreground",
  askCmd:
    "block truncate rounded-[6px] border border-border/70 bg-card/90 px-2 py-0.5 font-mono text-[11px] text-foreground",
  monoMuted: "shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums",
} as const;
