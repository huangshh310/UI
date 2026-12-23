// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * KanbanBoardScreen：按优先级与状态组织的任务看板与列表双视图工作台。
 * 支持看板/列表双视图切换、搜索、优先级筛选、排序、新建任务以及拖拽/键盘/按钮跨列移动。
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
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Calendar,
  KanbanSquare,
  LayoutList,
  Plus,
  RotateCcw,
  Search,
  User,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type DragEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const kanbanBoardRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[700px] min-h-[560px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const kanbanPriorityBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      priority: {
        urgent: "bg-destructive/12 text-destructive",
        high: "bg-warning/14 text-warning",
        medium: "bg-info/12 text-info",
        low: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { priority: "medium" },
  },
);

export const kanbanColumnDotVariants = cva("inline-block size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      neutral: "bg-muted-foreground",
      primary: "bg-signal",
      warning: "bg-warning",
      success: "bg-success",
      destructive: "bg-destructive",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export const kanbanColumnShellVariants = cva(
  "box-border flex w-[276px] shrink-0 flex-col rounded-xl border-0 p-2 transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
  {
    variants: {
      dropTarget: {
        false: "bg-secondary/45",
        true: "bg-signal/8 ring-1 ring-signal",
      },
    },
    defaultVariants: { dropTarget: false },
  },
);

export const kanbanIssueCardVariants = cva(
  "group/card box-border flex flex-col gap-2 rounded-lg border-0 bg-card p-3 transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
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

export const kanbanFilterChipVariants = cva(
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

export const kanbanViewSegmentVariants = cva(
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center gap-1.5 rounded-md border-0 px-2 text-[11.5px] font-medium transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false: "bg-transparent text-muted-foreground hover:text-foreground",
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const kanbanPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const kanbanSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const kanbanIconButtonClass =
  "box-border inline-flex size-6 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/80 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";

export const kanbanInputClass =
  "box-border h-7 rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const kanbanSelectClass =
  "box-border h-7 cursor-pointer rounded-md border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none transition-colors duration-(--ui-duration-fast) focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring";

export const kanbanScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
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

const KANBAN_PRIORITY_ORDER: readonly KanbanBoardPriority[] = ["urgent", "high", "medium", "low"];

const PRIORITY_WEIGHT: Readonly<Record<KanbanBoardPriority, number>> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const formatKanbanNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isKanbanBoardDataEmpty = (data?: KanbanBoardData): boolean => {
  if (!data) return true;
  return data.columns.length === 0 && data.issues.length === 0;
};

const getKanbanPriorityLabel = (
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

const filterAndSortKanbanIssues = (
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

const mergeKanbanIssues = (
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

const useKanbanControlledState = <T,>(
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

const stripKanbanScreenProps = (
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
interface KanbanCreateDialogProps {
  open: boolean;
  columns: readonly KanbanColumn[];
  defaultColumnId: string;
  labels: KanbanBoardLabels;
  onClose: () => void;
  onSubmit: (input: KanbanCreateIssueInput) => void;
}

interface KanbanCreateDraft {
  title: string;
  columnId: string;
  priority: KanbanBoardPriority;
  assignee: string;
  dueDate: string;
}

const KanbanCreateMetaFields = ({
  uid,
  draft,
  columns,
  labels,
  onPatch,
}: {
  uid: string;
  draft: KanbanCreateDraft;
  columns: readonly KanbanColumn[];
  labels: KanbanBoardLabels;
  onPatch: (patch: Partial<KanbanCreateDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[480px]:grid-cols-2">
    <label htmlFor={`${uid}-col`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldColumn}</span>
      <select
        id={`${uid}-col`}
        value={draft.columnId}
        onChange={(event) => onPatch({ columnId: event.target.value })}
        className={kanbanSelectClass}
      >
        {columns.map((column) => (
          <option key={column.id} value={column.id}>
            {column.title}
          </option>
        ))}
      </select>
    </label>
    <label htmlFor={`${uid}-priority`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldPriority}</span>
      <select
        id={`${uid}-priority`}
        value={draft.priority}
        onChange={(event) => onPatch({ priority: event.target.value as KanbanBoardPriority })}
        className={kanbanSelectClass}
      >
        {KANBAN_PRIORITY_ORDER.map((level) => (
          <option key={level} value={level}>
            {getKanbanPriorityLabel(level, labels)}
          </option>
        ))}
      </select>
    </label>
  </div>
);

const KanbanCreateDetailFields = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: KanbanCreateDraft;
  labels: KanbanBoardLabels;
  onPatch: (patch: Partial<KanbanCreateDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[480px]:grid-cols-2">
    <label htmlFor={`${uid}-assignee`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldAssignee}</span>
      <input
        id={`${uid}-assignee`}
        type="text"
        value={draft.assignee}
        onChange={(event) => onPatch({ assignee: event.target.value })}
        className={kanbanInputClass}
      />
    </label>
    <label htmlFor={`${uid}-due`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldDueDate}</span>
      <input
        id={`${uid}-due`}
        type="text"
        placeholder="YYYY-MM-DD"
        value={draft.dueDate}
        onChange={(event) => onPatch({ dueDate: event.target.value })}
        className={kanbanInputClass}
      />
    </label>
  </div>
);

const buildKanbanIssueInput = (
  draft: KanbanCreateDraft,
  columns: readonly KanbanColumn[],
): KanbanCreateIssueInput | null => {
  const title = draft.title.trim();
  if (!title) return null;
  return {
    title,
    columnId: draft.columnId || columns[0]?.id || "",
    priority: draft.priority,
    assignee: draft.assignee.trim() || undefined,
    dueDate: draft.dueDate.trim() || undefined,
  };
};

const KanbanCreateFormFooter = ({
  labels,
  onClose,
}: {
  labels: KanbanBoardLabels;
  onClose: () => void;
}) => (
  <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-3">
    <button type="button" onClick={onClose} className={kanbanSecondaryButtonClass}>
      {labels.cancelAction}
    </button>
    <button type="submit" className={kanbanPrimaryButtonClass}>
      {labels.confirmCreate}
    </button>
  </div>
);

const KanbanCreateIssueForm = (props: Omit<KanbanCreateDialogProps, "open">) => {
  const uid = useId();
  const [draft, setDraft] = useState<KanbanCreateDraft>({
    title: "",
    columnId: props.defaultColumnId || props.columns[0]?.id || "",
    priority: "medium",
    assignee: "",
    dueDate: "",
  });
  const patchDraft = (patch: Partial<KanbanCreateDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = buildKanbanIssueInput(draft, props.columns);
    if (input) props.onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor={`${uid}-title`} className="flex flex-col gap-1 text-xs text-foreground">
        <span>{props.labels.fieldTitle}</span>
        <input
          id={`${uid}-title`}
          type="text"
          required
          value={draft.title}
          onChange={(event) => patchDraft({ title: event.target.value })}
          className={kanbanInputClass}
        />
      </label>
      <KanbanCreateMetaFields
        uid={uid}
        draft={draft}
        columns={props.columns}
        labels={props.labels}
        onPatch={patchDraft}
      />
      <KanbanCreateDetailFields
        uid={uid}
        draft={draft}
        labels={props.labels}
        onPatch={patchDraft}
      />
      <KanbanCreateFormFooter labels={props.labels} onClose={props.onClose} />
    </form>
  );
};

const KanbanCreateDialog = ({
  open,
  columns,
  defaultColumnId,
  labels,
  onClose,
  onSubmit,
}: KanbanCreateDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="kanban-create-dialog"
        className="static m-0 box-border w-full max-w-md rounded-2xl border border-border/60 bg-card p-4 text-foreground shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.createDialogTitle}
          </h2>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={kanbanIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <KanbanCreateIssueForm
          columns={columns}
          defaultColumnId={defaultColumnId}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
const KanbanViewSwitcher = ({
  viewMode,
  labels,
  onViewModeChange,
}: {
  viewMode: KanbanViewMode;
  labels: KanbanBoardLabels;
  onViewModeChange: (mode: KanbanViewMode) => void;
}) => (
  <fieldset
    data-slot="kanban-view-switcher"
    className="m-0 inline-flex items-center gap-0.5 rounded-lg border-0 bg-secondary/65 p-0.5"
  >
    <legend className="sr-only">{labels.viewSwitcherLegend}</legend>
    <button
      type="button"
      aria-pressed={viewMode === "board"}
      onClick={() => onViewModeChange("board")}
      className={kanbanViewSegmentVariants({ active: viewMode === "board" })}
    >
      <KanbanSquare className="size-3.5" aria-hidden="true" />
      {labels.boardViewLabel}
    </button>
    <button
      type="button"
      aria-pressed={viewMode === "list"}
      onClick={() => onViewModeChange("list")}
      className={kanbanViewSegmentVariants({ active: viewMode === "list" })}
    >
      <LayoutList className="size-3.5" aria-hidden="true" />
      {labels.listViewLabel}
    </button>
  </fieldset>
);

interface KanbanHeaderBarProps {
  title: string;
  subtitle?: string;
  totalCount: number;
  viewMode: KanbanViewMode;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onViewModeChange: (mode: KanbanViewMode) => void;
  onOpenCreate: () => void;
}

const KanbanHeaderBar = (props: KanbanHeaderBarProps) => (
  <header
    data-slot="kanban-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <KanbanSquare className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {props.title}
      </h2>
      {props.subtitle && (
        <>
          <span aria-hidden="true" className="hidden text-xs text-muted-foreground @[640px]:inline">
            /
          </span>
          <span className="hidden truncate text-xs text-muted-foreground @[640px]:inline">
            {props.subtitle}
          </span>
        </>
      )}
      <span className="shrink-0 rounded-full bg-secondary/70 px-2 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.issuesCount(formatKanbanNumber(props.totalCount, props.formatValue))}
      </span>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <KanbanViewSwitcher
        viewMode={props.viewMode}
        labels={props.labels}
        onViewModeChange={props.onViewModeChange}
      />
      <button type="button" onClick={props.onOpenCreate} className={kanbanPrimaryButtonClass}>
        <Plus className="size-3.5" aria-hidden="true" />
        {props.labels.createIssue}
      </button>
    </div>
  </header>
);

const KanbanSearchField = ({
  query,
  labels,
  onQueryChange,
}: {
  query: string;
  labels: KanbanBoardLabels;
  onQueryChange: (query: string) => void;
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
      className={`${kanbanInputClass} w-52 pl-7 pr-7`}
    />
    {query && (
      <button
        type="button"
        aria-label={labels.clearSearchLabel}
        onClick={() => onQueryChange("")}
        className={`${kanbanIconButtonClass} absolute right-0.5`}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const KanbanPriorityChips = ({
  priorityFilter,
  labels,
  onPriorityFilterChange,
}: {
  priorityFilter: KanbanPriorityFilter;
  labels: KanbanBoardLabels;
  onPriorityFilterChange: (priority: KanbanPriorityFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.priorityFilterLegend}</legend>
    <button
      type="button"
      aria-pressed={priorityFilter === "all"}
      onClick={() => onPriorityFilterChange("all")}
      className={kanbanFilterChipVariants({ active: priorityFilter === "all" })}
    >
      {labels.priorityAll}
    </button>
    {KANBAN_PRIORITY_ORDER.map((priority) => (
      <button
        key={priority}
        type="button"
        aria-pressed={priorityFilter === priority}
        onClick={() => onPriorityFilterChange(priority)}
        className={kanbanFilterChipVariants({ active: priorityFilter === priority })}
      >
        {getKanbanPriorityLabel(priority, labels)}
      </button>
    ))}
  </fieldset>
);

interface KanbanFilterBarProps {
  query: string;
  priorityFilter: KanbanPriorityFilter;
  sortBy: KanbanSortBy;
  matchedCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onQueryChange: (query: string) => void;
  onPriorityFilterChange: (priority: KanbanPriorityFilter) => void;
  onSortByChange: (sortBy: KanbanSortBy) => void;
  onResetFilters: () => void;
}

const KanbanFilterBar = (props: KanbanFilterBarProps) => (
  <div
    data-slot="kanban-filter-bar"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex flex-wrap items-center gap-2">
      <KanbanSearchField
        query={props.query}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
      />
      <KanbanPriorityChips
        priorityFilter={props.priorityFilter}
        labels={props.labels}
        onPriorityFilterChange={props.onPriorityFilterChange}
      />
    </div>
    <div className="flex items-center gap-2">
      <select
        aria-label={props.labels.sortLabel}
        value={props.sortBy}
        onChange={(event) => props.onSortByChange(event.target.value as KanbanSortBy)}
        className={kanbanSelectClass}
      >
        <option value="default">{props.labels.sortDefault}</option>
        <option value="priority">{props.labels.sortPriority}</option>
        <option value="dueDate">{props.labels.sortDueDate}</option>
        <option value="key">{props.labels.sortKey}</option>
      </select>
      <span className="text-[11.5px] text-muted-foreground tabular-nums">
        {props.labels.filteredSummary(
          formatKanbanNumber(props.matchedCount, props.formatValue),
          formatKanbanNumber(props.totalCount, props.formatValue),
        )}
      </span>
      {props.hasActiveFilters && (
        <button type="button" onClick={props.onResetFilters} className={kanbanSecondaryButtonClass}>
          <RotateCcw className="size-3" aria-hidden="true" />
          {props.labels.resetFilters}
        </button>
      )}
    </div>
  </div>
);
interface KanbanBoardViewProps {
  columns: readonly KanbanColumn[];
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
  onQuickAddToColumn: (columnId: string) => void;
}

interface KanbanIssueCardProps {
  issue: KanbanIssue;
  prevColumn?: KanbanColumn;
  nextColumn?: KanbanColumn;
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelect: (issueId: string) => void;
  onMove: (issueId: string, targetColumnId: string) => void;
  onDragStartIssue: (issueId: string) => void;
}

const KanbanIssueCardFooter = ({
  issue,
  prevColumn,
  nextColumn,
  labels,
  onMove,
}: Pick<KanbanIssueCardProps, "issue" | "prevColumn" | "nextColumn" | "labels" | "onMove">) => (
  <div className="flex items-center justify-between gap-2 border-t border-border/50 pt-2">
    <div className="flex min-w-0 items-center gap-2.5 text-[11px] text-muted-foreground">
      <span className="inline-flex min-w-0 items-center gap-1 truncate">
        <User className="size-3 shrink-0" aria-hidden="true" />
        <span className="truncate">{issue.assignee ?? labels.unassignedLabel}</span>
      </span>
      {issue.dueDate && (
        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[10.5px] tabular-nums">
          <Calendar className="size-3 shrink-0" aria-hidden="true" />
          {issue.dueDate}
        </span>
      )}
    </div>
    <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-(--ui-duration-fast) group-hover/card:opacity-100 group-focus-within/card:opacity-100">
      <button
        type="button"
        disabled={!prevColumn}
        aria-label={labels.movePrevLabel(issue.title, prevColumn?.title ?? "")}
        onClick={() => prevColumn && onMove(issue.id, prevColumn.id)}
        className={kanbanIconButtonClass}
      >
        <ArrowLeft className="size-3" aria-hidden="true" />
      </button>
      <button
        type="button"
        disabled={!nextColumn}
        aria-label={labels.moveNextLabel(issue.title, nextColumn?.title ?? "")}
        onClick={() => nextColumn && onMove(issue.id, nextColumn.id)}
        className={kanbanIconButtonClass}
      >
        <ArrowRight className="size-3" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const KanbanIssueCardBody = ({
  issue,
  selected,
  labels,
  onSelect,
  onKeyDown,
}: {
  issue: KanbanIssue;
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className="box-border flex w-full cursor-pointer appearance-none flex-col gap-1.5 rounded-md border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="font-mono text-[10.5px] text-muted-foreground">{issue.key}</span>
      <span className={kanbanPriorityBadgeVariants({ priority: issue.priority })}>
        {getKanbanPriorityLabel(issue.priority, labels)}
      </span>
    </div>
    <span className="text-[12.5px] font-medium leading-snug text-foreground">{issue.title}</span>
    {issue.tags && issue.tags.length > 0 && (
      <div className="flex flex-wrap gap-1">
        {issue.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
          >
            {tag}
          </span>
        ))}
      </div>
    )}
  </button>
);

const KanbanIssueCard = (props: KanbanIssueCardProps) => {
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!event.altKey) return;
    if (event.key === "ArrowLeft" && props.prevColumn) {
      event.preventDefault();
      props.onMove(props.issue.id, props.prevColumn.id);
    } else if (event.key === "ArrowRight" && props.nextColumn) {
      event.preventDefault();
      props.onMove(props.issue.id, props.nextColumn.id);
    }
  };

  return (
    <div
      draggable
      data-slot="kanban-issue-card"
      data-issue-id={props.issue.id}
      data-priority={props.issue.priority}
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", props.issue.id);
        event.dataTransfer.effectAllowed = "move";
        props.onDragStartIssue(props.issue.id);
      }}
      className={kanbanIssueCardVariants({ selected: props.selected })}
    >
      <KanbanIssueCardBody
        issue={props.issue}
        selected={props.selected}
        labels={props.labels}
        onSelect={() => props.onSelect(props.issue.id)}
        onKeyDown={handleKeyDown}
      />
      <KanbanIssueCardFooter
        issue={props.issue}
        prevColumn={props.prevColumn}
        nextColumn={props.nextColumn}
        labels={props.labels}
        onMove={props.onMove}
      />
    </div>
  );
};

interface KanbanColumnLaneProps {
  column: KanbanColumn;
  prevColumn?: KanbanColumn;
  nextColumn?: KanbanColumn;
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  isDropTarget: boolean;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onDragOverColumn: (columnId: string, event: DragEvent<HTMLDivElement>) => void;
  onDragLeaveColumn: () => void;
  onDropColumn: (columnId: string, event: DragEvent<HTMLDivElement>) => void;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
  onDragStartIssue: (issueId: string) => void;
  onQuickAdd: (columnId: string) => void;
}

const KanbanColumnHeader = ({
  column,
  count,
  labels,
  formatValue,
  onQuickAdd,
}: {
  column: KanbanColumn;
  count: number;
  labels: KanbanBoardLabels;
  formatValue?: (value: number) => string;
  onQuickAdd: () => void;
}) => (
  <div className="flex items-center justify-between gap-2 px-1.5 pt-0.5 pb-2">
    <div className="flex min-w-0 items-center gap-2">
      <span className={kanbanColumnDotVariants({ tone: column.tone })} aria-hidden="true" />
      <h2 className="m-0 truncate text-[11px] font-semibold tracking-[0.04em] text-foreground uppercase">
        {column.title}
      </h2>
      <span className="rounded-md bg-secondary/80 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {formatKanbanNumber(count, formatValue)}
      </span>
    </div>
    <button
      type="button"
      aria-label={labels.addToColumnLabel(column.title)}
      onClick={onQuickAdd}
      className={kanbanIconButtonClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
    </button>
  </div>
);

const KanbanColumnLane = (props: KanbanColumnLaneProps) => (
  <div
    data-slot="kanban-column"
    data-column-id={props.column.id}
    data-drop-target={props.isDropTarget ? "true" : undefined}
    onDragOver={(event) => props.onDragOverColumn(props.column.id, event)}
    onDragLeave={props.onDragLeaveColumn}
    onDrop={(event) => props.onDropColumn(props.column.id, event)}
    className={kanbanColumnShellVariants({ dropTarget: props.isDropTarget })}
  >
    <KanbanColumnHeader
      column={props.column}
      count={props.issues.length}
      labels={props.labels}
      formatValue={props.formatValue}
      onQuickAdd={() => props.onQuickAdd(props.column.id)}
    />
    <div className="flex flex-1 flex-col gap-2 p-0.5">
      {props.issues.length === 0 ? (
        <p className="m-0 rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
          {props.labels.emptyColumnHint}
        </p>
      ) : (
        props.issues.map((issue) => (
          <KanbanIssueCard
            key={issue.id}
            issue={issue}
            prevColumn={props.prevColumn}
            nextColumn={props.nextColumn}
            selected={issue.id === props.selectedIssueId}
            labels={props.labels}
            onSelect={props.onSelectIssue}
            onMove={props.onMoveIssue}
            onDragStartIssue={props.onDragStartIssue}
          />
        ))
      )}
    </div>
  </div>
);

const KanbanBoardView = (props: KanbanBoardViewProps) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropColumnId, setDropColumnId] = useState<string | null>(null);

  const handleDragOver = (columnId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    if (dropColumnId !== columnId) setDropColumnId(columnId);
  };

  const handleDrop = (columnId: string, event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const issueId = event.dataTransfer.getData("text/plain") || draggingId;
    setDraggingId(null);
    setDropColumnId(null);
    if (issueId) props.onMoveIssue(issueId, columnId);
  };

  return (
    <section data-slot="kanban-board-view" className="flex min-h-0 flex-1 flex-col bg-card">
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${kanbanScrollAreaClass} flex items-start gap-3 p-4`}
      >
        {props.columns.map((column, index) => (
          <KanbanColumnLane
            key={column.id}
            column={column}
            prevColumn={index > 0 ? props.columns[index - 1] : undefined}
            nextColumn={index < props.columns.length - 1 ? props.columns[index + 1] : undefined}
            issues={props.issues.filter((issue) => issue.columnId === column.id)}
            selectedIssueId={props.selectedIssueId}
            isDropTarget={dropColumnId === column.id}
            labels={props.labels}
            formatValue={props.formatValue}
            onDragOverColumn={handleDragOver}
            onDragLeaveColumn={() => setDropColumnId(null)}
            onDropColumn={handleDrop}
            onSelectIssue={props.onSelectIssue}
            onMoveIssue={props.onMoveIssue}
            onDragStartIssue={setDraggingId}
            onQuickAdd={props.onQuickAddToColumn}
          />
        ))}
      </div>
    </section>
  );
};
interface KanbanListViewProps {
  columns: readonly KanbanColumn[];
  issues: readonly KanbanIssue[];
  selectedIssueId: string;
  sortBy: KanbanSortBy;
  labels: KanbanBoardLabels;
  onSortByChange: (sortBy: KanbanSortBy) => void;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}

const HEAD_CELL_CLASS =
  "border-b border-border/60 bg-card px-3.5 py-2 text-left text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase";

const KanbanListSortHeader = ({
  field,
  label,
  activeSort,
  onSort,
}: {
  field: Exclude<KanbanSortBy, "default">;
  label: string;
  activeSort: KanbanSortBy;
  onSort: (next: KanbanSortBy) => void;
}) => {
  const active = activeSort === field;
  const Icon = active ? ArrowUp : ArrowUpDown;
  return (
    <th scope="col" aria-sort={active ? "ascending" : "none"} className={HEAD_CELL_CLASS}>
      <button
        type="button"
        onClick={() => onSort(active ? "default" : field)}
        className="box-border inline-flex cursor-pointer appearance-none items-center gap-1 border-0 bg-transparent p-0 text-[10.5px] font-semibold tracking-[0.04em] text-muted-foreground uppercase outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {label}
        <Icon className="size-3 shrink-0" aria-hidden="true" />
      </button>
    </th>
  );
};

const KanbanListTableHead = ({
  sortBy,
  labels,
  onSortByChange,
}: {
  sortBy: KanbanSortBy;
  labels: KanbanBoardLabels;
  onSortByChange: (sortBy: KanbanSortBy) => void;
}) => (
  <thead className="sticky top-0 z-10">
    <tr>
      <KanbanListSortHeader
        field="key"
        label={labels.fieldKey}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldTitle}
      </th>
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldColumn}
      </th>
      <KanbanListSortHeader
        field="priority"
        label={labels.fieldPriority}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
      <th scope="col" className={HEAD_CELL_CLASS}>
        {labels.fieldAssignee}
      </th>
      <KanbanListSortHeader
        field="dueDate"
        label={labels.fieldDueDate}
        activeSort={sortBy}
        onSort={onSortByChange}
      />
    </tr>
  </thead>
);

const KanbanListColumnCell = ({
  issue,
  columns,
  labels,
  onMoveIssue,
}: {
  issue: KanbanIssue;
  columns: readonly KanbanColumn[];
  labels: KanbanBoardLabels;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}) => {
  const activeColumn = columns.find((column) => column.id === issue.columnId);
  return (
    <td className="border-b border-border/60 px-3.5 py-2">
      <div className="inline-flex items-center gap-1.5">
        <span
          className={kanbanColumnDotVariants({ tone: activeColumn?.tone ?? "neutral" })}
          aria-hidden="true"
        />
        <select
          aria-label={labels.changeColumnLabel(issue.title)}
          value={issue.columnId}
          onChange={(event) => onMoveIssue(issue.id, event.target.value)}
          className={kanbanSelectClass}
        >
          {columns.map((column) => (
            <option key={column.id} value={column.id}>
              {column.title}
            </option>
          ))}
        </select>
      </div>
    </td>
  );
};

const CELL_CLASS = "border-b border-border/60 px-3.5 py-2";

const KanbanListTitleCell = ({
  issue,
  selected,
  onSelectIssue,
}: {
  issue: KanbanIssue;
  selected: boolean;
  onSelectIssue: (issueId: string) => void;
}) => (
  <td className={CELL_CLASS}>
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-pressed={selected}
        onClick={() => onSelectIssue(issue.id)}
        className="box-border cursor-pointer appearance-none border-0 bg-transparent p-0 text-left text-[12.5px] font-medium text-foreground outline-none hover:text-signal focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {issue.title}
      </button>
      {issue.tags?.map((tag) => (
        <span
          key={tag}
          className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
        >
          {tag}
        </span>
      ))}
    </div>
  </td>
);

const KanbanListRow = (props: {
  issue: KanbanIssue;
  columns: readonly KanbanColumn[];
  selected: boolean;
  labels: KanbanBoardLabels;
  onSelectIssue: (issueId: string) => void;
  onMoveIssue: (issueId: string, targetColumnId: string) => void;
}) => (
  <tr
    data-slot="kanban-list-row"
    data-issue-id={props.issue.id}
    data-selected={props.selected ? "true" : undefined}
    className={
      props.selected
        ? "bg-signal/6 shadow-[inset_2px_0_0_var(--ui-signal)] transition-colors duration-(--ui-duration-fast)"
        : "bg-card transition-colors duration-(--ui-duration-fast) hover:bg-secondary/35"
    }
  >
    <td className={`${CELL_CLASS} font-mono text-[11px] text-muted-foreground`}>
      {props.issue.key}
    </td>
    <KanbanListTitleCell
      issue={props.issue}
      selected={props.selected}
      onSelectIssue={props.onSelectIssue}
    />
    <KanbanListColumnCell
      issue={props.issue}
      columns={props.columns}
      labels={props.labels}
      onMoveIssue={props.onMoveIssue}
    />
    <td className={CELL_CLASS}>
      <span className={kanbanPriorityBadgeVariants({ priority: props.issue.priority })}>
        {getKanbanPriorityLabel(props.issue.priority, props.labels)}
      </span>
    </td>
    <td className={`${CELL_CLASS} text-xs text-muted-foreground`}>
      <span className="inline-flex items-center gap-1.5">
        <User className="size-3 shrink-0" aria-hidden="true" />
        {props.issue.assignee ?? props.labels.unassignedLabel}
      </span>
    </td>
    <td className={`${CELL_CLASS} font-mono text-[11px] text-muted-foreground tabular-nums`}>
      {props.issue.dueDate ?? "—"}
    </td>
  </tr>
);

const KanbanListView = (props: KanbanListViewProps) => (
  <section data-slot="kanban-list-view" className="flex min-h-0 flex-1 flex-col bg-card">
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={kanbanScrollAreaClass}
    >
      <table className="w-full min-w-[640px] border-collapse text-left">
        <KanbanListTableHead
          sortBy={props.sortBy}
          labels={props.labels}
          onSortByChange={props.onSortByChange}
        />
        <tbody>
          {props.issues.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-xs text-muted-foreground">
                {props.labels.emptyListHint}
              </td>
            </tr>
          ) : (
            props.issues.map((issue) => (
              <KanbanListRow
                key={issue.id}
                issue={issue}
                columns={props.columns}
                selected={issue.id === props.selectedIssueId}
                labels={props.labels}
                onSelectIssue={props.onSelectIssue}
                onMoveIssue={props.onMoveIssue}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  </section>
);

const KanbanDetailStrip = ({
  issue,
  column,
  labels,
}: {
  issue?: KanbanIssue;
  column?: KanbanColumn;
  labels: KanbanBoardLabels;
}) => {
  if (!issue) return null;

  return (
    <footer
      data-slot="kanban-detail-strip"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border/60 bg-card px-4 py-2 text-xs"
    >
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <span className="font-mono text-[11px] text-muted-foreground">{issue.key}</span>
        <span className="font-medium text-foreground">
          {labels.detailHeading}：{issue.title}
        </span>
        {column && (
          <span className="inline-flex items-center gap-1.5 rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[10.5px] font-medium text-foreground">
            <span className={kanbanColumnDotVariants({ tone: column.tone })} aria-hidden="true" />
            {column.title}
          </span>
        )}
        <span className={kanbanPriorityBadgeVariants({ priority: issue.priority })}>
          {getKanbanPriorityLabel(issue.priority, labels)}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <User className="size-3 shrink-0" aria-hidden="true" />
          {issue.assignee ?? labels.unassignedLabel}
        </span>
        {issue.dueDate && (
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            <Calendar className="size-3 shrink-0" aria-hidden="true" />
            {issue.dueDate}
          </span>
        )}
      </div>
      <p className="m-0 truncate text-muted-foreground">
        {issue.description ?? labels.noDescriptionHint}
      </p>
    </footer>
  );
};
const EMPTY_KANBAN_DATA: KanbanBoardData = { title: "", columns: [], issues: [] };

const useKanbanControlsState = <TSource,>(
  props: KanbanBoardScreenProps<TSource>,
  model: KanbanBoardData,
) => {
  const [viewMode, setViewMode] = useKanbanControlledState<KanbanViewMode>(
    props.viewMode,
    props.defaultViewMode ?? "board",
    props.onViewModeChange,
  );
  const [priorityFilter, setPriorityFilter] = useKanbanControlledState<KanbanPriorityFilter>(
    props.priorityFilter,
    props.defaultPriorityFilter ?? "all",
    props.onPriorityFilterChange,
  );
  const [selectedIssueId, setSelectedIssueId] = useKanbanControlledState(
    props.selectedIssueId,
    props.defaultSelectedIssueId ?? model.issues[0]?.id ?? "",
    props.onSelectIssue,
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<KanbanSortBy>("default");
  const [createTargetColumnId, setCreateTargetColumnId] = useState<string | null>(null);

  return {
    viewMode,
    setViewMode,
    priorityFilter,
    setPriorityFilter,
    selectedIssueId,
    setSelectedIssueId,
    query,
    setQuery,
    sortBy,
    setSortBy,
    createTargetColumnId,
    setCreateTargetColumnId,
  };
};

const useKanbanScreenState = <TSource,>(props: KanbanBoardScreenProps<TSource>) => {
  const adapted = useAdaptedData<KanbanBoardData, TSource>(props);
  const model = adapted ?? EMPTY_KANBAN_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_KANBAN_BOARD_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useKanbanControlsState(props, model);
  const [createdIssues, setCreatedIssues] = useState<readonly KanbanIssue[]>([]);
  const [columnOverrides, setColumnOverrides] = useState<Readonly<Record<string, string>>>({});
  const [announcement, setAnnouncement] = useState("");
  const issues = useMemo(
    () => mergeKanbanIssues(model.issues, createdIssues, columnOverrides),
    [model.issues, createdIssues, columnOverrides],
  );
  const filteredIssues = useMemo(
    () =>
      filterAndSortKanbanIssues(issues, controls.priorityFilter, controls.query, controls.sortBy),
    [issues, controls.priorityFilter, controls.query, controls.sortBy],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isKanbanBoardDataEmpty(adapted)),
    controls,
    issues,
    filteredIssues,
    announcement,
    setAnnouncement,
    setCreatedIssues,
    setColumnOverrides,
  };
};

const createKanbanActions = <TSource,>(
  props: KanbanBoardScreenProps<TSource>,
  state: ReturnType<typeof useKanbanScreenState>,
) => ({
  onMoveIssue: (issueId: string, toColumnId: string) => {
    const target = state.issues.find((item) => item.id === issueId);
    if (!target || target.columnId === toColumnId) return;
    const fromColumnId = target.columnId;
    const updated: KanbanIssue = { ...target, columnId: toColumnId };
    state.setColumnOverrides((prev) => ({ ...prev, [issueId]: toColumnId }));
    const column = state.model.columns.find((col) => col.id === toColumnId);
    if (column) state.setAnnouncement(state.labels.movedAnnouncement(target.title, column.title));
    props.onMoveIssue?.({ issueId, fromColumnId, toColumnId, issue: updated });
  },
  onCreateIssue: (input: KanbanCreateIssueInput) => {
    const nextNumber = state.issues.length + 101;
    const created: KanbanIssue = {
      id: `kanban-local-${nextNumber}`,
      key: `TASK-${nextNumber}`,
      ...input,
    };
    state.setCreatedIssues((prev) => [created, ...prev]);
    state.controls.setSelectedIssueId(created.id);
    state.controls.setCreateTargetColumnId(null);
    props.onCreateIssue?.(created);
  },
  onResetFilters: () => {
    state.controls.setQuery("");
    state.controls.setPriorityFilter("all");
    state.controls.setSortBy("default");
  },
});

const KanbanWorkspaceContent = ({
  state,
  actions,
  selectedIssueId,
  formatValue,
}: {
  state: ReturnType<typeof useKanbanScreenState>;
  actions: ReturnType<typeof createKanbanActions>;
  selectedIssueId: string;
  formatValue?: (value: number) => string;
}) =>
  state.controls.viewMode === "board" ? (
    <KanbanBoardView
      columns={state.model.columns}
      issues={state.filteredIssues}
      selectedIssueId={selectedIssueId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectIssue={state.controls.setSelectedIssueId}
      onMoveIssue={actions.onMoveIssue}
      onQuickAddToColumn={(columnId) => state.controls.setCreateTargetColumnId(columnId)}
    />
  ) : (
    <KanbanListView
      columns={state.model.columns}
      issues={state.filteredIssues}
      selectedIssueId={selectedIssueId}
      sortBy={state.controls.sortBy}
      labels={state.labels}
      onSortByChange={state.controls.setSortBy}
      onSelectIssue={state.controls.setSelectedIssueId}
      onMoveIssue={actions.onMoveIssue}
    />
  );

const KanbanWorkspaceBars = ({
  state,
  onResetFilters,
  formatValue,
}: {
  state: ReturnType<typeof useKanbanScreenState>;
  onResetFilters: () => void;
  formatValue?: (value: number) => string;
}) => {
  const hasFilters = Boolean(
    state.controls.query ||
    state.controls.priorityFilter !== "all" ||
    state.controls.sortBy !== "default",
  );
  return (
    <>
      <KanbanHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        totalCount={state.issues.length}
        viewMode={state.controls.viewMode}
        labels={state.labels}
        formatValue={formatValue}
        onViewModeChange={state.controls.setViewMode}
        onOpenCreate={() =>
          state.controls.setCreateTargetColumnId(state.model.columns[0]?.id ?? "")
        }
      />
      <KanbanFilterBar
        query={state.controls.query}
        priorityFilter={state.controls.priorityFilter}
        sortBy={state.controls.sortBy}
        matchedCount={state.filteredIssues.length}
        totalCount={state.issues.length}
        hasActiveFilters={hasFilters}
        labels={state.labels}
        formatValue={formatValue}
        onQueryChange={state.controls.setQuery}
        onPriorityFilterChange={state.controls.setPriorityFilter}
        onSortByChange={state.controls.setSortBy}
        onResetFilters={onResetFilters}
      />
    </>
  );
};

const KanbanScreenWorkspace = (props: {
  state: ReturnType<typeof useKanbanScreenState>;
  actions: ReturnType<typeof createKanbanActions>;
  formatValue?: (value: number) => string;
}) => {
  const { state, actions, formatValue } = props;
  const selectedIssue =
    state.issues.find((item) => item.id === state.controls.selectedIssueId) ??
    state.filteredIssues[0];
  const selectedColumn = state.model.columns.find((col) => col.id === selectedIssue?.columnId);

  return (
    <>
      <KanbanWorkspaceBars
        state={state}
        onResetFilters={actions.onResetFilters}
        formatValue={formatValue}
      />
      <KanbanWorkspaceContent
        state={state}
        actions={actions}
        selectedIssueId={selectedIssue?.id ?? ""}
        formatValue={formatValue}
      />
      <KanbanDetailStrip issue={selectedIssue} column={selectedColumn} labels={state.labels} />
      <output aria-live="polite" className="sr-only">
        {state.announcement}
      </output>
      <KanbanCreateDialog
        open={state.controls.createTargetColumnId !== null}
        columns={state.model.columns}
        defaultColumnId={state.controls.createTargetColumnId ?? ""}
        labels={state.labels}
        onClose={() => state.controls.setCreateTargetColumnId(null)}
        onSubmit={actions.onCreateIssue}
      />
    </>
  );
};

const wrapKanbanShell = <TSource,>(props: KanbanBoardScreenProps<TSource>, content: ReactNode) =>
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

export const KanbanBoardScreen = <TSource = KanbanBoardData,>(
  props: KanbanBoardScreenProps<TSource>,
) => {
  const state = useKanbanScreenState(props);
  const actions = createKanbanActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripKanbanScreenProps(props)}
      data-slot="kanban-board-screen"
      data-view={state.controls.viewMode}
      className={cn(
        kanbanBoardRootVariants({ embedded: isEmbedded }),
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
        className="min-h-0 flex-1"
      >
        <KanbanScreenWorkspace state={state} actions={actions} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  return wrapKanbanShell(props, content);
};
