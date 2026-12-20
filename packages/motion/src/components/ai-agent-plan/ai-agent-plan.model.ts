import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { AiAgentPlanLabels } from "./ai-agent-plan.types.js";

export const DEFAULT_AI_AGENT_PLAN_LABELS: AiAgentPlanLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无执行计划步骤",
  defaultTitle: "智能体执行计划",
  progressSummary: (done, total, pct) => `${done} / ${total} 步 · ${pct}%`,
  progressAriaLabel: "任务执行进度",
  footerRunning: "实时追踪工具调用与状态跃迁",
  footerFinished: "所有步骤已验收完成",
  advance: "推进下一步",
  reset: "重置计划",
  refresh: "刷新计划",
};

export function formatPlanDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}
