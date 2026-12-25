import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  ContextRelayLabels,
  ContextRelayProps,
  ContextRelaySurface,
  RelayContextLevel,
  RelayInstanceStatus,
  RelayTaskStatus,
} from "./context-relay.types.js";

export const CTXR_TASK_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 32,
  mass: 0.9,
} as const;

export const CTXR_HANDOFF_SPRING = {
  type: "spring",
  stiffness: 400,
  damping: 30,
} as const;

export const DEFAULT_CONTEXT_RELAY_LABELS: ContextRelayLabels = {
  loading: "正在加载上下文接力泳道",
  empty: "暂无上下文接力数据",
  error: "上下文接力数据加载失败",
  retry: "重试",
  regionLabel: "上下文接力泳道",
  standbyText: "新实例待命 — 上下文满载时自动接力",
  handoffPill: "交接",
  handoffSummaryTitle: "交接摘要",
  handoffFrom: (fromName) => `来自 ${fromName}`,
  queueTitle: "任务队列",
  emptyQueue: "暂无待办任务",
  statusWorking: "工作中",
  statusHandingOff: "→ 交接中",
  statusDone: "✓ 已完成",
  statusRetired: "✓ 已退役",
  statusIdle: "待命",
  taskWorking: "工作中",
  taskDone: "已完成",
  taskQueued: "待处理",
  warnThresholdAria: (pct) => `上下文警戒阈值 ${pct}%`,
};

export const CONTEXT_RELAY_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ctxr-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-ctxr-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-ctxr-pixel {
  0%, 100% { opacity: 0.34; }
  50% { opacity: 1; }
}
@keyframes matt-ctxr-beam {
  from { stroke-dashoffset: 112; opacity: 0.25; }
  20% { opacity: 1; }
  85% { opacity: 1; }
  to { stroke-dashoffset: 0; opacity: 0.2; }
}
[data-slot="ctxr-shimmer-text"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ctxr-shimmer 2.1s linear infinite;
}
[data-slot="ctxr-spin"] {
  animation: matt-ctxr-spin 0.95s linear infinite;
  transform-origin: center;
}
[data-slot="ctxr-pixel-live"] {
  animation: matt-ctxr-pixel 1.45s ease-in-out infinite;
}
[data-slot="ctxr-bridge-beam"] {
  stroke-dasharray: 24 88;
  animation: matt-ctxr-beam 1.25s linear infinite;
}
}`;

export const CTXR_GRID_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2 @max-[520px]/ctxr:grid-cols-1",
  3: "grid-cols-3 @max-[520px]/ctxr:grid-cols-1",
  4: "grid-cols-4 @max-[520px]/ctxr:grid-cols-1",
};

export const ctxrRootClass = (className?: string) =>
  cn(
    "@container/ctxr relative box-border w-full max-w-[720px] min-w-0 font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const ctxrGridClass = (laneCount: number) =>
  cn(
    "grid w-full items-stretch gap-x-[88px] gap-y-2.5 @max-[520px]/ctxr:gap-x-0 @max-[520px]/ctxr:gap-y-4",
    CTXR_GRID_COLS[laneCount] ?? CTXR_GRID_COLS[4],
  );

export const ctxrInstanceCardClass = (surface: ContextRelaySurface, status: RelayInstanceStatus) =>
  cn(
    "relative flex min-h-[115px] w-full flex-col justify-between rounded-[8px] bg-card px-3 py-2.5 text-card-foreground transition-opacity duration-(--ui-duration-normal) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_4px_-1px_rgba(0,0,0,0.08)]",
    status === "retired" && "opacity-62",
  );

export const ctxrStandbyCardClass = (surface: ContextRelaySurface) =>
  cn(
    "flex min-h-[112px] w-full flex-1 items-center justify-center rounded-[8px] bg-secondary/55 px-4 py-3 text-center text-[12px] leading-4 text-muted-foreground",
    surface === "classic"
      ? "border border-dashed border-border-strong"
      : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrStatusPillClass = (status: RelayInstanceStatus): string => {
  const base =
    "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] leading-3.5 font-medium whitespace-nowrap";
  if (status === "working") return cn(base, "bg-info-soft text-info");
  if (status === "handing-off") return cn(base, "bg-warning-soft text-warning");
  if (status === "done") return cn(base, "bg-success-soft text-success");
  return cn(base, "bg-secondary text-muted-foreground");
};

export const ctxrActivityClass = (status: RelayInstanceStatus): string => {
  const base = "mt-2 truncate text-[12px] leading-4";
  if (status === "handing-off") return cn(base, "font-medium text-warning");
  if (status === "working") return cn(base, "font-medium text-foreground");
  return cn(base, "text-muted-foreground");
};

export const ctxrMeterFillClass = (level: RelayContextLevel): string => {
  const base =
    "h-full rounded-full transition-[width,background-color] duration-(--ui-duration-normal) motion-reduce:transition-none";
  if (level === "retired") return cn(base, "bg-muted-foreground/45");
  if (level === "critical") return cn(base, "bg-[var(--ui-palette-red)]");
  if (level === "warn") return cn(base, "bg-[var(--ui-palette-orange)]");
  return cn(base, "bg-[var(--ui-palette-blue)]");
};

export const ctxrBridgePillClass = (active: boolean) =>
  cn(
    "relative z-10 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] leading-3.5 font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    active
      ? "bg-info-soft text-info shadow-[0_0_0_0.5px_color-mix(in_srgb,var(--ui-palette-blue)_40%,transparent)]"
      : "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrQueueTrayClass = (surface: ContextRelaySurface) =>
  cn(
    "flex min-h-[380px] flex-1 flex-col rounded-[14px] bg-secondary/65 p-1",
    surface === "classic" ? "border border-border" : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const ctxrTaskCardClass = (surface: ContextRelaySurface, status: RelayTaskStatus) =>
  cn(
    "flex min-h-[74px] flex-col justify-between gap-1.5 rounded-[10px] bg-card px-2.5 py-2 text-card-foreground transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
    status === "done" && "opacity-60",
  );

export const ctxrTaskStatusClass = (status: RelayTaskStatus): string => {
  const base =
    "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] leading-3 font-medium whitespace-nowrap";
  if (status === "working") return cn(base, "bg-info-soft text-info");
  if (status === "done") return cn(base, "bg-success-soft text-success");
  return cn(base, "bg-secondary text-muted-foreground");
};

export const ctxrStateWrapClass = (surface: ContextRelaySurface) =>
  cn(
    "w-full rounded-[14px] bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const CTXR_CLS = {
  handoffCard:
    "mb-1.5 flex flex-col gap-1 rounded-[10px] border border-[color-mix(in_srgb,var(--ui-palette-blue)_28%,transparent)] bg-info-soft px-2.5 py-2",
  queueHeader:
    "grid h-7 grid-cols-[1fr_auto_1fr] items-center px-2 text-[11px] font-medium text-muted-foreground",
  queueCount:
    "inline-flex min-w-[18px] items-center justify-center justify-self-end rounded-[5px] bg-card px-1.5 py-0.5 text-[10px] leading-3 font-medium text-muted-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)]",
  tagPill:
    "inline-flex max-w-[100px] items-center truncate rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10px] leading-3 font-medium text-muted-foreground",
  avatarBox:
    "inline-flex size-[22px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)]",
  meterTrack: "relative h-[3px] flex-1 overflow-visible rounded-full bg-secondary",
  warnTick: "pointer-events-none absolute top-[-2px] h-[7px] w-px bg-border-strong",
  bridgeWrap:
    "pointer-events-none absolute top-1/2 left-full z-10 flex h-7 w-[88px] -translate-y-1/2 items-center justify-center @max-[520px]/ctxr:hidden",
} as const;

const OWNED_RELAY_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,instances,tasks,handoffs,slots,warnAt,surface,labels,className".split(
    ",",
  ),
);

export const pickRelayDataStateProps = (props: ContextRelayProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitContextRelayProps = (
  props: ContextRelayProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_RELAY_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};
