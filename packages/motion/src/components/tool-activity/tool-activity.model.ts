/**
 * ToolActivity 的默认文案、计数格式化与统计推导。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  ActivityDay,
  ActivityTool,
  ToolActivityLabels,
  ToolActivitySelection,
} from "./tool-activity.types.js";

export const DEFAULT_TOOL_ACTIVITY_LABELS: ToolActivityLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无工具调用记录",
  title: "工具活跃度",
  action: "查看",
  today: "今日",
  summary: (dayCount, toolCount) => `${dayCount} 天 · ${toolCount} 个工具`,
  cell: (toolName, dayLabel, count, unit) => `${toolName}，${dayLabel}，${count} ${unit}`,
  picked: (toolName, dayLabel, count, unit) => `${toolName} · ${dayLabel} · ${count} ${unit}`,
};

/** 默认计数格式：百万以 M、十万以 k 缩写，其余千分位 */
export function formatActivityCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 100_000) return `${Math.round(n / 1_000)}k`;
  return n.toLocaleString("en-US");
}

/** 总调用、今日（最后一天）调用与每个工具的单日峰值 */
export function summarizeActivity(tools: readonly ActivityTool[], days: readonly ActivityDay[]) {
  const toolMax = new Map<string, number>();
  let total = 0;
  let today = 0;
  days.forEach((day, dIdx) => {
    for (const tool of tools) {
      const c = Math.max(0, day.counts[tool.id] ?? 0);
      total += c;
      if (dIdx === days.length - 1) today += c;
      toolMax.set(tool.id, Math.max(toolMax.get(tool.id) ?? 0, c));
    }
  });
  return { total, today, toolMax };
}

/** 把公开的选中值（工具 id + 日期下标）换算为点阵行列；越界时视为未选中 */
export function selectionToPosition(
  tools: readonly ActivityTool[],
  days: readonly ActivityDay[],
  selection: ToolActivitySelection | null,
): { r: number; c: number } | null {
  if (!selection) return null;
  const r = tools.findIndex((tool) => tool.id === selection.toolId);
  if (r < 0 || selection.dayIndex < 0 || selection.dayIndex >= days.length) return null;
  return { r, c: selection.dayIndex };
}
