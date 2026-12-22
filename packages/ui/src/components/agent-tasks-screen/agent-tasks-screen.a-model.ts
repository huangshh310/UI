/**
 * AgentTasksScreen 纯函数任务过滤、项目分组、进度环计算与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type {
  AgentTaskItem,
  AgentTaskProjectGroup,
  AgentTasksScreenBaseProps,
  AgentTasksScreenData,
  AgentTasksScreenLabels,
  AgentTaskStatus,
  AgentTaskStatusFilter,
} from "./agent-tasks-screen.types.js";

export interface TasksGroupedBucket {
  project: AgentTaskProjectGroup;
  tasks: readonly AgentTaskItem[];
}

export const AGENT_TASK_STATUS_FILTERS: readonly AgentTaskStatusFilter[] = [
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

export const isAgentTasksDataEmpty = (data?: AgentTasksScreenData): boolean => {
  if (!data) return true;
  return data.tasks.length === 0 && data.projects.length === 0;
};

export const formatTasksNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const getTaskStatusLabel = (
  status: AgentTaskStatus,
  labels: AgentTasksScreenLabels,
): string => {
  const map: Record<AgentTaskStatus, string> = {
    in_progress: labels.statusInProgress,
    waiting_review: labels.statusWaitingReview,
    completed: labels.statusCompleted,
    blocked: labels.statusBlocked,
  };
  return map[status];
};

export const getTaskProgressCssVar = (status: AgentTaskStatus): string => {
  const map: Record<AgentTaskStatus, string> = {
    in_progress: "var(--ui-primary)",
    waiting_review: "var(--ui-warning)",
    completed: "var(--ui-success)",
    blocked: "var(--ui-destructive)",
  };
  return map[status];
};

export const clampTaskProgress = (percent: number): number =>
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

export const countTaskStatuses = (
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

export const groupFilteredTasksByProject = (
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

export const useTasksControlledState = <T>(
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

export const stripAgentTasksProps = (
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
