// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentExecutionsScreen：多智能体共享时间轴瀑布流运行台。
 */

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  CheckCircle2,
  Clock,
  Layers,
  Loader2,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentExecutionsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentExecutionsFilterPillVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60",
        true: "bg-primary text-primary-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentExecutionsStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        succeeded: "bg-success/12 text-success",
        awaiting_approval: "bg-warning/15 text-warning",
        failed: "bg-destructive/12 text-destructive",
        queued: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentExecutionsRowVariants = cva(
  "box-border grid w-full cursor-pointer appearance-none grid-cols-[minmax(188px,244px)_minmax(170px,1fr)_80px_96px] items-center gap-3 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-signal/[0.04] ring-1 ring-inset ring-signal/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentExecutionsBarShellVariants = cva(
  "box-border absolute top-1.5 bottom-1.5 flex items-center overflow-hidden rounded-md transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      status: {
        running: "bg-info/12 shadow-[0_0_0_0.5px_var(--ui-info)]",
        succeeded: "bg-success/12 shadow-[0_0_0_0.5px_var(--ui-success)]",
        awaiting_approval: "bg-warning/15 shadow-[0_0_0_0.5px_var(--ui-warning)]",
        failed: "bg-destructive/12 shadow-[0_0_0_0.5px_var(--ui-destructive)]",
        queued: "bg-secondary/80 shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
      selected: {
        false: "",
        true: "ring-1 ring-signal",
      },
    },
    defaultVariants: { status: "running", selected: false },
  },
);

export const agentExecutionsStageSegmentVariants = cva(
  "box-border absolute top-1 bottom-1 rounded-[3px]",
  {
    variants: {
      kind: {
        plan: "bg-secondary shadow-[0_0_0_0.5px_var(--ui-border)]",
        model: "bg-primary",
        tool: "bg-info/80",
        approval: "bg-warning",
        verify: "bg-success",
      },
      failed: {
        false: "",
        true: "bg-destructive",
      },
    },
    defaultVariants: { kind: "model", failed: false },
  },
);

export const executionsPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const executionsSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const executionsFollowedButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-info/12 px-2.5 text-[11.5px] font-medium text-info shadow-[0_0_0_0.5px_var(--ui-info)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-info/18 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const executionsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 智能体运行状态 */
export type AgentExecutionStatus =
  "running" | "succeeded" | "awaiting_approval" | "failed" | "queued";

/** 顶部状态筛选枚举 */
export type AgentExecutionStatusFilter = "all" | AgentExecutionStatus;

/** 运行条内部的子阶段类别 */
export type AgentExecutionStageKind = "plan" | "model" | "tool" | "approval" | "verify";

/** 单条运行内的子阶段区间 */
export interface AgentExecutionStage {
  id: string;
  label: string;
  kind: AgentExecutionStageKind;
  /** 相对于当前运行起点的偏移毫秒数 */
  offsetMs: number;
  /** 本子阶段持续毫秒数 */
  durationMs: number;
  status: AgentExecutionStatus;
}

/** 待人工审批的高风险动作载荷 */
export interface AgentExecutionApproval {
  id: string;
  title: string;
  summary: string;
  riskLevel?: "low" | "medium" | "high";
  commandPreview?: string;
}

/** 共享时间轴上的单条智能体运行记录 */
export interface AgentExecutionRun {
  id: string;
  title: string;
  agentName: string;
  agentRole?: string;
  workflowName?: string;
  status: AgentExecutionStatus;
  startedAtLabel: string;
  /** 相对于共享时间轴零点的起始偏移（毫秒） */
  startOffsetMs: number;
  /** 总耗时（毫秒） */
  durationMs: number;
  tokensUsed?: number;
  costUsd?: number;
  stages: readonly AgentExecutionStage[];
  pendingApproval?: AgentExecutionApproval;
  contextSummary?: string;
  inputSnapshot?: string;
  outputSnapshot?: string;
  errorMessage?: string;
  followed?: boolean;
}

/** AgentExecutionsScreen 数据模型 */
export interface AgentExecutionsScreenData {
  title: string;
  subtitle?: string;
  timeWindowLabel?: string;
  totalTimelineMs?: number;
  runs: readonly AgentExecutionRun[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentExecutionsScreenLabels extends DataStateLabels {
  toolbarRegionLabel: string;
  waterfallRegionLabel: string;
  drawerRegionLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearchLabel: string;
  statusAll: string;
  statusRunning: string;
  statusSucceeded: string;
  statusAwaitingApproval: string;
  statusFailed: string;
  statusQueued: string;
  runsSummary: (visible: string, total: string) => string;
  pendingApprovalsSummary: (count: string) => string;
  approvalRequiredTag: string;
  approvedTag: string;
  retriedTag: string;
  followingTag: string;
  approveRunAction: string;
  retryRunAction: string;
  followRunAction: string;
  unfollowRunAction: string;
  closeDrawerLabel: string;
  timelineHeaderRun: string;
  timelineHeaderTrack: string;
  timelineHeaderDuration: string;
  drawerTitle: string;
  contextHeading: string;
  stagesHeading: string;
  approvalHeading: string;
  inputHeading: string;
  outputHeading: string;
  errorHeading: string;
  startedAtHeading: string;
  durationHeading: string;
  tokensHeading: string;
  costHeading: string;
  noMatchingRunsHint: string;
  stageKindPlan: string;
  stageKindModel: string;
  stageKindTool: string;
  stageKindApproval: string;
  stageKindVerify: string;
}

export interface AgentExecutionsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控状态筛选 */
  statusFilter?: AgentExecutionStatusFilter;
  /** 非受控初始状态筛选 */
  defaultStatusFilter?: AgentExecutionStatusFilter;
  /** 状态筛选变更回调 */
  onStatusFilterChange?: (status: AgentExecutionStatusFilter) => void;
  /** 受控搜索关键词 */
  searchQuery?: string;
  /** 非受控初始搜索关键词 */
  defaultSearchQuery?: string;
  /** 搜索关键词变更回调 */
  onSearchChange?: (query: string) => void;
  /** 受控当前选中的运行 ID */
  selectedRunId?: string;
  /** 非受控初始选中的运行 ID */
  defaultSelectedRunId?: string;
  /** 点击选中运行条时触发 */
  onSelectRun?: (run: AgentExecutionRun) => void;
  /** 受控已追踪关注的运行 ID 列表 */
  followedRunIds?: readonly string[];
  /** 非受控初始已追踪关注的运行 ID 列表 */
  defaultFollowedRunIds?: readonly string[];
  /** 在右侧详情抽屉执行「批准」时触发 */
  onApproveRun?: (run: AgentExecutionRun) => void;
  /** 在右侧详情抽屉执行「重试」时触发 */
  onRetryRun?: (run: AgentExecutionRun) => void;
  /** 在右侧详情抽屉切换「追踪关注」时触发 */
  onFollowRun?: (run: AgentExecutionRun, following: boolean) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentExecutionsScreenLabels>;
}

export type AgentExecutionsScreenProps<TSource = AgentExecutionsScreenData> =
  AgentExecutionsScreenBaseProps & DataSourceProps<AgentExecutionsScreenData, TSource>;
const EXECUTION_STATUS_FILTERS: readonly AgentExecutionStatusFilter[] = [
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

const formatExecutionNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatExecutionDuration = (ms: number, formatter?: (num: number) => string): string => {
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

const formatExecutionCost = (costUsd?: number): string =>
  costUsd === undefined ? "—" : `$${costUsd.toFixed(4)}`;

const isAgentExecutionsScreenEmpty = (data?: AgentExecutionsScreenData): boolean => {
  if (!data) return true;
  return data.runs.length === 0;
};

const getExecutionStatusLabel = (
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

const getExecutionStageKindLabel = (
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

const resolveEffectiveExecutionStatus = (
  run: AgentExecutionRun,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
): AgentExecutionStatus => {
  if (retriedIds.includes(run.id)) return "running";
  if (approvedIds.includes(run.id) && run.status === "awaiting_approval") return "running";
  return run.status;
};

const computeTimelineSpanMs = (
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

const computeTimelineTicks = (totalMs: number): readonly { pct: number; ms: number }[] => [
  { pct: 0, ms: 0 },
  { pct: 25, ms: Math.round(totalMs * 0.25) },
  { pct: 50, ms: Math.round(totalMs * 0.5) },
  { pct: 75, ms: Math.round(totalMs * 0.75) },
  { pct: 100, ms: totalMs },
];

const computeRunBarPercent = (
  run: AgentExecutionRun,
  totalMs: number,
): { leftPct: number; widthPct: number } => {
  const safeTotal = Math.max(1, totalMs);
  const leftPct = Math.min(94, Math.max(0, (run.startOffsetMs / safeTotal) * 100));
  const rawWidth = (run.durationMs / safeTotal) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(6, rawWidth));
  return { leftPct, widthPct };
};

const computeStageSegmentPercent = (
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

const filterExecutionRuns = (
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

const countExecutionStatuses = (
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

const collectInitialFollowedIds = (runs: readonly AgentExecutionRun[]): readonly string[] =>
  runs.filter((run) => run.followed).map((run) => run.id);

const useExecutionsControlledState = <T,>(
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

const stripAgentExecutionsScreenProps = (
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
interface ExecutionsToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  timeWindowLabel?: string;
  visibleCount: number;
  totalCount: number;
  pendingApprovalCount: number;
  statusFilter: AgentExecutionStatusFilter;
  statusCounts: Readonly<Record<AgentExecutionStatusFilter, number>>;
  searchQuery: string;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (next: AgentExecutionStatusFilter) => void;
  onSearchChange: (query: string) => void;
}

const ExecutionsHeaderSummary = (
  props: Pick<
    ExecutionsToolbarProps,
    | "title"
    | "subtitle"
    | "timeWindowLabel"
    | "visibleCount"
    | "totalCount"
    | "pendingApprovalCount"
    | "labels"
    | "formatValue"
  >,
) => (
  <div className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Activity className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{props.title}</h2>
      </div>
      {props.timeWindowLabel && (
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
          {props.timeWindowLabel}
        </span>
      )}
      {props.subtitle && (
        <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[860px]:inline">
          {props.subtitle}
        </p>
      )}
    </div>
    <div className="flex shrink-0 flex-wrap items-center gap-1.5">
      {props.pendingApprovalCount > 0 && (
        <span className="inline-flex h-6 items-center gap-1 rounded-[5px] bg-warning/15 px-2 text-[11px] font-medium text-warning">
          <ShieldAlert className="size-3" aria-hidden="true" />
          {props.labels.pendingApprovalsSummary(
            formatExecutionNumber(props.pendingApprovalCount, props.formatValue),
          )}
        </span>
      )}
      <span className="inline-flex h-6 items-center rounded-[5px] bg-secondary/75 px-2 font-mono text-[11px] font-medium text-foreground tabular-nums">
        {props.labels.runsSummary(
          formatExecutionNumber(props.visibleCount, props.formatValue),
          formatExecutionNumber(props.totalCount, props.formatValue),
        )}
      </span>
    </div>
  </div>
);

const ExecutionsStatusPills = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: Pick<
  ExecutionsToolbarProps,
  "statusFilter" | "statusCounts" | "labels" | "formatValue" | "onStatusFilterChange"
>) => (
  <div className="flex flex-wrap items-center gap-1.5">
    {EXECUTION_STATUS_FILTERS.map((status) => {
      const active = statusFilter === status;
      return (
        <button
          key={status}
          type="button"
          aria-pressed={active}
          onClick={() => onStatusFilterChange(status)}
          className={agentExecutionsFilterPillVariants({ active })}
        >
          <span>{getExecutionStatusLabel(status, labels)}</span>
          <span className="font-mono text-[10px] tabular-nums">
            {formatExecutionNumber(statusCounts[status], formatValue)}
          </span>
        </button>
      );
    })}
  </div>
);

const ExecutionsSearchInput = ({
  searchQuery,
  labels,
  onSearchChange,
}: Pick<ExecutionsToolbarProps, "searchQuery" | "labels" | "onSearchChange">) => {
  const searchId = useId();
  return (
    <div className="relative flex min-w-[210px] items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={searchId}
        type="search"
        aria-label={labels.searchAriaLabel}
        value={searchQuery}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className="box-border h-7 w-full rounded-md border-0 bg-card pr-7 pl-8 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]"
      />
      {searchQuery && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onSearchChange("")}
          className="absolute right-1 inline-flex size-5 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

const ExecutionsToolbar = (props: ExecutionsToolbarProps) => (
  <header data-slot="agent-executions-header" className="flex shrink-0 flex-col bg-card">
    <ExecutionsHeaderSummary
      title={props.title}
      subtitle={props.subtitle}
      timeWindowLabel={props.timeWindowLabel}
      visibleCount={props.visibleCount}
      totalCount={props.totalCount}
      pendingApprovalCount={props.pendingApprovalCount}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <section
      aria-label={props.regionLabel}
      className="box-border flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <ExecutionsStatusPills
        statusFilter={props.statusFilter}
        statusCounts={props.statusCounts}
        labels={props.labels}
        formatValue={props.formatValue}
        onStatusFilterChange={props.onStatusFilterChange}
      />
      <ExecutionsSearchInput
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </section>
  </header>
);
interface ExecutionsWaterfallPaneProps {
  regionLabel: string;
  runs: readonly AgentExecutionRun[];
  totalTimelineMs: number;
  selectedRunId: string;
  approvedIds: readonly string[];
  retriedIds: readonly string[];
  followedIds: readonly string[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectRun: (run: AgentExecutionRun) => void;
}

const ExecutionStatusIcon = ({ status }: { status: AgentExecutionStatus }) => {
  if (status === "running") {
    return (
      <Loader2
        className="size-3.5 shrink-0 animate-spin text-info motion-reduce:animate-none"
        aria-hidden="true"
      />
    );
  }
  if (status === "succeeded") {
    return <CheckCircle2 className="size-3.5 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "awaiting_approval") {
    return <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <AlertTriangle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

const WaterfallAxisHeader = ({
  ticks,
  labels,
  formatValue,
}: {
  ticks: readonly { pct: number; ms: number }[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="sticky top-0 z-10 grid min-w-[560px] grid-cols-[minmax(188px,244px)_minmax(170px,1fr)_80px_96px] items-center gap-3 border-b border-border/60 bg-card px-4 py-2 text-[11px] font-medium text-muted-foreground">
    <span>{labels.timelineHeaderRun}</span>
    <div className="relative flex items-center justify-between">
      <span className="sr-only">{labels.timelineHeaderTrack}</span>
      {ticks.map((tick) => (
        <span key={tick.pct} className="font-mono text-[10px] font-medium tabular-nums">
          {formatExecutionDuration(tick.ms, formatValue)}
        </span>
      ))}
    </div>
    <span className="text-right">{labels.timelineHeaderDuration}</span>
    <span className="text-right">
      {labels.tokensHeading} / {labels.costHeading}
    </span>
  </div>
);

const WaterfallRowIdentity = ({
  run,
  effectiveStatus,
  needsApproval,
  isFollowed,
  labels,
}: {
  run: AgentExecutionRun;
  effectiveStatus: AgentExecutionStatus;
  needsApproval: boolean;
  isFollowed: boolean;
  labels: AgentExecutionsScreenLabels;
}) => (
  <span className="flex min-w-0 flex-col gap-1">
    <span className="flex min-w-0 items-center gap-1.5">
      <ExecutionStatusIcon status={effectiveStatus} />
      <span className="truncate text-xs font-medium text-foreground">{run.title}</span>
    </span>
    <span className="flex flex-wrap items-center gap-1 text-[10.5px] text-muted-foreground">
      <span className={agentExecutionsStatusBadgeVariants({ status: effectiveStatus })}>
        {getExecutionStatusLabel(effectiveStatus, labels)}
      </span>
      <span className="truncate rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-medium text-muted-foreground">
        {run.agentName}
      </span>
      {run.workflowName && (
        <span className="truncate rounded-[5px] bg-secondary/60 px-1.5 py-0.5 text-muted-foreground">
          {run.workflowName}
        </span>
      )}
      {needsApproval && (
        <span className="rounded-[5px] bg-warning/15 px-1.5 py-0.5 text-[10px] font-medium text-warning">
          {labels.approvalRequiredTag}
        </span>
      )}
      {isFollowed && (
        <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          <BellRing className="size-2.5" aria-hidden="true" />
          {labels.followingTag}
        </span>
      )}
    </span>
  </span>
);

const WaterfallRunTrack = ({
  run,
  totalTimelineMs,
  ticks,
  effectiveStatus,
  selected,
  formatValue,
}: {
  run: AgentExecutionRun;
  totalTimelineMs: number;
  ticks: readonly { pct: number; ms: number }[];
  effectiveStatus: AgentExecutionStatus;
  selected: boolean;
  formatValue?: (value: number) => string;
}) => {
  const bar = computeRunBarPercent(run, totalTimelineMs);
  return (
    <span className="relative block h-8 w-full rounded-md bg-secondary/40">
      {ticks.map((tick) => (
        <span
          key={tick.pct}
          aria-hidden="true"
          style={{ left: `${tick.pct}%` }}
          className="pointer-events-none absolute top-0 bottom-0 w-px bg-border/50"
        />
      ))}
      <span
        data-slot="agent-executions-bar"
        style={{ left: `${bar.leftPct}%`, width: `${bar.widthPct}%` }}
        className={agentExecutionsBarShellVariants({ status: effectiveStatus, selected })}
      >
        {run.stages.map((stage) => {
          const seg = computeStageSegmentPercent(stage, run.durationMs);
          return (
            <span
              key={stage.id}
              title={`${stage.label} (${formatExecutionDuration(stage.durationMs, formatValue)})`}
              style={{ left: `${seg.leftPct}%`, width: `${seg.widthPct}%` }}
              className={agentExecutionsStageSegmentVariants({
                kind: stage.kind,
                failed: stage.status === "failed",
              })}
            />
          );
        })}
      </span>
    </span>
  );
};

const WaterfallRunMetrics = ({
  run,
  formatValue,
}: {
  run: AgentExecutionRun;
  formatValue?: (value: number) => string;
}) => (
  <>
    <span className="flex flex-col items-end font-mono tabular-nums">
      <span className="text-xs font-medium text-foreground">
        {formatExecutionDuration(run.durationMs, formatValue)}
      </span>
      <span className="text-[10px] text-muted-foreground">{run.startedAtLabel}</span>
    </span>
    <span className="flex flex-col items-end font-mono tabular-nums">
      <span className="text-[11px] font-medium text-foreground">
        {run.tokensUsed !== undefined ? formatExecutionNumber(run.tokensUsed, formatValue) : "—"}
      </span>
      <span className="text-[10px] text-muted-foreground">{formatExecutionCost(run.costUsd)}</span>
    </span>
  </>
);

interface WaterfallRunRowProps {
  run: AgentExecutionRun;
  totalTimelineMs: number;
  ticks: readonly { pct: number; ms: number }[];
  selected: boolean;
  effectiveStatus: AgentExecutionStatus;
  isFollowed: boolean;
  needsApproval: boolean;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}

const WaterfallRunRow = (props: WaterfallRunRowProps) => (
  <button
    type="button"
    aria-label={`${props.run.title} · ${props.run.agentName}`}
    aria-pressed={props.selected}
    data-slot="agent-executions-row"
    data-run-id={props.run.id}
    onClick={props.onSelect}
    className={agentExecutionsRowVariants({ selected: props.selected })}
  >
    <WaterfallRowIdentity
      run={props.run}
      effectiveStatus={props.effectiveStatus}
      needsApproval={props.needsApproval}
      isFollowed={props.isFollowed}
      labels={props.labels}
    />
    <WaterfallRunTrack
      run={props.run}
      totalTimelineMs={props.totalTimelineMs}
      ticks={props.ticks}
      effectiveStatus={props.effectiveStatus}
      selected={props.selected}
      formatValue={props.formatValue}
    />
    <WaterfallRunMetrics run={props.run} formatValue={props.formatValue} />
  </button>
);

const ExecutionsWaterfallPane = (props: ExecutionsWaterfallPaneProps) => {
  const ticks = computeTimelineTicks(props.totalTimelineMs);
  return (
    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.regionLabel}
      data-slot="agent-executions-waterfall"
      className={executionsScrollAreaClass}
    >
      <WaterfallAxisHeader ticks={ticks} labels={props.labels} formatValue={props.formatValue} />
      {props.runs.length === 0 ? (
        <div className="flex min-h-[220px] items-center justify-center p-6 text-xs text-muted-foreground">
          {props.labels.noMatchingRunsHint}
        </div>
      ) : (
        <div className="flex min-w-[560px] flex-col bg-card">
          {props.runs.map((run) => {
            const effectiveStatus = resolveEffectiveExecutionStatus(
              run,
              props.approvedIds,
              props.retriedIds,
            );
            const needsApproval =
              Boolean(run.pendingApproval) &&
              effectiveStatus === "awaiting_approval" &&
              !props.approvedIds.includes(run.id);
            return (
              <WaterfallRunRow
                key={run.id}
                run={run}
                totalTimelineMs={props.totalTimelineMs}
                ticks={ticks}
                selected={run.id === props.selectedRunId}
                effectiveStatus={effectiveStatus}
                isFollowed={props.followedIds.includes(run.id)}
                needsApproval={needsApproval}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelect={() => props.onSelectRun(run)}
              />
            );
          })}
        </div>
      )}
    </section>
  );
};
const DrawerMetricsGrid = ({
  run,
  labels,
  formatValue,
}: {
  run: AgentExecutionRun;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <dl className="m-0 grid grid-cols-2 gap-2">
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.startedAtHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {run.startedAtLabel}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.durationHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-semibold text-foreground tabular-nums">
        {formatExecutionDuration(run.durationMs, formatValue)}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.tokensHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {run.tokensUsed !== undefined ? formatExecutionNumber(run.tokensUsed, formatValue) : "—"}
      </dd>
    </div>
    <div className="rounded-xl bg-card px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <dt className="text-[10.5px] text-muted-foreground">{labels.costHeading}</dt>
      <dd className="m-0 mt-0.5 font-mono text-xs font-medium text-foreground tabular-nums">
        {formatExecutionCost(run.costUsd)}
      </dd>
    </div>
  </dl>
);

const DrawerStagesSection = ({
  stages,
  labels,
  formatValue,
}: {
  stages: readonly AgentExecutionStage[];
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  if (stages.length === 0) return null;
  return (
    <section className="overflow-hidden rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border)]">
      <h3 className="m-0 flex items-center gap-1.5 border-b border-border/50 px-3 py-2 text-[11.5px] font-semibold text-foreground">
        <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
        {labels.stagesHeading}
      </h3>
      <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {stages.map((stage) => (
          <li key={stage.id} className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="shrink-0 rounded-[5px] bg-secondary/80 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {getExecutionStageKindLabel(stage.kind, labels)}
              </span>
              <span className="truncate text-foreground">{stage.label}</span>
            </span>
            <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
              +{formatExecutionDuration(stage.offsetMs, formatValue)} ·{" "}
              {formatExecutionDuration(stage.durationMs, formatValue)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

const DrawerApprovalBlock = ({
  run,
  isApproved,
  labels,
}: {
  run: AgentExecutionRun;
  isApproved: boolean;
  labels: AgentExecutionsScreenLabels;
}) => {
  if (!run.pendingApproval) return null;
  return (
    <section className="rounded-xl bg-warning/10 p-3 shadow-[0_0_0_0.5px_var(--ui-warning)]">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-warning">
        <span>{labels.approvalHeading}</span>
        {isApproved && (
          <span className="inline-flex items-center gap-1 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] text-success">
            <CheckCircle2 className="size-3" aria-hidden="true" />
            {labels.approvedTag}
          </span>
        )}
      </div>
      <p className="mt-1 mb-0 text-xs font-semibold text-foreground">{run.pendingApproval.title}</p>
      <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">
        {run.pendingApproval.summary}
      </p>
      {run.pendingApproval.commandPreview && (
        <pre className="mt-2 mb-0 overflow-x-auto rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {run.pendingApproval.commandPreview}
        </pre>
      )}
    </section>
  );
};

const DrawerSnapshotBlock = ({
  heading,
  content,
  withIcon,
}: {
  heading: string;
  content?: string;
  withIcon?: boolean;
}) => {
  if (!content) return null;
  return (
    <section className="flex flex-col gap-1.5">
      <h3 className="m-0 flex items-center gap-1.5 text-[11.5px] font-semibold text-foreground">
        {withIcon && <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />}
        {heading}
      </h3>
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/45 p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {content}
      </pre>
    </section>
  );
};

const DrawerContextBlocks = ({
  run,
  isApproved,
  labels,
}: {
  run: AgentExecutionRun;
  isApproved: boolean;
  labels: AgentExecutionsScreenLabels;
}) => (
  <>
    <DrawerApprovalBlock run={run} isApproved={isApproved} labels={labels} />
    {run.errorMessage && (
      <section className="rounded-xl bg-destructive/10 p-3 shadow-[0_0_0_0.5px_var(--ui-destructive)]">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
          <AlertTriangle className="size-3.5" aria-hidden="true" />
          <span>{labels.errorHeading}</span>
        </div>
        <p className="mt-1 mb-0 font-mono text-[11px] leading-relaxed text-foreground">
          {run.errorMessage}
        </p>
      </section>
    )}
    {run.contextSummary && (
      <section className="rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <h3 className="m-0 mb-1 text-[11.5px] font-semibold text-foreground">
          {labels.contextHeading}
        </h3>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{run.contextSummary}</p>
      </section>
    )}
    <DrawerSnapshotBlock heading={labels.inputHeading} content={run.inputSnapshot} withIcon />
    <DrawerSnapshotBlock heading={labels.outputHeading} content={run.outputSnapshot} />
  </>
);
interface ExecutionsDetailDrawerProps {
  regionLabel: string;
  run: AgentExecutionRun;
  isApproved: boolean;
  isRetried: boolean;
  isFollowed: boolean;
  labels: AgentExecutionsScreenLabels;
  formatValue?: (value: number) => string;
  onApprove: (run: AgentExecutionRun) => void;
  onRetry: (run: AgentExecutionRun) => void;
  onToggleFollow: (run: AgentExecutionRun, nextFollowing: boolean) => void;
  onClose: () => void;
}

const DrawerHeaderBar = ({
  headingId,
  run,
  effectiveStatus,
  labels,
  onClose,
}: {
  headingId: string;
  run: AgentExecutionRun;
  effectiveStatus: AgentExecutionStatus;
  labels: AgentExecutionsScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {run.id}
        </span>
        <span className={agentExecutionsStatusBadgeVariants({ status: effectiveStatus })}>
          {getExecutionStatusLabel(effectiveStatus, labels)}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-xs font-semibold text-foreground">
        {run.title}
      </h2>
      <p className="mt-0.5 mb-0 text-[11px] text-muted-foreground">
        {run.agentName}
        {run.agentRole ? ` · ${run.agentRole}` : ""}
        {run.workflowName ? ` · ${run.workflowName}` : ""}
      </p>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={executionsSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const DrawerFollowButton = ({
  run,
  isFollowed,
  labels,
  onToggleFollow,
}: Pick<ExecutionsDetailDrawerProps, "run" | "isFollowed" | "labels" | "onToggleFollow">) => (
  <button
    type="button"
    aria-pressed={isFollowed}
    onClick={() => onToggleFollow(run, !isFollowed)}
    className={isFollowed ? executionsFollowedButtonClass : executionsSecondaryButtonClass}
  >
    {isFollowed ? (
      <BellRing className="size-3.5" aria-hidden="true" />
    ) : (
      <Bell className="size-3.5" aria-hidden="true" />
    )}
    {isFollowed ? labels.unfollowRunAction : labels.followRunAction}
  </button>
);

const DrawerActionBar = (
  props: Pick<
    ExecutionsDetailDrawerProps,
    | "run"
    | "isApproved"
    | "isRetried"
    | "isFollowed"
    | "labels"
    | "onApprove"
    | "onRetry"
    | "onToggleFollow"
  > & { canApprove: boolean },
) => (
  <div data-slot="agent-executions-drawer-actions" className="flex flex-wrap items-center gap-2">
    {props.canApprove && (
      <button
        type="button"
        disabled={props.isApproved}
        onClick={() => props.onApprove(props.run)}
        className={executionsPrimaryButtonClass}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        {props.isApproved ? props.labels.approvedTag : props.labels.approveRunAction}
      </button>
    )}
    <button
      type="button"
      onClick={() => props.onRetry(props.run)}
      className={props.canApprove ? executionsSecondaryButtonClass : executionsPrimaryButtonClass}
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      {props.isRetried ? props.labels.retriedTag : props.labels.retryRunAction}
    </button>
    <DrawerFollowButton
      run={props.run}
      isFollowed={props.isFollowed}
      labels={props.labels}
      onToggleFollow={props.onToggleFollow}
    />
  </div>
);

const DrawerScrollBody = (props: Omit<ExecutionsDetailDrawerProps, "regionLabel" | "onClose">) => {
  const canApprove = Boolean(props.run.pendingApproval) || props.run.status === "awaiting_approval";
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={executionsScrollAreaClass}
    >
      <div className="flex flex-col gap-3 p-4">
        <DrawerActionBar
          run={props.run}
          canApprove={canApprove}
          isApproved={props.isApproved}
          isRetried={props.isRetried}
          isFollowed={props.isFollowed}
          labels={props.labels}
          onApprove={props.onApprove}
          onRetry={props.onRetry}
          onToggleFollow={props.onToggleFollow}
        />
        <DrawerMetricsGrid run={props.run} labels={props.labels} formatValue={props.formatValue} />
        <DrawerContextBlocks run={props.run} isApproved={props.isApproved} labels={props.labels} />
        <DrawerStagesSection
          stages={props.run.stages}
          labels={props.labels}
          formatValue={props.formatValue}
        />
      </div>
    </div>
  );
};

const ExecutionsDetailDrawer = (props: ExecutionsDetailDrawerProps) => {
  const headingId = useId();
  const effectiveStatus = resolveEffectiveExecutionStatus(
    props.run,
    props.isApproved ? [props.run.id] : [],
    props.isRetried ? [props.run.id] : [],
  );

  return (
    <aside
      aria-label={props.regionLabel}
      aria-labelledby={headingId}
      data-slot="agent-executions-drawer"
      className="flex min-h-0 flex-col border-t border-border/60 bg-card @[900px]:border-t-0 @[900px]:border-l"
    >
      <DrawerHeaderBar
        headingId={headingId}
        run={props.run}
        effectiveStatus={effectiveStatus}
        labels={props.labels}
        onClose={props.onClose}
      />
      <DrawerScrollBody
        run={props.run}
        isApproved={props.isApproved}
        isRetried={props.isRetried}
        isFollowed={props.isFollowed}
        labels={props.labels}
        formatValue={props.formatValue}
        onApprove={props.onApprove}
        onRetry={props.onRetry}
        onToggleFollow={props.onToggleFollow}
      />
    </aside>
  );
};
const EMPTY_EXECUTIONS_DATA: AgentExecutionsScreenData = { title: "", runs: [] };

const useExecutionsDerived = (
  model: AgentExecutionsScreenData,
  statusFilter: AgentExecutionStatusFilter,
  searchQuery: string,
  selectedRunId: string,
  approvedIds: readonly string[],
  retriedIds: readonly string[],
) => {
  const statusCounts = useMemo(
    () => countExecutionStatuses(model.runs, searchQuery, approvedIds, retriedIds),
    [model.runs, searchQuery, approvedIds, retriedIds],
  );
  const visibleRuns = useMemo(
    () => filterExecutionRuns(model.runs, statusFilter, searchQuery, approvedIds, retriedIds),
    [model.runs, statusFilter, searchQuery, approvedIds, retriedIds],
  );
  const totalTimelineMs = useMemo(
    () => computeTimelineSpanMs(model.runs, model.totalTimelineMs),
    [model.runs, model.totalTimelineMs],
  );
  const selectedRun = model.runs.find((run) => run.id === selectedRunId);
  return { statusCounts, visibleRuns, totalTimelineMs, selectedRun };
};

const useExecutionsControls = <TSource,>(
  props: AgentExecutionsScreenProps<TSource>,
  model: AgentExecutionsScreenData,
) => {
  const [statusFilter, setStatusFilter] = useExecutionsControlledState<AgentExecutionStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useExecutionsControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedRunId, setSelectedRunId] = useExecutionsControlledState<string>(
    props.selectedRunId,
    props.defaultSelectedRunId ?? model.runs[0]?.id ?? "",
  );
  const [followedIds, setFollowedIds] = useExecutionsControlledState<readonly string[]>(
    props.followedRunIds,
    props.defaultFollowedRunIds ?? collectInitialFollowedIds(model.runs),
  );
  const [approvedIds, setApprovedIds] = useState<readonly string[]>([]);
  const [retriedIds, setRetriedIds] = useState<readonly string[]>([]);
  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedRunId,
    setSelectedRunId,
    followedIds,
    setFollowedIds,
    approvedIds,
    setApprovedIds,
    retriedIds,
    setRetriedIds,
  };
};

const useAgentExecutionsState = <TSource,>(props: AgentExecutionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentExecutionsScreenData, TSource>(props);
  const model = adapted ?? EMPTY_EXECUTIONS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_EXECUTIONS_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useExecutionsControls(props, model);
  const derived = useExecutionsDerived(
    model,
    controls.statusFilter,
    controls.searchQuery,
    controls.selectedRunId,
    controls.approvedIds,
    controls.retriedIds,
  );
  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentExecutionsScreenEmpty(adapted)),
    ...controls,
    ...derived,
  };
};

type ExecutionsState = ReturnType<typeof useAgentExecutionsState>;

const toggleRunListId = (
  list: readonly string[],
  id: string,
  active: boolean,
): readonly string[] =>
  active ? (list.includes(id) ? list : [...list, id]) : list.filter((entry) => entry !== id);

interface ExecutionsPaneCallbacks {
  onSelectRun?: (run: AgentExecutionRun) => void;
  onApproveRun?: (run: AgentExecutionRun) => void;
  onRetryRun?: (run: AgentExecutionRun) => void;
  onFollowRun?: (run: AgentExecutionRun, following: boolean) => void;
}

const ExecutionsSelectedDrawer = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & Omit<ExecutionsPaneCallbacks, "onSelectRun">,
) => {
  const { state, uid } = props;
  const run = state.selectedRun;
  if (!run) return null;
  return (
    <ExecutionsDetailDrawer
      regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
      run={run}
      isApproved={state.approvedIds.includes(run.id)}
      isRetried={state.retriedIds.includes(run.id)}
      isFollowed={state.followedIds.includes(run.id)}
      labels={state.labels}
      formatValue={props.formatValue}
      onApprove={(target) => {
        state.setApprovedIds((prev) => toggleRunListId(prev, target.id, true));
        props.onApproveRun?.(target);
      }}
      onRetry={(target) => {
        state.setRetriedIds((prev) => toggleRunListId(prev, target.id, true));
        props.onRetryRun?.(target);
      }}
      onToggleFollow={(target, next) => {
        state.setFollowedIds(toggleRunListId(state.followedIds, target.id, next));
        props.onFollowRun?.(target, next);
      }}
      onClose={() => state.setSelectedRunId("")}
    />
  );
};

const ExecutionsSplitPane = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & ExecutionsPaneCallbacks,
) => {
  const { state, uid } = props;
  const splitClass = state.selectedRun ? "@[900px]:grid-cols-[minmax(0,1fr)_360px]" : "";
  return (
    <div className={cn("grid min-h-0 flex-1 grid-cols-1", splitClass)}>
      <ExecutionsWaterfallPane
        regionLabel={`${state.labels.waterfallRegionLabel} (${uid})`}
        runs={state.visibleRuns}
        totalTimelineMs={state.totalTimelineMs}
        selectedRunId={state.selectedRunId}
        approvedIds={state.approvedIds}
        retriedIds={state.retriedIds}
        followedIds={state.followedIds}
        labels={state.labels}
        formatValue={props.formatValue}
        onSelectRun={(run) => {
          state.setSelectedRunId(run.id);
          props.onSelectRun?.(run);
        }}
      />
      <ExecutionsSelectedDrawer
        uid={uid}
        state={state}
        formatValue={props.formatValue}
        onApproveRun={props.onApproveRun}
        onRetryRun={props.onRetryRun}
        onFollowRun={props.onFollowRun}
      />
    </div>
  );
};

const ExecutionsWorkspace = (
  props: {
    uid: string;
    state: ExecutionsState;
    formatValue?: (value: number) => string;
  } & ExecutionsPaneCallbacks,
) => (
  <>
    <ExecutionsToolbar
      regionLabel={`${props.state.labels.toolbarRegionLabel} (${props.uid})`}
      title={props.state.model.title}
      subtitle={props.state.model.subtitle}
      timeWindowLabel={props.state.model.timeWindowLabel}
      visibleCount={props.state.visibleRuns.length}
      totalCount={props.state.model.runs.length}
      pendingApprovalCount={props.state.statusCounts.awaiting_approval}
      statusFilter={props.state.statusFilter}
      statusCounts={props.state.statusCounts}
      searchQuery={props.state.searchQuery}
      labels={props.state.labels}
      formatValue={props.formatValue}
      onStatusFilterChange={props.state.setStatusFilter}
      onSearchChange={props.state.setSearchQuery}
    />
    <ExecutionsSplitPane {...props} />
  </>
);

const wrapExecutionsShell = <TSource,>(
  props: AgentExecutionsScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentExecutionsScreen = <TSource = AgentExecutionsScreenData,>(
  props: AgentExecutionsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentExecutionsState(props);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentExecutionsScreenProps(props)}
      data-slot="agent-executions-screen"
      className={cn(
        agentExecutionsRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <ExecutionsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectRun={props.onSelectRun}
          onApproveRun={props.onApproveRun}
          onRetryRun={props.onRetryRun}
          onFollowRun={props.onFollowRun}
        />
      </DataState>
    </div>
  );

  return wrapExecutionsShell(props, content);
};
