/**
 * AiChatAgentsScreen 公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 任务节点与智能体执行状态 */
export type AgentTaskNodeStatus = "done" | "running" | "blocked" | "pending";

/** 右侧点阵看板状态筛选项 */
export type AgentStatusFilter = "all" | AgentTaskNodeStatus;

/** 单个任务点阵节点 */
export interface AgentTaskNode {
  id: string;
  label: string;
  status: AgentTaskNodeStatus;
  blockerId?: string;
  duration?: string;
  summary?: string;
}

/** 单个并行智能体行 */
export interface AgentRunRow {
  id: string;
  name: string;
  role: string;
  status: AgentTaskNodeStatus;
  nodes: readonly AgentTaskNode[];
}

/** 左侧对话流中的智能体阻塞提问卡片 */
export interface AgentBlockerPrompt {
  id: string;
  agentId: string;
  agentName: string;
  nodeId: string;
  nodeLabel: string;
  question: string;
  options?: readonly string[];
  timestamp?: string;
  resolvedReply?: string;
}

/** 左侧窄对话流普通消息 */
export interface AgentChatEntry {
  id: string;
  role: "user" | "coordinator";
  content: string;
  timestamp?: string;
  blockerId?: string;
}

/** 回复阻塞提问并解锁的回调载荷 */
export interface ResolveBlockerPayload {
  blockerId: string;
  agentId: string;
  nodeId: string;
  reply: string;
}

/** AiChatAgentsScreen 数据模型 */
export interface AiChatAgentsScreenData {
  title: string;
  subtitle?: string;
  runId?: string;
  agents: readonly AgentRunRow[];
  blockers: readonly AgentBlockerPrompt[];
  messages: readonly AgentChatEntry[];
}

/** 组件全部可见文案与无障碍标签 */
export interface AiChatAgentsScreenLabels extends DataStateLabels {
  chatPaneRegion: string;
  matrixPaneRegion: string;
  chatPaneHeading: string;
  filterGroupLabel: string;
  filterAll: string;
  statusDone: string;
  statusRunning: string;
  statusBlocked: string;
  statusPending: string;
  progressPrefix: string;
  blockedBadgeSuffix: string;
  blockerPendingTag: string;
  blockerResolvedTag: string;
  replyingTargetPrefix: string;
  cancelTargetAction: string;
  locateBlockerAction: string;
  detailHeading: string;
  detailEmptyHint: string;
  composerLabel: string;
  composerPlaceholder: string;
  blockerComposerPlaceholder: string;
  sendAction: string;
  resolveAction: string;
  userRole: string;
  coordinatorRole: string;
  justNow: string;
}

export interface AiChatAgentsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时不包裹外壳 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时透传给 AppShell 的导航数据 */
  shellData?: AppShellData;
  /** 受控当前聚焦的阻塞提问 ID */
  selectedBlockerId?: string;
  /** 非受控初始聚焦的阻塞提问 ID */
  defaultSelectedBlockerId?: string;
  /** 切换聚焦阻塞提问回调 */
  onSelectBlocker?: (blocker: AgentBlockerPrompt) => void;
  /** 受控当前选中节点 ID */
  selectedNodeId?: string;
  /** 非受控初始选中节点 ID */
  defaultSelectedNodeId?: string;
  /** 点击点阵节点回调 */
  onSelectNode?: (agent: AgentRunRow, node: AgentTaskNode) => void;
  /** 受控状态过滤条件 */
  statusFilter?: AgentStatusFilter;
  /** 非受控初始状态过滤条件 */
  defaultStatusFilter?: AgentStatusFilter;
  /** 切换状态过滤回调 */
  onStatusFilterChange?: (filter: AgentStatusFilter) => void;
  /** 回复阻塞提问并更新节点状态后的回调 */
  onResolveBlocker?: (payload: ResolveBlockerPayload) => void;
  /** 发送普通协调消息回调 */
  onSendMessage?: (message: string) => void;
  /** 自定义数值格式化函数 */
  formatValue?: (v: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatAgentsScreenLabels>;
}

export type AiChatAgentsScreenProps<TSource = AiChatAgentsScreenData> =
  AiChatAgentsScreenBaseProps & DataSourceProps<AiChatAgentsScreenData, TSource>;
