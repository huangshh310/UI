/**
 * AgentThreadScreen 的公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 单线程连接状态 */
export type AgentThreadConnectionStatus = "connected" | "disconnected" | "reconnecting";

/** 步骤与工具调用状态 */
export type AgentThreadStepStatus = "completed" | "running" | "waiting" | "failed";

/** 对话消息条目 */
export interface AgentThreadMessageEntry {
  id: string;
  kind: "message";
  role: "user" | "agent";
  author: string;
  timestamp: string;
  content: string;
  model?: string;
}

/** 进度卡内的步骤项 */
export interface AgentThreadProgressStep {
  id: string;
  label: string;
  status: AgentThreadStepStatus;
}

/** 紧凑任务进度卡条目 */
export interface AgentThreadProgressEntry {
  id: string;
  kind: "progress";
  title: string;
  status: "running" | "completed" | "paused" | "failed";
  completedSteps: number;
  totalSteps: number;
  eta?: string;
  steps: readonly AgentThreadProgressStep[];
}

/** 待确认决策卡选项 */
export interface AgentThreadDecisionOption {
  id: string;
  label: string;
  description?: string;
  tone?: "primary" | "neutral" | "destructive";
}

/** 待确认决策卡条目 */
export interface AgentThreadDecisionEntry {
  id: string;
  kind: "decision";
  title: string;
  description: string;
  status: "pending" | "resolved";
  selectedOptionId?: string;
  options: readonly AgentThreadDecisionOption[];
}

/** 并行工具调用批次中的单次调用 */
export interface AgentThreadToolCall {
  id: string;
  toolName: string;
  status: "completed" | "running" | "failed";
  durationMs: number;
  inputSummary: string;
  outputSummary: string;
}

/** 折叠为一行的并行工具调用摘要条 */
export interface AgentThreadToolBatchEntry {
  id: string;
  kind: "tool-batch";
  summary: string;
  timestamp: string;
  totalDurationMs: number;
  calls: readonly AgentThreadToolCall[];
}

/** 对话流中的联合条目类型 */
export type AgentThreadEntry =
  | AgentThreadMessageEntry
  | AgentThreadProgressEntry
  | AgentThreadDecisionEntry
  | AgentThreadToolBatchEntry;

/** AgentThreadScreen 数据模型 */
export interface AgentThreadData {
  threadId?: string;
  title: string;
  subtitle?: string;
  agentName: string;
  connectionStatus?: AgentThreadConnectionStatus;
  entries: readonly AgentThreadEntry[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentThreadLabels extends DataStateLabels {
  streamRegionLabel: string;
  composerRegionLabel: string;
  connectionConnected: string;
  connectionDisconnected: string;
  connectionReconnecting: string;
  backgroundRunningNotice: string;
  reconnectAction: string;
  simulateDisconnectAction: string;
  progressStepsSummary: (completed: string, total: string) => string;
  progressStatusRunning: string;
  progressStatusCompleted: string;
  progressStatusPaused: string;
  progressStatusFailed: string;
  decisionPending: string;
  decisionResolved: string;
  decisionSelectedBadge: string;
  toolBatchSummary: (count: string) => string;
  toolStatusCompleted: string;
  toolStatusRunning: string;
  toolStatusFailed: string;
  toolInputLabel: string;
  toolOutputLabel: string;
  durationLabel: (ms: string) => string;
  composerInputLabel: string;
  composerPlaceholder: string;
  composerOfflineHint: string;
  sendAction: string;
  currentUserAuthor: string;
  justNowTimestamp: string;
}

export interface AgentThreadScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控连接状态 */
  connectionStatus?: AgentThreadConnectionStatus;
  /** 非受控初始连接状态 */
  defaultConnectionStatus?: AgentThreadConnectionStatus;
  /** 点击断线重连按钮时触发 */
  onReconnect?: () => void;
  /** 内部模拟断线或状态变更时触发 */
  onConnectionStatusChange?: (nextStatus: AgentThreadConnectionStatus) => void;
  /** 点击待确认决策卡中的选项时触发 */
  onResolveDecision?: (decisionId: string, optionId: string) => void;
  /** 提交底部追问输入框时触发 */
  onSendMessage?: (message: string) => void;
  /** 受控底部追问输入草稿 */
  draft?: string;
  /** 底部追问输入草稿变更回调 */
  onDraftChange?: (value: string) => void;
  /** 自定义数值与耗时格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentThreadLabels>;
}

export type AgentThreadScreenProps<TSource = AgentThreadData> = AgentThreadScreenBaseProps &
  DataSourceProps<AgentThreadData, TSource>;
