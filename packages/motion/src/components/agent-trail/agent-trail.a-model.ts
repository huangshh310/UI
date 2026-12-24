import type { ComponentProps } from "react";
import type {
  AgentTrailData,
  AgentTrailLabels,
  AgentTrailProps,
  AgentTrailStep,
  AgentTrailSubstep,
  TrailBranchMetrics,
  TrailSubstepWindow,
} from "./agent-trail.types.js";

export const AT_SUBSTEP_FOLD_THRESHOLD = 6;
export const AT_SUBSTEP_WINDOW_SIZE = 5;
export const AT_CURVE_HEIGHT = 14;
export const AT_SUBSTEP_ROW_HEIGHT = 24;

export const DEFAULT_AGENT_TRAIL_LABELS: AgentTrailLabels = {
  loading: "加载执行轨迹中",
  empty: "暂无执行轨迹步骤",
  error: "执行轨迹加载失败",
  retry: "重试",
  trailAria: "智能体执行轨迹",
  runningVerb: "执行中",
  gatePending: "需审批",
  gateWaiting: "待你确认",
  approve: "批准",
  decline: "拒绝",
  declined: "已拒绝",
  failed: "执行失败",
  collapseSubsteps: "收起部分",
  earlierSubsteps: (count) => `+${count} 条更早`,
  moreSubsteps: (count) => `+${count} 条更多`,
  approvalAria: (title) => `${title} 审批确认`,
};

export const formatTrailSeconds = (seconds: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(seconds) ? seconds : 0));
  if (safe < 60) return `${safe}s`;
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
};

export const formatTrailMs = (ms?: number, custom?: string): string | null => {
  if (custom && custom.trim().length > 0) return custom;
  if (typeof ms !== "number" || !Number.isFinite(ms) || ms < 0) return null;
  if (ms > 0 && ms < 1000) return `${Math.round(ms)}ms`;
  return formatTrailSeconds(ms / 1000);
};

export const formatTrailLiveClock = (baseMs: number | undefined, liveTick: number): string => {
  const baseSec =
    typeof baseMs === "number" && Number.isFinite(baseMs)
      ? Math.max(0, Math.floor(baseMs / 1000))
      : 0;
  return formatTrailSeconds(baseSec + liveTick);
};

export const countCompletedSteps = (steps: readonly AgentTrailStep[]): number =>
  steps.filter((step) => step.state === "done").length;

export const hasRunningLiveStep = (data: AgentTrailData | undefined): boolean =>
  Boolean(data && data.live !== false && data.steps.some((step) => step.state === "running"));

export const buildTrailClockKey = (data: AgentTrailData | undefined): string => {
  if (!data) return "none";
  const running = data.steps.find((step) => step.state === "running");
  return running ? `${running.id}:${running.ms ?? 0}` : "idle";
};

const findSubstepAnchor = (substeps: readonly AgentTrailSubstep[]): number => {
  const runningIdx = substeps.findIndex((item) => item.state === "running");
  if (runningIdx >= 0) return runningIdx;
  for (let i = substeps.length - 1; i >= 0; i -= 1) {
    const state = substeps[i]?.state;
    if (state === "done" || state === "failed") return i;
  }
  return 0;
};

export const computeSubstepWindow = (
  substeps: readonly AgentTrailSubstep[],
  showAll: boolean,
): TrailSubstepWindow => {
  if (substeps.length <= AT_SUBSTEP_FOLD_THRESHOLD) {
    return { visible: substeps, hiddenBefore: 0, hiddenAfter: 0, canFold: false };
  }
  if (showAll) {
    return { visible: substeps, hiddenBefore: 0, hiddenAfter: 0, canFold: true };
  }
  const anchor = findSubstepAnchor(substeps);
  const maxStart = substeps.length - AT_SUBSTEP_WINDOW_SIZE;
  const start = Math.max(0, Math.min(maxStart, anchor - 2));
  const end = start + AT_SUBSTEP_WINDOW_SIZE;
  return {
    visible: substeps.slice(start, end),
    hiddenBefore: start,
    hiddenAfter: substeps.length - end,
    canFold: false,
  };
};

export const computeBranchMetrics = (
  win: TrailSubstepWindow,
  isLast: boolean,
): TrailBranchMetrics => {
  const beforeRow = win.hiddenBefore > 0 ? 1 : 0;
  const afterRow = win.hiddenAfter > 0 || win.canFold ? 1 : 0;
  const rowCount = beforeRow + win.visible.length + afterRow;
  const rowsHeight = rowCount * AT_SUBSTEP_ROW_HEIGHT;
  const spineEnd = isLast
    ? AT_CURVE_HEIGHT + Math.max(0, rowCount - 1) * AT_SUBSTEP_ROW_HEIGHT + 12
    : AT_CURVE_HEIGHT + rowsHeight;
  const totalHeight = isLast ? AT_CURVE_HEIGHT + rowsHeight : AT_CURVE_HEIGHT * 2 + rowsHeight;
  const runningIdx = win.visible.findIndex((item) => item.state === "running");
  const activeRowIdx = runningIdx >= 0 ? beforeRow + runningIdx : -1;
  const activeY = AT_CURVE_HEIGHT + activeRowIdx * AT_SUBSTEP_ROW_HEIGHT + 12;
  return { rowCount, spineEnd, totalHeight, activeRowIdx, activeY };
};

export const isStepExpanded = (
  step: AgentTrailStep,
  controlled: readonly string[] | undefined,
  overrides: Record<string, boolean>,
): boolean => {
  if (!step.substeps || step.substeps.length === 0) return false;
  if (controlled !== undefined) return controlled.includes(step.id);
  if (Object.hasOwn(overrides, step.id)) return overrides[step.id] === true;
  return step.state === "running";
};

export const buildExpandedList = (
  steps: readonly AgentTrailStep[],
  controlled: readonly string[] | undefined,
  overrides: Record<string, boolean>,
): string[] =>
  steps.filter((step) => isStepExpanded(step, controlled, overrides)).map((step) => step.id);

export const createInitialOverrides = (
  defaultExpanded: readonly string[] | undefined,
): Record<string, boolean> => {
  const next: Record<string, boolean> = Object.create(null) as Record<string, boolean>;
  if (!defaultExpanded) return next;
  for (const id of defaultExpanded) next[id] = true;
  return next;
};

const OMIT_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,expanded,defaultExpanded,onExpandedChange,onApprove,onDecline,labels,className".split(
    ",",
  ),
);

export const omitAgentTrailProps = (
  props: AgentTrailProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "title"> => {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "title">;
};
