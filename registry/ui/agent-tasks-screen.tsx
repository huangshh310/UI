// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentTasksScreen：以任务为中心的沉静任务清单页。
 * 按项目分组呈现任务列表，每行展示简洁 SVG 环形进度与自然语言状态描述；支持搜索与按状态筛选，
 * 点击任意任务行展开右侧过程抽屉查看迄今发生的步骤记录与已生成产物列表。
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
  ArrowUpRight,
  ChevronRight,
  FileText,
  ListChecks,
  Paperclip,
  Search,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

export const agentTasksRootVariants = cva(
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

export const agentTasksFilterPillVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-full border-0 px-2.5 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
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

export const agentTasksStatusBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      status: {
        in_progress: "bg-info/12 text-info",
        waiting_review: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        blocked: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "in_progress" },
  },
);

export const agentTasksRowVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false: "bg-card hover:bg-secondary/35",
        true: "bg-signal/[0.04] shadow-[inset_2px_0_0_0_var(--ui-signal)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentTasksStepDotVariants = cva("mt-1.5 size-1.5 shrink-0 rounded-full", {
  variants: {
    status: {
      done: "bg-success",
      active: "bg-signal",
      waiting: "bg-warning",
      failed: "bg-destructive",
    },
  },
  defaultVariants: { status: "done" },
});

export const tasksInputClass =
  "box-border h-7 w-full rounded-md border-0 bg-secondary/45 py-1 pr-3 pl-7 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksSecondaryButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksArtifactRowClass =
  "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-card px-3 py-2 text-left shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none";

export const tasksScrollAreaClass =
  "min-h-0 flex-1 overflow-auto bg-card outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 任务生命周期状态 */
export type AgentTaskStatus = "in_progress" | "waiting_review" | "completed" | "blocked";

/** 任务列表筛选状态 */
export type AgentTaskStatusFilter = "all" | AgentTaskStatus;

/** 过程抽屉内步骤执行状态 */
export type AgentTaskStepStatus = "done" | "active" | "waiting" | "failed";

/** 任务迄今发生的单条过程步骤记录 */
export interface AgentTaskStepRecord {
  id: string;
  title: string;
  detail: string;
  timestampLabel: string;
  status: AgentTaskStepStatus;
}

/** 任务已生成的产物条目 */
export interface AgentTaskArtifact {
  id: string;
  title: string;
  kindLabel: string;
  updatedAtLabel: string;
  sizeLabel?: string;
  summary?: string;
}

/** 任务分组所属项目定义 */
export interface AgentTaskProjectGroup {
  id: string;
  name: string;
  description?: string;
}

/** 以任务为中心的单行任务条目 */
export interface AgentTaskItem {
  id: string;
  projectId: string;
  title: string;
  status: AgentTaskStatus;
  statusSummary: string;
  progressPercent: number;
  updatedAtLabel: string;
  helperNote?: string;
  steps: readonly AgentTaskStepRecord[];
  artifacts: readonly AgentTaskArtifact[];
}

/** AgentTasksScreen 数据模型 */
export interface AgentTasksScreenData {
  title: string;
  subtitle?: string;
  projects: readonly AgentTaskProjectGroup[];
  tasks: readonly AgentTaskItem[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentTasksScreenLabels extends DataStateLabels {
  defaultTitle: string;
  toolbarRegionLabel: string;
  listRegionLabel: string;
  searchPlaceholder: string;
  searchInputLabel: string;
  filterLegend: string;
  filterAll: string;
  statusInProgress: string;
  statusWaitingReview: string;
  statusCompleted: string;
  statusBlocked: string;
  fallbackProjectName: string;
  groupTaskCount: (count: string) => string;
  artifactsCountTag: (count: string) => string;
  progressAriaLabel: (percent: string) => string;
  noMatchingTasksHint: string;
  drawerTitle: string;
  closeDrawerLabel: string;
  drawerProgressLabel: string;
  drawerStepsHeading: string;
  drawerArtifactsHeading: string;
  drawerEmptySteps: string;
  drawerEmptyArtifacts: string;
  openArtifactAction: string;
}

export interface AgentTasksScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控任务状态筛选 */
  statusFilter?: AgentTaskStatusFilter;
  /** 非受控初始任务状态筛选 */
  defaultStatusFilter?: AgentTaskStatusFilter;
  /** 切换任务状态筛选时触发 */
  onStatusFilterChange?: (filter: AgentTaskStatusFilter) => void;
  /** 受控搜索关键词 */
  searchQuery?: string;
  /** 非受控初始搜索关键词 */
  defaultSearchQuery?: string;
  /** 搜索关键词变化时触发 */
  onSearchChange?: (query: string) => void;
  /** 受控当前展开过程抽屉的任务 ID */
  selectedTaskId?: string | null;
  /** 非受控初始展开过程抽屉的任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 点击任务行展开右侧过程抽屉时触发 */
  onSelectTask?: (task: AgentTaskItem) => void;
  /** 任务选中态变化（含关闭抽屉）时触发 */
  onSelectedTaskIdChange?: (taskId: string | null) => void;
  /** 点击过程抽屉内已生成产物时触发 */
  onOpenArtifact?: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentTasksScreenLabels>;
}

export type AgentTasksScreenProps<TSource = AgentTasksScreenData> = AgentTasksScreenBaseProps &
  DataSourceProps<AgentTasksScreenData, TSource>;
interface TasksGroupedBucket {
  project: AgentTaskProjectGroup;
  tasks: readonly AgentTaskItem[];
}

const AGENT_TASK_STATUS_FILTERS: readonly AgentTaskStatusFilter[] = [
  "all",
  "in_progress",
  "waiting_review",
  "completed",
  "blocked",
];

export const DEFAULT_AGENT_TASKS_LABELS: AgentTasksScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "任务清单",
  toolbarRegionLabel: "任务搜索与状态筛选工具栏",
  listRegionLabel: "按项目分组的任务列表",
  searchPlaceholder: "搜索任务名称、当前进展或产物…",
  searchInputLabel: "搜索任务",
  filterLegend: "按任务状态筛选",
  filterAll: "全部",
  statusInProgress: "进行中",
  statusWaitingReview: "待你确认",
  statusCompleted: "已完成",
  statusBlocked: "需处理",
  fallbackProjectName: "其他项目",
  groupTaskCount: (count) => `${count} 项任务`,
  artifactsCountTag: (count) => `${count} 份产物`,
  progressAriaLabel: (percent) => `进度 ${percent}%`,
  noMatchingTasksHint: "当前搜索或筛选条件下没有匹配的任务。",
  drawerTitle: "任务过程与产物",
  closeDrawerLabel: "关闭任务过程抽屉",
  drawerProgressLabel: "当前进展",
  drawerStepsHeading: "迄今发生的步骤",
  drawerArtifactsHeading: "已生成产物",
  drawerEmptySteps: "暂无步骤执行记录。",
  drawerEmptyArtifacts: "当前尚未生成可打开的产物。",
  openArtifactAction: "打开产物",
};

const isAgentTasksDataEmpty = (data?: AgentTasksScreenData): boolean => {
  if (!data) return true;
  return data.tasks.length === 0 && data.projects.length === 0;
};

const formatTasksNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const getTaskStatusLabel = (status: AgentTaskStatus, labels: AgentTasksScreenLabels): string => {
  const map: Record<AgentTaskStatus, string> = {
    in_progress: labels.statusInProgress,
    waiting_review: labels.statusWaitingReview,
    completed: labels.statusCompleted,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

const getTaskProgressCssVar = (status: AgentTaskStatus): string => {
  const map: Record<AgentTaskStatus, string> = {
    in_progress: "var(--ui-signal)",
    waiting_review: "var(--ui-warning)",
    completed: "var(--ui-success)",
    blocked: "var(--ui-destructive)",
  };
  return map[status];
};

const clampTaskProgress = (percent: number): number =>
  Math.min(100, Math.max(0, Math.round(percent)));

const matchesTaskQuery = (
  task: AgentTaskItem,
  projectName: string,
  normalizedQuery: string,
): boolean => {
  if (normalizedQuery.length === 0) return true;
  if (task.title.toLowerCase().includes(normalizedQuery)) return true;
  if (task.statusSummary.toLowerCase().includes(normalizedQuery)) return true;
  if (projectName.toLowerCase().includes(normalizedQuery)) return true;
  return task.artifacts.some((item) => item.title.toLowerCase().includes(normalizedQuery));
};

const countTaskStatuses = (
  tasks: readonly AgentTaskItem[],
  projects: readonly AgentTaskProjectGroup[],
  searchQuery: string,
): Record<AgentTaskStatusFilter, number> => {
  const projectMap = new Map(projects.map((item) => [item.id, item.name]));
  const query = searchQuery.trim().toLowerCase();
  const counts: Record<AgentTaskStatusFilter, number> = {
    all: 0,
    in_progress: 0,
    waiting_review: 0,
    completed: 0,
    blocked: 0,
  };
  for (const task of tasks) {
    if (!matchesTaskQuery(task, projectMap.get(task.projectId) ?? "", query)) continue;
    counts.all += 1;
    counts[task.status] += 1;
  }
  return counts;
};

const TASK_STATUS_ORDER: Record<AgentTaskStatus, number> = {
  waiting_review: 0,
  in_progress: 1,
  blocked: 2,
  completed: 3,
};

const sortTasksByStatus = (list: readonly AgentTaskItem[]): readonly AgentTaskItem[] => {
  const sorted = [...list];
  sorted.sort((a, b) => TASK_STATUS_ORDER[a.status] - TASK_STATUS_ORDER[b.status]);
  return sorted;
};

const collectTaskBuckets = (
  tasks: readonly AgentTaskItem[],
  projectMap: ReadonlyMap<string, AgentTaskProjectGroup>,
  statusFilter: AgentTaskStatusFilter,
  query: string,
  fallbackProjectName: string,
): Map<string, AgentTaskItem[]> => {
  const buckets = new Map<string, AgentTaskItem[]>();
  for (const task of tasks) {
    if (statusFilter !== "all" && task.status !== statusFilter) continue;
    const projectName = projectMap.get(task.projectId)?.name ?? fallbackProjectName;
    if (!matchesTaskQuery(task, projectName, query)) continue;
    const key = projectMap.has(task.projectId) ? task.projectId : "__fallback__";
    const list = buckets.get(key) ?? [];
    list.push(task);
    buckets.set(key, list);
  }
  return buckets;
};

const groupFilteredTasksByProject = (
  tasks: readonly AgentTaskItem[],
  projects: readonly AgentTaskProjectGroup[],
  statusFilter: AgentTaskStatusFilter,
  searchQuery: string,
  fallbackProjectName: string,
): readonly TasksGroupedBucket[] => {
  const projectMap = new Map(projects.map((item) => [item.id, item]));
  const buckets = collectTaskBuckets(
    tasks,
    projectMap,
    statusFilter,
    searchQuery.trim().toLowerCase(),
    fallbackProjectName,
  );
  const ordered: TasksGroupedBucket[] = [];
  for (const project of projects) {
    const list = buckets.get(project.id);
    if (list && list.length > 0) ordered.push({ project, tasks: sortTasksByStatus(list) });
  }
  const fallbackList = buckets.get("__fallback__");
  if (fallbackList && fallbackList.length > 0) {
    ordered.push({
      project: { id: "__fallback__", name: fallbackProjectName },
      tasks: sortTasksByStatus(fallbackList),
    });
  }
  return ordered;
};

const useTasksControlledState = <T,>(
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

const stripAgentTasksProps = (
  props: AgentTasksScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectTask: _ost,
    onSelectedTaskIdChange: _ostic,
    onOpenArtifact: _ooa,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface TasksToolbarProps {
  regionLabel: string;
  title: string;
  subtitle?: string;
  searchQuery: string;
  statusFilter: AgentTaskStatusFilter;
  statusCounts: Readonly<Record<AgentTaskStatusFilter, number>>;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onStatusFilterChange: (filter: AgentTaskStatusFilter) => void;
}

const TasksSearchField = ({
  searchQuery,
  labels,
  onSearchChange,
}: {
  searchQuery: string;
  labels: AgentTasksScreenLabels;
  onSearchChange: (query: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="relative flex w-56 max-w-full items-center">
      <label htmlFor={inputId} className="sr-only">
        {labels.searchInputLabel}
      </label>
      <Search
        className="pointer-events-none absolute left-2 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        value={searchQuery}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className={tasksInputClass}
      />
    </div>
  );
};

const TasksFilterGroup = ({
  statusFilter,
  statusCounts,
  labels,
  formatValue,
  onStatusFilterChange,
}: {
  statusFilter: AgentTaskStatusFilter;
  statusCounts: Readonly<Record<AgentTaskStatusFilter, number>>;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onStatusFilterChange: (filter: AgentTaskStatusFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    {AGENT_TASK_STATUS_FILTERS.map((option) => {
      const active = statusFilter === option;
      const label = option === "all" ? labels.filterAll : getTaskStatusLabel(option, labels);
      return (
        <button
          key={option}
          type="button"
          data-slot="agent-tasks-filter"
          data-filter={option}
          aria-pressed={active}
          onClick={() => onStatusFilterChange(option)}
          className={agentTasksFilterPillVariants({ active })}
        >
          <span>{label}</span>
          <span className="font-mono text-[10px] tabular-nums">
            {formatTasksNumber(statusCounts[option], formatValue)}
          </span>
        </button>
      );
    })}
  </fieldset>
);

const TasksToolbar = (props: TasksToolbarProps) => (
  <header
    aria-label={props.regionLabel}
    data-slot="agent-tasks-toolbar"
    className="flex shrink-0 flex-col bg-card"
  >
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <ListChecks className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.subtitle && (
          <>
            <span
              aria-hidden="true"
              className="hidden text-xs text-muted-foreground @[640px]:inline"
            >
              /
            </span>
            <p className="m-0 hidden truncate text-xs text-muted-foreground @[640px]:block">
              {props.subtitle}
            </p>
          </>
        )}
      </div>
      <TasksSearchField
        searchQuery={props.searchQuery}
        labels={props.labels}
        onSearchChange={props.onSearchChange}
      />
    </div>
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <TasksFilterGroup
        statusFilter={props.statusFilter}
        statusCounts={props.statusCounts}
        labels={props.labels}
        formatValue={props.formatValue}
        onStatusFilterChange={props.onStatusFilterChange}
      />
    </div>
  </header>
);
interface TasksListPaneProps {
  regionLabel: string;
  groups: readonly TasksGroupedBucket[];
  selectedTaskId: string | null;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentTaskItem) => void;
}

const RING_RADIUS = 9;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const TasksProgressRing = ({
  percent,
  status,
  ariaLabel,
}: {
  percent: number;
  status: AgentTaskStatus;
  ariaLabel: string;
}) => {
  const clamped = clampTaskProgress(percent);
  const dashOffset = RING_CIRCUMFERENCE * (1 - clamped / 100);
  return (
    <span
      title={ariaLabel}
      data-slot="agent-tasks-progress-ring"
      data-percent={String(clamped)}
      className="relative inline-flex size-6 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 24 24" className="size-6 -rotate-90" aria-hidden="true">
        <circle
          cx={12}
          cy={12}
          r={RING_RADIUS}
          fill="none"
          stroke="var(--ui-muted)"
          strokeWidth={2.5}
        />
        <circle
          cx={12}
          cy={12}
          r={RING_RADIUS}
          fill="none"
          stroke={getTaskProgressCssVar(status)}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span className="sr-only">{ariaLabel}</span>
    </span>
  );
};

const TasksRowMeta = ({
  task,
  percentText,
  labels,
  formatValue,
}: {
  task: AgentTaskItem;
  percentText: string;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <span className="flex shrink-0 items-center gap-2.5">
    {task.artifacts.length > 0 && (
      <span className="hidden items-center gap-1 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums @[640px]:inline-flex">
        <Paperclip className="size-3" aria-hidden="true" />
        {labels.artifactsCountTag(formatTasksNumber(task.artifacts.length, formatValue))}
      </span>
    )}
    <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[460px]:inline">
      {percentText}%
    </span>
    <span className={agentTasksStatusBadgeVariants({ status: task.status })}>
      {getTaskStatusLabel(task.status, labels)}
    </span>
    <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[540px]:inline">
      {task.updatedAtLabel}
    </span>
    <ChevronRight className="size-3.5 text-muted-foreground" aria-hidden="true" />
  </span>
);

const TasksRowItem = ({
  task,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  task: AgentTaskItem;
  selected: boolean;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}) => {
  const percentText = formatTasksNumber(clampTaskProgress(task.progressPercent), formatValue);
  return (
    <button
      type="button"
      data-slot="agent-tasks-row"
      data-task-id={task.id}
      aria-pressed={selected}
      onClick={onSelect}
      className={agentTasksRowVariants({ selected })}
    >
      <span className="flex min-w-0 items-center gap-2.5">
        <TasksProgressRing
          percent={task.progressPercent}
          status={task.status}
          ariaLabel={labels.progressAriaLabel(percentText)}
        />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] font-medium text-foreground">{task.title}</span>
          <span className="truncate text-xs text-muted-foreground">{task.statusSummary}</span>
        </span>
      </span>
      <TasksRowMeta
        task={task}
        percentText={percentText}
        labels={labels}
        formatValue={formatValue}
      />
    </button>
  );
};

const TasksProjectGroupSection = ({
  bucket,
  selectedTaskId,
  labels,
  formatValue,
  onSelectTask,
}: {
  bucket: TasksGroupedBucket;
  selectedTaskId: string | null;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onSelectTask: (task: AgentTaskItem) => void;
}) => (
  <div
    data-slot="agent-tasks-project-group"
    data-project-id={bucket.project.id}
    className="flex flex-col"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-secondary/35 px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-2">
        <h2 className="m-0 truncate text-[11.5px] font-semibold text-foreground">
          {bucket.project.name}
        </h2>
        {bucket.project.description && (
          <p className="m-0 hidden truncate text-[11px] text-muted-foreground @[560px]:block">
            · {bucket.project.description}
          </p>
        )}
      </div>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {labels.groupTaskCount(formatTasksNumber(bucket.tasks.length, formatValue))}
      </span>
    </div>
    <div className="flex flex-col">
      {bucket.tasks.map((task) => (
        <TasksRowItem
          key={task.id}
          task={task}
          selected={selectedTaskId === task.id}
          labels={labels}
          formatValue={formatValue}
          onSelect={() => onSelectTask(task)}
        />
      ))}
    </div>
  </div>
);

const TasksListPane = (props: TasksListPaneProps) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={props.regionLabel}
    data-slot="agent-tasks-list"
    className={tasksScrollAreaClass}
  >
    {props.groups.length === 0 ? (
      <div className="flex min-h-[240px] items-center justify-center p-6 text-xs text-muted-foreground">
        {props.labels.noMatchingTasksHint}
      </div>
    ) : (
      <div className="flex w-full flex-col">
        {props.groups.map((bucket) => (
          <TasksProjectGroupSection
            key={bucket.project.id}
            bucket={bucket}
            selectedTaskId={props.selectedTaskId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectTask={props.onSelectTask}
          />
        ))}
      </div>
    )}
  </section>
);
interface TasksProcessDrawerProps {
  task: AgentTaskItem;
  projectName: string;
  labels: AgentTasksScreenLabels;
  formatValue?: (value: number) => string;
  onOpenArtifact: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
  onClose: () => void;
}

const TasksDrawerHeader = ({
  headingId,
  task,
  projectName,
  labels,
  onClose,
}: {
  headingId: string;
  task: AgentTaskItem;
  projectName: string;
  labels: AgentTasksScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex min-h-10 shrink-0 items-start justify-between gap-2 border-b border-border/60 bg-card px-4 py-2.5">
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-muted-foreground">{labels.drawerTitle}</span>
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium leading-none text-foreground">
          {projectName}
        </span>
      </div>
      <h2 id={headingId} className="m-0 mt-1 text-sm font-semibold text-foreground">
        {task.title}
      </h2>
      {task.helperNote && (
        <p className="mt-0.5 mb-0 text-[11px] text-muted-foreground">{task.helperNote}</p>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.closeDrawerLabel}
      onClick={onClose}
      className={tasksSecondaryButtonClass}
    >
      <X className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const TasksDrawerStepsSection = ({
  steps,
  labels,
}: {
  steps: readonly AgentTaskStepRecord[];
  labels: AgentTasksScreenLabels;
}) => (
  <section className="flex flex-col gap-2 border-t border-border/50 pt-3">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerStepsHeading}</h3>
    {steps.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.drawerEmptySteps}</p>
    ) : (
      <ol className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
        {steps.map((step) => (
          <li
            key={step.id}
            data-slot="agent-tasks-step-item"
            className="flex items-start gap-2.5 py-2 first:pt-0 last:pb-0"
          >
            <span
              className={agentTasksStepDotVariants({ status: step.status })}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">{step.title}</span>
                <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
                  {step.timestampLabel}
                </span>
              </div>
              <p className="mt-0.5 mb-0 text-xs leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            </div>
          </li>
        ))}
      </ol>
    )}
  </section>
);

const TasksArtifactButton = ({
  artifact,
  openLabel,
  onClick,
}: {
  artifact: AgentTaskArtifact;
  openLabel: string;
  onClick: () => void;
}) => (
  <button
    type="button"
    data-slot="agent-tasks-artifact-btn"
    data-artifact-id={artifact.id}
    onClick={onClick}
    className={tasksArtifactRowClass}
  >
    <span className="flex min-w-0 items-start gap-2">
      <FileText className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-xs font-medium text-foreground">{artifact.title}</span>
        <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {artifact.kindLabel}
          {artifact.sizeLabel ? ` · ${artifact.sizeLabel}` : ""} · {artifact.updatedAtLabel}
        </span>
        {artifact.summary && (
          <span className="line-clamp-2 text-[11px] text-muted-foreground">{artifact.summary}</span>
        )}
      </span>
    </span>
    <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-info">
      {openLabel}
      <ArrowUpRight className="size-3.5" aria-hidden="true" />
    </span>
  </button>
);

const TasksDrawerArtifactsSection = ({
  task,
  labels,
  onOpenArtifact,
}: {
  task: AgentTaskItem;
  labels: AgentTasksScreenLabels;
  onOpenArtifact: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
}) => (
  <section className="flex flex-col gap-2 border-t border-border/50 pt-3">
    <h3 className="m-0 text-xs font-semibold text-foreground">{labels.drawerArtifactsHeading}</h3>
    {task.artifacts.length === 0 ? (
      <p className="m-0 text-xs text-muted-foreground">{labels.drawerEmptyArtifacts}</p>
    ) : (
      <div className="flex flex-col gap-2">
        {task.artifacts.map((artifact) => (
          <TasksArtifactButton
            key={artifact.id}
            artifact={artifact}
            openLabel={labels.openArtifactAction}
            onClick={() => onOpenArtifact(artifact, task)}
          />
        ))}
      </div>
    )}
  </section>
);

const TasksDrawerBody = ({
  task,
  labels,
  formatValue,
  onOpenArtifact,
}: Omit<TasksProcessDrawerProps, "projectName" | "onClose">) => {
  const percentText = formatTasksNumber(clampTaskProgress(task.progressPercent), formatValue);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={tasksScrollAreaClass}
    >
      <div className="flex flex-col gap-3 p-4">
        <section className="flex items-center gap-3">
          <TasksProgressRing
            percent={task.progressPercent}
            status={task.status}
            ariaLabel={labels.progressAriaLabel(percentText)}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-foreground">
                {labels.drawerProgressLabel}
              </span>
              <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                {percentText}%
              </span>
              <span className={agentTasksStatusBadgeVariants({ status: task.status })}>
                {getTaskStatusLabel(task.status, labels)}
              </span>
            </div>
            <p className="mt-1 mb-0 text-xs leading-relaxed text-muted-foreground">
              {task.statusSummary}
            </p>
          </div>
        </section>
        <TasksDrawerStepsSection steps={task.steps} labels={labels} />
        <TasksDrawerArtifactsSection task={task} labels={labels} onOpenArtifact={onOpenArtifact} />
      </div>
    </div>
  );
};

const TasksProcessDrawer = (props: TasksProcessDrawerProps) => {
  const headingId = useId();
  const { onClose } = props;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <aside
      aria-labelledby={headingId}
      data-slot="agent-tasks-drawer"
      className="flex min-h-0 flex-col border-t border-border/60 bg-card text-foreground @[880px]:w-[380px] @[880px]:shrink-0 @[880px]:border-t-0 @[880px]:border-l"
    >
      <TasksDrawerHeader
        headingId={headingId}
        task={props.task}
        projectName={props.projectName}
        labels={props.labels}
        onClose={onClose}
      />
      <TasksDrawerBody
        task={props.task}
        labels={props.labels}
        formatValue={props.formatValue}
        onOpenArtifact={props.onOpenArtifact}
      />
    </aside>
  );
};
const EMPTY_TASKS_DATA: AgentTasksScreenData = { title: "", projects: [], tasks: [] };

const useTasksControls = <TSource,>(props: AgentTasksScreenProps<TSource>) => {
  const [statusFilter, setStatusFilter] = useTasksControlledState<AgentTaskStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useTasksControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedTaskId, setSelectedTaskId] = useTasksControlledState<string | null>(
    props.selectedTaskId,
    props.defaultSelectedTaskId ?? null,
    props.onSelectedTaskIdChange,
  );
  return {
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    selectedTaskId,
    setSelectedTaskId,
  };
};

const useAgentTasksState = <TSource,>(props: AgentTasksScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentTasksScreenData, TSource>(props);
  const model = adapted ?? EMPTY_TASKS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TASKS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useTasksControls(props);

  const statusCounts = useMemo(
    () => countTaskStatuses(model.tasks, model.projects, controls.searchQuery),
    [model.tasks, model.projects, controls.searchQuery],
  );
  const groups = useMemo(
    () =>
      groupFilteredTasksByProject(
        model.tasks,
        model.projects,
        controls.statusFilter,
        controls.searchQuery,
        labels.fallbackProjectName,
      ),
    [
      model.tasks,
      model.projects,
      controls.statusFilter,
      controls.searchQuery,
      labels.fallbackProjectName,
    ],
  );
  const selectedTask = controls.selectedTaskId
    ? (model.tasks.find((item) => item.id === controls.selectedTaskId) ?? null)
    : null;
  const selectedProjectName = selectedTask
    ? (model.projects.find((p) => p.id === selectedTask.projectId)?.name ??
      labels.fallbackProjectName)
    : "";

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentTasksDataEmpty(adapted)),
    ...controls,
    selectedTask,
    selectedProjectName,
    statusCounts,
    groups,
  };
};

type AgentTasksState = ReturnType<typeof useAgentTasksState>;

interface TasksWorkspaceProps {
  uid: string;
  state: AgentTasksState;
  formatValue?: (value: number) => string;
  onSelectTask?: (task: AgentTaskItem) => void;
  onOpenArtifact?: (artifact: AgentTaskArtifact, task: AgentTaskItem) => void;
}

const TasksWorkspace = ({
  uid,
  state,
  formatValue,
  onSelectTask,
  onOpenArtifact,
}: TasksWorkspaceProps) => (
  <>
    <TasksToolbar
      regionLabel={`${state.labels.toolbarRegionLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      searchQuery={state.searchQuery}
      statusFilter={state.statusFilter}
      statusCounts={state.statusCounts}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onStatusFilterChange={state.setStatusFilter}
    />
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[880px]:flex-row">
      <TasksListPane
        regionLabel={`${state.labels.listRegionLabel} (${uid})`}
        groups={state.groups}
        selectedTaskId={state.selectedTaskId}
        labels={state.labels}
        formatValue={formatValue}
        onSelectTask={(task) => {
          state.setSelectedTaskId(task.id);
          onSelectTask?.(task);
        }}
      />
      {state.selectedTask && (
        <TasksProcessDrawer
          task={state.selectedTask}
          projectName={state.selectedProjectName}
          labels={state.labels}
          formatValue={formatValue}
          onOpenArtifact={(artifact, task) => onOpenArtifact?.(artifact, task)}
          onClose={() => state.setSelectedTaskId(null)}
        />
      )}
    </div>
  </>
);

const wrapAgentTasksShell = <TSource,>(
  props: AgentTasksScreenProps<TSource>,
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

export const AgentTasksScreen = <TSource = AgentTasksScreenData,>(
  props: AgentTasksScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentTasksState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentTasksProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-tasks-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentTasksRootVariants({ inShell }), !inShell && props.className)}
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
        <TasksWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onSelectTask={props.onSelectTask}
          onOpenArtifact={props.onOpenArtifact}
        />
      </DataState>
    </div>
  );

  return wrapAgentTasksShell(props, domProps, screenNode);
};
