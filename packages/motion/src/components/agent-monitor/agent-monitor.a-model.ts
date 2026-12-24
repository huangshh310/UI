import type { ComponentProps } from "react";
import type {
  AgentMonitorData,
  AgentMonitorLabels,
  AgentMonitorProps,
  AgentRunStep,
  CardShortcutContext,
  FooterButtonSpec,
  MonitorActionCallbacks,
  MonitorProgressSummary,
  MonitorRunState,
  MonitorTimeStripModel,
} from "./agent-monitor.types.js";

export const AM_VISIBLE_STEPS_LIMIT = 3;
export const AM_FOLDED_STACK_LIMIT = 5;

export const DEFAULT_AGENT_MONITOR_LABELS: AgentMonitorLabels = {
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

export const formatMonitorCost = (cost?: number): string => {
  if (typeof cost !== "number" || !Number.isFinite(cost) || cost <= 0) return "$0.000";
  if (cost < 0.001) return "<$0.001";
  return cost < 1 ? `$${cost.toFixed(3)}` : `$${cost.toFixed(2)}`;
};

export const formatMonitorClock = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs < 10 ? `0${secs}` : String(secs)}`;
};

export const formatMonitorDuration = (seconds: number): string => {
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

export const resolveMonitorStateLabel = (state: MonitorRunState, labels: AgentMonitorLabels) =>
  String(labels[RUN_STATE_LABEL_KEY[state]]);

export const resolveStepStateLabel = (
  state: AgentRunStep["state"],
  labels: AgentMonitorLabels,
): string => {
  if (state === "running") return labels.stepRunning;
  if (state === "done") return labels.stepDone;
  if (state === "failed") return labels.stepFailed;
  return labels.stepQueued;
};

export const resolveStepDuration = (step: AgentRunStep, liveTick: number): number => {
  const base = typeof step.took === "number" && Number.isFinite(step.took) ? step.took : 0;
  return step.state === "running" ? Math.max(1, base + liveTick) : Math.max(1, base);
};

export const buildTimeSegments = (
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

export const computeMonitorProgress = (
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

export const buildFooterButtons = (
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

export const handleMonitorKeyEvent = (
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

export const omitAgentMonitorProps = (
  props: AgentMonitorProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onPause"> => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onPause">;
};
