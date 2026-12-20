/**
 * ReasoningSummary 的默认文案、默认数值格式与展示上下文：
 * 根组件合并 labels / formatValue 后经上下文下发到各分区子组件。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import { createContext, useContext } from "react";
import { formatCompactTokens, formatDurationMs, formatUsd } from "./reasoning-summary.model.js";
import type { ReasoningSummaryLabels, ReasoningValueKind } from "./reasoning-summary.types.js";

export const DEFAULT_REASONING_SUMMARY_LABELS: ReasoningSummaryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无推理步骤",
  running: "正在推理",
  elapsed: "推理耗时",
  metricGroup: "度量视图",
  metricTime: "耗时",
  metricTokens: "Tokens",
  metricCost: "费用",
  tokensUnit: "tokens",
  tokensShortUnit: "tok",
  copy: "复制推理摘要",
  copied: "已复制推理摘要",
  barFallback: "推理耗时分布",
  kindsGroup: "推理阶段分布",
  stepsList: "推理步骤",
  sourcesList: "引用来源",
  sourcesSummary: (count) => `已检索 ${count} 处来源`,
  stepsSummary: (count) => `共 ${count} 个步骤`,
  expandSteps: "展开推理步骤",
  moreSources: (count) => `+${count} 项来源`,
  modelSteps: (count) => `${count} 步`,
  modelCached: (pct) => `缓存 ${pct}%`,
  defaultRole: "推理",
  effort: (effort) => {
    if (effort === "max") return "极限推理";
    if (effort === "high") return "高推理强度";
    if (effort === "medium") return "中等推理强度";
    return "低推理强度";
  },
  done: (duration, steps) => `推理完成，总耗时 ${duration}，共 ${steps} 步`,
  markdownTitle: (duration, steps) => `推理摘要（${duration} · ${steps} 步）`,
  markdownModels: "参与模型",
  markdownSteps: "推理步骤",
  markdownSources: "引用来源",
};

/** 默认数值格式：时长自适应 s / m / h，Token 紧凑计数，费用美元两位小数 */
export const formatReasoningValue = (
  value: number,
  kind: ReasoningValueKind,
  compact = false,
): string => {
  if (kind === "tokens") return formatCompactTokens(value);
  if (kind === "cost") return formatUsd(value);
  if (kind === "count") return value.toLocaleString();
  return formatDurationMs(value, compact);
};

/** 各分区共享的展示配置 */
export interface ReasoningSummaryView {
  labels: ReasoningSummaryLabels;
  format: (value: number, kind: ReasoningValueKind, compact?: boolean) => string;
}

export const ReasoningSummaryViewContext = createContext<ReasoningSummaryView>({
  labels: DEFAULT_REASONING_SUMMARY_LABELS,
  format: formatReasoningValue,
});

export const useSummaryView = () => useContext(ReasoningSummaryViewContext);
