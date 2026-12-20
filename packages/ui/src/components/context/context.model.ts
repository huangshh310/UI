/**
 * Context 的默认文案与数值格式化工具。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { ContextData, ContextLabels } from "./context.types.js";

export const DEFAULT_CONTEXT_LABELS: ContextLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "上下文窗口",
  triggerAria: (pct, used) => `上下文窗口占用 ${pct}% · ${used}`,
  triggerStatusAria: (statusLabel) => `上下文窗口 · ${statusLabel}`,
  saved: (tokens) => `已释放 ${tokens}`,
  compact: "压缩上下文",
  compacting: "压缩中…",
  remaining: (tokens) => `剩余可用 ${tokens}`,
  statusHealthy: "预算健康",
  statusSuggestCompact: "建议压缩",
  statusNearLimit: "接近上限",
  segmentAria: (label, share, tokens) => `${label} ${share}% · ${tokens}`,
};

const compactFormatter = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatContextTokens = (tokens: number): string => compactFormatter.format(tokens);

export const computeContextMetrics = (data: ContextData | undefined) => {
  const safeMax = Math.max(1, data?.maxTokens ?? 1);
  const segments = data?.segments ?? [];
  const used = segments.reduce((sum, seg) => sum + Math.max(0, seg.tokens), 0);
  const pct = data ? Math.min(100, Math.round((used / safeMax) * 100)) : 0;
  const remaining = data ? Math.max(0, safeMax - used) : 0;
  return { safeMax, segments, used, pct, remaining };
};
