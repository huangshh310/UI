/**
 * AgentHandoff 的默认文案与格式化：文案可经 labels 覆盖，格式化可经 formatCost / formatDuration 覆盖。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AgentHandoffLabels } from "./agent-handoff.types.js";

export const DEFAULT_AGENT_HANDOFF_LABELS: AgentHandoffLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无代理接力",
  summary: (agentCount, handoffCount) => `${agentCount} 位代理 · ${handoffCount} 次交接`,
  status: { idle: "空闲", working: "工作中", done: "已完成" },
  inProgress: "进行中…",
  waitingTask: "等待分配任务",
  assign: "分配任务",
  restore: "恢复",
  carried: "随交接传递",
  lost: "途中丢失",
  emptyLeg: "本次交接没有记录条目。",
};

export const formatHandoffCost = (cost: number) => `$${cost.toFixed(2)}`;

export const formatHandoffDuration = (seconds: number) =>
  seconds >= 60
    ? `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`
    : `${seconds.toFixed(1)}s`;

/** 组件内部共享的文案与格式化 */
export interface HandoffView {
  labels: AgentHandoffLabels;
  formatCost: (cost: number) => string;
  formatDuration: (seconds: number) => string;
}
