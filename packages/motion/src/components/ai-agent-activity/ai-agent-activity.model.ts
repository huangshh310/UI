import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AiAgentActivityLabels, AiAgentActivityType } from "./ai-agent-activity.types.js";
import { ACTIVITY_TYPE_LABELS } from "./ai-agent-activity.variants.js";

export const DEFAULT_AI_AGENT_ACTIVITY_LABELS: AiAgentActivityLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行轨迹",
  defaultTitle: "执行轨迹",
  running: "运行中",
  completedSummary: (completed, total) => `已完成 ${completed} / ${total}`,
  expandAll: "全部展开",
  collapseAll: "全部收起",
  inputLabel: "调用参数",
  codeLabel: "代码片段",
  outputLabel: "返回结果",
  refresh: "刷新轨迹",
  typeLabels: ACTIVITY_TYPE_LABELS,
};

export function resolveActivityLabels(
  overrides?: Partial<AiAgentActivityLabels>,
): AiAgentActivityLabels {
  return {
    ...DEFAULT_AI_AGENT_ACTIVITY_LABELS,
    ...overrides,
    typeLabels: {
      ...ACTIVITY_TYPE_LABELS,
      ...overrides?.typeLabels,
    },
  };
}

export function resolveActivityTypeLabel(
  labels: AiAgentActivityLabels,
  type: AiAgentActivityType,
): string {
  return labels.typeLabels[type] ?? ACTIVITY_TYPE_LABELS[type];
}

export function formatActivityDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
