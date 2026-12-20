/**
 * ToolCallCard 的默认文案与格式化。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { ToolCallCardLabels, ToolCallGroupLabels } from "./tool-call-card.types.js";

export const DEFAULT_TOOL_CALL_CARD_LABELS: ToolCallCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用记录",
  running: "运行中",
  failed: "失败",
  waiting: "等待返回结果…",
  arguments: "Arguments",
  result: "Result",
  retryCall: "重试",
  copy: (section) => `复制 ${section}`,
  copied: "已复制",
  expand: "展开全部",
  collapse: "收起内容",
};

export const DEFAULT_TOOL_CALL_GROUP_LABELS: ToolCallGroupLabels = {
  title: (count) => `已调用 ${count} 个工具`,
  running: "正在调用工具…",
  failed: (count) => `${count} 失败`,
};

/** 默认耗时格式：1 秒内为毫秒，其余保留一位小数的秒 */
export function formatToolCallDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function serializePayload(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}
