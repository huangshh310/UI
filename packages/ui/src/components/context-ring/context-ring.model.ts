/**
 * ContextRing 的数据推导、格式化与默认文案。
 */
import { DEFAULT_DATA_STATE_LABELS, type DataStatus } from "../data-state/index.js";
import type { ContextRingData, ContextRingLabels, ContextRingTone } from "./context-ring.types.js";

export const DEFAULT_CONTEXT_RING_MAX = 200_000;

export const DEFAULT_CONTEXT_RING_LABELS: ContextRingLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无上下文用量",
  title: "上下文窗口",
  compact: "立即压缩",
  emptyAria: "上下文用量未知",
  loadingAria: "上下文用量加载中",
  errorAria: "上下文用量加载失败",
  usageAria: (pct, usage) => `上下文用量 ${pct}%（${usage}）`,
  paceEqual: (pacePct) => `配速参考 ${pacePct}% · 与配速持平`,
  paceAhead: (pacePct, points) => `配速参考 ${pacePct}% · 超前 ${points} 个百分点`,
  paceBehind: (pacePct, points) => `配速参考 ${pacePct}% · 落后 ${points} 个百分点`,
};

/** 比例 → 用量语义色调 */
export const resolveContextRingTone = (
  ratio: number,
  warnAt = 0.75,
  criticalAt = 0.9,
): ContextRingTone => {
  if (ratio > criticalAt) return "destructive";
  if (ratio > warnAt) return "warning";
  return "primary";
};

/** 默认 token 数值格式：千位以下取整数，其余按 K 缩写一位小数 */
export const formatRingTokens = (value: number): string =>
  value < 1000 ? `${Math.round(value)}` : `${(value / 1000).toFixed(1)}K`;

/** 配速提示：用量比例与配速刻度的差值，换算成百分点的超前/落后描述 */
export const formatPaceHint = (
  ratio: number,
  paceAt: number,
  labels: Pick<ContextRingLabels, "paceEqual" | "paceAhead" | "paceBehind">,
): string => {
  const pacePct = Math.round(paceAt * 100);
  const delta = ratio - paceAt;
  const points = Math.round(Math.abs(delta) * 100);
  if (points === 0) return labels.paceEqual(pacePct);
  return delta > 0 ? labels.paceAhead(pacePct, points) : labels.paceBehind(pacePct, points);
};

export interface ContextRingMetrics {
  ratio: number;
  pct: number;
  tone: ContextRingTone;
  usage: string;
  paceAt?: number;
}

export const computeRingMetrics = (
  data: ContextRingData | undefined,
  format: (tokens: number) => string,
  warnAt: number,
  criticalAt: number,
): ContextRingMetrics => {
  if (!data) {
    return { ratio: 0, pct: 0, tone: "primary", usage: "" };
  }
  const safeMax = Math.max(1, data.max ?? DEFAULT_CONTEXT_RING_MAX);
  const ratio = Math.max(0, data.used) / safeMax;
  return {
    ratio,
    pct: Math.round(ratio * 100),
    tone: resolveContextRingTone(ratio, warnAt, criticalAt),
    usage: `${format(data.used)} / ${format(safeMax)}`,
    paceAt: data.paceAt,
  };
};

export const resolveTriggerAriaLabel = (
  status: DataStatus,
  metrics: ContextRingMetrics,
  labels: ContextRingLabels,
): string => {
  if (status === "loading") return labels.loadingAria;
  if (status === "error") return labels.errorAria;
  if (status === "empty") return labels.emptyAria;
  return labels.usageAria(metrics.pct, metrics.usage);
};
