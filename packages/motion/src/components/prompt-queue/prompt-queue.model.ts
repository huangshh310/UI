/**
 * PromptQueue 的默认文案与纯数据归并函数。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { PromptQueueLabels } from "./prompt-queue.types.js";

export const DEFAULT_PROMPT_QUEUE_LABELS: PromptQueueLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "当前暂无待发送消息",
  count: (count) => `${count} 条待发送`,
  statusReady: "当前回复完成后自动发出",
  statusPaused: "已暂停自动发送",
  pause: "暂停",
  resume: "恢复",
  clearAll: "清空",
  priorityHigh: "优先",
  sendNow: (content) => `立即插队发送：${content}`,
  sendNowTitle: "中断当前生成并立即发送",
  edit: (content) => `编辑待发消息：${content}`,
  remove: (content) => `移除待发消息：${content}`,
};
