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
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Circle,
  FileText,
  Globe,
  Maximize2,
  Minimize2,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Terminal,
  X,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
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
export type AgentMonitorSurface = "clean" | "classic";

export type MonitorRunState =
  "idle" | "running" | "waiting" | "paused" | "finished" | "failed" | "cancelled";

export type MonitorStepKind = "read" | "search" | "edit" | "run" | "think" | "web";

export interface AgentRunStep {
  id: string;
  label: string;
  state: "queued" | "running" | "done" | "failed";
  kind?: MonitorStepKind;
  icon?: ReactNode;
  since?: number;
  took?: number;
  tool?: string;
  detail?: string;
  output?: string;
}

export interface MonitorAgentInfo {
  name: string;
  role?: string;
  avatar?: ReactNode;
  color?: string;
}

export interface MonitorAsk {
  title: string;
  command?: string;
  detail?: string;
  allowLabel?: string;
  declineLabel?: string;
}

export interface MonitorOutcome {
  added?: number;
  removed?: number;
  summary?: string;
  error?: string;
}

export interface AgentMonitorData {
  agent: MonitorAgentInfo;
  state: MonitorRunState;
  steps: readonly AgentRunStep[];
  elapsed?: number;
  cost?: number;
  costPerSec?: number;
  ask?: MonitorAsk;
  outcome?: MonitorOutcome;
  live?: boolean;
}

export interface AgentMonitorLabels extends DataStateLabels {
  stateIdle: string;
  stateRunning: string;
  stateWaiting: string;
  statePaused: string;
  stateFinished: string;
  stateFailed: string;
  stateCancelled: string;
  stepQueued: string;
  stepRunning: string;
  stepDone: string;
  stepFailed: string;
  pause: string;
  resume: string;
  cancel: string;
  allow: string;
  decline: string;
  logs: string;
  collapse: string;
  expand: string;
  closeDetail: string;
  pausedPrefix: string;
  idleHint: string;
  failedFallback: string;
  colStart: string;
  colDuration: string;
  colShare: string;
  colState: string;
  outputHeading: string;
  finishedIn: (duration: string) => string;
  cancelledAfter: (duration: string) => string;
  timeStripSummary: (total: string, count: number, stateLabel: string) => string;
  foldedAria: (name: string, stateLabel: string, duration: string) => string;
}

export interface MonitorActionCallbacks {
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onAllow?: () => void;
  onDecline?: () => void;
  onRestart?: () => void;
  onOpenLogs?: () => void;
}

export interface AgentMonitorBaseProps
  extends
    Omit<ComponentProps<"div">, "children" | "onPause">,
    DataStatusProps,
    MonitorActionCallbacks {
  surface?: AgentMonitorSurface;
  folded?: boolean;
  defaultFolded?: boolean;
  onFoldedChange?: (folded: boolean) => void;
  selectedStepId?: string | null;
  defaultSelectedStepId?: string | null;
  onSelectStep?: (stepId: string | null) => void;
  labels?: Partial<AgentMonitorLabels>;
}

export type AgentMonitorProps<TSource = AgentMonitorData> = AgentMonitorBaseProps &
  DataSourceProps<AgentMonitorData, TSource>;

export interface MonitorTimeSegment {
  step: AgentRunStep;
  duration: number;
  share: number;
  startSec: number;
}

export interface MonitorTimeStripModel {
  segments: readonly MonitorTimeSegment[];
  totalDuration: number;
  ariaLabel: string;
}

export interface MonitorProgressSummary {
  done: number;
  total: number;
  activeStep: AgentRunStep | undefined;
  executedSteps: readonly AgentRunStep[];
  elapsedSec: number;
  liveCost: number;
}

export interface FooterButtonSpec {
  id: string;
  label: string;
  kbd?: string;
  primary?: boolean;
  icon?: "pause" | "play" | "retry";
  onClick?: () => void;
}

export interface CardShortcutContext {
  hasSelectedStep: boolean;
  isWaiting: boolean;
  onCloseStep: () => void;
  onAllow?: () => void;
  onDecline?: () => void;
}

export interface StepKindGlyphProps {
  kind?: MonitorStepKind;
  icon?: AgentRunStep["icon"];
  size?: number;
}

export interface MonitorAvatarProps {
  agent: MonitorAgentInfo;
  compact?: boolean;
}

export interface MonitorHeaderProps {
  agent: MonitorAgentInfo;
  state: MonitorRunState;
  cost: number;
  labels: AgentMonitorLabels;
  collapseBtnRef: RefObject<HTMLButtonElement | null>;
  onFold: () => void;
}

export interface MonitorWellProps {
  data: AgentMonitorData;
  activeStep?: AgentRunStep;
  elapsedSec: number;
  labels: AgentMonitorLabels;
}

export interface MonitorFooterProps {
  data: AgentMonitorData;
  done: number;
  total: number;
  labels: AgentMonitorLabels;
  actions: MonitorActionCallbacks;
}

export interface StepInteractiveProps {
  hoveredStepId: string | null;
  selectedStepId: string | null;
  onHoverStep: (stepId: string | null) => void;
  onToggleStep: (stepId: string) => void;
}

export interface MonitorTimeStripProps extends StepInteractiveProps {
  strip: MonitorTimeStripModel;
  runState: MonitorRunState;
}

export interface MonitorStepsListProps extends StepInteractiveProps {
  steps: readonly AgentRunStep[];
  liveTick: number;
}

export interface MonitorStepDetailProps {
  step: AgentRunStep;
  segment?: MonitorTimeSegment;
  liveTick: number;
  labels: AgentMonitorLabels;
  onClose: () => void;
}

export interface MonitorStepsSectionProps {
  data: AgentMonitorData;
  strip: MonitorTimeStripModel;
  liveTick: number;
  labels: AgentMonitorLabels;
  selectedStepId: string | null;
  onSelectStep: (id: string | null) => void;
}
const AM_VISIBLE_STEPS_LIMIT = 3;
const AM_FOLDED_STACK_LIMIT = 5;

const DEFAULT_AGENT_MONITOR_LABELS: AgentMonitorLabels = {
  loading: "加载运行监控中",
  empty: "暂无智能体运行数据",
  error: "运行监控数据加载失败",
  retry: "重试",
  stateIdle: "待命中",
  stateRunning: "运行中",
  stateWaiting: "需你确认",
  statePaused: "已暂停",
  stateFinished: "已完成",
  stateFailed: "执行失败",
  stateCancelled: "已取消",
  stepQueued: "排队中",
  stepRunning: "执行中",
  stepDone: "已完成",
  stepFailed: "已失败",
  pause: "暂停",
  resume: "继续",
  cancel: "取消",
  allow: "允许",
  decline: "拒绝",
  logs: "日志",
  collapse: "折叠为紧凑条",
  expand: "展开监控卡片",
  closeDetail: "关闭步骤详情",
  pausedPrefix: "已暂停",
  idleHint: "等待分配运行任务",
  failedFallback: "步骤执行异常中断",
  colStart: "开始",
  colDuration: "耗时",
  colShare: "占比",
  colState: "状态",
  outputHeading: "命令输出",
  finishedIn: (duration) => `${duration} 内完成`,
  cancelledAfter: (duration) => `${duration} 后已取消`,
  timeStripSummary: (total, count, stateLabel) =>
    `运行耗时分布条：总计 ${total}，共 ${count} 个已执行分段，当前状态 ${stateLabel}`,
  foldedAria: (name, stateLabel, duration) => `${name}，${stateLabel}，耗时 ${duration}。点击展开`,
};

const formatMonitorCost = (cost?: number): string => {
  if (typeof cost !== "number" || !Number.isFinite(cost) || cost <= 0) return "$0.000";
  if (cost < 0.001) return "<$0.001";
  return cost < 1 ? `$${cost.toFixed(3)}` : `$${cost.toFixed(2)}`;
};

const formatMonitorClock = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? `0${secs}` : String(secs)}`;
};

const formatMonitorDuration = (seconds: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
};

const RUN_STATE_LABEL_KEY: Record<MonitorRunState, keyof AgentMonitorLabels> = {
  idle: "stateIdle",
  running: "stateRunning",
  waiting: "stateWaiting",
  paused: "statePaused",
  finished: "stateFinished",
  failed: "stateFailed",
  cancelled: "stateCancelled",
};

const resolveMonitorStateLabel = (state: MonitorRunState, labels: AgentMonitorLabels) =>
  String(labels[RUN_STATE_LABEL_KEY[state]]);

const resolveStepStateLabel = (
  state: AgentRunStep["state"],
  labels: AgentMonitorLabels,
): string => {
  if (state === "running") return labels.stepRunning;
  if (state === "done") return labels.stepDone;
  if (state === "failed") return labels.stepFailed;
  return labels.stepQueued;
};

const resolveStepDuration = (step: AgentRunStep, liveTick: number): number => {
  const base = typeof step.took === "number" && Number.isFinite(step.took) ? step.took : 0;
  return step.state === "running" ? Math.max(1, base + liveTick) : Math.max(1, base);
};

const buildTimeSegments = (
  steps: readonly AgentRunStep[],
  runState: MonitorRunState,
  liveTick: number,
  labels: AgentMonitorLabels,
): MonitorTimeStripModel => {
  const executed = steps.filter((step) => step.state !== "queued");
  const durations = executed.map((step) => resolveStepDuration(step, liveTick));
  const totalDuration = durations.reduce((sum, val) => sum + val, 0);
  let cursor = 0;
  const segments = executed.map((step, idx) => {
    const duration = durations[idx] ?? 1;
    const startSec = typeof step.since === "number" ? step.since : cursor;
    cursor = startSec + duration;
    const share = totalDuration > 0 ? Math.round((duration / totalDuration) * 100) : 0;
    return { step, duration, share, startSec };
  });
  const ariaLabel = labels.timeStripSummary(
    formatMonitorDuration(totalDuration),
    segments.length,
    resolveMonitorStateLabel(runState, labels),
  );
  return { segments, totalDuration, ariaLabel };
};

const computeMonitorProgress = (
  data: AgentMonitorData,
  liveTick: number,
): MonitorProgressSummary => {
  const executedSteps = data.steps.filter((step) => step.state !== "queued");
  const done = data.steps.filter((step) => step.state === "done").length;
  const isRunning = data.state === "running";
  const baseElapsed =
    typeof data.elapsed === "number" && Number.isFinite(data.elapsed)
      ? data.elapsed
      : executedSteps.reduce((acc, step) => acc + (step.took ?? 0), 0);
  const elapsedSec = isRunning ? baseElapsed + liveTick : baseElapsed;
  const liveCost = (data.cost ?? 0) + (isRunning ? liveTick * (data.costPerSec ?? 0.0004) : 0);
  const activeStep =
    data.steps.find((s) => s.state === "running") ??
    data.steps.find((s) => s.state === "failed") ??
    executedSteps[executedSteps.length - 1] ??
    data.steps[0];
  return { done, total: data.steps.length, activeStep, executedSteps, elapsedSec, liveCost };
};

const buildActiveButtons = (
  paused: boolean,
  labels: AgentMonitorLabels,
  actions: MonitorActionCallbacks,
): readonly FooterButtonSpec[] => [
  paused
    ? { id: "resume", label: labels.resume, icon: "play", primary: true, onClick: actions.onResume }
    : { id: "pause", label: labels.pause, icon: "pause", onClick: actions.onPause },
  { id: "cancel", label: labels.cancel, onClick: actions.onCancel },
];

const buildFooterButtons = (
  data: AgentMonitorData,
  labels: AgentMonitorLabels,
  actions: MonitorActionCallbacks,
): readonly FooterButtonSpec[] => {
  if (data.state === "running" || data.state === "paused") {
    return buildActiveButtons(data.state === "paused", labels, actions);
  }
  if (data.state === "waiting") {
    return [
      {
        id: "decline",
        label: data.ask?.declineLabel ?? labels.decline,
        kbd: "Esc",
        onClick: actions.onDecline,
      },
      {
        id: "allow",
        label: data.ask?.allowLabel ?? labels.allow,
        kbd: "⏎",
        primary: true,
        onClick: actions.onAllow,
      },
    ];
  }
  if (data.state === "failed") {
    return [
      {
        id: "retry",
        label: labels.retry,
        icon: "retry",
        primary: true,
        onClick: actions.onRestart,
      },
    ];
  }
  return [];
};

const handleMonitorKeyEvent = (
  event: {
    key: string;
    target: EventTarget | null;
    preventDefault: () => void;
    stopPropagation: () => void;
  },
  ctx: CardShortcutContext,
): void => {
  if (event.key === "Escape") {
    if (ctx.hasSelectedStep) {
      event.preventDefault();
      event.stopPropagation();
      ctx.onCloseStep();
    } else if (ctx.isWaiting && ctx.onDecline) {
      event.preventDefault();
      event.stopPropagation();
      ctx.onDecline();
    }
    return;
  }
  if (event.key === "Enter" && ctx.isWaiting && ctx.onAllow) {
    if (event.target instanceof HTMLElement && event.target.closest("button")) return;
    event.preventDefault();
    ctx.onAllow();
  }
};

const OMIT_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,folded,defaultFolded,onFoldedChange,selectedStepId,defaultSelectedStepId,onSelectStep,onPause,onResume,onCancel,onAllow,onDecline,onRestart,onOpenLogs,labels,className".split(
    ",",
  ),
);

const omitAgentMonitorProps = (
  props: AgentMonitorProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onPause"> => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onPause">;
};
const KIND_ICONS: Record<MonitorStepKind, LucideIcon> = {
  read: FileText,
  search: Search,
  edit: Pencil,
  run: Terminal,
  think: Sparkles,
  web: Globe,
};

function StepKindGlyph({ kind, icon, size = 12 }: StepKindGlyphProps) {
  if (icon) return <span className="inline-flex items-center justify-center">{icon}</span>;
  const Icon = kind ? KIND_ICONS[kind] : Terminal;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}

function MonitorAvatar({ agent, compact = false }: MonitorAvatarProps) {
  const initial = (agent.name.trim().slice(0, 1) || "A").toUpperCase();
  const style = agent.color ? { backgroundColor: agent.color, color: "var(--ui-card)" } : undefined;
  return (
    <span
      data-slot="am-avatar"
      className={compact ? AM_CLS.avatarCompact : AM_CLS.avatar}
      style={style}
    >
      {agent.avatar ?? initial}
    </span>
  );
}

function MonitorHeader({ agent, state, cost, labels, collapseBtnRef, onFold }: MonitorHeaderProps) {
  const isLive = state === "running" || state === "waiting";
  return (
    <header data-slot="am-header" className="flex items-center gap-2">
      <MonitorAvatar agent={agent} />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] leading-4 font-semibold text-foreground">
          {agent.name}
        </div>
        {agent.role ? (
          <div className="truncate text-[11px] leading-3.5 text-muted-foreground">{agent.role}</div>
        ) : null}
      </div>
      <span
        data-slot={state === "running" ? "am-shimmer" : "am-cost"}
        className={`${AM_CLS.monoMuted} font-medium`}
      >
        {formatMonitorCost(cost)}
      </span>
      <output data-slot="am-state-badge" className={amStateBadgeClass(state)}>
        <span
          data-slot={isLive ? "am-dot-pulse" : "am-dot"}
          className={amStateDotClass(state)}
          aria-hidden="true"
        />
        <span>{resolveMonitorStateLabel(state, labels)}</span>
      </output>
      <button
        ref={collapseBtnRef}
        type="button"
        aria-label={labels.collapse}
        aria-expanded={true}
        onClick={onFold}
        className={AM_CLS.iconBtn}
      >
        <Minimize2 size={12} strokeWidth={1.9} aria-hidden="true" />
      </button>
    </header>
  );
}

function WellWaiting({ data, activeStep }: MonitorWellProps) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-center gap-1.5">
        <AlertTriangle size={13} className="shrink-0 text-warning" aria-hidden="true" />
        <span className="truncate text-xs font-medium text-foreground">
          {data.ask?.title ?? activeStep?.label ?? ""}
        </span>
      </div>
      {data.ask?.command ? (
        <code data-slot="am-ask-command" className={AM_CLS.askCmd}>
          {data.ask.command}
        </code>
      ) : null}
    </div>
  );
}

function WellFinished({ data, elapsedSec, labels }: MonitorWellProps) {
  const { added, removed } = data.outcome ?? {};
  const hasDiff = typeof added === "number" || typeof removed === "number";
  return (
    <>
      <span className={AM_CLS.wellBoxOk}>
        <Check size={13} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
        {labels.finishedIn(formatMonitorDuration(elapsedSec))}
      </span>
      {hasDiff ? (
        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-medium tabular-nums">
          {typeof added === "number" ? <span className="text-success">+{added}</span> : null}
          {typeof removed === "number" ? (
            <span className="text-destructive">-{removed}</span>
          ) : null}
        </span>
      ) : null}
    </>
  );
}

function WellRunning({ activeStep, elapsedSec, labels }: MonitorWellProps) {
  return (
    <>
      <span className={AM_CLS.wellBoxInfo}>
        <StepKindGlyph kind={activeStep?.kind} icon={activeStep?.icon} size={13} />
      </span>
      <span data-slot="am-shimmer" className="min-w-0 flex-1 truncate text-xs font-medium">
        {activeStep?.label ?? labels.stateRunning}
      </span>
      <span className={AM_CLS.monoMuted}>{formatMonitorClock(elapsedSec)}</span>
    </>
  );
}

function WellFailed({ data, activeStep, labels }: MonitorWellProps) {
  const err =
    data.outcome?.error ?? activeStep?.detail ?? activeStep?.label ?? labels.failedFallback;
  return (
    <>
      <span className={AM_CLS.wellBoxErr}>
        <XCircle size={13} strokeWidth={2} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1 truncate text-xs font-medium text-destructive">{err}</span>
    </>
  );
}

function WellPassive({ data, activeStep, elapsedSec, labels }: MonitorWellProps) {
  const paused = data.state === "paused";
  const cancelled = data.state === "cancelled";
  const text = paused
    ? `${labels.pausedPrefix} · ${activeStep?.label ?? labels.statePaused}`
    : cancelled
      ? labels.cancelledAfter(formatMonitorDuration(elapsedSec))
      : labels.idleHint;
  return (
    <>
      {paused ? (
        <Pause size={13} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : null}
      {cancelled ? (
        <Square size={12} className="shrink-0 text-muted-foreground" aria-hidden="true" />
      ) : null}
      <span
        className={
          paused
            ? "min-w-0 flex-1 truncate text-xs text-foreground"
            : "min-w-0 flex-1 truncate text-xs text-muted-foreground"
        }
      >
        {text}
      </span>
      {paused ? <span className={AM_CLS.monoMuted}>{formatMonitorClock(elapsedSec)}</span> : null}
    </>
  );
}

function MonitorWell(props: MonitorWellProps) {
  const { state } = props.data;
  const passive = state === "paused" || state === "cancelled" || state === "idle";
  return (
    <div data-slot="am-well" data-state={state} className={amWellClass(state)}>
      {state === "running" ? <WellRunning {...props} /> : null}
      {state === "waiting" ? <WellWaiting {...props} /> : null}
      {state === "finished" ? <WellFinished {...props} /> : null}
      {state === "failed" ? <WellFailed {...props} /> : null}
      {passive ? <WellPassive {...props} /> : null}
    </div>
  );
}

const FOOTER_ICONS = { pause: Pause, play: Play, retry: RotateCcw } as const;

function MonitorFooter({ data, done, total, labels, actions }: MonitorFooterProps) {
  const buttons = buildFooterButtons(data, labels, actions);
  return (
    <footer
      data-slot="am-footer"
      className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/70 pt-2"
    >
      <div className="flex items-center gap-1.5">
        {buttons.map((btn) => {
          const Icon = btn.icon ? FOOTER_ICONS[btn.icon] : null;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={btn.onClick}
              className={btn.primary ? AM_CLS.primaryBtn : AM_CLS.ghostBtn}
            >
              {Icon ? <Icon size={11} aria-hidden="true" /> : null}
              <span>{btn.label}</span>
              {btn.kbd ? (
                <span className={AM_CLS.kbd} aria-hidden="true">
                  {btn.kbd}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <span data-slot="am-step-counter" className={AM_CLS.monoMuted}>
          {done}/{total}
        </span>
        {actions.onOpenLogs ? (
          <button type="button" onClick={actions.onOpenLogs} className={AM_CLS.linkBtn}>
            <span>{labels.logs}</span>
            <ArrowUpRight size={11} aria-hidden="true" />
          </button>
        ) : null}
      </div>
    </footer>
  );
}
function MonitorTimeStrip(p: MonitorTimeStripProps) {
  return (
    <fieldset
      data-slot="am-time-strip"
      aria-label={p.strip.ariaLabel}
      className="m-0 mt-2.5 flex h-[6px] w-full min-w-0 items-center gap-[3px] overflow-hidden rounded-full border-0 bg-muted/60 p-0"
    >
      {p.strip.segments.map((seg) => {
        const dimmed = p.hoveredStepId !== null && p.hoveredStepId !== seg.step.id;
        const selected = p.selectedStepId === seg.step.id;
        const slot =
          seg.step.state === "running"
            ? "am-seg-running"
            : seg.step.state === "failed"
              ? "am-seg-failed"
              : "am-seg";
        return (
          <button
            key={seg.step.id}
            type="button"
            data-slot={slot}
            aria-label={`${seg.step.label} ${formatMonitorDuration(seg.duration)}`}
            aria-pressed={selected}
            style={{ flexGrow: Math.max(1, seg.duration), flexBasis: 0 }}
            onMouseEnter={() => p.onHoverStep(seg.step.id)}
            onMouseLeave={() => p.onHoverStep(null)}
            onFocus={() => p.onHoverStep(seg.step.id)}
            onBlur={() => p.onHoverStep(null)}
            onClick={() => p.onToggleStep(seg.step.id)}
            className={amSegmentClass(seg.step.state, dimmed, selected)}
          />
        );
      })}
      {p.runState === "waiting" ? (
        <span
          data-slot="am-seg-waiting"
          aria-hidden="true"
          className="h-full w-[12px] shrink-0 rounded-[3px] bg-warning"
        />
      ) : null}
    </fieldset>
  );
}

interface StepStateIconProps {
  step: AgentRunStep;
}

function StepStateIcon({ step }: StepStateIconProps) {
  if (step.state === "done") {
    return (
      <Check size={12} strokeWidth={2.2} className="shrink-0 text-success" aria-hidden="true" />
    );
  }
  if (step.state === "failed") {
    return (
      <XCircle size={12} strokeWidth={2} className="shrink-0 text-destructive" aria-hidden="true" />
    );
  }
  if (step.state === "running") {
    return (
      <span className="inline-flex shrink-0 items-center text-info">
        <StepKindGlyph kind={step.kind} icon={step.icon} size={12} />
      </span>
    );
  }
  return <Circle size={10} className="shrink-0 text-muted-foreground/60" aria-hidden="true" />;
}

function MonitorStepsList(p: MonitorStepsListProps) {
  if (p.steps.length === 0) return null;
  const scrollable = p.steps.length > AM_VISIBLE_STEPS_LIMIT;
  return (
    <div className="relative mt-2">
      <div
        data-slot="am-steps-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 超过 3 行时允许键盘聚焦滚动步骤列表
        tabIndex={scrollable ? 0 : undefined}
        className={scrollable ? AM_CLS.stepsScroll : "space-y-0.5"}
      >
        {p.steps.map((step) => {
          const selected = p.selectedStepId === step.id;
          const dimmed = p.hoveredStepId !== null && p.hoveredStepId !== step.id;
          const dur = step.state === "running" ? (step.took ?? 0) + p.liveTick : (step.took ?? 0);
          return (
            <button
              key={step.id}
              type="button"
              data-slot="am-step-row"
              data-state={step.state}
              aria-expanded={selected}
              onMouseEnter={() => p.onHoverStep(step.id)}
              onMouseLeave={() => p.onHoverStep(null)}
              onFocus={() => p.onHoverStep(step.id)}
              onBlur={() => p.onHoverStep(null)}
              onClick={() => p.onToggleStep(step.id)}
              className={amStepRowClass(dimmed, selected)}
            >
              <StepStateIcon step={step} />
              <span className="min-w-0 flex-1 truncate">{step.label}</span>
              {step.state !== "queued" ? (
                <span className={AM_CLS.monoMuted}>{formatMonitorDuration(dur)}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {scrollable ? <div aria-hidden="true" className={AM_CLS.scrollFade} /> : null}
    </div>
  );
}

interface StepFactsGridProps {
  items: readonly { label: string; value: string; mono?: boolean }[];
}

function StepFactsGrid({ items }: StepFactsGridProps) {
  return (
    <dl
      data-slot="am-step-facts"
      className="mt-2 grid grid-cols-4 gap-1.5 rounded-[7px] bg-card/85 px-2 py-1.5"
    >
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[10px] text-muted-foreground">{item.label}</dt>
          <dd
            className={
              item.mono
                ? "mt-0.5 font-mono text-[11px] font-medium tabular-nums"
                : "mt-0.5 truncate text-[11px] font-medium"
            }
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface StepDetailOutputProps {
  heading: string;
  output: string;
}

function StepDetailOutput({ heading, output }: StepDetailOutputProps) {
  return (
    <div className="mt-2">
      <div className="text-[10px] font-medium text-muted-foreground">{heading}</div>
      <pre
        data-slot="am-step-output"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 命令输出滚动框支持键盘聚焦浏览
        tabIndex={0}
        className={AM_CLS.outputBox}
      >
        <code>{output}</code>
      </pre>
    </div>
  );
}

function MonitorStepDetail({ step, segment, liveTick, labels, onClose }: MonitorStepDetailProps) {
  const startSec = segment ? segment.startSec : (step.since ?? 0);
  const durationSec = segment ? segment.duration : resolveStepDuration(step, liveTick);
  const facts = [
    { label: labels.colStart, value: formatMonitorClock(startSec), mono: true },
    { label: labels.colDuration, value: formatMonitorDuration(durationSec), mono: true },
    { label: labels.colShare, value: segment ? `${segment.share}%` : "—", mono: true },
    { label: labels.colState, value: resolveStepStateLabel(step.state, labels) },
  ];
  return (
    <section data-slot="am-step-detail" aria-label={step.label} className={AM_CLS.detailBox}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-foreground">{step.label}</div>
          {step.tool ? (
            <code className="mt-0.5 inline-block rounded bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {step.tool}
            </code>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className={AM_CLS.iconBtn}
        >
          <X size={12} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <StepFactsGrid items={facts} />
      {step.detail ? <p className="mt-2 leading-4 text-muted-foreground">{step.detail}</p> : null}
      {step.output ? (
        <StepDetailOutput heading={labels.outputHeading} output={step.output} />
      ) : null}
    </section>
  );
}

function MonitorStepsSection(p: MonitorStepsSectionProps) {
  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);
  const selectedStep = p.data.steps.find((step) => step.id === p.selectedStepId);
  const selectedSeg = p.strip.segments.find((seg) => seg.step.id === p.selectedStepId);
  const onToggle = (id: string) => p.onSelectStep(p.selectedStepId === id ? null : id);
  return (
    <>
      <MonitorTimeStrip
        strip={p.strip}
        runState={p.data.state}
        hoveredStepId={hoveredStepId}
        selectedStepId={p.selectedStepId}
        onHoverStep={setHoveredStepId}
        onToggleStep={onToggle}
      />
      <MonitorStepsList
        steps={p.data.steps}
        liveTick={p.liveTick}
        hoveredStepId={hoveredStepId}
        selectedStepId={p.selectedStepId}
        onHoverStep={setHoveredStepId}
        onToggleStep={onToggle}
      />
      {selectedStep ? (
        <MonitorStepDetail
          step={selectedStep}
          segment={selectedSeg}
          liveTick={p.liveTick}
          labels={p.labels}
          onClose={() => p.onSelectStep(null)}
        />
      ) : null}
    </>
  );
}
interface ToolStackBubbleProps {
  step: AgentRunStep;
  liveTick: number;
}

function ToolStackBubble({ step, liveTick }: ToolStackBubbleProps) {
  const dur = step.state === "running" ? (step.took ?? 0) + liveTick : (step.took ?? 0);
  return (
    <span
      data-slot="am-stack-tooltip"
      className="pointer-events-none absolute bottom-full left-1/2 z-(--ui-z-tooltip) mb-2 -translate-x-1/2 rounded-[8px] border border-border bg-popover px-2 py-1 text-[11px] whitespace-nowrap text-popover-foreground shadow-sm"
    >
      <span className="font-medium">{step.label}</span>
      {step.tool ? (
        <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">{step.tool}</span>
      ) : null}
      <span className="ml-1.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {formatMonitorDuration(dur)}
      </span>
    </span>
  );
}

interface FoldedToolStackProps {
  steps: readonly AgentRunStep[];
  liveTick: number;
  hoveredId: string | null;
  onHoverChange: (id: string | null) => void;
}

function FoldedToolStack({ steps, liveTick, hoveredId, onHoverChange }: FoldedToolStackProps) {
  const visible = steps.slice(-AM_FOLDED_STACK_LIMIT);
  if (visible.length === 0) return null;

  return (
    <span data-slot="am-tool-stack" className="flex shrink-0 items-center -space-x-1.5">
      {visible.map((step, idx) => {
        const active = hoveredId === step.id;
        return (
          <span
            key={step.id}
            data-slot="am-stack-item"
            style={{ zIndex: active ? visible.length + 2 : idx + 1 }}
            onMouseEnter={() => onHoverChange(step.id)}
            onMouseLeave={() => onHoverChange(null)}
            className={active ? AM_CLS.stackItemActive : AM_CLS.stackItem}
          >
            <StepKindGlyph kind={step.kind} icon={step.icon} size={11} />
            {active ? <ToolStackBubble step={step} liveTick={liveTick} /> : null}
          </span>
        );
      })}
    </span>
  );
}

interface FoldedLeadButtonProps {
  agent: MonitorAgentInfo;
  ariaText: string;
  expandBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

function FoldedLeadButton({ agent, ariaText, expandBtnRef, onExpand }: FoldedLeadButtonProps) {
  return (
    <button
      ref={expandBtnRef}
      type="button"
      aria-expanded={false}
      aria-label={ariaText}
      onClick={(event) => {
        event.stopPropagation();
        onExpand();
      }}
      className={AM_CLS.foldedLeadBtn}
    >
      <MonitorAvatar agent={agent} compact />
      <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
        {agent.name}
      </span>
    </button>
  );
}

interface FoldedStatusTailProps {
  state: MonitorRunState;
  durationText: string;
}

function FoldedStatusTail({ state, durationText }: FoldedStatusTailProps) {
  const isLive = state === "running" || state === "waiting";
  return (
    <span className="flex shrink-0 items-center gap-1.5 pl-1 font-mono text-[11px] text-muted-foreground tabular-nums">
      <span
        data-slot={isLive ? "am-dot-pulse" : "am-dot"}
        className={amStateDotClass(state)}
        aria-hidden="true"
      />
      <span>{durationText}</span>
      <Maximize2 size={11} strokeWidth={1.9} aria-hidden="true" />
    </span>
  );
}

interface MonitorFoldedBarProps {
  data: AgentMonitorData;
  executedSteps: readonly AgentRunStep[];
  elapsedSec: number;
  liveTick: number;
  surface: AgentMonitorSurface;
  labels: AgentMonitorLabels;
  idPrefix: string;
  reducedMotion: boolean;
  expandBtnRef: RefObject<HTMLButtonElement | null>;
  onExpand: () => void;
}

function MonitorFoldedBar({
  data,
  executedSteps,
  elapsedSec,
  liveTick,
  surface,
  labels,
  idPrefix,
  reducedMotion,
  expandBtnRef,
  onExpand,
}: MonitorFoldedBarProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const durationText = formatMonitorDuration(elapsedSec);
  const ariaText = labels.foldedAria(
    data.agent.name,
    resolveMonitorStateLabel(data.state, labels),
    durationText,
  );

  return (
    <motion.div
      data-slot="am-folded"
      layoutId={reducedMotion ? undefined : `${idPrefix}-shell`}
      transition={reducedMotion ? { duration: 0 } : AM_SPRING}
      onClick={onExpand}
      className={amFoldedClass(surface)}
    >
      <FoldedLeadButton
        agent={data.agent}
        ariaText={ariaText}
        expandBtnRef={expandBtnRef}
        onExpand={onExpand}
      />
      <FoldedToolStack
        steps={executedSteps}
        liveTick={liveTick}
        hoveredId={hoveredId}
        onHoverChange={setHoveredId}
      />
      <FoldedStatusTail state={data.state} durationText={durationText} />
    </motion.div>
  );
}
function useControlledValue<T>(
  controlled: T | undefined,
  defaultVal: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [internal, setInternal] = useState<T>(defaultVal);
  const isControlled = controlled !== undefined;
  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return { value: isControlled ? controlled : internal, setValue };
}

function useLiveClock(active: boolean, resetKey: string): number {
  const [tick, setTick] = useState({ key: resetKey, count: 0 });
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setTick((p) =>
        p.key === resetKey ? { key: resetKey, count: p.count + 1 } : { key: resetKey, count: 1 },
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, resetKey]);
  return tick.key === resetKey ? tick.count : 0;
}

function useFoldFocusSync(
  folded: boolean,
  collapseBtnRef: RefObject<HTMLButtonElement | null>,
  expandBtnRef: RefObject<HTMLButtonElement | null>,
) {
  const prevFoldedRef = useRef(folded);
  useEffect(() => {
    if (prevFoldedRef.current && !folded) collapseBtnRef.current?.focus();
    if (!prevFoldedRef.current && folded) expandBtnRef.current?.focus();
    prevFoldedRef.current = folded;
  }, [folded, collapseBtnRef, expandBtnRef]);
}

function useMonitorController<TSource>(props: AgentMonitorProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AgentMonitorData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentMonitorLabels>(
    () => ({ ...DEFAULT_AGENT_MONITOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const fold = useControlledValue(props.folded, Boolean(props.defaultFolded), props.onFoldedChange);
  const sel = useControlledValue(
    props.selectedStepId,
    props.defaultSelectedStepId ?? null,
    props.onSelectStep,
  );
  const resetKey = resolved
    ? `${resolved.agent.name}:${resolved.state}:${resolved.elapsed ?? 0}`
    : "none";
  const liveTick = useLiveClock(
    Boolean(resolved && resolved.state === "running" && resolved.live !== false),
    resetKey,
  );
  const collapseBtnRef = useRef<HTMLButtonElement | null>(null);
  const expandBtnRef = useRef<HTMLButtonElement | null>(null);
  useFoldFocusSync(fold.value, collapseBtnRef, expandBtnRef);

  return {
    idPrefix,
    reducedMotion,
    resolved,
    status,
    labels,
    liveTick,
    collapseBtnRef,
    expandBtnRef,
    folded: fold.value,
    setFolded: fold.setValue,
    selectedStepId: sel.value,
    setSelectedStepId: sel.setValue,
  };
}

interface MonitorExpandedCardProps {
  data: AgentMonitorData;
  surface: AgentMonitorSurface;
  ctrl: ReturnType<typeof useMonitorController>;
  actions: MonitorActionCallbacks;
}

interface MonitorExpandedBodyProps {
  data: AgentMonitorData;
  ctrl: ReturnType<typeof useMonitorController>;
  actions: MonitorActionCallbacks;
}

function MonitorExpandedBody({ data, ctrl, actions }: MonitorExpandedBodyProps) {
  const progress = useMemo(
    () => computeMonitorProgress(data, ctrl.liveTick),
    [data, ctrl.liveTick],
  );
  const strip = useMemo(
    () => buildTimeSegments(data.steps, data.state, ctrl.liveTick, ctrl.labels),
    [data.steps, data.state, ctrl.liveTick, ctrl.labels],
  );
  return (
    <>
      <MonitorHeader
        agent={data.agent}
        state={data.state}
        cost={progress.liveCost}
        labels={ctrl.labels}
        collapseBtnRef={ctrl.collapseBtnRef}
        onFold={() => ctrl.setFolded(true)}
      />
      <MonitorWell
        data={data}
        activeStep={progress.activeStep}
        elapsedSec={progress.elapsedSec}
        labels={ctrl.labels}
      />
      <MonitorStepsSection
        data={data}
        strip={strip}
        liveTick={ctrl.liveTick}
        labels={ctrl.labels}
        selectedStepId={ctrl.selectedStepId}
        onSelectStep={ctrl.setSelectedStepId}
      />
      <MonitorFooter
        data={data}
        done={progress.done}
        total={progress.total}
        labels={ctrl.labels}
        actions={actions}
      />
    </>
  );
}

function MonitorContent({ data, surface, ctrl, actions }: MonitorExpandedCardProps) {
  const progress = useMemo(
    () => computeMonitorProgress(data, ctrl.liveTick),
    [data, ctrl.liveTick],
  );
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) =>
    handleMonitorKeyEvent(e, {
      hasSelectedStep: data.steps.some((step) => step.id === ctrl.selectedStepId),
      isWaiting: data.state === "waiting",
      onCloseStep: () => ctrl.setSelectedStepId(null),
      onAllow: actions.onAllow,
      onDecline: actions.onDecline,
    });
  return (
    <LayoutGroup id={ctrl.idPrefix}>
      {ctrl.folded ? (
        <MonitorFoldedBar
          data={data}
          executedSteps={progress.executedSteps}
          elapsedSec={progress.elapsedSec}
          liveTick={ctrl.liveTick}
          surface={surface}
          labels={ctrl.labels}
          idPrefix={ctrl.idPrefix}
          reducedMotion={ctrl.reducedMotion}
          expandBtnRef={ctrl.expandBtnRef}
          onExpand={() => ctrl.setFolded(false)}
        />
      ) : (
        <motion.section
          data-slot="am-card"
          aria-label={data.agent.name}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 等待审批态允许聚焦卡片并以 Enter/Esc 响应确认
          tabIndex={data.state === "waiting" ? 0 : undefined}
          layoutId={ctrl.reducedMotion ? undefined : `${ctrl.idPrefix}-shell`}
          transition={ctrl.reducedMotion ? { duration: 0 } : AM_SPRING}
          onKeyDown={onKeyDown}
          className={amCardClass(surface)}
        >
          <MonitorExpandedBody data={data} ctrl={ctrl} actions={actions} />
        </motion.section>
      )}
    </LayoutGroup>
  );
}

export function AgentMonitor<TSource = AgentMonitorData>(props: AgentMonitorProps<TSource>) {
  const surface = props.surface ?? "clean";
  const ctrl = useMonitorController(props);
  const actions: MonitorActionCallbacks = {
    onPause: props.onPause,
    onResume: props.onResume,
    onCancel: props.onCancel,
    onAllow: props.onAllow,
    onDecline: props.onDecline,
    onRestart: props.onRestart ?? props.onRetry,
    onOpenLogs: props.onOpenLogs,
  };
  return (
    <div
      data-slot="agent-monitor"
      data-surface={surface}
      data-status={ctrl.status}
      data-folded={ctrl.folded ? "true" : "false"}
      aria-busy={ctrl.status === "loading" || undefined}
      className={amRootClass(props.className)}
      {...omitAgentMonitorProps(props as AgentMonitorProps<unknown>)}
    >
      <style>{AGENT_MONITOR_CSS}</style>
      <DataState
        status={ctrl.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={ctrl.labels}
        skeletonRows={3}
        className={amStateWrapClass(surface)}
      >
        {ctrl.resolved ? (
          <MonitorContent data={ctrl.resolved} surface={surface} ctrl={ctrl} actions={actions} />
        ) : null}
      </DataState>
    </div>
  );
}
