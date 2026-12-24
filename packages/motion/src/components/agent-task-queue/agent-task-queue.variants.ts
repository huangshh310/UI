import { cn } from "@matt-ui/utils";
import type { AgentTaskQueueSurface } from "./agent-task-queue.types.js";

/** 叠卡展开与列表重排使用统一的缓出曲线 */
export const ATQ_STAGE_EASE = [0.32, 0.72, 0, 1] as const;

export const ATQ_STAGE_DURATION = 0.52;

export const ATQ_DIGIT_DURATION = 0.36;

export const ATQ_GLYPH_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 28,
} as const;

export const AGENT_TASK_QUEUE_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-atq-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-atq-pixel {
  0%, 100% { opacity: 0.32; }
  50% { opacity: 1; }
}
@keyframes matt-atq-spin {
  to { transform: rotate(360deg); }
}
[data-slot="atq-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-atq-shimmer 2s linear infinite;
}
[data-slot="atq-pixel-live"] {
  animation: matt-atq-pixel 1.45s ease-in-out infinite;
}
[data-slot="atq-spin"] {
  animation: matt-atq-spin 0.9s linear infinite;
  transform-origin: center;
}
}`;

export const atqRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[360px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atqCardClass = (surface: AgentTaskQueueSurface) =>
  cn(
    "group/card absolute inset-x-0 top-0 flex h-[108px] flex-col overflow-hidden bg-card px-3.5 py-3 text-card-foreground origin-top",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[10px] border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-2px_rgba(0,0,0,0.08),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const atqStateWrapClass = (surface: AgentTaskQueueSurface) =>
  cn(
    "w-full bg-card",
    surface === "classic"
      ? "rounded-[16px] border border-border-strong shadow-xs"
      : "rounded-[10px] shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ATQ_CLS = {
  shell: "grid w-full grid-cols-1 gap-2.5",
  header: "flex h-7 items-center justify-between gap-2 px-1",
  headerLeft: "flex min-w-0 items-center gap-2",
  agentName: "m-0 truncate text-[13px] leading-5 font-medium text-foreground",
  waitingText:
    "inline-flex shrink-0 items-center gap-1 text-xs leading-4 text-muted-foreground tabular-nums",
  toggleBtn:
    "inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-1.5 text-xs leading-4 font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  stageWrap: "relative w-full",
  stageList: "relative m-0 w-full list-none p-0",
  stageOverlayBtn:
    "absolute inset-0 z-10 cursor-pointer appearance-none rounded-[12px] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  cardInner:
    "flex h-full flex-col transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
  cardTopRow: "relative flex h-5 items-center gap-2",
  cardTitle: "m-0 min-w-0 flex-1 truncate text-[13px] leading-5 font-semibold text-card-foreground",
  cardActions:
    "absolute top-1/2 right-0 flex -translate-y-1/2 items-center gap-1 bg-gradient-to-r from-transparent via-card/90 to-card pl-6 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/card:opacity-100 group-focus-within/card:opacity-100 [@media(hover:none)]:opacity-100 motion-reduce:transition-none",
  cardActionBtn:
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border bg-card text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  cardRemoveBtn:
    "inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border border-border bg-card text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-destructive-soft hover:text-destructive focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  cardDesc: "mt-1 mb-0 line-clamp-2 pl-6 text-[12.5px] leading-[18px] text-muted-foreground",
  cardFooter: "mt-auto flex h-[18px] items-center justify-between gap-2 pl-6",
  statusGroup: "inline-flex min-w-0 items-center gap-1.5 text-xs leading-[18px]",
  metricsGroup:
    "inline-flex shrink-0 items-center gap-2 text-xs leading-[18px] text-muted-foreground tabular-nums",
  metricItem: "inline-flex items-center gap-1",
  metricDivider: "h-3 w-[0.5px] shrink-0 bg-border-strong",
  footer: "flex h-[18px] items-center justify-between gap-2 px-1",
  doneToday:
    "inline-flex items-center gap-1 text-xs leading-[18px] text-muted-foreground tabular-nums",
  footerOutput:
    "text-xs leading-[18px] transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
} as const;
