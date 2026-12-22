/**
 * AgentTasksScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
