/**
 * AgentRunScreen 公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 单次智能体运行的整体状态 */
export type AgentRunStatus =
  "running" | "awaiting_approval" | "paused" | "completed" | "failed" | "cancelled";

/** 执行计划步骤状态 */
export type AgentRunStepStatus =
  "pending" | "running" | "waiting_approval" | "completed" | "failed";

/** 工具调用执行状态 */
export type AgentRunToolStatus = "pending" | "running" | "success" | "error";

/** 人工审批状态 */
export type AgentRunApprovalStatus = "pending" | "approved" | "rejected";

/** 审批操作风险等级 */
export type AgentRunRiskLevel = "low" | "medium" | "high";

/** 右侧草稿区展示模式 */
export type AgentRunDraftMode = "review" | "edit";

/** 运行顶部摘要指标 */
export interface AgentRunMetrics {
  elapsedLabel?: string;
  tokenCount?: number;
  toolCallCount?: number;
}

/** 分步执行计划条目 */
export interface AgentRunPlanStep {
  id: string;
  title: string;
  status: AgentRunStepStatus;
  summary?: string;
  durationLabel?: string;
}

/** 可展开查看入参/出参的工具调用条目 */
export interface AgentRunToolCall {
  id: string;
  name: string;
  status: AgentRunToolStatus;
  summary?: string;
  durationLabel?: string;
  input?: unknown;
  output?: unknown;
  errorMessage?: string;
}

/** 待用户决策的人工审批卡条目 */
export interface AgentRunApproval {
  id: string;
  title: string;
  description: string;
  risk: AgentRunRiskLevel;
  status: AgentRunApprovalStatus;
  targetPreview?: string;
  referenceHref?: string;
  decisionNote?: string;
}

/** 右侧可审阅/编辑草稿交付物 */
export interface AgentRunDraft {
  id?: string;
  title: string;
  formatLabel?: string;
  versionLabel?: string;
  content: string;
  highlights?: readonly string[];
  accepted?: boolean;
}

/** AgentRunScreen 完整数据模型 */
export interface AgentRunData {
  runId?: string;
  title?: string;
  goal?: string;
  runStatus?: AgentRunStatus;
  metrics?: AgentRunMetrics;
  planSteps?: readonly AgentRunPlanStep[];
  toolCalls?: readonly AgentRunToolCall[];
  approvals?: readonly AgentRunApproval[];
  draft?: AgentRunDraft;
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentRunLabels extends DataStateLabels {
  executionRegionLabel: string;
  draftPanelLabel: string;
  planHeading: string;
  toolCallsHeading: string;
  approvalHeading: string;
  draftHeading: string;
  pauseAction: string;
  resumeAction: string;
  cancelAction: string;
  rerunAction: string;
  inputLabel: string;
  outputLabel: string;
  errorLabel: string;
  expandToolLabel: string;
  collapseToolLabel: string;
  approvalCommentLabel: string;
  approvalCommentPlaceholder: string;
  approveAction: string;
  rejectAction: string;
  approvedStateLabel: string;
  rejectedStateLabel: string;
  pendingApprovalLabel: string;
  riskLow: string;
  riskMedium: string;
  riskHigh: string;
  openReferenceLink: string;
  blockedLinkNotice: string;
  reviewModeLabel: string;
  editModeLabel: string;
  draftEditorAriaLabel: string;
  draftModeGroupLabel: string;
  copyDraftAction: string;
  copiedDraftLabel: string;
  acceptDraftAction: string;
  acceptedDraftLabel: string;
  resetDraftAction: string;
  modifiedBadgeLabel: string;
  tokensLabel: (count: string) => string;
  stepsProgressLabel: (done: string, total: string) => string;
  statusRunning: string;
  statusAwaitingApproval: string;
  statusPaused: string;
  statusCompleted: string;
  statusFailed: string;
  statusCancelled: string;
  toolPending: string;
  toolRunning: string;
  toolSuccess: string;
  toolError: string;
}

export interface AgentRunBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控运行状态 */
  runStatus?: AgentRunStatus;
  /** 非受控初始运行状态 */
  defaultRunStatus?: AgentRunStatus;
  /** 运行状态变更回调 */
  onRunStatusChange?: (status: AgentRunStatus) => void;
  /** 点击暂停回调 */
  onPause?: () => void;
  /** 点击继续运行回调 */
  onResume?: () => void;
  /** 点击终止运行回调 */
  onCancel?: () => void;
  /** 点击重新运行回调 */
  onRerun?: () => void;
  /** 点击执行计划步骤回调 */
  onSelectStep?: (stepId: string) => void;
  /** 受控展开的工具调用 ID 列表 */
  expandedToolCallIds?: readonly string[];
  /** 非受控初始展开的工具调用 ID 列表 */
  defaultExpandedToolCallIds?: readonly string[];
  /** 展开或折叠工具调用回调 */
  onToggleToolCall?: (toolCallId: string, expanded: boolean) => void;
  /** 人工审批批准回调（附带可选审批意见） */
  onApprove?: (approvalId: string, comment: string) => void;
  /** 人工审批拒绝回调（附带可选审批意见） */
  onReject?: (approvalId: string, comment: string) => void;
  /** 受控右侧草稿展示模式 */
  draftMode?: AgentRunDraftMode;
  /** 非受控右侧草稿初始模式 */
  defaultDraftMode?: AgentRunDraftMode;
  /** 切换审阅/编辑模式回调 */
  onDraftModeChange?: (mode: AgentRunDraftMode) => void;
  /** 受控草稿正文内容 */
  draftContent?: string;
  /** 非受控初始草稿正文 */
  defaultDraftContent?: string;
  /** 编辑草稿正文回调 */
  onDraftChange?: (content: string) => void;
  /** 采纳草稿回调 */
  onAcceptDraft?: (content: string) => void;
  /** 复制草稿回调 */
  onCopyDraft?: (content: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentRunLabels>;
}

export type AgentRunScreenProps<TSource = AgentRunData> = AgentRunBaseProps &
  DataSourceProps<AgentRunData, TSource>;
