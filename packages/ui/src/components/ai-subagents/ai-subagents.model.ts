/**
 * AiSubagents 的默认文案、数字格式化与状态汇总计算。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiSubagentItem, AiSubagentsLabels } from "./ai-subagents.types.js";

export const DEFAULT_AI_SUBAGENTS_LABELS: AiSubagentsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "并行子代理",
  runningHeadline: (running) => `正在运行 ${running} 个子代理`,
  queuedHeadline: (remaining) => `队列中有 ${remaining} 个子代理`,
  completedHeadline: (done, total) => `已完成 ${done} / ${total} 个子代理`,
  completedBadge: (done, total) => `已完成 ${done} / ${total}`,
  expandList: "展开子代理列表",
  collapseList: "折叠子代理列表",
  stopAll: "全部停止",
  stopAgent: (task) => `停止子代理 ${task}`,
  expandAgent: (task) => `展开子代理 ${task}`,
  collapseAgent: (task) => `收起子代理 ${task}`,
  toolUses: (count) => `${count} 次工具调用`,
  stepDone: "完成",
  stepRunning: "进行中",
};

export const defaultFormatSubagentNumber = (value: number): string => String(value);

export const summarizeSubagents = (list: readonly AiSubagentItem[]) => {
  const running = list.filter((agent) => agent.status === "running").length;
  const done = list.filter((agent) => agent.status === "completed").length;
  const hasActive = list.some((agent) => agent.status === "running" || agent.status === "queued");
  return { running, done, total: list.length, hasActive };
};
