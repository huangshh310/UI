// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentInboxBoardScreen：后台智能体任务三列看板页。
 * 固定三列「需要你处理」「运行中」「已完成」，支持搜索与智能体筛选，
 * 点击任意任务卡片在右侧展开详情审阅面板并执行批准、重试与打开产物操作。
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
  Bot,
  Check,
  Clock,
  ExternalLink,
  FileCode2,
  Inbox,
  RotateCcw,
  RotateCw,
  Search,
  ShieldAlert,
  Terminal,
  X,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentInboxBoardRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[760px] min-h-[620px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentInboxColumnDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
  variants: {
    column: {
      needs_you: "bg-warning",
      running: "bg-signal",
      done: "bg-success",
    },
  },
  defaultVariants: { column: "needs_you" },
});

export const agentInboxColumnBadgeVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none tabular-nums",
  {
    variants: {
      column: {
        needs_you: "bg-warning/14 text-warning",
        running: "bg-info/12 text-info",
        done: "bg-success/12 text-success",
      },
    },
    defaultVariants: { column: "needs_you" },
  },
);

export const agentInboxRiskBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      risk: {
        low: "bg-success/12 text-success",
        medium: "bg-warning/14 text-warning",
        high: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { risk: "low" },
  },
);

export const agentInboxLogLevelVariants = cva(
  "inline-flex shrink-0 items-center rounded-[5px] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase leading-none",
  {
    variants: {
      level: {
        info: "bg-secondary text-muted-foreground",
        warn: "bg-warning/14 text-warning",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { level: "info" },
  },
);

export const agentInboxTaskCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-lg border-0 bg-card p-3 text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "shadow-[0_0_0_0.5px_var(--ui-border)] hover:shadow-xs",
        true: "shadow-[0_0_0_0.5px_var(--ui-border)] ring-1 ring-signal",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentInboxFilterChipVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-full border-0 px-2.5 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
        true: "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentInboxInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentInboxSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentInboxIconButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const agentInboxScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 看板固定三列键名 */
export type AgentInboxColumnKey = "needs_you" | "running" | "done";

/** 任务风险等级 */
export type AgentInboxRiskLevel = "low" | "medium" | "high";

/** 任务执行日志级别 */
export type AgentInboxLogLevel = "info" | "warn" | "error";

/** 单条任务执行日志 */
export interface AgentInboxBoardTaskLog {
  id: string;
  timestamp: string;
  level: AgentInboxLogLevel;
  message: string;
}

/** 任务产出物元信息 */
export interface AgentInboxBoardTaskArtifact {
  name: string;
  kind: string;
  sizeLabel?: string;
  href?: string;
}

/** 后台智能体任务条目 */
export interface AgentInboxBoardTask {
  id: string;
  code?: string;
  title: string;
  column: AgentInboxColumnKey;
  agentId: string;
  agentName: string;
  model?: string;
  riskLevel: AgentInboxRiskLevel;
  updatedAt: string;
  durationMs?: number;
  summary: string;
  risks: readonly string[];
  logs: readonly AgentInboxBoardTaskLog[];
  artifact?: AgentInboxBoardTaskArtifact;
  tags?: readonly string[];
  progressPercent?: number;
}

/** 智能体筛选选项 */
export interface AgentInboxAgentOption {
  id: string;
  name: string;
  role?: string;
}

/** AgentInboxBoardScreen 数据模型 */
export interface AgentInboxBoardData {
  title: string;
  subtitle?: string;
  agents?: readonly AgentInboxAgentOption[];
  tasks: readonly AgentInboxBoardTask[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentInboxBoardLabels extends DataStateLabels {
  boardRegionLabel: string;
  drawerRegionLabel: string;
  columnNeedsYou: string;
  columnRunning: string;
  columnDone: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  agentFilterLegend: string;
  agentFilterAll: string;
  resetFilters: string;
  filteredSummary: (matched: string, total: string) => string;
  needsYouSummary: (count: string) => string;
  runningSummary: (count: string) => string;
  doneSummary: (count: string) => string;
  emptyColumnHint: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  durationLabel: (ms: string) => string;
  drawerTitle: string;
  closeDrawerLabel: string;
  summaryHeading: string;
  artifactHeading: string;
  risksHeading: string;
  noRisksHint: string;
  logsHeading: string;
  noLogsHint: string;
  approveTask: string;
  approvedBadge: string;
  retryTask: string;
  retriedBadge: string;
  openTask: string;
  blockedArtifactLink: string;
}

export interface AgentInboxBoardScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控搜索关键词 */
  searchQuery?: string;
  /** 非受控初始搜索关键词 */
  defaultSearchQuery?: string;
  /** 搜索关键词变化时触发 */
  onSearchQueryChange?: (query: string) => void;
  /** 受控智能体筛选 ID（"all" 表示全部） */
  agentFilter?: string;
  /** 非受控初始智能体筛选 ID */
  defaultAgentFilter?: string;
  /** 切换智能体筛选时触发 */
  onAgentFilterChange?: (agentId: string) => void;
  /** 受控当前展开审阅的任务 ID；传 null 收起详情面板 */
  selectedTaskId?: string | null;
  /** 非受控初始展开审阅的任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 选中任务或关闭详情面板时触发 */
  onSelectTask?: (taskId: string | null) => void;
  /** 点击详情面板「批准」按钮时触发 */
  onApproveTask?: (task: AgentInboxBoardTask) => void;
  /** 点击详情面板「重试」按钮时触发 */
  onRetryTask?: (task: AgentInboxBoardTask) => void;
  /** 点击详情面板「打开产物」按钮时触发 */
  onOpenTask?: (task: AgentInboxBoardTask) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentInboxBoardLabels>;
}

export type AgentInboxBoardScreenProps<TSource = AgentInboxBoardData> =
  AgentInboxBoardScreenBaseProps & DataSourceProps<AgentInboxBoardData, TSource>;
const AGENT_INBOX_COLUMNS: readonly AgentInboxColumnKey[] = ["needs_you", "running", "done"];

export const DEFAULT_AGENT_INBOX_BOARD_LABELS: AgentInboxBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  boardRegionLabel: "后台智能体任务三列看板",
  drawerRegionLabel: "任务详情审阅面板",
  columnNeedsYou: "需要你处理",
  columnRunning: "运行中",
  columnDone: "已完成",
  searchLabel: "搜索智能体任务",
  searchPlaceholder: "搜索任务标题、编号或摘要…",
  clearSearchLabel: "清空搜索",
  agentFilterLegend: "按智能体筛选任务",
  agentFilterAll: "全部智能体",
  resetFilters: "重置筛选",
  filteredSummary: (matched, total) => `显示 ${matched} / ${total} 项任务`,
  needsYouSummary: (count) => `${count} 项待处理`,
  runningSummary: (count) => `${count} 项运行中`,
  doneSummary: (count) => `${count} 项已完成`,
  emptyColumnHint: "当前筛选条件下暂无任务",
  riskLow: "低风险",
  riskMedium: "中风险",
  riskHigh: "高风险",
  durationLabel: (ms) => `${ms} ms`,
  drawerTitle: "任务审阅",
  closeDrawerLabel: "关闭任务审阅面板",
  summaryHeading: "产出摘要",
  artifactHeading: "关联产物",
  risksHeading: "风险与核查要点",
  noRisksHint: "自动检查未发现额外风险项",
  logsHeading: "执行日志",
  noLogsHint: "暂无执行日志输出",
  approveTask: "批准",
  approvedBadge: "已批准",
  retryTask: "重试",
  retriedBadge: "已重新排队",
  openTask: "打开产物",
  blockedArtifactLink: "已拦截非安全协议产物链接",
};

interface InboxTaskOverride {
  column?: AgentInboxColumnKey;
  actionState?: "approved" | "retried";
}

const formatInboxNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAgentInboxBoardDataEmpty = (data?: AgentInboxBoardData): boolean => {
  if (!data) return true;
  return data.tasks.length === 0;
};

const getInboxColumnLabel = (
  column: AgentInboxColumnKey,
  labels: AgentInboxBoardLabels,
): string => {
  const map: Record<AgentInboxColumnKey, string> = {
    needs_you: labels.columnNeedsYou,
    running: labels.columnRunning,
    done: labels.columnDone,
  };
  return map[column];
};

const getInboxRiskLabel = (risk: AgentInboxRiskLevel, labels: AgentInboxBoardLabels): string => {
  const map: Record<AgentInboxRiskLevel, string> = {
    low: labels.riskLow,
    medium: labels.riskMedium,
    high: labels.riskHigh,
  };
  return map[risk];
};

const isSafeInboxHref = (href?: string): boolean => {
  if (!href) return false;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const resolveInboxAgentOptions = (data: AgentInboxBoardData): readonly AgentInboxAgentOption[] => {
  const seen = new Map<string, AgentInboxAgentOption>();
  for (const agent of data.agents ?? []) {
    seen.set(agent.id, agent);
  }
  for (const task of data.tasks) {
    if (!seen.has(task.agentId)) {
      seen.set(task.agentId, { id: task.agentId, name: task.agentName });
    }
  }
  return [...seen.values()];
};

const resolveInboxEffectiveTasks = (
  tasks: readonly AgentInboxBoardTask[],
  overrides: Readonly<Record<string, InboxTaskOverride>>,
): readonly AgentInboxBoardTask[] =>
  tasks.map((task) => {
    const override = Object.hasOwn(overrides, task.id) ? overrides[task.id] : undefined;
    if (!override?.column || override.column === task.column) return task;
    return { ...task, column: override.column };
  });

const filterInboxTasks = (
  tasks: readonly AgentInboxBoardTask[],
  query: string,
  agentFilter: string,
): readonly AgentInboxBoardTask[] => {
  const needle = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (agentFilter !== "all" && task.agentId !== agentFilter) return false;
    if (!needle) return true;
    const haystack = [
      task.title,
      task.code ?? "",
      task.agentName,
      task.summary,
      ...(task.tags ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(needle);
  });
};

const countInboxColumns = (
  tasks: readonly AgentInboxBoardTask[],
): Record<AgentInboxColumnKey, number> => {
  const counts: Record<AgentInboxColumnKey, number> = { needs_you: 0, running: 0, done: 0 };
  for (const task of tasks) {
    counts[task.column] += 1;
  }
  return counts;
};

const useInboxControlledState = <T,>(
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

const stripAgentInboxBoardProps = (
  props: AgentInboxBoardScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    searchQuery: _sq,
    defaultSearchQuery: _dsq,
    onSearchQueryChange: _osqc,
    agentFilter: _af,
    defaultAgentFilter: _daf,
    onAgentFilterChange: _oafc,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectTask: _ost,
    onApproveTask: _oat,
    onRetryTask: _ort,
    onOpenTask: _oot,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface InboxHeaderBarProps {
  title: string;
  subtitle?: string;
  counts: Readonly<Record<AgentInboxColumnKey, number>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
}

const InboxHeaderBar = ({ title, subtitle, counts, labels, formatValue }: InboxHeaderBarProps) => (
  <header
    data-slot="agent-inbox-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <Inbox className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {title}
      </h2>
      {subtitle && (
        <>
          <span aria-hidden="true" className="hidden text-xs text-muted-foreground @[640px]:inline">
            /
          </span>
          <p className="m-0 hidden truncate text-xs text-muted-foreground @[640px]:block">
            {subtitle}
          </p>
        </>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentInboxColumnBadgeVariants({ column: "needs_you" })}>
        {labels.needsYouSummary(formatInboxNumber(counts.needs_you, formatValue))}
      </span>
      <span className={agentInboxColumnBadgeVariants({ column: "running" })}>
        {labels.runningSummary(formatInboxNumber(counts.running, formatValue))}
      </span>
      <span className={agentInboxColumnBadgeVariants({ column: "done" })}>
        {labels.doneSummary(formatInboxNumber(counts.done, formatValue))}
      </span>
    </div>
  </header>
);

const InboxSearchInput = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: AgentInboxBoardLabels;
  onQueryChange: (value: string) => void;
}) => (
  <div className="relative flex items-center">
    <Search
      className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
      aria-hidden="true"
    />
    <input
      type="search"
      aria-label={labels.searchLabel}
      placeholder={labels.searchPlaceholder}
      value={query}
      onChange={(event) => onQueryChange(event.target.value)}
      className={`${agentInboxInputClass} w-52 pl-7 pr-7`}
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onQueryChange("")}
        className={`${agentInboxIconButtonClass} absolute right-0.5`}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const InboxAgentFilterChips = ({
  agents,
  agentFilter,
  labels,
  onAgentFilterChange,
}: {
  agents: readonly AgentInboxAgentOption[];
  agentFilter: string;
  labels: AgentInboxBoardLabels;
  onAgentFilterChange: (agentId: string) => void;
}) => (
  <fieldset
    data-slot="agent-inbox-agent-filter"
    className="m-0 flex flex-wrap items-center gap-1 border-0 p-0"
  >
    <legend className="sr-only">{labels.agentFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={agentFilter === "all"}
      onClick={() => onAgentFilterChange("all")}
      className={agentInboxFilterChipVariants({ active: agentFilter === "all" })}
    >
      {labels.agentFilterAll}
    </button>
    {agents.map((agent) => (
      <button
        key={agent.id}
        type="button"
        aria-pressed={agentFilter === agent.id}
        onClick={() => onAgentFilterChange(agent.id)}
        className={agentInboxFilterChipVariants({ active: agentFilter === agent.id })}
      >
        <Bot className="size-3" aria-hidden="true" />
        <span>{agent.name}</span>
      </button>
    ))}
  </fieldset>
);

interface InboxFilterToolbarProps {
  query: string;
  agentFilter: string;
  agents: readonly AgentInboxAgentOption[];
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onQueryChange: (query: string) => void;
  onAgentFilterChange: (agentId: string) => void;
  onResetFilters: () => void;
}

const InboxFilterToolbar = (props: InboxFilterToolbarProps) => (
  <div
    data-slot="agent-inbox-toolbar"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex flex-wrap items-center gap-2">
      <InboxSearchInput
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <InboxAgentFilterChips
        agents={props.agents}
        agentFilter={props.agentFilter}
        labels={props.labels}
        onAgentFilterChange={props.onAgentFilterChange}
      />
    </div>
    <div className="flex items-center gap-2">
      <span className="text-[11.5px] text-muted-foreground tabular-nums">
        {props.labels.filteredSummary(
          formatInboxNumber(props.matchedCount, props.formatValue),
          formatInboxNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.hasActiveFilters && (
        <button
          type="button"
          onClick={props.onResetFilters}
          className={agentInboxSecondaryButtonClass}
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>{props.labels.resetFilters}</span>
        </button>
      )}
    </div>
  </div>
);
const InboxTaskActionBadge = ({
  actionState,
  labels,
}: {
  actionState?: "approved" | "retried";
  labels: AgentInboxBoardLabels;
}) => {
  if (actionState === "approved") {
    return (
      <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-success">
        {labels.approvedBadge}
      </span>
    );
  }
  if (actionState === "retried") {
    return (
      <span className="rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-info">
        {labels.retriedBadge}
      </span>
    );
  }
  return null;
};

const InboxTaskProgressBar = ({ percent }: { percent?: number }) => {
  if (percent === undefined) return null;
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
      <div className="h-full rounded-full bg-signal" style={{ width: `${clamped}%` }} />
    </div>
  );
};

interface InboxTaskCardProps {
  task: AgentInboxBoardTask;
  selected: boolean;
  actionState?: "approved" | "retried";
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelect: (taskId: string) => void;
}

const InboxTaskCardMeta = ({
  task,
  labels,
  formatValue,
}: Pick<InboxTaskCardProps, "task" | "labels" | "formatValue">) => (
  <div className="flex w-full items-center justify-between gap-2 border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
    <span className="inline-flex min-w-0 items-center gap-1 truncate">
      <Bot className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="truncate">{task.agentName}</span>
    </span>
    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
      <Clock className="size-3" aria-hidden="true" />
      {task.durationMs !== undefined
        ? labels.durationLabel(formatInboxNumber(task.durationMs, formatValue))
        : task.updatedAt}
    </span>
  </div>
);

const InboxTaskCard = (props: InboxTaskCardProps) => (
  <button
    type="button"
    aria-pressed={props.selected}
    data-slot="agent-inbox-task-card"
    data-task-id={props.task.id}
    data-column={props.task.column}
    onClick={() => props.onSelect(props.task.id)}
    className={agentInboxTaskCardVariants({ selected: props.selected })}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="truncate font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {props.task.code ?? props.task.id}
      </span>
      <div className="flex shrink-0 items-center gap-1">
        <InboxTaskActionBadge actionState={props.actionState} labels={props.labels} />
        <span className={agentInboxRiskBadgeVariants({ risk: props.task.riskLevel })}>
          {props.task.riskLevel === "high" && (
            <ShieldAlert className="size-2.5" aria-hidden="true" />
          )}
          {getInboxRiskLabel(props.task.riskLevel, props.labels)}
        </span>
      </div>
    </div>
    <span className="text-[12.5px] font-medium leading-snug text-foreground">
      {props.task.title}
    </span>
    <p className="m-0 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {props.task.summary}
    </p>
    {props.task.column === "running" && (
      <InboxTaskProgressBar percent={props.task.progressPercent} />
    )}
    <InboxTaskCardMeta task={props.task} labels={props.labels} formatValue={props.formatValue} />
  </button>
);

interface InboxColumnLaneProps {
  column: AgentInboxColumnKey;
  tasks: readonly AgentInboxBoardTask[];
  selectedTaskId: string | null;
  overrides: Readonly<Record<string, InboxTaskOverride>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (taskId: string) => void;
}

const InboxColumnLane = (props: InboxColumnLaneProps) => (
  <div
    data-slot="agent-inbox-column"
    data-column={props.column}
    className="flex min-w-0 flex-col rounded-xl bg-secondary/45 p-2"
  >
    <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-2">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={agentInboxColumnDotVariants({ column: props.column })}
          aria-hidden="true"
        />
        <h2 className="m-0 truncate text-[11px] font-semibold tracking-[0.04em] text-foreground uppercase">
          {getInboxColumnLabel(props.column, props.labels)}
        </h2>
      </div>
      <span className="rounded-[5px] bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {formatInboxNumber(props.tasks.length, props.formatValue)}
      </span>
    </div>
    <div className="flex flex-1 flex-col gap-2 p-0.5">
      {props.tasks.length === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
          {props.labels.emptyColumnHint}
        </p>
      ) : (
        props.tasks.map((task) => (
          <InboxTaskCard
            key={task.id}
            task={task}
            selected={props.selectedTaskId === task.id}
            actionState={
              Object.hasOwn(props.overrides, task.id)
                ? props.overrides[task.id]?.actionState
                : undefined
            }
            labels={props.labels}
            formatValue={props.formatValue}
            onSelect={props.onSelectTask}
          />
        ))
      )}
    </div>
  </div>
);

interface InboxColumnsBoardProps {
  regionLabel: string;
  tasks: readonly AgentInboxBoardTask[];
  selectedTaskId: string | null;
  overrides: Readonly<Record<string, InboxTaskOverride>>;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (taskId: string) => void;
}

const InboxColumnsBoard = (props: InboxColumnsBoardProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-inbox-board"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentInboxScrollAreaClass} grid grid-cols-1 items-start gap-3 p-4 @[780px]:grid-cols-3`}
    >
      {AGENT_INBOX_COLUMNS.map((column) => (
        <InboxColumnLane
          key={column}
          column={column}
          tasks={props.tasks.filter((task) => task.column === column)}
          selectedTaskId={props.selectedTaskId}
          overrides={props.overrides}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
        />
      ))}
    </div>
  </section>
);
const InboxArtifactCard = ({
  artifact,
  labels,
}: {
  artifact?: AgentInboxBoardTaskArtifact;
  labels: AgentInboxBoardLabels;
}) => {
  if (!artifact) return null;
  const hasHref = Boolean(artifact.href);
  const safeHref = isSafeInboxHref(artifact.href);
  return (
    <div className="border-t border-border/50 pt-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
        <FileCode2 className="size-3.5 text-muted-foreground" aria-hidden="true" />
        <span>{labels.artifactHeading}</span>
      </div>
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-secondary/40 px-2.5 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <div className="min-w-0">
          <p className="m-0 truncate font-mono text-xs font-medium text-foreground">
            {artifact.name}
          </p>
          <p className="m-0 mt-0.5 text-[11px] text-muted-foreground tabular-nums">
            {artifact.kind}
            {artifact.sizeLabel ? ` · ${artifact.sizeLabel}` : ""}
          </p>
        </div>
        {hasHref && safeHref && (
          <a
            href={artifact.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-info underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>{labels.openTask}</span>
            <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        )}
      </div>
      {hasHref && !safeHref && (
        <p className="m-0 mt-1.5 text-[11px] text-warning">{labels.blockedArtifactLink}</p>
      )}
    </div>
  );
};

const InboxRisksSection = ({
  risks,
  labels,
}: {
  risks: readonly string[];
  labels: AgentInboxBoardLabels;
}) => (
  <div className="border-t border-border/50 pt-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <ShieldAlert className="size-3.5 text-warning" aria-hidden="true" />
      <span>{labels.risksHeading}</span>
    </div>
    {risks.length === 0 ? (
      <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{labels.noRisksHint}</p>
    ) : (
      <ul className="mt-2 mb-0 flex list-none flex-col gap-1.5 p-0">
        {risks.map((risk) => (
          <li
            key={risk}
            className="rounded-md bg-secondary/40 px-2.5 py-1.5 text-xs leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
          >
            {risk}
          </li>
        ))}
      </ul>
    )}
  </div>
);

const InboxLogsSection = ({
  logs,
  labels,
}: {
  logs: AgentInboxBoardTask["logs"];
  labels: AgentInboxBoardLabels;
}) => (
  <div className="border-t border-border/50 pt-3">
    <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
      <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>{labels.logsHeading}</span>
    </div>
    {logs.length === 0 ? (
      <p className="mt-1.5 mb-0 text-xs text-muted-foreground">{labels.noLogsHint}</p>
    ) : (
      <ul className="mt-2 mb-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {logs.map((entry) => (
          <li key={entry.id} className="py-2 first:pt-0 last:pb-0 text-[11px]">
            <div className="flex items-center justify-between gap-2">
              <span className={agentInboxLogLevelVariants({ level: entry.level })}>
                {entry.level}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                {entry.timestamp}
              </span>
            </div>
            <p className="mt-1 mb-0 font-mono leading-relaxed text-foreground">{entry.message}</p>
          </li>
        ))}
      </ul>
    )}
  </div>
);

const InboxDrawerHeader = ({
  task,
  labels,
  onClose,
}: {
  task: AgentInboxBoardTask;
  labels: AgentInboxBoardLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
    <div className="flex min-w-0 items-center gap-2">
      <h2 className="m-0 truncate text-xs font-semibold text-foreground">{labels.drawerTitle}</h2>
      <span className={agentInboxColumnBadgeVariants({ column: task.column })}>
        {getInboxColumnLabel(task.column, labels)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={agentInboxIconButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const InboxDrawerIntro = ({
  task,
  labels,
  formatValue,
}: {
  task: AgentInboxBoardTask;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
}) => (
  <>
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          {task.code ?? task.id}
        </span>
        <span className={agentInboxRiskBadgeVariants({ risk: task.riskLevel })}>
          {getInboxRiskLabel(task.riskLevel, labels)}
        </span>
        {task.durationMs !== undefined && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.durationLabel(formatInboxNumber(task.durationMs, formatValue))}
          </span>
        )}
      </div>
      <h3 className="m-0 text-sm font-semibold text-foreground">{task.title}</h3>
      <p className="m-0 text-xs text-muted-foreground">
        {task.agentName}
        {task.model ? ` · ${task.model}` : ""} · {task.updatedAt}
      </p>
    </div>
    <div className="border-t border-border/50 pt-3">
      <h4 className="m-0 text-xs font-semibold text-foreground">{labels.summaryHeading}</h4>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-foreground">{task.summary}</p>
    </div>
  </>
);

interface InboxDrawerFooterProps {
  override?: InboxTaskOverride;
  labels: AgentInboxBoardLabels;
  onApprove: () => void;
  onRetry: () => void;
  onOpen: () => void;
}

const InboxDrawerFooter = (props: InboxDrawerFooterProps) => {
  const isApproved = props.override?.actionState === "approved";
  return (
    <div
      data-slot="agent-inbox-drawer-actions"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2"
    >
      <button type="button" onClick={props.onOpen} className={agentInboxSecondaryButtonClass}>
        <ExternalLink className="size-3.5" aria-hidden="true" />
        <span>{props.labels.openTask}</span>
      </button>
      <div className="flex items-center gap-2">
        <button type="button" onClick={props.onRetry} className={agentInboxSecondaryButtonClass}>
          <RotateCw className="size-3.5" aria-hidden="true" />
          <span>{props.labels.retryTask}</span>
        </button>
        <button
          type="button"
          disabled={isApproved}
          onClick={props.onApprove}
          className={agentInboxPrimaryButtonClass}
        >
          <Check className="size-3.5" aria-hidden="true" />
          <span>{isApproved ? props.labels.approvedBadge : props.labels.approveTask}</span>
        </button>
      </div>
    </div>
  );
};

interface InboxReviewDrawerProps {
  regionLabel: string;
  task: AgentInboxBoardTask;
  override?: InboxTaskOverride;
  labels: AgentInboxBoardLabels;
  formatValue?: (value: number) => string;
  onClose: () => void;
  onApproveTask: (task: AgentInboxBoardTask) => void;
  onRetryTask: (task: AgentInboxBoardTask) => void;
  onOpenTask: (task: AgentInboxBoardTask) => void;
}

const InboxReviewDrawer = (props: InboxReviewDrawerProps) => (
  <aside
    aria-label={props.regionLabel}
    data-slot="agent-inbox-drawer"
    data-task-id={props.task.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[940px]:w-[360px] @[940px]:shrink-0 @[940px]:border-t-0 @[940px]:border-l"
  >
    <InboxDrawerHeader task={props.task} labels={props.labels} onClose={props.onClose} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={`${agentInboxScrollAreaClass} flex flex-col gap-3 p-4`}
    >
      <InboxDrawerIntro task={props.task} labels={props.labels} formatValue={props.formatValue} />
      <InboxArtifactCard artifact={props.task.artifact} labels={props.labels} />
      <InboxRisksSection risks={props.task.risks} labels={props.labels} />
      <InboxLogsSection logs={props.task.logs} labels={props.labels} />
    </div>
    <InboxDrawerFooter
      override={props.override}
      labels={props.labels}
      onApprove={() => props.onApproveTask(props.task)}
      onRetry={() => props.onRetryTask(props.task)}
      onOpen={() => props.onOpenTask(props.task)}
    />
  </aside>
);
const EMPTY_INBOX_BOARD_DATA: AgentInboxBoardData = {
  title: "",
  tasks: [],
};

const useInboxFilterControls = <TSource,>(props: AgentInboxBoardScreenProps<TSource>) => {
  const [searchQuery, setSearchQuery] = useInboxControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [agentFilter, setAgentFilter] = useInboxControlledState(
    props.agentFilter,
    props.defaultAgentFilter ?? "all",
    props.onAgentFilterChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useInboxControlledState<string | null>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? null,
    props.onSelectTask,
  );
  const [overrides, setOverrides] = useState<Record<string, InboxTaskOverride>>({});
  return {
    searchQuery,
    setSearchQuery,
    agentFilter,
    setAgentFilter,
    selectedTaskId,
    setSelectedTaskId,
    overrides,
    setOverrides,
  };
};

const useInboxBoardState = <TSource,>(props: AgentInboxBoardScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInboxBoardData, TSource>(props);
  const model = adapted ?? EMPTY_INBOX_BOARD_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_INBOX_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useInboxFilterControls(props);
  const effectiveTasks = useMemo(
    () => resolveInboxEffectiveTasks(model.tasks, controls.overrides),
    [model.tasks, controls.overrides],
  );
  const filteredTasks = useMemo(
    () => filterInboxTasks(effectiveTasks, controls.searchQuery, controls.agentFilter),
    [effectiveTasks, controls.searchQuery, controls.agentFilter],
  );
  const counts = useMemo(() => countInboxColumns(effectiveTasks), [effectiveTasks]);
  const agents = useMemo(() => resolveInboxAgentOptions(model), [model]);
  const selectedTask = useMemo(
    () => effectiveTasks.find((task) => task.id === controls.selectedTaskId),
    [effectiveTasks, controls.selectedTaskId],
  );

  return {
    ...controls,
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentInboxBoardDataEmpty(adapted)),
    effectiveTasks,
    filteredTasks,
    counts,
    agents,
    selectedTask,
  };
};

interface InboxBoardWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useInboxBoardState>;
  formatValue?: (value: number) => string;
  onApproveTask?: (task: AgentInboxBoardTask) => void;
  onRetryTask?: (task: AgentInboxBoardTask) => void;
  onOpenTask?: (task: AgentInboxBoardTask) => void;
}

const InboxBoardMainArea = (props: InboxBoardWorkspaceProps) => {
  const { state, uid, formatValue } = props;
  const handleApprove = (task: AgentInboxBoardTask) => {
    state.setOverrides((prev) => ({
      ...prev,
      [task.id]: { column: "done", actionState: "approved" },
    }));
    props.onApproveTask?.(task);
  };
  const handleRetry = (task: AgentInboxBoardTask) => {
    state.setOverrides((prev) => ({
      ...prev,
      [task.id]: { column: "running", actionState: "retried" },
    }));
    props.onRetryTask?.(task);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
      <InboxColumnsBoard
        regionLabel={`${state.labels.boardRegionLabel} (${uid})`}
        tasks={state.filteredTasks}
        selectedTaskId={state.selectedTaskId}
        overrides={state.overrides}
        labels={state.labels}
        formatValue={formatValue}
        onSelectTask={state.setSelectedTaskId}
      />
      {state.selectedTask && (
        <InboxReviewDrawer
          regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
          task={state.selectedTask}
          override={
            Object.hasOwn(state.overrides, state.selectedTask.id)
              ? state.overrides[state.selectedTask.id]
              : undefined
          }
          labels={state.labels}
          formatValue={formatValue}
          onClose={() => state.setSelectedTaskId(null)}
          onApproveTask={handleApprove}
          onRetryTask={handleRetry}
          onOpenTask={(task) => props.onOpenTask?.(task)}
        />
      )}
    </div>
  );
};

const InboxBoardWorkspace = (props: InboxBoardWorkspaceProps) => {
  const { state, formatValue } = props;
  const hasActiveFilters = state.searchQuery.trim().length > 0 || state.agentFilter !== "all";
  return (
    <>
      <InboxHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        counts={state.counts}
        labels={state.labels}
        formatValue={formatValue}
      />
      <InboxFilterToolbar
        query={state.searchQuery}
        agentFilter={state.agentFilter}
        agents={state.agents}
        matchedCount={state.filteredTasks.length}
        totalCount={state.effectiveTasks.length}
        hasActiveFilters={hasActiveFilters}
        labels={state.labels}
        formatValue={formatValue}
        onQueryChange={state.setSearchQuery}
        onAgentFilterChange={state.setAgentFilter}
        onResetFilters={() => {
          state.setSearchQuery("");
          state.setAgentFilter("all");
        }}
      />
      <InboxBoardMainArea {...props} />
    </>
  );
};

const wrapInboxShell = <TSource,>(
  props: AgentInboxBoardScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentInboxBoardScreen = <TSource = AgentInboxBoardData,>(
  props: AgentInboxBoardScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useInboxBoardState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentInboxBoardProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-inbox-board-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentInboxBoardRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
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
        <InboxBoardWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveTask={props.onApproveTask}
          onRetryTask={props.onRetryTask}
          onOpenTask={props.onOpenTask}
        />
      </DataState>
    </div>
  );

  return wrapInboxShell(props, domProps, screenNode);
};
