/**
 * KanbanBoardScreen 纯函数推导、默认文案与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  KanbanBoardData,
  KanbanBoardLabels,
  KanbanBoardPriority,
  KanbanBoardScreenBaseProps,
  KanbanIssue,
  KanbanPriorityFilter,
  KanbanSortBy,
} from "./kanban-board-screen.types.js";

export const DEFAULT_KANBAN_BOARD_LABELS: KanbanBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  viewSwitcherLegend: "任务视图切换",
  boardViewLabel: "看板",
  listViewLabel: "列表",
  priorityFilterLegend: "按优先级筛选",
  priorityAll: "全部",
  priorityUrgent: "紧急",
  priorityHigh: "高",
  priorityMedium: "中",
  priorityLow: "低",
  searchLabel: "搜索任务标题、编号、负责人或标签",
  searchPlaceholder: "搜索任务标题、编号或负责人…",
  clearSearchLabel: "清空搜索词",
  sortLabel: "排序方式",
  sortDefault: "默认顺序",
  sortPriority: "按优先级",
  sortDueDate: "按截止日期",
  sortKey: "按任务编号",
  createIssue: "新建任务",
  addToColumnLabel: (columnTitle) => `向 ${columnTitle} 添加任务`,
  createDialogTitle: "新建任务",
  fieldKey: "编号",
  fieldTitle: "任务标题",
  fieldColumn: "状态列",
  fieldPriority: "优先级",
  fieldAssignee: "负责人",
  fieldDueDate: "截止日期",
  fieldDescription: "任务说明",
  confirmCreate: "创建任务",
  cancelAction: "取消",
  resetFilters: "重置筛选",
  issuesCount: (count) => `${count} 项任务`,
  filteredSummary: (matched, total) => `显示 ${matched} / ${total}`,
  boardRegionLabel: "任务看板视图",
  listRegionLabel: "任务列表视图",
  emptyColumnHint: "暂无任务，可拖入或新建",
  emptyListHint: "当前筛选条件下暂无任务",
  movePrevLabel: (title, targetColumn) => `将 ${title} 移至上一列（${targetColumn}）`,
  moveNextLabel: (title, targetColumn) => `将 ${title} 移至下一列（${targetColumn}）`,
  movedAnnouncement: (title, targetColumn) => `已将任务「${title}」移动至「${targetColumn}」`,
  changeColumnLabel: (title) => `修改任务 ${title} 的状态列`,
  detailHeading: "选中任务详情",
  noDescriptionHint: "暂无补充说明",
  unassignedLabel: "未指派",
};

export const KANBAN_PRIORITY_ORDER: readonly KanbanBoardPriority[] = [
  "urgent",
  "high",
  "medium",
  "low",
];

const PRIORITY_WEIGHT: Readonly<Record<KanbanBoardPriority, number>> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

export const formatKanbanNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const isKanbanBoardDataEmpty = (data?: KanbanBoardData): boolean => {
  if (!data) return true;
  return data.columns.length === 0 && data.issues.length === 0;
};

export const getKanbanPriorityLabel = (
  priority: KanbanBoardPriority,
  labels: KanbanBoardLabels,
): string => {
  const map: Record<KanbanBoardPriority, string> = {
    urgent: labels.priorityUrgent,
    high: labels.priorityHigh,
    medium: labels.priorityMedium,
    low: labels.priorityLow,
  };
  return map[priority];
};

const matchesKanbanSearch = (issue: KanbanIssue, normalized: string): boolean => {
  if (!normalized) return true;
  const haystack = [issue.key, issue.title, issue.assignee ?? "", ...(issue.tags ?? [])]
    .join(" ")
    .toLowerCase();
  return haystack.includes(normalized);
};

const compareKanbanIssues = (
  left: KanbanIssue,
  right: KanbanIssue,
  sortBy: KanbanSortBy,
): number => {
  if (sortBy === "priority") {
    return PRIORITY_WEIGHT[left.priority] - PRIORITY_WEIGHT[right.priority];
  }
  if (sortBy === "dueDate") {
    return (left.dueDate ?? "9999-99-99").localeCompare(right.dueDate ?? "9999-99-99");
  }
  if (sortBy === "key") return left.key.localeCompare(right.key);
  return 0;
};

export const filterAndSortKanbanIssues = (
  issues: readonly KanbanIssue[],
  priorityFilter: KanbanPriorityFilter,
  query: string,
  sortBy: KanbanSortBy,
): readonly KanbanIssue[] => {
  const normalized = query.trim().toLowerCase();
  const filtered = issues.filter((issue) => {
    if (priorityFilter !== "all" && issue.priority !== priorityFilter) return false;
    return matchesKanbanSearch(issue, normalized);
  });
  if (sortBy === "default") return filtered;
  const sorted = [...filtered];
  sorted.sort((left, right) => compareKanbanIssues(left, right, sortBy));
  return sorted;
};

export const mergeKanbanIssues = (
  base: readonly KanbanIssue[],
  created: readonly KanbanIssue[],
  columnOverrides: Readonly<Record<string, string>>,
): readonly KanbanIssue[] =>
  [...created, ...base].map((issue) => {
    const nextColumn = Object.hasOwn(columnOverrides, issue.id)
      ? columnOverrides[issue.id]
      : undefined;
    return nextColumn ? { ...issue, columnId: nextColumn } : issue;
  });

export const useKanbanControlledState = <T>(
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

export const stripKanbanScreenProps = (
  props: KanbanBoardScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    viewMode: _vm,
    defaultViewMode: _dvm,
    onViewModeChange: _ovmc,
    priorityFilter: _pf,
    defaultPriorityFilter: _dpf,
    onPriorityFilterChange: _opfc,
    selectedIssueId: _sii,
    defaultSelectedIssueId: _dsii,
    onSelectIssue: _osi,
    onMoveIssue: _omi,
    onCreateIssue: _oci,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
