import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import type {
  AgentRouterLabels,
  AgentRouterProps,
  AgentRouterSurface,
  RouterRequestStatus,
} from "./agent-router.types.js";

export const AR_PALETTE = [
  "var(--ui-palette-blue)",
  "var(--ui-palette-teal)",
  "var(--ui-palette-purple)",
  "var(--ui-palette-green)",
  "var(--ui-palette-orange)",
  "var(--ui-palette-pink)",
] as const;

export const AR_COLORS = {
  blue: "var(--ui-palette-blue)",
  amber: "var(--ui-palette-amber)",
  pink: "var(--ui-palette-pink)",
  green: "var(--ui-palette-green)",
} as const;

export const DEFAULT_AGENT_ROUTER_LABELS: AgentRouterLabels = {
  loading: "正在加载路由拓扑",
  empty: "暂无工单路由数据",
  error: "路由拓扑加载失败",
  retry: "重试",
  title: "工单路由收件箱",
  waitingSlot: "等待下一条请求",
  waitingHint: "新请求到达后将自动分发",
  humanLabel: "人工坐席",
  queueTitle: "任务队列",
  emptyQueue: "暂无排队工单",
  newStatus: "新请求",
  routingStatus: "路由中",
  routedStatus: "已分发",
  escalatedStatus: "需人工",
  doneStatus: "已完成",
  routingAction: "正在识别意图与置信度",
  idleAction: "监听新工单接入",
  clickToInspect: "点击查看评分与改派",
  confidenceText: (pct) => `${pct}% 把握`,
  queuedCount: (count) => `${count} 排队中`,
  lastDispatched: (title, target) => `最近分发：${title} → ${target}`,
  summaryRouting: (count) => `${count} 路由中`,
  summaryEscalated: (count) => `${count} 需人工`,
  summaryRouted: (count) => `${count} 已分发`,
  scoresHeading: "Scores · 目标置信度评分（点击改派）",
  reasonHeading: "路由依据",
  rerouteHint: "点击任意专家或人工坐席即可立即改派队列",
  currentTargetTag: "当前",
  closeDialog: "关闭请求详情",
  regionLabel: "多智能体意图路由拓扑",
  clearFocus: "显示全部",
  reroutedAnnouncement: (title, target) => `已将「${title}」改派至 ${target}`,
  focusedAnnouncement: (name) => `已聚焦 ${name} 的路由链路与任务队列`,
  clearedFocusAnnouncement: "已恢复显示全部智能体链路",
};

export const AGENT_ROUTER_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ar-beam {
  from { stroke-dashoffset: 180; opacity: 0.25; }
  20% { opacity: 1; }
  85% { opacity: 1; }
  to { stroke-dashoffset: 0; opacity: 0.2; }
}
@keyframes matt-ar-arrive { 0%, 100% { opacity: 0.25; } 45% { opacity: 0.9; } }
@keyframes matt-ar-shimmer { from { background-position: 140% 0; } to { background-position: -40% 0; } }
@keyframes matt-ar-pixel { 0%, 100% { opacity: 0.32; } 50% { opacity: 1; } }
@keyframes matt-ar-spin { to { transform: rotate(360deg); } }
[data-slot="ar-beam"] { stroke-dasharray: 28 152; animation: matt-ar-beam 1.35s linear infinite; }
[data-slot="ar-arrive-glow"] { animation: matt-ar-arrive 1.8s ease-in-out infinite; }
[data-slot="ar-shimmer-text"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ar-shimmer 2.1s linear infinite;
}
[data-slot="ar-pixel-busy"] { animation: matt-ar-pixel 1.4s ease-in-out infinite; }
[data-slot="ar-lane-spin"] { animation: matt-ar-spin 1s linear infinite; transform-origin: center; }
}`;

export const arGlowGradient = (color: string) =>
  `radial-gradient(80% 100% at 50% 0%, color-mix(in srgb, ${color} 26%, transparent), transparent)`;

export const arRootClass = (surface: AgentRouterSurface, className?: string) =>
  cn(
    "@container/ar relative box-border flex w-full max-w-[820px] min-w-0 flex-col bg-card p-4 font-sans text-foreground antialiased @[640px]/ar:p-5 [&_*]:box-border",
    surface === "classic"
      ? "rounded-[18px] border border-border shadow-xs"
      : "rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    className,
  );

export const arCardClass = (surface: AgentRouterSurface, interactive = false) =>
  cn(
    "relative overflow-hidden rounded-xl bg-card text-left text-card-foreground transition-[box-shadow,border-color,opacity] duration-(--ui-duration-fast) motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_8px_-3px_rgba(0,0,0,0.1)]",
    interactive &&
      "cursor-pointer outline-none hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_4px_14px_-4px_rgba(0,0,0,0.14)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  );

export const arEmptySlotClass = (surface: AgentRouterSurface) =>
  cn(
    "flex flex-col items-center justify-center rounded-xl bg-secondary/55 px-3 text-center text-muted-foreground",
    surface === "classic"
      ? "border border-dashed border-border-strong"
      : "shadow-[inset_0_0_0_1px_var(--ui-border)]",
  );

export const arStatusPillClass = (status: RouterRequestStatus): string => {
  const base =
    "inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[10px] leading-3 font-medium whitespace-nowrap";
  if (status === "new") {
    return cn(
      base,
      "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-[var(--ui-commit-release)]",
    );
  }
  if (status === "routing") return cn(base, "bg-info-soft text-info");
  if (status === "escalated") return cn(base, "bg-warning-soft text-warning");
  return cn(base, "bg-success-soft text-success");
};

export const arQueueShellClass = (surface: AgentRouterSurface) =>
  cn(
    "relative flex min-h-[146px] flex-col overflow-hidden rounded-[14px] bg-secondary/75 p-2.5",
    surface === "classic" ? "border border-border" : "shadow-[inset_0_0_0_0.5px_var(--ui-border)]",
  );

export const arQueueCardClass = (surface: AgentRouterSurface) =>
  cn(
    "group relative flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-[10px] bg-card px-2.5 py-2 text-left text-card-foreground outline-none transition-[box-shadow,border-color] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border hover:border-border-strong"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_3px_8px_-2px_rgba(0,0,0,0.12)]",
  );

export const arHumanPillClass = (surface: AgentRouterSurface, active: boolean) =>
  cn(
    "inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-full bg-card px-2.5 py-1 text-xs font-medium text-foreground outline-none transition-[box-shadow,opacity,border-color] duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-2xs hover:border-border-strong"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_6px_-2px_rgba(0,0,0,0.1)]",
    active && "ring-2 ring-warning/50",
  );

export const arLaneWrapClass = (dimmed: boolean) =>
  cn(
    "z-1 flex min-w-0 flex-col gap-2.5 transition-opacity duration-200 motion-reduce:transition-none",
    dimmed && "opacity-35",
  );

export const arLaneBtnClass = (surface: AgentRouterSurface, focused: boolean) =>
  cn(
    arCardClass(surface, true),
    "flex w-full appearance-none flex-col gap-2 p-3",
    focused && "ring-2 ring-ring/50",
  );

export const arIncomingCardClass = (surface: AgentRouterSurface, layout: "lanes" | "columns") =>
  cn(
    arCardClass(surface, true),
    layout === "lanes" ? "h-[124px] w-[224px]" : "min-h-[124px] w-full",
    "flex appearance-none flex-col p-3",
  );

export const arHubCardClass = (surface: AgentRouterSurface, layout: "lanes" | "columns") =>
  cn(
    arCardClass(surface),
    layout === "lanes" ? "h-[132px] w-[224px]" : "min-h-[132px] w-full",
    "z-1 flex flex-col justify-between p-3",
  );

export const arStateWrapClass = (surface: AgentRouterSurface) =>
  cn(
    "w-full rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const AR_LANE_GRID: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 @[520px]/ar:grid-cols-2",
  3: "grid-cols-1 @[520px]/ar:grid-cols-3",
  4: "grid-cols-1 @[520px]/ar:grid-cols-4",
};

export const AR_CLS = {
  queueFade:
    "pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-secondary to-transparent",
  dialogBackdrop:
    "fixed inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-[2px]",
  dialogCard:
    "relative m-0 flex w-full max-w-[460px] flex-col gap-3.5 rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none",
  closeBtn:
    "inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  scoreRow:
    "flex w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border border-transparent bg-secondary/45 px-2.5 py-2 text-left text-xs text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  scoreRowActive: "border-border-strong bg-accent/70",
  clearBtn:
    "cursor-pointer rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  humanItem:
    "cursor-pointer truncate rounded-md border-0 bg-secondary/70 px-2 py-1 text-left text-[11px] font-medium text-foreground outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
  tagPill: "rounded-full bg-secondary px-1.5 py-0.5 text-[10px] leading-3 text-muted-foreground",
  pixelGrid: "grid shrink-0 grid-cols-3 gap-[1.5px] rounded-[4px] bg-secondary p-[2px]",
  pixelHuman: "inline-block shrink-0 rounded-[4px] bg-foreground",
  arriveGlow: "pointer-events-none absolute inset-x-0 top-0 h-7",
  columnsGrid: "grid grid-cols-1 items-start gap-4 @[600px]/ar:grid-cols-3",
  lanesStage: "relative mx-auto flex w-full max-w-[760px] flex-col items-center pt-2",
  humanAnchor:
    "mt-3 @[600px]/ar:absolute @[600px]/ar:top-[50px] @[600px]/ar:right-1 @[600px]/ar:mt-0",
  queueHead:
    "mb-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-muted-foreground",
  queueEmpty: "flex flex-1 items-center justify-center py-4 text-[11px] text-muted-foreground",
  meterFill: "h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none",
} as const;

const OWNED_ROUTER_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,subtitle,router,agents,requests,activeRequestId,surface,layout,selectedAgentId,defaultSelectedAgentId,onSelectedAgentChange,onReroute,onRequestSelect,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: AgentRouterProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitAgentRouterProps = (
  props: AgentRouterProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_ROUTER_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"section">, "title">;
};
