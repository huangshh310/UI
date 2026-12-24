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
import { Clock, MoreHorizontal, RotateCw } from "lucide-react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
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

export const ATC_SPRING = { type: "spring", stiffness: 420, damping: 32, mass: 0.85 } as const;
export const ATC_PROGRESS_GRADIENT = "linear-gradient(90deg, #ef5a4f, #f5c23d 50%, #3cb76a)";
export const ATC_AGENT_PALETTE = ["#0190fe", "#8b5cf6", "#13b3a0", "#ee3e9e", "#f28a2e"] as const;
export const ATC_PIXEL_COORDS = [1, 4.2, 7.4] as const;
export const ATC_SIGNAL_HEIGHTS = [4, 7, 10, 13] as const;
export const ATC_HEX_PATH = "M8 1.6 13.5 4.8v6.4L8 14.4 2.5 11.2V4.8L8 1.6Z";
export const ATC_SWEEP_BG =
  "linear-gradient(90deg, transparent, rgba(255,255,255,0.58), transparent)";
export const ATC_TEXT_FADE_MASK =
  "linear-gradient(90deg, #000 0, #000 calc(100% - 18px), transparent 100%)";

export const ATC_RAIL = {
  rowHeight: 30,
  baseX: 6,
  laneStep: 12,
  stubDrop: 25.5,
  wireColor: "#83c7fe",
  liveColor: "#0190fe",
} as const;

export const ATC_PRIORITY_META: Record<AgentTaskPriority, { color: string; bars: number }> = {
  urgent: { color: "#ef5a4f", bars: 4 },
  high: { color: "#f28a2e", bars: 3 },
  medium: { color: "#f5c23d", bars: 2 },
  low: { color: "var(--ui-muted-foreground)", bars: 1 },
};

export const AGENT_TASK_CARD_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-atc-sweep {
  0% { transform: translateX(-130%); }
  100% { transform: translateX(260%); }
}
@keyframes matt-atc-spin {
  to { transform: rotate(360deg); }
}
@keyframes matt-atc-pixel {
  0%, 100% { opacity: 0.35; }
  50% { opacity: 1; }
}
@keyframes matt-atc-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
[data-slot="atc-bar-sweep"] { animation: matt-atc-sweep 1.85s ease-in-out infinite; }
[data-slot="atc-live-arc"] { animation: matt-atc-spin 1.2s linear infinite; }
[data-slot="atc-retry-spin"] { animation: matt-atc-spin 1.8s linear infinite; }
[data-slot="atc-pixel-live"] { animation: matt-atc-pixel 1.45s ease-in-out infinite; }
[data-slot="atc-live-shimmer"] {
  background-image: linear-gradient(105deg, var(--ui-foreground) 25%, var(--ui-muted-foreground) 50%, var(--ui-foreground) 75%);
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-atc-shimmer 2.2s linear infinite;
}
}
@media (prefers-reduced-motion: reduce) {
[data-slot="atc-bar-sweep"] { display: none; }
[data-slot="atc-live-arc"] { animation: none; }
[data-slot="atc-retry-spin"] { animation: none; }
[data-slot="atc-pixel-live"] { animation: none; opacity: 1; }
[data-slot="atc-live-shimmer"] { animation: none; }
}`;

export const atcRootClass = (className?: string): string =>
  cn(
    "relative box-border w-full max-w-[380px] font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const atcCardClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "relative w-full max-w-[380px] rounded-2xl bg-card text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_14px_34px_-14px_rgba(0,0,0,0.16)]",
  );

export const atcFoldedBtnClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "relative flex min-h-[78px] w-full max-w-[380px] cursor-pointer appearance-none flex-col justify-between gap-2.5 rounded-2xl bg-card px-3.5 py-3 text-left font-sans text-card-foreground outline-none transition-shadow duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border shadow-xs hover:border-border-strong hover:bg-secondary/25"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_6px_20px_-8px_rgba(0,0,0,0.14)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_10px_24px_-8px_rgba(0,0,0,0.18)]",
  );

export const atcStateWrapClass = (surface: AgentTaskCardSurface): string =>
  cn(
    "w-full max-w-[380px] rounded-2xl bg-card",
    surface === "classic"
      ? "border border-border shadow-sm"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );

export const atcMenuItemClass = (danger: boolean): string =>
  cn(
    "m-0 flex w-full cursor-pointer appearance-none items-center rounded-md border-0 bg-transparent px-2.5 py-1.5 text-left font-sans text-xs leading-4 font-medium outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    danger
      ? "text-destructive hover:bg-destructive-soft focus-visible:bg-destructive-soft"
      : "text-foreground hover:bg-secondary focus-visible:bg-secondary",
  );

const ATC_OWN_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,title,icon,color,priority,runtime,taskStatus,progress,agents,subtasks,menuItems,open,defaultOpen,onOpenChange,surface,labels,className".split(
    ",",
  ),
);

export const omitTaskCardProps = (
  props: AgentTaskCardProps<unknown>,
): Omit<ComponentProps<"div">, "title"> => {
  const rest: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!ATC_OWN_KEYS.has(key)) rest[key] = value;
  }
  return rest as Omit<ComponentProps<"div">, "title">;
};

export const attachTaskMenuDismiss = (
  wrap: HTMLDivElement | null,
  onClose: () => void,
): (() => void) => {
  const onDown = (event: MouseEvent) => {
    if (!wrap?.contains(event.target as Node)) onClose();
  };
  document.addEventListener("mousedown", onDown);
  return () => document.removeEventListener("mousedown", onDown);
};

const resolveMenuNextIndex = (
  key: string,
  nodes: readonly (HTMLButtonElement | null)[],
): number | undefined => {
  const len = nodes.length;
  if (len === 0) return undefined;
  if (key === "Home") return 0;
  if (key === "End") return len - 1;
  if (key !== "ArrowDown" && key !== "ArrowUp") return undefined;
  const idx = nodes.findIndex((el) => el === document.activeElement);
  return (idx + (key === "ArrowDown" ? 1 : -1) + len) % len;
};

export const handleTaskMenuKey = (
  event: { key: string; preventDefault: () => void; stopPropagation: () => void },
  nodes: readonly (HTMLButtonElement | null)[],
  onClose: () => void,
): void => {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    onClose();
    return;
  }
  const nextIndex = resolveMenuNextIndex(event.key, nodes);
  if (nextIndex === undefined) return;
  event.preventDefault();
  nodes[nextIndex]?.focus();
};

export const ATC_CLS = {
  header: "flex items-center gap-2 px-3.5 pt-3 pb-2",
  titleBtn:
    "m-0 flex min-w-0 flex-1 cursor-pointer appearance-none items-center gap-2 rounded-lg border-0 bg-transparent p-0 text-left font-sans text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  titleText: "truncate text-[13px] leading-5 font-medium text-foreground",
  hexBadge: "inline-flex size-6 shrink-0 items-center justify-center rounded-[7px]",
  progressWrap: "inline-flex shrink-0 items-center gap-1.5",
  progressTrack: "relative block h-1.5 w-16 overflow-hidden rounded-full bg-secondary",
  progressSweep: "pointer-events-none absolute inset-y-0 left-0 w-7",
  percentText:
    "min-w-[28px] text-right text-[11px] leading-4 font-medium text-muted-foreground tabular-nums",
  menuBtn:
    "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  menuPopup:
    "absolute top-full right-0 z-30 mt-1 min-w-[136px] rounded-xl border border-border bg-card p-1 shadow-lg",
  subtasksWrap: "relative px-3.5 py-1",
  railSvg: "pointer-events-none absolute top-1 left-3.5 overflow-visible",
  subtaskList: "relative m-0 list-none p-0",
  subtaskRow: "flex h-[30px] items-center justify-between gap-2 text-xs leading-5",
  retryBadge:
    "inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] leading-none font-medium text-foreground tabular-nums",
  retryReason: "truncate text-[11px] leading-4 text-muted-foreground",
  metaDl:
    "m-0 grid grid-cols-[88px_minmax(0,1fr)] gap-y-1.5 border-0 border-t border-solid border-border/75 px-3.5 py-2.5 text-xs leading-5",
  metaDt: "text-muted-foreground",
  metaDd: "m-0 flex min-w-0 items-center gap-1.5 font-medium text-foreground tabular-nums",
  pillsList: "m-0 flex list-none flex-wrap items-center gap-1.5 px-3.5 pt-0.5 pb-3",
  pillItem:
    "inline-flex h-[26px] items-center gap-1.5 rounded-full bg-secondary px-2.5 text-xs leading-none font-medium text-foreground",
  foldedTopWithMenu: "flex w-full items-center gap-2 pr-8",
  foldedTopPlain: "flex w-full items-center gap-2",
  foldedBottom: "flex w-full items-center justify-between gap-2",
  foldedMeta: "flex min-w-0 items-center gap-2.5 text-xs leading-4",
  foldedStack: "flex shrink-0 items-center -space-x-1.5",
  foldedChip:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-card shadow-[inset_0_0_0_0.5px_var(--ui-border-strong)] ring-2 ring-card",
  foldedOverflow:
    "inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[10px] leading-none font-medium text-foreground ring-2 ring-card tabular-nums",
} as const;
export type AgentTaskCardSurface = "clean" | "classic";

export type AgentTaskPriority = "urgent" | "high" | "medium" | "low";

export type AgentTaskSubtaskState = "todo" | "live" | "done";

export interface AgentTaskAgent {
  id: string;
  name: string;
  color?: string;
  logo?: ReactNode;
}

export interface AgentTaskRetryInfo {
  count?: number;
  reason?: string;
}

export interface AgentTaskSubtask {
  id: string;
  label: string;
  state: AgentTaskSubtaskState;
  agentId?: string;
  agent?: string;
  activity?: string | readonly string[];
  retries?: number;
  retry?: AgentTaskRetryInfo | string;
}

export interface AgentTaskMenuItem {
  id: string;
  label: string;
  danger?: boolean;
  onSelect?: () => void;
}

export interface AgentTaskCardData {
  title: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  status?: string;
  progress?: number;
  agents: readonly AgentTaskAgent[];
  subtasks: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
}

export interface AgentTaskCardLabels extends DataStateLabels {
  priorityLabel: string;
  runtimeLabel: string;
  statusLabel: string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  statusRunning: string;
  statusDone: string;
  statusPending: string;
  expandLabel: string;
  collapseLabel: string;
  menuLabel: string;
  retryBadgeAria: (count: number, reason?: string) => string;
  progressAria: (percent: number) => string;
  foldedAriaSummary: (
    title: string,
    percent: number,
    priorityText: string,
    metaText: string,
  ) => string;
}

export interface AgentTaskCardBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  title?: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  taskStatus?: string;
  progress?: number;
  agents?: readonly AgentTaskAgent[];
  subtasks?: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: AgentTaskCardSurface;
  labels?: Partial<AgentTaskCardLabels>;
}

export type AgentTaskCardProps<TSource = AgentTaskCardData> = AgentTaskCardBaseProps &
  DataSourceProps<AgentTaskCardData, TSource>;

export interface ComputedTaskAgent {
  id: string;
  name: string;
  color: string;
  logo?: ReactNode;
  isLive: boolean;
}

export interface ComputedTaskSegment {
  id: string;
  path: string;
  active: boolean;
}

export interface ComputedTaskStub {
  id: string;
  x: number;
  y1: number;
  y2: number;
}

export interface ComputedTaskNode {
  id: string;
  label: string;
  state: AgentTaskSubtaskState;
  agent?: ComputedTaskAgent;
  activities: readonly string[];
  hasRetry: boolean;
  retryCount: number;
  retryReason?: string;
  cx: number;
  cy: number;
  lane: number;
}

export interface TaskCardComputedModel {
  agents: readonly ComputedTaskAgent[];
  nodes: readonly ComputedTaskNode[];
  segments: readonly ComputedTaskSegment[];
  stubs: readonly ComputedTaskStub[];
  railWidth: number;
  railHeight: number;
  percent: number;
  hasLive: boolean;
  allDone: boolean;
  accentColor: string;
  priority: AgentTaskPriority;
  metaKind: "runtime" | "status";
  metaValue: string;
}

export interface TaskCardViewCtx {
  data: AgentTaskCardData;
  model: TaskCardComputedModel;
  labels: AgentTaskCardLabels;
  surface: AgentTaskCardSurface;
  idPrefix: string;
  reducedMotion: boolean;
}

export interface TaskCardDirectInputs {
  title?: string;
  icon?: ReactNode;
  color?: string;
  priority?: AgentTaskPriority;
  runtime?: string;
  status?: string;
  progress?: number;
  agents?: readonly AgentTaskAgent[];
  subtasks?: readonly AgentTaskSubtask[];
  menuItems?: readonly AgentTaskMenuItem[];
}

export interface TaskHexBadgeProps {
  color: string;
  icon?: ReactNode;
}

export interface TaskProgressBarProps {
  percent: number;
  live: boolean;
  ariaLabel: string;
}

export interface TaskMenuListProps {
  items: readonly AgentTaskMenuItem[];
  label: string;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onPick: (item: AgentTaskMenuItem) => void;
  bindRef: (index: number, el: HTMLButtonElement | null) => void;
}

export interface TaskMenuProps {
  items: readonly AgentTaskMenuItem[];
  label: string;
}

export interface TaskFoldedViewProps {
  ctx: TaskCardViewCtx;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

export interface TaskExpandedHeaderProps {
  ctx: TaskCardViewCtx;
  onCollapse: () => void;
}
const DEFAULT_TASK_CARD_LABELS: AgentTaskCardLabels = {
  loading: "加载中",
  empty: "暂无智能体任务数据",
  error: "任务数据加载失败",
  retry: "重试",
  priorityLabel: "优先级",
  runtimeLabel: "运行时长",
  statusLabel: "状态",
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  statusRunning: "执行中",
  statusDone: "已完成",
  statusPending: "等待中",
  expandLabel: "展开子任务进度",
  collapseLabel: "收起任务卡片",
  menuLabel: "更多操作",
  retryBadgeAria: (count, reason) =>
    reason ? `已重试 ${count} 次：${reason}` : `已重试 ${count} 次`,
  progressAria: (percent) => `任务完成进度 ${percent}%`,
  foldedAriaSummary: (title, percent, priorityText, metaText) =>
    `${title}，进度 ${percent}%，优先级${priorityText}，${metaText}。展开子任务进度`,
};

const sanitizeSvgId = (rawId: string): string => rawId.replace(/[^a-zA-Z0-9_-]/g, "");

/** 生成左右对称的 3×3 像素点阵，确保未提供自定义徽标时各智能体具备可辨识图形 */
const buildTaskPixelGrid = (id: string): readonly boolean[] => {
  let seed = 2166136261;
  const text = id || "agent";
  for (let i = 0; i < text.length; i += 1) {
    seed = Math.imul(seed ^ text.charCodeAt(i), 16777619);
  }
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

const normalizeActivities = (activity: AgentTaskSubtask["activity"]): readonly string[] => {
  if (!activity) return [];
  if (typeof activity === "string") {
    const trimmed = activity.trim();
    return trimmed ? [trimmed] : [];
  }
  return activity.map((item) => item.trim()).filter(Boolean);
};

const extractRetryReason = (retry: AgentTaskSubtask["retry"]): string | undefined => {
  if (!retry) return undefined;
  const raw = typeof retry === "string" ? retry : retry.reason;
  const trimmed = raw?.trim();
  return trimmed || undefined;
};

const resolveRetryMeta = (subtask: AgentTaskSubtask) => {
  const retryObj = typeof subtask.retry === "object" ? subtask.retry : undefined;
  const retryReason = extractRetryReason(subtask.retry);
  const baseCount = subtask.retries ?? retryObj?.count ?? (subtask.retry ? 2 : 0);
  const hasRetry = baseCount >= 2 || Boolean(subtask.retry);
  return { hasRetry, retryCount: hasRetry ? Math.max(2, Math.floor(baseCount)) : 0, retryReason };
};

const buildComputedAgents = (
  agents: readonly AgentTaskAgent[],
  subtasks: readonly AgentTaskSubtask[],
): readonly ComputedTaskAgent[] => {
  const liveAgentIds = new Set<string>();
  for (const item of subtasks) {
    if (item.state !== "live") continue;
    const owner = item.agentId ?? item.agent;
    if (owner) liveAgentIds.add(owner);
  }
  return agents.map((agent, index) => ({
    id: agent.id,
    name: agent.name,
    color: agent.color ?? ATC_AGENT_PALETTE[index % ATC_AGENT_PALETTE.length]!,
    logo: agent.logo,
    isLive: liveAgentIds.has(agent.id),
  }));
};

const appendBranchEdge = (
  prev: ComputedTaskNode | undefined,
  curr: ComputedTaskNode,
  segments: ComputedTaskSegment[],
  stubs: ComputedTaskStub[],
): void => {
  if (!prev) {
    if (!curr.hasRetry) return;
    const startX = ATC_RAIL.baseX;
    const startY = 3;
    const midY = (startY + curr.cy) / 2;
    segments.push({
      id: `root->${curr.id}`,
      path: `M ${startX} ${startY} C ${startX} ${midY} ${curr.cx} ${midY} ${curr.cx} ${curr.cy}`,
      active: curr.state !== "todo",
    });
    stubs.push({
      id: `root-stub-${curr.id}`,
      x: startX,
      y1: startY,
      y2: startY + ATC_RAIL.stubDrop,
    });
    return;
  }
  const active = prev.state === "done" || curr.state !== "todo";
  if (curr.cx > prev.cx) {
    const midY = (prev.cy + curr.cy) / 2;
    segments.push({
      id: `${prev.id}->${curr.id}`,
      path: `M ${prev.cx} ${prev.cy} C ${prev.cx} ${midY} ${curr.cx} ${midY} ${curr.cx} ${curr.cy}`,
      active,
    });
    stubs.push({
      id: `${prev.id}-stub-${curr.id}`,
      x: prev.cx,
      y1: prev.cy,
      y2: prev.cy + ATC_RAIL.stubDrop,
    });
    return;
  }
  segments.push({
    id: `${prev.id}->${curr.id}`,
    path: `M ${prev.cx} ${prev.cy} L ${curr.cx} ${curr.cy}`,
    active,
  });
};

const buildBranchGeometry = (
  subtasks: readonly AgentTaskSubtask[],
  agentMap: ReadonlyMap<string, ComputedTaskAgent>,
) => {
  const nodes: ComputedTaskNode[] = [];
  const segments: ComputedTaskSegment[] = [];
  const stubs: ComputedTaskStub[] = [];
  let lane = 0;

  for (let i = 0; i < subtasks.length; i += 1) {
    const task = subtasks[i]!;
    const retry = resolveRetryMeta(task);
    const prev = nodes[i - 1];
    if (retry.hasRetry) lane += 1;
    const cx = ATC_RAIL.baseX + lane * ATC_RAIL.laneStep;
    const cy = i * ATC_RAIL.rowHeight + ATC_RAIL.rowHeight / 2;
    const ownerId = task.agentId ?? task.agent;
    const curr: ComputedTaskNode = {
      id: task.id,
      label: task.label,
      state: task.state,
      agent: ownerId ? agentMap.get(ownerId) : undefined,
      activities: normalizeActivities(task.activity),
      ...retry,
      cx,
      cy,
      lane,
    };
    nodes.push(curr);
    appendBranchEdge(prev, curr, segments, stubs);
  }

  const maxX = nodes.reduce<number>((acc, item) => Math.max(acc, item.cx), ATC_RAIL.baseX);
  const railHeight = Math.max(ATC_RAIL.rowHeight, subtasks.length * ATC_RAIL.rowHeight);
  return { nodes, segments, stubs, railWidth: maxX + 12, railHeight };
};

const computeProgressPercent = (
  explicit: number | undefined,
  subtasks: readonly AgentTaskSubtask[],
): number => {
  if (explicit !== undefined && Number.isFinite(explicit)) {
    return Math.max(0, Math.min(100, Math.round(explicit)));
  }
  if (subtasks.length === 0) return 0;
  let score = 0;
  for (const item of subtasks) {
    if (item.state === "done") score += 1;
    else if (item.state === "live") score += 0.35;
  }
  return Math.max(0, Math.min(100, Math.round((score / subtasks.length) * 100)));
};

const getTaskPriorityText = (priority: AgentTaskPriority, labels: AgentTaskCardLabels): string => {
  const map: Record<AgentTaskPriority, string> = {
    urgent: labels.priorityUrgent,
    high: labels.priorityHigh,
    medium: labels.priorityMedium,
    low: labels.priorityLow,
  };
  return map[priority];
};

const resolveTaskMetaField = (
  data: AgentTaskCardData,
  labels: AgentTaskCardLabels,
  allDone: boolean,
  hasLive: boolean,
): { metaKind: "runtime" | "status"; metaValue: string } => {
  const runtime = data.runtime?.trim();
  if (runtime) return { metaKind: "runtime", metaValue: runtime };
  const explicit = data.status?.trim();
  if (explicit) return { metaKind: "status", metaValue: explicit };
  const fallback = allDone
    ? labels.statusDone
    : hasLive
      ? labels.statusRunning
      : labels.statusPending;
  return { metaKind: "status", metaValue: fallback };
};

const computeTaskCardModel = (
  data: AgentTaskCardData,
  labels: AgentTaskCardLabels,
): TaskCardComputedModel => {
  const agents = buildComputedAgents(data.agents, data.subtasks);
  const agentMap = new Map(agents.map((a) => [a.id, a]));
  const geometry = buildBranchGeometry(data.subtasks, agentMap);
  const hasLive = data.subtasks.some((item) => item.state === "live");
  const allDone = data.subtasks.length > 0 && data.subtasks.every((item) => item.state === "done");
  const percent = computeProgressPercent(data.progress, data.subtasks);
  const meta = resolveTaskMetaField(data, labels, allDone, hasLive);
  return {
    agents,
    ...geometry,
    percent,
    hasLive,
    allDone,
    accentColor: data.color ?? ATC_RAIL.liveColor,
    priority: data.priority ?? "medium",
    ...meta,
  };
};

const resolveTaskCardData = (
  direct: TaskCardDirectInputs,
  adapted: AgentTaskCardData | undefined,
): AgentTaskCardData | undefined => {
  const merged: Partial<AgentTaskCardData> = { ...adapted };
  for (const [key, value] of Object.entries(direct)) {
    if (value !== undefined) (merged as Record<string, unknown>)[key] = value;
  }
  if (!merged.subtasks?.length) return undefined;
  return {
    ...merged,
    title: merged.title ?? "",
    priority: merged.priority ?? "medium",
    agents: merged.agents ?? [],
    subtasks: merged.subtasks,
  };
};
interface TaskPixelIconProps {
  id: string;
  color: string;
  live?: boolean;
  size?: number;
}

function TaskPixelIcon({ id, color, live = false, size = 15 }: TaskPixelIconProps) {
  const cells = useMemo(() => buildTaskPixelGrid(id), [id]);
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
            x={ATC_PIXEL_COORDS[i % 3]}
            y={ATC_PIXEL_COORDS[Math.floor(i / 3)]}
            width={2.6}
            height={2.6}
            rx={0.55}
            fill={color}
            data-slot={live ? "atc-pixel-live" : undefined}
            style={
              live ? { animationDelay: `${(Math.floor(i / 3) + (i % 3)) * 160}ms` } : undefined
            }
          />
        ) : null,
      )}
    </svg>
  );
}

interface TaskAgentMarkProps {
  agent: ComputedTaskAgent;
  size?: number;
  live?: boolean;
}

function TaskAgentMark({ agent, size = 15, live = false }: TaskAgentMarkProps) {
  if (!agent.logo) {
    return <TaskPixelIcon id={agent.id} color={agent.color} live={live} size={size} />;
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size, color: agent.color }}
    >
      {agent.logo}
    </span>
  );
}

function TaskHexBadge({ color, icon }: TaskHexBadgeProps) {
  const style = { backgroundColor: `color-mix(in srgb, ${color} 14%, transparent)`, color };
  return (
    <span aria-hidden="true" data-slot="atc-hex-badge" className={ATC_CLS.hexBadge} style={style}>
      {icon ?? (
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <path d={ATC_HEX_PATH} stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round" />
          <circle cx={8} cy={8} r={2} fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

function TaskProgressBar({ percent, live, ariaLabel }: TaskProgressBarProps) {
  const safe = Math.max(0, Math.min(100, percent));
  return (
    <span data-slot="atc-progress" className={ATC_CLS.progressWrap}>
      <progress value={safe} max={100} aria-label={ariaLabel} className="sr-only" />
      <span aria-hidden="true" className={ATC_CLS.progressTrack}>
        <span
          className="relative block h-full overflow-hidden rounded-full"
          style={{ width: `${safe}%` }}
        >
          <span className="block h-full w-16" style={{ background: ATC_PROGRESS_GRADIENT }} />
          {live && safe > 0 ? (
            <span
              data-slot="atc-bar-sweep"
              className={ATC_CLS.progressSweep}
              style={{ background: ATC_SWEEP_BG }}
            />
          ) : null}
        </span>
      </span>
      <span data-slot="atc-percent" className={ATC_CLS.percentText}>
        {safe}%
      </span>
    </span>
  );
}

function PrioritySignalBars({ priority }: { priority: AgentTaskPriority }) {
  const meta = ATC_PRIORITY_META[priority];
  return (
    <svg
      width={13}
      height={14}
      viewBox="0 0 13 14"
      aria-hidden="true"
      data-slot="atc-priority-bars"
      className="shrink-0"
    >
      {ATC_SIGNAL_HEIGHTS.map((h, i) => (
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
function LiveNodeDot({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g data-slot="atc-node-dot" data-state="live">
      <circle cx={cx} cy={cy} r={6} fill="color-mix(in srgb, #0190fe 16%, var(--ui-card))" />
      <g data-slot="atc-live-arc" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill="none"
          stroke={ATC_RAIL.liveColor}
          strokeWidth={1.6}
          strokeDasharray="11 22"
          strokeLinecap="round"
        />
      </g>
      <circle cx={cx} cy={cy} r={2.4} fill={ATC_RAIL.liveColor} />
    </g>
  );
}

function RailNodeDot({ node }: { node: ComputedTaskNode }) {
  if (node.state === "live") return <LiveNodeDot cx={node.cx} cy={node.cy} />;
  const done = node.state === "done";
  return (
    <circle
      data-slot="atc-node-dot"
      data-state={node.state}
      cx={node.cx}
      cy={node.cy}
      r={done ? 4.2 : 3.5}
      fill={done ? ATC_RAIL.liveColor : "var(--ui-card)"}
      stroke={done ? "var(--ui-card)" : ATC_RAIL.wireColor}
      strokeWidth={done ? 1.5 : 1.6}
    />
  );
}

function RetryStubDefs({ stubs, safeId }: { stubs: readonly ComputedTaskStub[]; safeId: string }) {
  return (
    <defs>
      {stubs.map((stub, index) => (
        <linearGradient
          key={stub.id}
          id={`${safeId}-stub-${index}`}
          gradientUnits="userSpaceOnUse"
          x1={stub.x}
          y1={stub.y1}
          x2={stub.x}
          y2={stub.y2}
        >
          <stop offset="0%" stopColor={ATC_RAIL.wireColor} stopOpacity={0.9} />
          <stop offset="100%" stopColor={ATC_RAIL.wireColor} stopOpacity={0} />
        </linearGradient>
      ))}
    </defs>
  );
}

interface TaskRailSvgProps {
  model: TaskCardComputedModel;
  idPrefix: string;
  reducedMotion: boolean;
}

function TaskRailSvg({ model, idPrefix, reducedMotion }: TaskRailSvgProps) {
  const safeId = sanitizeSvgId(idPrefix);
  const segTransition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: "easeOut" as const };
  return (
    <svg
      data-slot="atc-rail-svg"
      width={model.railWidth}
      height={model.railHeight}
      aria-hidden="true"
      className={ATC_CLS.railSvg}
    >
      <RetryStubDefs stubs={model.stubs} safeId={safeId} />
      {model.stubs.map((stub, index) => (
        <path
          key={stub.id}
          data-slot="atc-retry-stub"
          d={`M${stub.x} ${stub.y1}V${stub.y2}`}
          fill="none"
          stroke={`url(#${safeId}-stub-${index})`}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
      {model.segments.map((seg) => (
        <motion.path
          key={seg.id}
          data-slot="atc-rail-segment"
          d={seg.path}
          fill="none"
          stroke={ATC_RAIL.wireColor}
          strokeWidth={1.6}
          strokeLinecap="round"
          initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.6 }}
          animate={{ pathLength: 1, opacity: seg.active ? 1 : 0.6 }}
          transition={segTransition}
        />
      ))}
      {model.nodes.map((node) => (
        <RailNodeDot key={node.id} node={node} />
      ))}
    </svg>
  );
}

interface LiveActivityTextProps {
  activities: readonly string[];
  fallback: string;
  reducedMotion: boolean;
}

function LiveActivityText({ activities, fallback, reducedMotion }: LiveActivityTextProps) {
  const [tick, setTick] = useState(0);
  const count = activities.length;

  useEffect(() => {
    if (count <= 1 || reducedMotion) return;
    const timer = window.setInterval(() => setTick((prev) => prev + 1), 2200);
    return () => window.clearInterval(timer);
  }, [count, reducedMotion]);

  const current = count > 0 ? activities[tick % count]! : fallback;
  const maskStyle = { WebkitMaskImage: ATC_TEXT_FADE_MASK, maskImage: ATC_TEXT_FADE_MASK };
  const animated = !reducedMotion && count > 1;
  return (
    <span className="block min-w-0 flex-1 overflow-hidden whitespace-nowrap" style={maskStyle}>
      {animated ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current}
            data-slot="atc-live-shimmer"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="inline-block font-medium text-foreground"
          >
            {current}
          </motion.span>
        </AnimatePresence>
      ) : (
        <span data-slot="atc-live-shimmer" className="font-medium text-foreground">
          {current}
        </span>
      )}
    </span>
  );
}

function RetryTag({ node, labels }: { node: ComputedTaskNode; labels: AgentTaskCardLabels }) {
  if (!node.hasRetry) return null;
  const aria = labels.retryBadgeAria(node.retryCount, node.retryReason);
  return (
    <>
      <span
        data-slot="atc-retry-badge"
        title={node.retryReason}
        aria-label={aria}
        className={ATC_CLS.retryBadge}
      >
        <RotateCw
          size={10}
          strokeWidth={2.2}
          aria-hidden="true"
          data-slot={node.state === "live" ? "atc-retry-spin" : undefined}
        />
        <span>×{node.retryCount}</span>
      </span>
      {node.retryReason ? (
        <span data-slot="atc-retry-reason" className={ATC_CLS.retryReason}>
          {node.retryReason}
        </span>
      ) : null}
    </>
  );
}

interface SubtaskRowProps {
  node: ComputedTaskNode;
  labels: AgentTaskCardLabels;
  reducedMotion: boolean;
}

function SubtaskRow({ node, labels, reducedMotion }: SubtaskRowProps) {
  const textCls =
    node.state === "done"
      ? "truncate font-normal text-foreground"
      : "truncate font-normal text-muted-foreground";
  const agentCls =
    node.state === "todo" ? "inline-flex shrink-0 opacity-40" : "inline-flex shrink-0";
  return (
    <li
      data-slot="atc-subtask-row"
      data-state={node.state}
      data-retry={node.hasRetry ? "true" : undefined}
      className={ATC_CLS.subtaskRow}
      style={{ paddingLeft: node.cx + 14 }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {node.state === "live" ? (
          <LiveActivityText
            activities={node.activities}
            fallback={node.label}
            reducedMotion={reducedMotion}
          />
        ) : (
          <span className={textCls}>{node.label}</span>
        )}
        <RetryTag node={node} labels={labels} />
      </div>
      {node.agent ? (
        <span data-slot="atc-row-agent" aria-hidden="true" className={agentCls}>
          <TaskAgentMark agent={node.agent} size={15} live={node.state === "live"} />
        </span>
      ) : null}
    </li>
  );
}

interface TaskSubtasksStageProps {
  model: TaskCardComputedModel;
  labels: AgentTaskCardLabels;
  idPrefix: string;
  reducedMotion: boolean;
}

function TaskSubtasksStage({ model, labels, idPrefix, reducedMotion }: TaskSubtasksStageProps) {
  return (
    <div data-slot="atc-subtasks-stage" className={ATC_CLS.subtasksWrap}>
      <TaskRailSvg model={model} idPrefix={idPrefix} reducedMotion={reducedMotion} />
      <ul data-slot="atc-subtask-list" className={ATC_CLS.subtaskList}>
        {model.nodes.map((node) => (
          <SubtaskRow key={node.id} node={node} labels={labels} reducedMotion={reducedMotion} />
        ))}
      </ul>
    </div>
  );
}
function TaskMenuList({ items, label, onKeyDown, onPick, bindRef }: TaskMenuListProps) {
  return (
    <div
      role="menu"
      tabIndex={-1}
      data-slot="atc-menu"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={ATC_CLS.menuPopup}
    >
      {items.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => bindRef(idx, el)}
          type="button"
          role="menuitem"
          data-danger={item.danger ? "true" : undefined}
          onClick={() => onPick(item)}
          className={atcMenuItemClass(Boolean(item.danger))}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

function TaskMenu({ items, label }: TaskMenuProps) {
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
    return attachTaskMenuDismiss(wrapRef.current, () => setOpen(false));
  }, [open]);

  if (items.length === 0) return null;
  const onPick = (item: AgentTaskMenuItem) => {
    item.onSelect?.();
    close();
  };
  return (
    <div ref={wrapRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        data-slot="atc-menu-trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={ATC_CLS.menuBtn}
      >
        <MoreHorizontal size={15} strokeWidth={1.8} aria-hidden="true" />
      </button>
      {open ? (
        <TaskMenuList
          items={items}
          label={label}
          onKeyDown={(event) => handleTaskMenuKey(event, itemRefs.current, close)}
          onPick={onPick}
          bindRef={(index, el) => {
            itemRefs.current[index] = el;
          }}
        />
      ) : null}
    </div>
  );
}

function TaskExpandedHeader({ ctx, onCollapse }: TaskExpandedHeaderProps) {
  const { data, model, labels } = ctx;
  return (
    <div data-slot="atc-header" className={ATC_CLS.header}>
      <button
        type="button"
        data-slot="atc-collapse-btn"
        aria-expanded={true}
        aria-label={`${data.title}，${labels.collapseLabel}`}
        onClick={onCollapse}
        className={ATC_CLS.titleBtn}
      >
        <TaskHexBadge color={model.accentColor} icon={data.icon} />
        <span className={ATC_CLS.titleText}>{data.title}</span>
      </button>
      <TaskProgressBar
        percent={model.percent}
        live={model.hasLive}
        ariaLabel={labels.progressAria(model.percent)}
      />
      <TaskMenu items={data.menuItems ?? []} label={labels.menuLabel} />
    </div>
  );
}

function TaskMetaList({ ctx }: { ctx: TaskCardViewCtx }) {
  const { model, labels } = ctx;
  const secondTerm = model.metaKind === "runtime" ? labels.runtimeLabel : labels.statusLabel;
  return (
    <dl data-slot="atc-meta" className={ATC_CLS.metaDl}>
      <dt className={ATC_CLS.metaDt}>{labels.priorityLabel}</dt>
      <dd data-slot="atc-meta-priority" className={ATC_CLS.metaDd}>
        <PrioritySignalBars priority={model.priority} />
        <span>{getTaskPriorityText(model.priority, labels)}</span>
      </dd>
      <dt className={ATC_CLS.metaDt}>{secondTerm}</dt>
      <dd data-slot="atc-meta-runtime" className={ATC_CLS.metaDd}>
        <Clock size={13} strokeWidth={1.8} aria-hidden="true" className="shrink-0 text-[#0190fe]" />
        <span className="truncate">{model.metaValue}</span>
      </dd>
    </dl>
  );
}

function TaskAgentPills({ ctx }: { ctx: TaskCardViewCtx }) {
  if (ctx.model.agents.length === 0) return null;
  return (
    <ul data-slot="atc-agent-pills" className={ATC_CLS.pillsList}>
      {ctx.model.agents.map((agent) => (
        <li key={agent.id} data-slot="atc-agent-pill" className={ATC_CLS.pillItem}>
          <TaskAgentMark agent={agent} size={15} live={agent.isLive} />
          <span>{agent.name}</span>
        </li>
      ))}
    </ul>
  );
}

function FoldedAgentStack({ agents }: { agents: readonly ComputedTaskAgent[] }) {
  const visible = agents.slice(0, 3);
  const overflow = Math.max(0, agents.length - 3);
  return (
    <span aria-hidden="true" className={ATC_CLS.foldedStack}>
      {visible.map((agent, index) => (
        <span
          key={agent.id}
          data-slot="atc-folded-chip"
          className={ATC_CLS.foldedChip}
          style={{ zIndex: visible.length - index }}
        >
          <TaskAgentMark agent={agent} size={13} live={agent.isLive} />
        </span>
      ))}
      {overflow > 0 ? (
        <span data-slot="atc-folded-overflow" className={ATC_CLS.foldedOverflow}>
          +{overflow}
        </span>
      ) : null}
    </span>
  );
}

function FoldedSecondRow({ ctx, priorityText }: { ctx: TaskCardViewCtx; priorityText: string }) {
  const { model } = ctx;
  return (
    <span className={ATC_CLS.foldedBottom}>
      <span className={ATC_CLS.foldedMeta}>
        <span className="inline-flex shrink-0 items-center gap-1.5 font-medium text-foreground">
          <PrioritySignalBars priority={model.priority} />
          <span>{priorityText}</span>
        </span>
        <span className="inline-flex min-w-0 items-center gap-1 text-muted-foreground tabular-nums">
          <Clock
            size={12}
            strokeWidth={1.9}
            aria-hidden="true"
            className="shrink-0 text-[#0190fe]"
          />
          <span className="truncate">{model.metaValue}</span>
        </span>
      </span>
      <FoldedAgentStack agents={model.agents} />
    </span>
  );
}

function TaskFoldedView({ ctx, foldedBtnRef, onExpand }: TaskFoldedViewProps) {
  const { data, model, labels, surface, idPrefix, reducedMotion } = ctx;
  const menuItems = data.menuItems ?? [];
  const hasMenu = menuItems.length > 0;
  const priorityText = getTaskPriorityText(model.priority, labels);
  const aria = labels.foldedAriaSummary(data.title, model.percent, priorityText, model.metaValue);

  return (
    <div data-slot="atc-folded-wrap" className="relative w-full max-w-[380px]">
      <motion.button
        ref={foldedBtnRef}
        type="button"
        data-slot="atc-folded"
        aria-expanded={false}
        aria-label={aria}
        layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
        transition={reducedMotion ? { duration: 0 } : ATC_SPRING}
        onClick={onExpand}
        className={atcFoldedBtnClass(surface)}
      >
        <span className={hasMenu ? ATC_CLS.foldedTopWithMenu : ATC_CLS.foldedTopPlain}>
          <TaskHexBadge color={model.accentColor} icon={data.icon} />
          <span className={ATC_CLS.titleText}>{data.title}</span>
          <span className="ml-auto shrink-0">
            <TaskProgressBar
              percent={model.percent}
              live={model.hasLive}
              ariaLabel={labels.progressAria(model.percent)}
            />
          </span>
        </span>
        <FoldedSecondRow ctx={ctx} priorityText={priorityText} />
      </motion.button>
      {hasMenu ? (
        <div className="absolute top-2.5 right-2.5 z-10">
          <TaskMenu items={menuItems} label={labels.menuLabel} />
        </div>
      ) : null}
    </div>
  );
}
function useTaskCardOpenState(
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

interface RestoreFoldedFocusOpts {
  isOpen: boolean;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
}

function useRestoreFoldedFocus({ isOpen, foldedBtnRef }: RestoreFoldedFocusOpts) {
  const wasOpenRef = useRef(isOpen);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) foldedBtnRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen, foldedBtnRef]);
}

interface TaskExpandedCardProps {
  ctx: TaskCardViewCtx;
  onCollapse: () => void;
}

function TaskExpandedCard({ ctx, onCollapse }: TaskExpandedCardProps) {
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
      data-slot="atc-expanded"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ATC_SPRING}
      onKeyDown={handleKeyDown}
      className={atcCardClass(ctx.surface)}
    >
      <TaskExpandedHeader ctx={ctx} onCollapse={onCollapse} />
      <TaskSubtasksStage
        model={ctx.model}
        labels={ctx.labels}
        idPrefix={ctx.idPrefix}
        reducedMotion={ctx.reducedMotion}
      />
      <TaskMetaList ctx={ctx} />
      <TaskAgentPills ctx={ctx} />
    </motion.section>
  );
}

function useResolvedTaskData<TSource>(props: AgentTaskCardProps<TSource>) {
  const adapted = useAdaptedData<AgentTaskCardData, TSource>(props);
  const direct = {
    title: props.title,
    icon: props.icon,
    color: props.color,
    priority: props.priority,
    runtime: props.runtime,
    status: props.taskStatus,
    progress: props.progress,
    agents: props.agents,
    subtasks: props.subtasks,
    menuItems: props.menuItems,
  };
  const resolved = resolveTaskCardData(direct, adapted);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentTaskCardLabels>(
    () => ({ ...DEFAULT_TASK_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  return { resolved, status, labels };
}

function useTaskCardCtx<TSource>(props: AgentTaskCardProps<TSource>) {
  const surface = props.surface ?? "clean";
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const { resolved, status, labels } = useResolvedTaskData(props);
  const model = useMemo(
    () => (resolved ? computeTaskCardModel(resolved, labels) : undefined),
    [resolved, labels],
  );
  const ctx: TaskCardViewCtx | undefined =
    resolved && model
      ? { data: resolved, model, labels, surface, idPrefix, reducedMotion }
      : undefined;
  return { ctx, status, labels, surface };
}

export function AgentTaskCard<TSource = AgentTaskCardData>(props: AgentTaskCardProps<TSource>) {
  const { ctx, status, labels, surface } = useTaskCardCtx(props);
  const { isOpen, setOpen } = useTaskCardOpenState(
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const foldedBtnRef = useRef<HTMLButtonElement | null>(null);
  useRestoreFoldedFocus({ isOpen, foldedBtnRef });
  const onExpand = useCallback(() => setOpen(true), [setOpen]);
  const onCollapse = useCallback(() => setOpen(false), [setOpen]);

  return (
    <div
      data-slot="agent-task-card"
      data-surface={surface}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      aria-busy={status === "loading" || undefined}
      className={atcRootClass(props.className)}
      {...omitTaskCardProps(props as AgentTaskCardProps<unknown>)}
    >
      <style>{AGENT_TASK_CARD_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className={atcStateWrapClass(surface)}
      >
        {ctx ? (
          <LayoutGroup id={ctx.idPrefix}>
            {isOpen ? (
              <TaskExpandedCard ctx={ctx} onCollapse={onCollapse} />
            ) : (
              <TaskFoldedView ctx={ctx} foldedBtnRef={foldedBtnRef} onExpand={onExpand} />
            )}
          </LayoutGroup>
        ) : null}
      </DataState>
    </div>
  );
}
