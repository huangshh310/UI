/**
 * AgentExecutionsScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
