/**
 * 代理树的成本汇总、节点计数与耗时格式化纯函数。
 */
import type { AgentTreeNode } from "./agent-tree.types.js";

/** 递归汇总节点自身与全部子节点的成本。 */
export const nodeCost = (node: AgentTreeNode): number =>
  (node.cost ?? 0) + (node.children ?? []).reduce((sum, child) => sum + nodeCost(child), 0);

/** 统计子树中的节点总数，用于头部「N 个代理」摘要。 */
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
export const nodeElapsed = (node: AgentTreeNode, now?: number): string | null => {
  const end = node.ended ?? now;
  if (node.started === undefined || end === undefined) return null;
  return formatDuration(end - node.started);
};
