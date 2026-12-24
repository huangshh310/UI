import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type TaskBoardStyleVariant = "clean" | "classic";
export type TaskPriorityLevel = 0 | 1 | 2 | 3 | 4;
export type TaskStatusIconKind = "todo" | "review" | "progress" | "done";

export interface TaskStatusColumn {
  id: string;
  label: string;
  icon?: TaskStatusIconKind;
}

export interface TaskLabelDef {
  id: string;
  label: string;
  color: string;
}

export interface TaskPerson {
  id: string;
  name: string;
  avatar?: string;
  tint?: string;
}

export interface TaskSubtasks {
  done: number;
  total: number;
}

export interface TaskItem {
  id: string;
  key: string;
  title: string;
  status: string;
  priority: TaskPriorityLevel;
  estimate?: string;
  labels: readonly string[];
  assignee?: string;
  dueIn?: number;
  subtasks?: TaskSubtasks;
  pullRequest?: string;
  created: string;
}

export interface TaskBoardData {
  path?: readonly string[];
  statuses: readonly TaskStatusColumn[];
  labels?: readonly TaskLabelDef[];
  people?: readonly TaskPerson[];
  tasks: readonly TaskItem[];
}

export interface TaskBoardTextLabels extends DataStateLabels {
  regionLabel: string;
  favoriteAddLabel: string;
  favoriteRemoveLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filterButtonLabel: string;
  clearFilterLabel: string;
  compactButtonLabel: string;
  countSummary: (visible: number, total: number, filtered: boolean) => string;
  addTaskAriaLabel: (columnLabel: string) => string;
  newTaskPlaceholder: string;
  emptyColumnLabel: string;
  emptyBoardLabel: string;
  showMoreLabel: (remaining: number) => string;
  noLabelsText: string;
  estimatePrefix: string;
  createdPrefix: string;
  dueTodayLabel: string;
  dueDaysLabel: (days: number) => string;
  dueLateLabel: (days: number) => string;
  panelCloseLabel: string;
  panelTitleAriaLabel: string;
  propStatus: string;
  propPriority: string;
  propLabels: string;
  propAssignee: string;
  deleteTaskAction: string;
  priorityNames: Record<TaskPriorityLevel, string>;
}

export interface TaskBoardBaseProps
  extends Omit<ComponentProps<"section">, "title" | "onChange">, DataStatusProps {
  variant?: TaskBoardStyleVariant;
  path?: readonly string[];
  statuses?: readonly TaskStatusColumn[];
  labels?: readonly TaskLabelDef[];
  people?: readonly TaskPerson[];
  tasks?: readonly TaskItem[];
  defaultCompact?: boolean;
  defaultFavorite?: boolean;
  pageSize?: number;
  textLabels?: Partial<TaskBoardTextLabels>;
  onChange?: (tasks: TaskItem[]) => void;
  onFavoriteChange?: (favorite: boolean) => void;
}

export type TaskBoardProps<TSource = TaskBoardData> = TaskBoardBaseProps &
  DataSourceProps<TaskBoardData, TSource>;
