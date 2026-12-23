/**
 * KanbanBoardScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 任务视图模式 */
export type KanbanViewMode = "board" | "list";

/** 任务优先级 */
export type KanbanBoardPriority = "urgent" | "high" | "medium" | "low";

/** 优先级筛选值 */
export type KanbanPriorityFilter = "all" | KanbanBoardPriority;

/** 列语义色调 */
export type KanbanBoardColumnTone = "neutral" | "primary" | "warning" | "success" | "destructive";

/** 任务排序方式 */
export type KanbanSortBy = "default" | "priority" | "dueDate" | "key";

/** 看板列定义 */
export interface KanbanColumn {
  id: string;
  title: string;
  tone: KanbanBoardColumnTone;
}

/** 看板任务条目 */
export interface KanbanIssue {
  id: string;
  key: string;
  title: string;
  description?: string;
  columnId: string;
  priority: KanbanBoardPriority;
  assignee?: string;
  dueDate?: string;
  tags?: readonly string[];
}

/** 跨列移动回调载荷 */
export interface KanbanMoveIssuePayload {
  issueId: string;
  fromColumnId: string;
  toColumnId: string;
  issue: KanbanIssue;
}

/** 新建任务表单输入 */
export interface KanbanCreateIssueInput {
  title: string;
  columnId: string;
  priority: KanbanBoardPriority;
  assignee?: string;
  dueDate?: string;
  description?: string;
}

/** KanbanBoardScreen 数据模型 */
export interface KanbanBoardData {
  title: string;
  subtitle?: string;
  columns: readonly KanbanColumn[];
  issues: readonly KanbanIssue[];
}

/** 组件全部内部文案与无障碍标签 */
export interface KanbanBoardLabels extends DataStateLabels {
  viewSwitcherLegend: string;
  boardViewLabel: string;
  listViewLabel: string;
  priorityFilterLegend: string;
  priorityAll: string;
  priorityUrgent: string;
  priorityHigh: string;
  priorityMedium: string;
  priorityLow: string;
  searchLabel: string;
  searchPlaceholder: string;
  clearSearchLabel: string;
  sortLabel: string;
  sortDefault: string;
  sortPriority: string;
  sortDueDate: string;
  sortKey: string;
  createIssue: string;
  addToColumnLabel: (columnTitle: string) => string;
  createDialogTitle: string;
  fieldKey: string;
  fieldTitle: string;
  fieldColumn: string;
  fieldPriority: string;
  fieldAssignee: string;
  fieldDueDate: string;
  fieldDescription: string;
  confirmCreate: string;
  cancelAction: string;
  resetFilters: string;
  issuesCount: (count: string) => string;
  filteredSummary: (matched: string, total: string) => string;
  boardRegionLabel: string;
  listRegionLabel: string;
  emptyColumnHint: string;
  emptyListHint: string;
  movePrevLabel: (title: string, targetColumn: string) => string;
  moveNextLabel: (title: string, targetColumn: string) => string;
  movedAnnouncement: (title: string, targetColumn: string) => string;
  changeColumnLabel: (title: string) => string;
  detailHeading: string;
  noDescriptionHint: string;
  unassignedLabel: string;
}

export interface KanbanBoardScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控视图模式（看板 / 列表） */
  viewMode?: KanbanViewMode;
  /** 非受控初始视图模式 */
  defaultViewMode?: KanbanViewMode;
  /** 视图模式变更回调 */
  onViewModeChange?: (mode: KanbanViewMode) => void;
  /** 受控优先级筛选 */
  priorityFilter?: KanbanPriorityFilter;
  /** 非受控初始优先级筛选 */
  defaultPriorityFilter?: KanbanPriorityFilter;
  /** 优先级筛选变更回调 */
  onPriorityFilterChange?: (priority: KanbanPriorityFilter) => void;
  /** 受控选中任务 ID */
  selectedIssueId?: string;
  /** 非受控初始选中任务 ID */
  defaultSelectedIssueId?: string;
  /** 点击卡片或列表项打开任务详情回调 */
  onSelectIssue?: (issueId: string) => void;
  /** 任务跨列移动回调（拖拽、快捷按钮或键盘移动） */
  onMoveIssue?: (payload: KanbanMoveIssuePayload) => void;
  /** 新建任务回调 */
  onCreateIssue?: (issue: KanbanIssue) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<KanbanBoardLabels>;
}

export type KanbanBoardScreenProps<TSource = KanbanBoardData> = KanbanBoardScreenBaseProps &
  DataSourceProps<KanbanBoardData, TSource>;
