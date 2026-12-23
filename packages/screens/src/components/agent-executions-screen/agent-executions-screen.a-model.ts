/**
 * AgentExecutionsScreen 纯函数时间轴比例计算、筛选检索、耗时格式化与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentExecutionRun,
  AgentExecutionsScreenBaseProps,
  AgentExecutionsScreenData,
  AgentExecutionsScreenLabels,
  AgentExecutionStage,
  AgentExecutionStageKind,
  AgentExecutionStatus,
  AgentExecutionStatusFilter,
} from "./agent-executions-screen.types.js";

export const EXECUTION_STATUS_FILTERS: readonly AgentExecutionStatusFilter[] = [
  "all",
  "running",
  "awaiting_approval",
  "succeeded",
  "failed",
  "queued",
];

export const DEFAULT_AGENT_EXECUTIONS_SCREEN_LABELS: AgentExecutionsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  toolbarRegionLabel: "运行状态筛选与搜索栏",
  waterfallRegionLabel: "多智能体共享时间轴瀑布流运行列表",
  drawerRegionLabel: "运行记录执行上下文抽屉",
  searchPlaceholder: "搜索运行标题、智能体、工作流或阶段……",
  searchAriaLabel: "搜索智能体运行记录",
  clearSearchLabel: "清空搜索词",
  statusAll: "全部",
  statusRunning: "运行中",
  statusSucceeded: "已完成",
  statusAwaitingApproval: "待审批",
  statusFailed: "失败",
  statusQueued: "排队中",
  runsSummary: (visible, total) => `${visible} / ${total} 次运行`,
  pendingApprovalsSummary: (count) => `${count} 项待审批`,
  approvalRequiredTag: "待审批",
  approvedTag: "已批准",
  retriedTag: "已重新触发",
  followingTag: "已关注",
  approveRunAction: "批准",
  retryRunAction: "重试",
  followRunAction: "追踪关注",
  unfollowRunAction: "取消关注",
  closeDrawerLabel: "关闭执行上下文抽屉",
  timelineHeaderRun: "智能体与运行任务",
  timelineHeaderTrack: "共享时间轴瀑布流",
  timelineHeaderDuration: "耗时",
  drawerTitle: "执行上下文",
  contextHeading: "上下文摘要",
  stagesHeading: "子阶段时间分布",
  approvalHeading: "待审批动作",
  inputHeading: "输入快照",
  outputHeading: "输出快照",
  errorHeading: "异常诊断",
  startedAtHeading: "开始时刻",
  durationHeading: "总耗时",
  tokensHeading: "Token 消耗",
  costHeading: "预估费用",
  noMatchingRunsHint: "当前筛选或搜索条件下暂无匹配的运行记录。",
  stageKindPlan: "规划",
  stageKindModel: "推理",
  stageKindTool: "工具",
  stageKindApproval: "审批",
  stageKindVerify: "校验",
};

export const formatExecutionNumber = (
  value: number,
  formatter?: (num: number) => string,
): string => (formatter ? formatter(value) : new Intl.NumberFormat().format(value));

export const formatExecutionDuration = (
  ms: number,
  formatter?: (num: number) => string,
): string => {
  if (ms < 1000) return `${formatExecutionNumber(Math.round(ms), formatter)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) {
    const rounded = Number(seconds.toFixed(1));
    return `${formatter ? formatter(rounded) : rounded}s`;
  }
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `${mins}m ${rem}s`;
};

export const formatExecutionCost = (costUsd?: number): string =>
  costUsd === undefined ? "—" : `$${costUsd.toFixed(4)}`;

export const isAgentExecutionsScreenEmpty = (data?: AgentExecutionsScreenData): boolean => {
  if (!data) return true;
  return data.runs.length === 0;
};

export const getExecutionStatusLabel = (
  status: AgentExecutionStatusFilter,
  labels: AgentExecutionsScreenLabels,
): string => {
  const map: Record<AgentExecutionStatusFilter, string> = {
    all: labels.statusAll,
    running: labels.statusRunning,
    succeeded: labels.statusSucceeded,
    awaiting_approval: labels.statusAwaitingApproval,
    failed: labels.statusFailed,
    queued: labels.statusQueued,
  };
  return map[status];
};

export const getExecutionStageKindLabel = (
  kind: AgentExecutionStageKind,
  labels: AgentExecutionsScreenLabels,
): string => {
  const map: Record<AgentExecutionStageKind, string> = {
    plan: labels.stageKindPlan,
    model: labels.stageKindModel,
    tool: labels.stageKindTool,
    approval: labels.stageKindApproval,
    verify: labels.stageKindVerify,
  };
  return map[kind];
};

export const resolveEffectiveExecutionStatus = (
  run: AgentExecutionRun,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
): AgentExecutionStatus => {
  if (retriedIds.includes(run.id)) return "running";
  if (approvedIds.includes(run.id) && run.status === "awaiting_approval") return "running";
  return run.status;
};

export const computeTimelineSpanMs = (
  runs: readonly AgentExecutionRun[],
  explicitTotalMs?: number,
): number => {
  if (explicitTotalMs && explicitTotalMs > 0) return explicitTotalMs;
  let maxEnd = 1000;
  for (const run of runs) {
    maxEnd = Math.max(maxEnd, run.startOffsetMs + run.durationMs);
  }
  return maxEnd;
};

export const computeTimelineTicks = (totalMs: number): readonly { pct: number; ms: number }[] => [
  { pct: 0, ms: 0 },
  { pct: 25, ms: Math.round(totalMs * 0.25) },
  { pct: 50, ms: Math.round(totalMs * 0.5) },
  { pct: 75, ms: Math.round(totalMs * 0.75) },
  { pct: 100, ms: totalMs },
];

export const computeRunBarPercent = (
  run: AgentExecutionRun,
  totalMs: number,
): { leftPct: number; widthPct: number } => {
  const safeTotal = Math.max(1, totalMs);
  const leftPct = Math.min(94, Math.max(0, (run.startOffsetMs / safeTotal) * 100));
  const rawWidth = (run.durationMs / safeTotal) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(6, rawWidth));
  return { leftPct, widthPct };
};

export const computeStageSegmentPercent = (
  stage: AgentExecutionStage,
  runDurationMs: number,
): { leftPct: number; widthPct: number } => {
  const safeDuration = Math.max(1, runDurationMs);
  const leftPct = Math.min(96, Math.max(0, (stage.offsetMs / safeDuration) * 100));
  const rawWidth = (stage.durationMs / safeDuration) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(4, rawWidth));
  return { leftPct, widthPct };
};

const matchesExecutionQuery = (run: AgentExecutionRun, normalizedQuery: string): boolean => {
  if (!normalizedQuery) return true;
  const haystack = [
    run.id,
    run.title,
    run.agentName,
    run.agentRole ?? "",
    run.workflowName ?? "",
    ...run.stages.map((s) => s.label),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalizedQuery);
};

export const filterExecutionRuns = (
  runs: readonly AgentExecutionRun[],
  statusFilter: AgentExecutionStatusFilter,
  query: string,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
): readonly AgentExecutionRun[] => {
  const normalized = query.trim().toLowerCase();
  return runs.filter((run) => {
    const status = resolveEffectiveExecutionStatus(run, approvedIds, retriedIds);
    if (statusFilter !== "all" && status !== statusFilter) return false;
    return matchesExecutionQuery(run, normalized);
  });
};

export const countExecutionStatuses = (
  runs: readonly AgentExecutionRun[],
  query: string,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
): Record<AgentExecutionStatusFilter, number> => {
  const counts: Record<AgentExecutionStatusFilter, number> = {
    all: 0,
    running: 0,
    succeeded: 0,
    awaiting_approval: 0,
    failed: 0,
    queued: 0,
  };
  const normalized = query.trim().toLowerCase();
  for (const run of runs) {
    if (!matchesExecutionQuery(run, normalized)) continue;
    const status = resolveEffectiveExecutionStatus(run, approvedIds, retriedIds);
    counts.all += 1;
    counts[status] += 1;
  }
  return counts;
};

export const collectInitialFollowedIds = (runs: readonly AgentExecutionRun[]): readonly string[] =>
  runs.filter((run) => run.followed).map((run) => run.id);

export const useExecutionsControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentExecutionsScreenProps = (
  props: AgentExecutionsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    statusFilter: _sf,
    defaultStatusFilter: _dsf,
    onStatusFilterChange: _osfc,
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchChange: _osc,
    selectedRunId: _sri,
    defaultSelectedRunId: _dsri,
    onSelectRun: _osr,
    followedRunIds: _fri,
    defaultFollowedRunIds: _dfri,
    onApproveRun: _oar,
    onRetryRun: _orr,
    onFollowRun: _ofr,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
