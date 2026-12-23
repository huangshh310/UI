/**
 * AiChatAgentsScreen 纯函数状态推演、点阵进度统计与默认文案。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentBlockerPrompt,
  AgentRunRow,
  AgentStatusFilter,
  AgentTaskNode,
  AgentTaskNodeStatus,
  AiChatAgentsScreenBaseProps,
  AiChatAgentsScreenData,
  AiChatAgentsScreenLabels,
} from "./ai-chat-agents-screen.types.js";

export const DEFAULT_AGENTS_SCREEN_LABELS: AiChatAgentsScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatPaneRegion: "智能体协调对话栏",
  matrixPaneRegion: "多智能体点阵进度看板",
  chatPaneHeading: "协调对话与阻塞回复",
  filterGroupLabel: "按状态筛选智能体",
  filterAll: "全部",
  statusDone: "已完成",
  statusRunning: "运行中",
  statusBlocked: "阻塞等待",
  statusPending: "待执行",
  progressPrefix: "节点进度",
  blockedBadgeSuffix: "项待回复",
  blockerPendingTag: "阻塞待回复",
  blockerResolvedTag: "已回复解锁",
  replyingTargetPrefix: "正在解锁",
  cancelTargetAction: "切换普通对话",
  locateBlockerAction: "定位阻塞提问",
  detailHeading: "当前节点详情",
  detailEmptyHint: "点击任意状态点阵查看步骤详情，点击黄色阻塞节点可直接定位提问回复。",
  composerLabel: "回复阻塞提问或发送协调指令",
  composerPlaceholder: "向并行协调器发送指令…",
  blockerComposerPlaceholder: "输入回复内容以解锁当前阻塞节点…",
  sendAction: "发送",
  resolveAction: "回复解锁",
  userRole: "你",
  coordinatorRole: "协调器",
  justNow: "刚刚",
};

export const isAgentsScreenDataEmpty = (data?: AiChatAgentsScreenData): boolean => {
  if (!data) return true;
  return data.agents.length === 0 && data.blockers.length === 0 && data.messages.length === 0;
};

export const defaultFormatAgentsNumber = (value: number): string =>
  new Intl.NumberFormat().format(value);

export const getAgentStatusLabel = (
  status: AgentTaskNodeStatus,
  labels: AiChatAgentsScreenLabels,
): string => {
  if (status === "done") return labels.statusDone;
  if (status === "running") return labels.statusRunning;
  if (status === "blocked") return labels.statusBlocked;
  return labels.statusPending;
};

const deriveRowStatus = (
  nodes: readonly AgentTaskNode[],
  fallback: AgentTaskNodeStatus,
): AgentTaskNodeStatus => {
  if (nodes.length === 0) return fallback;
  if (nodes.some((n) => n.status === "blocked")) return "blocked";
  if (nodes.every((n) => n.status === "done")) return "done";
  if (nodes.some((n) => n.status === "running" || n.status === "done")) return "running";
  return "pending";
};

/** 将已回复解锁的阻塞映射应用到智能体点阵与阻塞提问列表 */
export const applyResolvedBlockers = (
  agents: readonly AgentRunRow[],
  blockers: readonly AgentBlockerPrompt[],
  resolvedMap: Readonly<Record<string, string>>,
) => {
  const nextBlockers = blockers.map((blocker) =>
    Object.hasOwn(resolvedMap, blocker.id)
      ? { ...blocker, resolvedReply: resolvedMap[blocker.id] }
      : blocker,
  );
  const nextAgents = agents.map((agent) => {
    const nextNodes = agent.nodes.map((node) => {
      const unlocked = Boolean(node.blockerId && Object.hasOwn(resolvedMap, node.blockerId));
      return unlocked ? { ...node, status: "done" as const } : node;
    });
    return { ...agent, nodes: nextNodes, status: deriveRowStatus(nextNodes, agent.status) };
  });
  return { agents: nextAgents, blockers: nextBlockers };
};

export interface AgentsBoardSummary {
  totalNodes: number;
  doneNodes: number;
  runningAgents: number;
  pendingBlockers: number;
}

export const summarizeAgentsBoard = (
  agents: readonly AgentRunRow[],
  blockers: readonly AgentBlockerPrompt[],
): AgentsBoardSummary => {
  let totalNodes = 0;
  let doneNodes = 0;
  let runningAgents = 0;
  for (const agent of agents) {
    totalNodes += agent.nodes.length;
    doneNodes += agent.nodes.filter((n) => n.status === "done").length;
    if (agent.status === "running") runningAgents += 1;
  }
  const pendingBlockers = blockers.filter((b) => !b.resolvedReply).length;
  return { totalNodes, doneNodes, runningAgents, pendingBlockers };
};

export const filterAgentsByStatus = (
  agents: readonly AgentRunRow[],
  filter: AgentStatusFilter,
): readonly AgentRunRow[] => {
  if (filter === "all") return agents;
  return agents.filter(
    (agent) => agent.status === filter || agent.nodes.some((node) => node.status === filter),
  );
};

export const findSelectedNodeInfo = (
  agents: readonly AgentRunRow[],
  nodeId: string,
): { agent: AgentRunRow; node: AgentTaskNode } | null => {
  for (const agent of agents) {
    const found = agent.nodes.find((node) => node.id === nodeId);
    if (found) return { agent, node: found };
  }
  return null;
};

export const useAgentsControlledState = <T>(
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

export const stripAgentsControlProps = (
  props: AiChatAgentsScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    shell: _shell,
    shellData: _shellData,
    selectedBlockerId: _selectedBlockerId,
    defaultSelectedBlockerId: _defaultSelectedBlockerId,
    onSelectBlocker: _onSelectBlocker,
    selectedNodeId: _selectedNodeId,
    defaultSelectedNodeId: _defaultSelectedNodeId,
    onSelectNode: _onSelectNode,
    statusFilter: _statusFilter,
    defaultStatusFilter: _defaultStatusFilter,
    onStatusFilterChange: _onStatusFilterChange,
    onResolveBlocker: _onResolveBlocker,
    onSendMessage: _onSendMessage,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...domProps
  } = props;
  return domProps;
};
