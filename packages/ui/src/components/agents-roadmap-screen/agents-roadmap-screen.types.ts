/**
 * AgentsRoadmapScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 路线图任务推进状态 */
export type AgentsRoadmapStatus = "on_track" | "delayed" | "awaiting_approval" | "blocked";

/** 顶部状态筛选枚举 */
export type AgentsRoadmapStatusFilter = "all" | AgentsRoadmapStatus;

/** 负责执行路线图工作的智能体 */
export interface AgentsRoadmapAgent {
  id: string;
  name: string;
  role: string;
  initials?: string;
}

/** 逐日时间轴上的日期刻度 */
export interface AgentsRoadmapDay {
  date: string;
  label: string;
  weekday: string;
  weekLabel?: string;
  isToday?: boolean;
  isWeekend?: boolean;
}

/** 甘特轨道上的单条智能体工作项 */
export interface AgentsRoadmapTask {
  id: string;
  title: string;
  agentId: string;
  status: AgentsRoadmapStatus;
  startDayIndex: number;
  durationDays: number;
  milestoneLabel?: string;
  progressPercent?: number;
  overdueDays?: number;
  dependencyLabel?: string;
  summary?: string;
  deliverables?: readonly string[];
  canUnblock?: boolean;
  unblockActionLabel?: string;
}

/** AgentsRoadmapScreen 数据模型 */
export interface AgentsRoadmapScreenData {
  title: string;
  subtitle?: string;
  horizonLabel?: string;
  days: readonly AgentsRoadmapDay[];
  agents: readonly AgentsRoadmapAgent[];
  tasks: readonly AgentsRoadmapTask[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentsRoadmapScreenLabels extends DataStateLabels {
  filterRegionLabel: string;
  timelineRegionLabel: string;
  detailRegionLabel: string;
  statusAll: string;
  statusOnTrack: string;
  statusDelayed: string;
  statusAwaitingApproval: string;
  statusBlocked: string;
  agentFilterLabel: string;
  allAgentsOption: string;
  tasksSummary: (visible: string, total: string) => string;
  todayTag: string;
  overdueBadge: (days: string) => string;
  blockedPrefix: string;
  trackColumnHeading: string;
  ownerHeading: string;
  windowHeading: string;
  milestoneHeading: string;
  dependencyHeading: string;
  deliverablesHeading: string;
  progressHeading: string;
  summaryHeading: string;
  unblockAction: string;
  approveUnblockAction: string;
  unblockedDoneTag: string;
  closeDetailLabel: string;
  noMatchingTasksHint: string;
  daySpanSummary: (start: string, end: string, days: string) => string;
}

export interface AgentsRoadmapScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控状态筛选 */
  statusFilter?: AgentsRoadmapStatusFilter;
  /** 非受控初始状态筛选 */
  defaultStatusFilter?: AgentsRoadmapStatusFilter;
  /** 状态筛选变更回调 */
  onStatusFilterChange?: (status: AgentsRoadmapStatusFilter) => void;
  /** 受控智能体筛选（"all" 或智能体 ID） */
  agentFilter?: string;
  /** 非受控初始智能体筛选 */
  defaultAgentFilter?: string;
  /** 智能体筛选变更回调 */
  onAgentFilterChange?: (agentId: string) => void;
  /** 受控当前选中任务 ID */
  selectedTaskId?: string;
  /** 非受控初始选中任务 ID */
  defaultSelectedTaskId?: string;
  /** 点击选中时间轴任务条时触发 */
  onSelectTask?: (task: AgentsRoadmapTask) => void;
  /** 点击解除阻塞/审批放行按钮时触发 */
  onUnblockTask?: (task: AgentsRoadmapTask) => void;
  /** 自定义计数与天数格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentsRoadmapScreenLabels>;
}

export type AgentsRoadmapScreenProps<TSource = AgentsRoadmapScreenData> =
  AgentsRoadmapScreenBaseProps & DataSourceProps<AgentsRoadmapScreenData, TSource>;
