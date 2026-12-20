/**
 * 代理树的成本汇总、节点计数、默认文案与耗时格式化纯函数。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentTreeLabels, AgentTreeNode, AgentTreeStatus } from "./agent-tree.types.js";

export const DEFAULT_AGENT_TREE_LABELS: AgentTreeLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无代理数据",
  title: "智能体树",
  crumb: "Agents",
  agentCount: (count) => `${count} 个代理`,
  statusRunning: "运行中",
  statusDone: "已完成",
  statusFailed: "失败",
  statusQueued: "排队中",
  expandChildren: (count) => `+${count} 个子代理`,
  collapseChildren: (count) => `收起 ${count} 个子代理`,
  recentLog: (name) => `${name}的最近日志`,
};

export const statusLabel = (status: AgentTreeStatus, labels: AgentTreeLabels): string => {
  if (status === "running") return labels.statusRunning;
  if (status === "done") return labels.statusDone;
  if (status === "failed") return labels.statusFailed;
  return labels.statusQueued;
};

/** 默认成本格式化：不写死地区，保留两位小数 */
export const defaultFormatCost = (cost: number): string =>
  `$${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cost)}`;

/** 递归汇总节点自身与全部子节点的成本。 */
export const nodeCost = (node: AgentTreeNode): number =>
  (node.cost ?? 0) + (node.children ?? []).reduce((sum, child) => sum + nodeCost(child), 0);

/** 统计子树中的节点总数，用于头部代理数量摘要。 */
export const countNodes = (node: AgentTreeNode): number =>
  1 + (node.children ?? []).reduce((sum, child) => sum + countNodes(child), 0);

/** 把毫秒时长压缩为 1m 30s / 1h 05m 形式的紧凑文本。 */
export const formatDuration = (ms: number): string => {
  const total = Math.max(0, Math.round(ms / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${String(minutes % 60).padStart(2, "0")}m`;
  }
  return minutes > 0 ? `${minutes}m ${String(seconds).padStart(2, "0")}s` : `${seconds}s`;
};

/** 运行中节点用 now 续算耗时；缺开始时间时返回 null。 */
export const nodeElapsed = (
  node: AgentTreeNode,
  now?: number,
  format: (ms: number) => string = formatDuration,
): string | null => {
  const end = node.ended ?? now;
  if (node.started === undefined || end === undefined) return null;
  return format(end - node.started);
};
