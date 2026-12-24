// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowLeftRight, Clock, ListChecks, MoreHorizontal } from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const SWL_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
export const SWL_PROGRESS_GRADIENT = "linear-gradient(90deg, #ef5a4f, #f5c23d 50%, #3cb76a)";
export const SWL_AGENT_PALETTE = ["#0190fe", "#8b5cf6", "#13b3a0", "#ee3e9e", "#f28a2e"] as const;
export const SWL_WIRE_COLORS = { idle: "#dcdce0", active: "#83c7fe" } as const;
export const SWL_PIXEL_COORDS = [1, 4.2, 7.4] as const;
export const SWL_SIGNAL_HEIGHTS = [4, 7, 10, 13] as const;
export const SWL_HEX_PATH = "M8 1.6 13.5 4.8v6.4L8 14.4 2.5 11.2V4.8L8 1.6Z";
export const SWL_EDGE_MASK =
  "linear-gradient(90deg, transparent 0, #000 10px, #000 calc(100% - 14px), transparent 100%)";
export const SWL_SWEEP_BG =
  "linear-gradient(90deg, transparent, rgba(255,255,255,0.52), transparent)";

export const SWL_LAYOUT = {
  tickHeaderH: 18,
  lanesBodyH: 104,
  barH: 22,
  pxPerSec: 15,
  leftPad: 8,
  barInset: 3,
  defaultWindow: 20,
} as const;

export const SWL_PRIORITY_META: Record<SwimlanePriority, { color: string; bars: number }> = {
  urgent: { color: "#ef5a4f", bars: 4 },
  high: { color: "#f28a2e", bars: 3 },
  medium: { color: "#f5c23d", bars: 2 },
  low: { color: "#0190fe", bars: 1 },
};

export const AGENT_SWIMLANE_CARD_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-swl-sweep {
  0% { transform: translateX(-120%); }
  100% { transform: translateX(240%); }
}
@keyframes matt-swl-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
@keyframes matt-swl-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="swl-bar-sweep"] { animation: matt-swl-sweep 1.85s ease-in-out infinite; }
[data-slot="swl-pixel-live"] { animation: matt-swl-pixel 1.45s ease-in-out infinite; }
[data-slot="swl-folded-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-muted-foreground) 28%, var(--ui-foreground) 50%, var(--ui-muted-foreground) 72%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-swl-shimmer 2.1s linear infinite;
}
}
@media (prefers-reduced-motion: reduce) {
[data-slot="swl-bar-sweep"] { display: none; }
[data-slot="swl-pixel-live"] { animation: none; opacity: 1; }
[data-slot="swl-folded-shimmer"] { animation: none; }
}`;

export const swlRootClass = (className?: string): string =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const swlCardClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "relative w-full max-w-[380px] rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.16)]",
  );

export const swlFoldedBtnClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "relative flex min-h-[79px] w-full max-w-[380px] cursor-pointer appearance-none flex-col justify-between gap-2.5 rounded-2xl bg-card px-3.5 py-3 text-left font-sans text-card-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs hover:border-border-strong hover:bg-secondary/25"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_-8px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_10px_24px_-8px_rgba(0,0,0,0.18)]",
  );

export const swlStateWrapClass = (surface: AgentSwimlaneCardSurface): string =>
  cn(
    "w-full max-w-[380px] rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const swlAgentBtnClass = (idle: boolean): string =>
  cn(
    "relative m-0 inline-flex size-[26px] shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-secondary/80 p-0 outline-none transition-opacity duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
    idle && "opacity-40",
  );

export const swlMenuItemClass = (danger: boolean): string =>
  cn(
    "m-0 flex w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    danger
      ? "text-destructive hover:bg-destructive-soft focus-visible:bg-destructive-soft"
      : "text-foreground hover:bg-secondary focus-visible:bg-secondary",
  );

export const swlLiveBarStyle = (
  left: number,
  top: number,
  width: number,
  height: number,
  color: string,
): CSSProperties => ({
  left,
  top,
  width,
  height,
  backgroundColor: `color-mix(in srgb, ${color} 14%, var(--ui-card))`,
  color: `color-mix(in srgb, ${color} 82%, var(--ui-foreground))`,
  boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${color} 34%, transparent)`,
});

const SWL_OWN_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,priority,agents,steps,menuItems,time,defaultTime,running,loop,speed,windowSpan,open,defaultOpen,onOpenChange,onTimeChange,surface,labels,className".split(
    ",",
  ),
);

export const omitSwimlaneCardProps = (
  props: AgentSwimlaneCardProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!SWL_OWN_KEYS.has(key)) rest[key] = value;
  }
  return rest as Omit<ComponentProps<"div">, "title">;
};

export const attachMenuDismiss = (
  wrap: HTMLDivElement | null,
  onClose: () => void,
): (() => void) => {
  const onDown = (e: MouseEvent) => {
    if (!wrap?.contains(e.target as Node)) onClose();
  };
  document.addEventListener("mousedown", onDown);
  return () => document.removeEventListener("mousedown", onDown);
};

export const SWL_ICON_PROPS = {
  size: 13,
  strokeWidth: 1.8,
  "aria-hidden": true as const,
};

export const SWL_CHROME_CFG = {
  hexPath: SWL_HEX_PATH,
  iconProps: SWL_ICON_PROPS,
  priorityMeta: SWL_PRIORITY_META,
  gradient: SWL_PROGRESS_GRADIENT,
  signalHeights: SWL_SIGNAL_HEIGHTS,
  spring: SWL_SPRING,
} as const;

export const handleSwimlaneMenuKey = (
  e: { key: string; preventDefault: () => void; stopPropagation: () => void },
  nodes: readonly (HTMLButtonElement | null)[],
  onClose: () => void,
): void => {
  if (e.key === "Escape") {
    e.preventDefault();
    e.stopPropagation();
    onClose();
    return;
  }
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    const active = nodes.find((el) => el === document.activeElement);
    active?.click();
    return;
  }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const idx = nodes.findIndex((el) => el === document.activeElement);
  nodes[(idx + (e.key === "ArrowDown" ? 1 : -1) + nodes.length) % nodes.length]?.focus();
};

export const SWL_CLS = {
  header: "flex items-center gap-2 px-3.5 pt-3 pb-2.5",
  titleBtn:
    "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  titleText: "truncate text-[13px] leading-5 font-semibold text-foreground",
  hexBadge: "inline-flex size-6 shrink-0 items-center justify-center rounded-lg",
  progressWrap: "inline-flex shrink-0 items-center gap-1.5",
  progressTrack: "relative block h-1.5 w-16 overflow-hidden rounded-full bg-secondary",
  percentText:
    "min-w-[28px] text-right text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  menuBtn:
    "m-0 inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  menuPopup:
    "absolute top-full right-0 z-30 mt-1 min-w-[132px] rounded-xl border border-border bg-card p-1 shadow-lg",
  stageGrid: "grid h-[122px] grid-cols-[26px_minmax(0,1fr)] gap-2 px-3.5",
  tooltip:
    "pointer-events-none absolute top-1/2 left-[32px] z-20 -translate-y-1/2 rounded-md bg-foreground px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap text-background shadow-md",
  viewport: "relative h-full min-w-0 overflow-hidden",
  tickCol: "pointer-events-none absolute top-0 bottom-0",
  tickLabel:
    "block -translate-x-1/2 text-[10px] leading-[18px] text-muted-foreground/70 tabular-nums",
  laneRow: "pointer-events-none absolute right-0 left-0",
  planBar:
    "pointer-events-none absolute flex items-center gap-1 overflow-hidden rounded-[6px] bg-secondary px-1.5 text-[11px] leading-none font-medium text-muted-foreground/60",
  liveBar:
    "pointer-events-none absolute flex items-center gap-1 overflow-hidden rounded-[6px] px-1.5 text-[11px] leading-none font-medium",
  sweep: "pointer-events-none absolute inset-y-0 left-0 w-10",
  liveEdge: "pointer-events-none absolute top-0 right-0 bottom-0 w-[2px]",
  wireSvg: "pointer-events-none absolute top-0 left-0 overflow-visible",
  nowLine: "pointer-events-none absolute top-0 bottom-0 w-px bg-[#0190fe]",
  nowDot: "absolute -top-[2.5px] -left-[2px] block size-[5px] rounded-full bg-[#0190fe]",
  factsGrid:
    "grid grid-cols-2 gap-x-3 gap-y-2 border-0 border-t border-solid border-border/75 px-3.5 pt-2.5 pb-3",
  factRow: "flex min-w-0 items-center justify-between gap-2 text-xs leading-4",
  factLabel: "inline-flex min-w-0 items-center gap-1.5 text-muted-foreground",
  factValue: "shrink-0 font-medium text-foreground tabular-nums",
  foldedRow: "flex w-full items-center justify-between gap-2",
  foldedMeta: "flex min-w-0 items-center gap-2 text-xs leading-4",
  foldedClock: "inline-flex shrink-0 items-center gap-1 text-muted-foreground tabular-nums",
  foldedStack: "flex shrink-0 items-center -space-x-1.5",
  foldedAvatar:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)] ring-2 ring-card",
} as const;
export type AgentSwimlaneCardSurface = "clean" | "classic";

export type SwimlanePriority = "urgent" | "high" | "medium" | "low";

export interface SwimlaneAgent {
  id: string;
  name: string;
  color?: string;
}

export interface SwimlaneStep {
  id: string;
  agent: string;
  label: string;
  start: number;
  end?: number;
  icon?: ReactNode;
  from?: string | readonly string[];
}

export interface SwimlaneMenuItem {
  id: string;
  label: string;
  danger?: boolean;
  onSelect?: () => void;
}

export interface AgentSwimlaneCardData {
  title: string;
  priority?: SwimlanePriority;
  agents: readonly SwimlaneAgent[];
  steps: readonly SwimlaneStep[];
  duration?: number;
  icon?: ReactNode;
  accentColor?: string;
  menuItems?: readonly SwimlaneMenuItem[];
}

export interface AgentSwimlaneCardLabels extends DataStateLabels {
  priorityLabel: string;
  runtimeLabel: string;
  handoffsLabel: string;
  stepsLabel: string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  expandLabel: string;
  collapseLabel: string;
  menuLabel: string;
  idleAgent: string;
  completedSummary: string;
  progressAria: (percent: number) => string;
  foldedAriaSummary: (
    title: string,
    percent: number,
    activeSummary: string,
    runtime: string,
  ) => string;
}

export interface AgentSwimlaneCardBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  priority?: SwimlanePriority;
  agents?: readonly SwimlaneAgent[];
  steps?: readonly SwimlaneStep[];
  menuItems?: readonly SwimlaneMenuItem[];
  time?: number;
  defaultTime?: number;
  running?: boolean;
  loop?: boolean;
  speed?: number;
  windowSpan?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onTimeChange?: (time: number) => void;
  surface?: AgentSwimlaneCardSurface;
  labels?: Partial<AgentSwimlaneCardLabels>;
}

export type AgentSwimlaneCardProps<TSource = AgentSwimlaneCardData> = AgentSwimlaneCardBaseProps &
  DataSourceProps<AgentSwimlaneCardData, TSource>;

export type SwimlaneAgentStatus = "idle" | "working" | "done";

export interface ComputedSwimlaneAgent {
  id: string;
  name: string;
  color: string;
  laneIndex: number;
  status: SwimlaneAgentStatus;
}

export interface ComputedSwimlaneStep {
  id: string;
  agent: string;
  label: string;
  icon?: ReactNode;
  start: number;
  end: number;
  laneIndex: number;
  color: string;
  fromIds: readonly string[];
  x: number;
  planWidth: number;
  liveWidth: number;
  state: "pending" | "active" | "done";
}

export interface ComputedSwimlaneHandoff {
  id: string;
  path: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  triggered: boolean;
}

export interface SwimlaneComputedModel {
  agents: readonly ComputedSwimlaneAgent[];
  steps: readonly ComputedSwimlaneStep[];
  handoffs: readonly ComputedSwimlaneHandoff[];
  ticks: readonly number[];
  rowHeight: number;
  totalDuration: number;
  clampedTime: number;
  progress: number;
  percent: number;
  stepsDone: number;
  stepsTotal: number;
  handoffsDone: number;
  handoffsTotal: number;
  activeAgent?: ComputedSwimlaneAgent;
  allDone: boolean;
  scrollX: number;
  nowX: number;
  trackWidth: number;
}

export interface SwimlaneViewCtx {
  data: AgentSwimlaneCardData;
  model: SwimlaneComputedModel;
  labels: AgentSwimlaneCardLabels;
  surface: AgentSwimlaneCardSurface;
  idPrefix: string;
  reducedMotion: boolean;
}

export interface SwimlaneClockOptions {
  controlledTime?: number;
  defaultTime?: number;
  running: boolean;
  loop: boolean;
  speed: number;
  totalDuration: number;
  reducedMotion: boolean;
  active: boolean;
  onTimeChange?: (time: number) => void;
}

export interface SwimlaneDirectInputs {
  title?: string;
  priority?: SwimlanePriority;
  agents?: readonly SwimlaneAgent[];
  steps?: readonly SwimlaneStep[];
  menuItems?: readonly SwimlaneMenuItem[];
}

export type SwimlaneFactKind = "priority" | "runtime" | "handoffs" | "steps";

export interface SwimlaneFactItem {
  kind: SwimlaneFactKind;
  label: string;
  value: string;
}

export interface SwimlaneHexBadgeProps {
  color: string;
  icon?: ReactNode;
}

export interface SwimlaneProgressBarProps {
  percent: number;
  ariaLabel: string;
}

export interface SwimlaneFactIconProps {
  kind: SwimlaneFactKind;
  priority: SwimlanePriority;
}

export interface SwimlaneFoldedInfo {
  accent: string;
  runtime: string;
  badge?: ComputedSwimlaneAgent;
  isLive: boolean;
  activeText: string;
  ariaLabel: string;
}

export interface SwimlaneMenuListProps {
  items: readonly SwimlaneMenuItem[];
  label: string;
  onKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  onPick: (item: SwimlaneMenuItem) => void;
  bindRef: (idx: number, el: HTMLButtonElement | null) => void;
}

export interface SwimlaneMenuProps {
  items: readonly SwimlaneMenuItem[];
  label: string;
}

export interface SwimlaneHeaderProps {
  ctx: SwimlaneViewCtx;
  onCollapse: () => void;
}

export interface SwimlaneFactsGridProps {
  ctx: SwimlaneViewCtx;
}

export interface SwimlaneFoldedFooterProps {
  ctx: SwimlaneViewCtx;
  info: SwimlaneFoldedInfo;
}

export interface SwimlaneFoldedViewProps {
  ctx: SwimlaneViewCtx;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}
const DEFAULT_SWIMLANE_LABELS: AgentSwimlaneCardLabels = {
  loading: "加载中",
  empty: "暂无任务泳道数据",
  error: "任务泳道加载失败",
  retry: "重试",
  priorityLabel: "优先级",
  runtimeLabel: "运行时长",
  handoffsLabel: "交接次数",
  stepsLabel: "完成步骤",
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  expandLabel: "展开多泳道进度",
  collapseLabel: "折叠任务卡片",
  menuLabel: "更多操作",
  idleAgent: "待命中",
  completedSummary: "全部步骤已完成",
  progressAria: (percent) => `当前进度 ${percent}%`,
  foldedAriaSummary: (title, percent, activeSummary, runtime) =>
    `${title}，进度 ${percent}%，${activeSummary}，已运行 ${runtime}。展开多泳道进度`,
};

const formatSwimlaneTime = (seconds: number): string => {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

/** 生成左右对称的 3×3 像素矩阵，确保各智能体图标具有稳定辨识度 */
const buildSwimlanePixelGrid = (id: string): readonly boolean[] => {
  let seed = 2166136261;
  const text = id || "agent";
  for (let i = 0; i < text.length; i += 1) seed = Math.imul(seed ^ text.charCodeAt(i), 16777619);
  const u = seed >>> 0;
  const cells = Array.from({ length: 9 }, () => false);
  for (let r = 0; r < 3; r += 1) {
    const outer = Boolean((u >>> (r * 2)) & 1);
    cells[r * 3] = outer;
    cells[r * 3 + 2] = outer;
    cells[r * 3 + 1] = Boolean((u >>> (r * 2 + 1)) & 1);
  }
  cells[4] = true;
  if (cells.filter(Boolean).length < 4) {
    cells[0] = cells[2] = cells[7] = true;
  }
  return cells;
};

const buildOrthogonalPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 0.5) return `M ${x1} ${y1} L ${x2} ${y2}`;
  const sy = dy > 0 ? 1 : -1;
  const dx = x2 - x1;
  if (dx >= 4) {
    const mx = (x1 + x2) / 2;
    const r = Math.min(5, dx / 2, Math.abs(dy) / 2);
    return `M ${x1} ${y1} H ${mx - r} Q ${mx} ${y1} ${mx} ${y1 + sy * r} V ${y2 - sy * r} Q ${mx} ${y2} ${mx + r} ${y2} H ${x2}`;
  }
  const my = (y1 + y2) / 2;
  const [ox, ix, r] = [x1 + 6, x2 - 6, Math.min(4, Math.abs(dy) / 4)];
  return `M ${x1} ${y1} H ${ox - r} Q ${ox} ${y1} ${ox} ${y1 + sy * r} V ${my - sy * r} Q ${ox} ${my} ${ox - r} ${my} H ${ix + r} Q ${ix} ${my} ${ix} ${my + sy * r} V ${y2 - sy * r} Q ${ix} ${y2} ${ix + r} ${y2} H ${x2}`;
};

const buildComputedSteps = (
  steps: readonly SwimlaneStep[],
  agentMap: ReadonlyMap<string, { laneIndex: number; color: string }>,
  time: number,
): ComputedSwimlaneStep[] =>
  steps.map((step) => {
    const { laneIndex, color } = agentMap.get(step.agent) ?? {
      laneIndex: 0,
      color: SWL_AGENT_PALETTE[0],
    };
    const start = Math.max(0, step.start);
    const end = step.end !== undefined ? Math.max(start + 0.5, step.end) : start + 6;
    const x = SWL_LAYOUT.leftPad + start * SWL_LAYOUT.pxPerSec + SWL_LAYOUT.barInset;
    const planWidth = Math.max(12, (end - start) * SWL_LAYOUT.pxPerSec - SWL_LAYOUT.barInset * 2);
    const ratio = Math.max(0, Math.min(1, (time - start) / (end - start)));
    const state = time >= end ? "done" : time >= start ? "active" : "pending";
    const fromIds = !step.from ? [] : typeof step.from === "string" ? [step.from] : [...step.from];
    const liveWidth = ratio > 0 ? Math.max(6, planWidth * ratio) : 0;
    return { ...step, start, end, laneIndex, color, fromIds, x, planWidth, liveWidth, state };
  });

const buildComputedHandoffs = (
  steps: readonly ComputedSwimlaneStep[],
  rowHeight: number,
  time: number,
): ComputedSwimlaneHandoff[] => {
  const byId = new Map(steps.map((s) => [s.id, s]));
  const result: ComputedSwimlaneHandoff[] = [];
  for (const target of steps) {
    for (const fromId of target.fromIds) {
      const src = byId.get(fromId);
      if (!src) continue;
      const [x1, y1] = [src.x + src.planWidth, src.laneIndex * rowHeight + rowHeight / 2];
      const [x2, y2] = [target.x, target.laneIndex * rowHeight + rowHeight / 2];
      result.push({
        id: `${src.id}->${target.id}`,
        path: buildOrthogonalPath(x1, y1, x2, y2),
        x1,
        y1,
        x2,
        y2,
        triggered: time >= target.start,
      });
    }
  }
  return result;
};

const computeAgentStatus = (
  agentId: string,
  steps: readonly ComputedSwimlaneStep[],
): SwimlaneAgentStatus => {
  const owned = steps.filter((s) => s.agent === agentId);
  if (owned.some((s) => s.state === "active")) return "working";
  return owned.some((s) => s.state === "done") ? "done" : "idle";
};

const computeStepProgress = (
  steps: readonly ComputedSwimlaneStep[],
  clampedTime: number,
  totalDuration: number,
): number => {
  let covered = 0;
  let spanSum = 0;
  for (const s of steps) {
    const dur = Math.max(0.001, s.end - s.start);
    spanSum += dur;
    covered += Math.max(0, Math.min(dur, clampedTime - s.start));
  }
  return spanSum > 0 ? Math.min(1, covered / spanSum) : Math.min(1, clampedTime / totalDuration);
};

const resolveSwimlaneDuration = (data: AgentSwimlaneCardData | undefined): number => {
  if (!data) return 1;
  if (data.duration !== undefined) return Math.max(1, data.duration);
  return Math.max(
    1,
    data.steps.reduce((max, s) => Math.max(max, s.end ?? s.start + 6), 1),
  );
};

const buildWindowMetrics = (totalDuration: number, clampedTime: number, windowSpan: number) => {
  const maxTick = Math.max(35, Math.ceil(totalDuration / 5) * 5);
  const span = Math.max(10, windowSpan);
  const maxScroll = Math.max(0, totalDuration - span + 3);
  const scrollSec = Math.max(0, Math.min(maxScroll, clampedTime - span / 2));
  return {
    ticks: Array.from({ length: Math.floor(maxTick / 5) + 1 }, (_, i) => i * 5),
    scrollX: scrollSec * SWL_LAYOUT.pxPerSec,
    nowX: SWL_LAYOUT.leftPad + clampedTime * SWL_LAYOUT.pxPerSec,
    trackWidth: SWL_LAYOUT.leftPad * 2 + maxTick * SWL_LAYOUT.pxPerSec + 24,
  };
};

const computeSwimlaneModel = (
  data: AgentSwimlaneCardData,
  time: number,
  windowSpan: number,
): SwimlaneComputedModel => {
  const agentMap = new Map(
    data.agents.map((a, i) => [
      a.id,
      { laneIndex: i, color: a.color ?? SWL_AGENT_PALETTE[i % SWL_AGENT_PALETTE.length]! },
    ]),
  );
  const totalDuration = resolveSwimlaneDuration(data);
  const clampedTime = Math.max(0, Math.min(totalDuration, Number.isFinite(time) ? time : 0));
  const rowHeight = Math.floor(SWL_LAYOUT.lanesBodyH / Math.max(1, data.agents.length));
  const steps = buildComputedSteps(data.steps, agentMap, clampedTime);
  const agents: ComputedSwimlaneAgent[] = data.agents.map((a, i) => ({
    id: a.id,
    name: a.name,
    color: agentMap.get(a.id)!.color,
    laneIndex: i,
    status: computeAgentStatus(a.id, steps),
  }));
  const handoffs = buildComputedHandoffs(steps, rowHeight, clampedTime);
  const progress = computeStepProgress(steps, clampedTime, totalDuration);
  const stepsDone = steps.filter((s) => s.state === "done").length;
  const activeStep = steps.find((s) => s.state === "active");
  return {
    agents,
    steps,
    handoffs,
    rowHeight,
    totalDuration,
    clampedTime,
    progress,
    percent: Math.round(progress * 100),
    stepsDone,
    stepsTotal: steps.length,
    handoffsDone: handoffs.filter((e) => e.triggered).length,
    handoffsTotal: handoffs.length,
    activeAgent: activeStep ? agents.find((a) => a.id === activeStep.agent) : undefined,
    allDone: steps.length > 0 && stepsDone === steps.length,
    ...buildWindowMetrics(totalDuration, clampedTime, windowSpan),
  };
};

const buildSwimlaneFacts = ({ data, model, labels }: SwimlaneViewCtx): SwimlaneFactItem[] => {
  const p: SwimlanePriority = data.priority ?? "medium";
  const pText: Record<SwimlanePriority, string> = {
    urgent: labels.priorityUrgent,
    high: labels.priorityHigh,
    medium: labels.priorityMedium,
    low: labels.priorityLow,
  };
  return [
    { kind: "priority", label: labels.priorityLabel, value: pText[p] },
    { kind: "runtime", label: labels.runtimeLabel, value: formatSwimlaneTime(model.clampedTime) },
    {
      kind: "handoffs",
      label: labels.handoffsLabel,
      value: `${model.handoffsDone}/${model.handoffsTotal}`,
    },
    { kind: "steps", label: labels.stepsLabel, value: `${model.stepsDone}/${model.stepsTotal}` },
  ];
};

const resolveFoldedSummary = ({ data, model, labels }: SwimlaneViewCtx) => {
  const accent = data.accentColor ?? model.agents[0]?.color ?? "#0190fe";
  const runtime = formatSwimlaneTime(model.clampedTime);
  const badge = model.activeAgent ?? model.agents[0];
  const isLive = Boolean(model.activeAgent);
  const activeText = model.allDone
    ? labels.completedSummary
    : (model.activeAgent?.name ?? labels.idleAgent);
  return {
    accent,
    runtime,
    badge,
    isLive,
    activeText,
    ariaLabel: labels.foldedAriaSummary(data.title, model.percent, activeText, runtime),
  };
};

const resolveSwimlaneData = (
  direct: SwimlaneDirectInputs,
  adapted: AgentSwimlaneCardData | undefined,
): AgentSwimlaneCardData | undefined => {
  const merged: Partial<AgentSwimlaneCardData> = { ...adapted };
  for (const [key, value] of Object.entries(direct)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  }
  if (!merged.agents?.length || !merged.steps) return undefined;
  return {
    ...merged,
    title: merged.title ?? "",
    priority: merged.priority ?? "medium",
    agents: merged.agents,
    steps: merged.steps,
  };
};
interface SwimlanePixelIconProps {
  id: string;
  color: string;
  live?: boolean;
  size?: number;
}

function SwimlanePixelIcon({ id, color, live = false, size = 15 }: SwimlanePixelIconProps) {
  const cells = useMemo(() => buildSwimlanePixelGrid(id), [id]);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 11 11"
      aria-hidden="true"
      className="block shrink-0"
    >
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={SWL_PIXEL_COORDS[i % 3]}
            y={SWL_PIXEL_COORDS[Math.floor(i / 3)]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "swl-pixel-live" : undefined}
            style={
              live ? { animationDelay: `${(Math.floor(i / 3) + (i % 3)) * 160}ms` } : undefined
            }
          />
        ) : null,
      )}
    </svg>
  );
}

interface AgentLaneButtonProps {
  agent: ComputedSwimlaneAgent;
  rowHeight: number;
  shown: boolean;
  tooltipId: string;
  onHover: (id: string | null) => void;
}

function AgentLaneButton({ agent, rowHeight, shown, tooltipId, onHover }: AgentLaneButtonProps) {
  const show = () => onHover(agent.id);
  const hide = () => onHover(null);
  return (
    <div className="relative flex items-center justify-center" style={{ height: rowHeight }}>
      <button
        type="button"
        data-slot="swl-agent-btn"
        data-state={agent.status}
        aria-label={agent.name}
        aria-describedby={shown ? tooltipId : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className={swlAgentBtnClass(agent.status === "idle")}
      >
        <SwimlanePixelIcon id={agent.id} color={agent.color} live={agent.status === "working"} />
      </button>
      {shown ? (
        <span
          id={tooltipId}
          role="tooltip"
          data-slot="swl-agent-tooltip"
          className={SWL_CLS.tooltip}
        >
          {agent.name}
        </span>
      ) : null}
    </div>
  );
}

interface StepItemProps {
  step: ComputedSwimlaneStep;
  rowHeight: number;
}

function StepItem({ step, rowHeight }: StepItemProps) {
  const top = step.laneIndex * rowHeight + (rowHeight - SWL_LAYOUT.barH) / 2;
  const planStyle = { left: step.x, top, width: step.planWidth, height: SWL_LAYOUT.barH };
  const liveStyle = swlLiveBarStyle(step.x, top, step.liveWidth, SWL_LAYOUT.barH, step.color);
  return (
    <div data-slot="swl-step" data-state={step.state}>
      <div data-slot="swl-plan-bar" className={SWL_CLS.planBar} style={planStyle}>
        {step.icon ? <span className="inline-flex shrink-0 opacity-65">{step.icon}</span> : null}
        <span className="truncate">{step.label}</span>
      </div>
      {step.liveWidth > 0 ? (
        <div data-slot="swl-live-bar" className={SWL_CLS.liveBar} style={liveStyle}>
          {step.icon ? <span className="inline-flex shrink-0">{step.icon}</span> : null}
          <span className="relative z-10 truncate">{step.label}</span>
          {step.state === "active" ? (
            <>
              <span
                data-slot="swl-bar-sweep"
                aria-hidden="true"
                className={SWL_CLS.sweep}
                style={{ background: SWL_SWEEP_BG }}
              />
              <span
                aria-hidden="true"
                className={SWL_CLS.liveEdge}
                style={{ backgroundColor: step.color }}
              />
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

interface HandoffWiresProps {
  handoffs: readonly ComputedSwimlaneHandoff[];
  trackWidth: number;
}

function HandoffWires({ handoffs, trackWidth }: HandoffWiresProps) {
  return (
    <svg
      data-slot="swl-handoff-svg"
      width={trackWidth}
      height={SWL_LAYOUT.lanesBodyH}
      aria-hidden="true"
      className={SWL_CLS.wireSvg}
    >
      {handoffs.map((e) => {
        const c = e.triggered ? SWL_WIRE_COLORS.active : SWL_WIRE_COLORS.idle;
        return (
          <g key={e.id} data-slot="swl-handoff-edge" data-active={e.triggered ? "true" : "false"}>
            <path d={e.path} fill="none" stroke={c} strokeWidth={1.5} strokeLinecap="round" />
            <circle
              cx={e.x1}
              cy={e.y1}
              r={2.5}
              fill="var(--ui-card)"
              stroke={c}
              strokeWidth={1.3}
            />
            <circle
              cx={e.x2}
              cy={e.y2}
              r={2.5}
              fill="var(--ui-card)"
              stroke={c}
              strokeWidth={1.3}
            />
          </g>
        );
      })}
    </svg>
  );
}

interface TicksLayerProps {
  ticks: readonly number[];
}

function TicksLayer({ ticks }: TicksLayerProps) {
  return (
    <>
      {ticks.map((sec) => (
        <div
          key={sec}
          aria-hidden="true"
          className={SWL_CLS.tickCol}
          style={{ left: SWL_LAYOUT.leftPad + sec * SWL_LAYOUT.pxPerSec }}
        >
          <span className={SWL_CLS.tickLabel}>{formatSwimlaneTime(sec)}</span>
          <span className="block w-px bg-border/60" style={{ height: SWL_LAYOUT.lanesBodyH }} />
        </div>
      ))}
    </>
  );
}

interface TimelineViewportProps {
  model: SwimlaneComputedModel;
}

function TimelineViewport({ model }: TimelineViewportProps) {
  const maskStyle = { WebkitMaskImage: SWL_EDGE_MASK, maskImage: SWL_EDGE_MASK };
  const trackStyle = { width: model.trackWidth, transform: `translateX(-${model.scrollX}px)` };
  const bodyStyle = { top: SWL_LAYOUT.tickHeaderH, height: SWL_LAYOUT.lanesBodyH };
  return (
    <div data-slot="swl-viewport" className={SWL_CLS.viewport} style={maskStyle}>
      <div className="relative h-full will-change-transform" style={trackStyle}>
        <TicksLayer ticks={model.ticks} />
        <div data-slot="swl-lanes-body" className="relative" style={bodyStyle}>
          {model.agents.map((a) => (
            <div
              key={a.id}
              data-slot="swl-lane-row"
              data-agent={a.id}
              className={SWL_CLS.laneRow}
              style={{ top: a.laneIndex * model.rowHeight, height: model.rowHeight }}
            />
          ))}
          {model.steps.map((s) => (
            <StepItem key={s.id} step={s} rowHeight={model.rowHeight} />
          ))}
          <HandoffWires handoffs={model.handoffs} trackWidth={model.trackWidth} />
          <div
            data-slot="swl-now-line"
            aria-hidden="true"
            className={SWL_CLS.nowLine}
            style={{ left: model.nowX }}
          >
            <span className={SWL_CLS.nowDot} />
          </div>
        </div>
      </div>
    </div>
  );
}

interface SwimlaneStageProps {
  model: SwimlaneComputedModel;
  idPrefix: string;
}

function SwimlaneStage({ model, idPrefix }: SwimlaneStageProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  return (
    <div data-slot="swl-stage" className={SWL_CLS.stageGrid}>
      <div data-slot="swl-agent-col" className="relative flex flex-col">
        <div aria-hidden="true" style={{ height: SWL_LAYOUT.tickHeaderH }} />
        {model.agents.map((a) => (
          <AgentLaneButton
            key={a.id}
            agent={a}
            rowHeight={model.rowHeight}
            shown={hoveredId === a.id}
            tooltipId={`${idPrefix}-tip-${a.id}`}
            onHover={setHoveredId}
          />
        ))}
      </div>
      <TimelineViewport model={model} />
    </div>
  );
}
function SwimlaneHexBadge({ color, icon }: SwimlaneHexBadgeProps) {
  const style = { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color };
  return (
    <span aria-hidden="true" className={SWL_CLS.hexBadge} style={style}>
      {icon ?? (
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <path
            d={SWL_CHROME_CFG.hexPath}
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          <circle cx={8} cy={8} r={2} fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

function SwimlaneProgressBar({ percent, ariaLabel }: SwimlaneProgressBarProps) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <span data-slot="swl-progress" className={SWL_CLS.progressWrap}>
      <progress value={safe} max={100} aria-label={ariaLabel} className="sr-only" />
      <span aria-hidden="true" className={SWL_CLS.progressTrack}>
        <span className="block h-full overflow-hidden rounded-full" style={{ width: `${safe}%` }}>
          <span className="block h-full w-16" style={{ background: SWL_CHROME_CFG.gradient }} />
        </span>
      </span>
      <span data-slot="swl-percent" className={SWL_CLS.percentText}>
        {safe}%
      </span>
    </span>
  );
}

function MenuList({ items, label, onKeyDown, onPick, bindRef }: SwimlaneMenuListProps) {
  return (
    <div
      role="menu"
      tabIndex={-1}
      data-slot="swl-menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={SWL_CLS.menuPopup}
    >
      {items.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => bindRef(idx, el)}
          type="button"
          role="menuitem"
          data-danger={item.danger ? "true" : undefined}
          onClick={() => onPick(item)}
          className={swlMenuItemClass(Boolean(item.danger))}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function SwimlaneMenu({ items, label }: SwimlaneMenuProps) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    itemRefs.current[0]?.focus();
    return attachMenuDismiss(wrapRef.current, () => setOpen(false));
  }, [open]);

  if (items.length === 0) return null;
  const onPick = (item: SwimlaneMenuItem) => {
    item.onSelect?.();
    close();
  };
  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        data-slot="swl-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((p) => !p)}
        className={SWL_CLS.menuBtn}
      >
        <MoreHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open ? (
        <MenuList
          items={items}
          label={label}
          onKeyDown={(e) => handleSwimlaneMenuKey(e, itemRefs.current, close)}
          onPick={onPick}
          bindRef={(i, el) => {
            itemRefs.current[i] = el;
          }}
        />
      ) : null}
    </div>
  );
}

function SwimlaneHeader({ ctx, onCollapse }: SwimlaneHeaderProps) {
  const { data, model, labels } = ctx;
  const accent = data.accentColor ?? model.agents[0]?.color ?? "#0190fe";
  const label = `${data.title}，${labels.collapseLabel}`;
  return (
    <div data-slot="swl-header" className={SWL_CLS.header}>
      <button
        type="button"
        data-slot="swl-collapse-btn"
        aria-expanded={true}
        aria-label={label}
        onClick={onCollapse}
        className={SWL_CLS.titleBtn}
      >
        <SwimlaneHexBadge color={accent} icon={data.icon} />
        <span className={SWL_CLS.titleText}>{data.title}</span>
      </button>
      <SwimlaneProgressBar percent={model.percent} ariaLabel={labels.progressAria(model.percent)} />
      <SwimlaneMenu items={data.menuItems ?? []} label={labels.menuLabel} />
    </div>
  );
}

function FactIcon({ kind, priority }: SwimlaneFactIconProps) {
  const ip = SWL_CHROME_CFG.iconProps;
  if (kind === "runtime") return <Clock {...ip} className="shrink-0 text-[#0190fe]" />;
  if (kind === "handoffs")
    return <ArrowLeftRight {...ip} className="shrink-0 text-muted-foreground" />;
  if (kind === "steps") return <ListChecks {...ip} className="shrink-0 text-muted-foreground" />;
  const meta = SWL_CHROME_CFG.priorityMeta[priority];
  return (
    <svg width={13} height={14} viewBox="0 0 13 14" aria-hidden="true" className="shrink-0">
      {SWL_CHROME_CFG.signalHeights.map((h, i) => (
        <rect
          key={h}
          x={i * 3.4}
          y={14 - h}
          width={2.2}
          height={h}
          rx={0.7}
          fill={i < meta.bars ? meta.color : "var(--ui-border-strong)"}
        />
      ))}
    </svg>
  );
}

function SwimlaneFactsGrid({ ctx }: SwimlaneFactsGridProps) {
  const priority = ctx.data.priority ?? "medium";
  return (
    <div data-slot="swl-facts" className={SWL_CLS.factsGrid}>
      {buildSwimlaneFacts(ctx).map((fact) => (
        <div key={fact.kind} data-slot={`swl-fact-${fact.kind}`} className={SWL_CLS.factRow}>
          <span className={SWL_CLS.factLabel}>
            <FactIcon kind={fact.kind} priority={priority} />
            <span className="truncate">{fact.label}</span>
          </span>
          <span className={SWL_CLS.factValue}>{fact.value}</span>
        </div>
      ))}
    </div>
  );
}

function FoldedFooter({ ctx, info }: SwimlaneFoldedFooterProps) {
  const { agents } = ctx.model;
  const { badge, isLive, activeText, runtime } = info;
  const textSlot = isLive ? "swl-folded-shimmer" : "swl-folded-status";
  return (
    <span className={SWL_CLS.foldedRow}>
      <span className={SWL_CLS.foldedMeta}>
        {badge ? (
          <SwimlanePixelIcon id={badge.id} color={badge.color} live={isLive} size={14} />
        ) : null}
        <span data-slot={textSlot} className="truncate font-medium text-muted-foreground">
          {activeText}
        </span>
        <span className={SWL_CLS.foldedClock}>
          <Clock size={12} strokeWidth={1.9} aria-hidden="true" className="text-[#0190fe]" />
          {runtime}
        </span>
      </span>
      <span aria-hidden="true" className={SWL_CLS.foldedStack}>
        {agents.map((a, i) => (
          <span
            key={a.id}
            data-slot="swl-folded-avatar"
            className={SWL_CLS.foldedAvatar}
            style={{ zIndex: agents.length - i }}
          >
            <SwimlanePixelIcon id={a.id} color={a.color} live={a.status === "working"} size={13} />
          </span>
        ))}
      </span>
    </span>
  );
}

function SwimlaneFoldedView({ ctx, foldedBtnRef, onExpand }: SwimlaneFoldedViewProps) {
  const { data, model, labels, surface, idPrefix, reducedMotion } = ctx;
  const info = resolveFoldedSummary(ctx);
  const progressAria = labels.progressAria(model.percent);
  return (
    <motion.button
      ref={foldedBtnRef}
      type="button"
      data-slot="swl-folded"
      aria-expanded={false}
      aria-label={info.ariaLabel}
      layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
      transition={reducedMotion ? { duration: 0 } : SWL_CHROME_CFG.spring}
      onClick={onExpand}
      className={swlFoldedBtnClass(surface)}
    >
      <span className={SWL_CLS.foldedRow}>
        <span className="flex min-w-0 items-center gap-2">
          <SwimlaneHexBadge color={info.accent} icon={data.icon} />
          <span className={SWL_CLS.titleText}>{data.title}</span>
        </span>
        <SwimlaneProgressBar percent={model.percent} ariaLabel={progressAria} />
      </span>
      <FoldedFooter ctx={ctx} info={info} />
    </motion.button>
  );
}
function useSwimlaneOpenState(
  controlledOpen: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  return { isOpen, setOpen };
}

function advanceClock(current: number, dt: number, total: number, loop: boolean, now: number) {
  const candidate = current + dt;
  if (candidate < total) return { next: candidate, holdUntil: 0 };
  if (!loop) return { next: total, holdUntil: 0 };
  return current < total ? { next: total, holdUntil: now + 1100 } : { next: 0, holdUntil: 0 };
}

function useSwimlaneClock(opts: SwimlaneClockOptions): number {
  const {
    controlledTime,
    defaultTime,
    running,
    loop,
    speed,
    totalDuration,
    reducedMotion,
    active,
  } = opts;
  const [internalTime, setInternalTime] = useState(defaultTime ?? 0);
  const currentRef = useRef(defaultTime ?? 0);
  const onChangeRef = useRef(opts.onTimeChange);

  useEffect(() => {
    onChangeRef.current = opts.onTimeChange;
  }, [opts.onTimeChange]);

  useEffect(() => {
    if (controlledTime !== undefined || !running || reducedMotion || !active) return;
    let rafId = 0;
    let lastTs = performance.now();
    let holdUntil = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000) * Math.max(0.1, speed);
      lastTs = now;
      if (holdUntil <= now) {
        const step = advanceClock(currentRef.current, dt, totalDuration, loop, now);
        holdUntil = step.holdUntil;
        currentRef.current = step.next;
        setInternalTime(step.next);
        onChangeRef.current?.(step.next);
      }
      if (loop || currentRef.current < totalDuration) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [controlledTime, running, loop, speed, totalDuration, reducedMotion, active]);

  return controlledTime !== undefined ? controlledTime : internalTime;
}

function useRestoreFoldedFocus(isOpen: boolean, foldedBtnRef: RefObject<HTMLButtonElement | null>) {
  const wasOpenRef = useRef(isOpen);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) foldedBtnRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen, foldedBtnRef]);
}

interface SwimlaneExpandedCardProps {
  ctx: SwimlaneViewCtx;
  onCollapse: () => void;
}

function SwimlaneExpandedCard({ ctx, onCollapse }: SwimlaneExpandedCardProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onCollapse();
    },
    [onCollapse],
  );
  return (
    <motion.section
      aria-label={ctx.data.title}
      data-slot="swl-expanded"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : SWL_SPRING}
      onKeyDown={handleKeyDown}
      className={swlCardClass(ctx.surface)}
    >
      <SwimlaneHeader ctx={ctx} onCollapse={onCollapse} />
      <SwimlaneStage model={ctx.model} idPrefix={ctx.idPrefix} />
      <SwimlaneFactsGrid ctx={ctx} />
    </motion.section>
  );
}

function useResolvedSwimlane<TSource>(props: AgentSwimlaneCardProps<TSource>) {
  const adapted = useAdaptedData<AgentSwimlaneCardData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveSwimlaneData(
        {
          title: props.title,
          priority: props.priority,
          agents: props.agents,
          steps: props.steps,
          menuItems: props.menuItems,
        },
        adapted,
      ),
    [props.title, props.priority, props.agents, props.steps, props.menuItems, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentSwimlaneCardLabels>(
    () => ({ ...DEFAULT_SWIMLANE_LABELS, ...props.labels }),
    [props.labels],
  );
  return { resolved, status, labels };
}

function useSwimlaneCardCtx<TSource>(props: AgentSwimlaneCardProps<TSource>) {
  const surface = props.surface ?? "clean";
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const { resolved, status, labels } = useResolvedSwimlane(props);
  const time = useSwimlaneClock({
    controlledTime: props.time,
    defaultTime: props.defaultTime,
    running: Boolean(props.running),
    loop: props.loop ?? true,
    speed: props.speed ?? 1,
    totalDuration: resolveSwimlaneDuration(resolved),
    reducedMotion,
    active: status === "success",
    onTimeChange: props.onTimeChange,
  });
  const model = useMemo(
    () =>
      resolved
        ? computeSwimlaneModel(resolved, time, props.windowSpan ?? SWL_LAYOUT.defaultWindow)
        : undefined,
    [resolved, time, props.windowSpan],
  );
  const ctx: SwimlaneViewCtx | undefined =
    resolved && model
      ? { data: resolved, model, labels, surface, idPrefix, reducedMotion }
      : undefined;
  return { ctx, status, labels, surface };
}

export function AgentSwimlaneCard<TSource = AgentSwimlaneCardData>(
  props: AgentSwimlaneCardProps<TSource>,
) {
  const { ctx, status, labels, surface } = useSwimlaneCardCtx(props);
  const { isOpen, setOpen } = useSwimlaneOpenState(
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const foldedBtnRef = useRef<HTMLButtonElement | null>(null);
  useRestoreFoldedFocus(isOpen, foldedBtnRef);
  const onExpand = useCallback(() => setOpen(true), [setOpen]);
  const onCollapse = useCallback(() => setOpen(false), [setOpen]);

  return (
    <div
      data-slot="agent-swimlane-card"
      data-surface={surface}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      aria-busy={status === "loading" || undefined}
      className={swlRootClass(props.className)}
      {...omitSwimlaneCardProps(props as AgentSwimlaneCardProps<unknown>)}
    >
      <style>{AGENT_SWIMLANE_CARD_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className={swlStateWrapClass(surface)}
      >
        {ctx ? (
          <LayoutGroup id={ctx.idPrefix}>
            {isOpen ? (
              <SwimlaneExpandedCard ctx={ctx} onCollapse={onCollapse} />
            ) : (
              <SwimlaneFoldedView ctx={ctx} foldedBtnRef={foldedBtnRef} onExpand={onExpand} />
            )}
          </LayoutGroup>
        ) : null}
      </DataState>
    </div>
  );
}
