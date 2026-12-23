/**
 * AgentRunDetailScreen 纯函数时间轴比例计算、步骤筛选与受控状态 Hook。
 */
import { useCallback, useState } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  AgentRunDetailData,
  AgentRunDetailLabels,
  AgentRunDetailScreenBaseProps,
  AgentRunDetailStatus,
  AgentRunSpan,
  AgentRunSpanFilter,
  AgentRunSpanKind,
} from "./agent-run-detail-screen.types.js";

export const RUN_DETAIL_SPAN_KINDS: readonly AgentRunSpanKind[] = [
  "thinking",
  "tool_call",
  "sub_agent",
  "failure",
];

export const DEFAULT_AGENT_RUN_DETAIL_LABELS: AgentRunDetailLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "单次运行步进时间轴",
  summaryRegionLabel: "运行指标汇总带",
  waterfallRegionLabel: "步进时间轴条形图",
  inspectorRegionLabel: "步骤载荷检查器",
  totalDurationLabel: "总耗时",
  totalCostLabel: "运行费用",
  totalTokensLabel: "Token 总数",
  runStatusLabel: "运行状态",
  tokensBreakdown: (input, output) => `入 ${input} · 出 ${output}`,
  statusRunning: "执行中",
  statusSucceeded: "运行成功",
  statusPartialFailed: "部分异常",
  statusFailed: "运行失败",
  filterLegend: "按步骤语义类型筛选时间轴",
  filterAll: "全部",
  kindThinking: "推理思考",
  kindToolCall: "工具调用",
  kindSubAgent: "子智能体",
  kindFailure: "失败异常",
  timelineHeaderSpan: "执行步骤",
  timelineHeaderTrack: "共享时间刻度轴",
  timelineHeaderDuration: "耗时",
  emptySpansHint: "当前筛选类型下暂无步骤记录",
  inspectorHeading: "步骤载荷检查器",
  inspectorEmptyHint: "点击时间轴中任意步骤横条，查看完整输入与输出载荷。",
  inspectorStartOffsetLabel: "起始偏移",
  inspectorDurationLabel: "步骤耗时",
  inspectorTokensLabel: "Token 消耗",
  inspectorCostLabel: "步骤费用",
  inspectorErrorHeading: "异常详情",
  inspectorInputHeading: "完整输入载荷",
  inspectorOutputHeading: "完整输出载荷",
  retrySpanAction: "重试此步骤",
  retriedSpanTag: "已触发重试",
  distributionChartLabel: "各语义类型耗时占比条",
};

export const isAgentRunDetailEmpty = (data?: AgentRunDetailData): boolean => {
  if (!data) return true;
  return data.title.trim().length === 0 && data.spans.length === 0;
};

export const formatRunDetailNumber = (value: number, formatter?: (v: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

export const formatRunDetailDuration = (ms: number, formatter?: (v: number) => string): string => {
  if (formatter) return `${formatter(ms)} ms`;
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${Math.round(ms)}ms`;
};

export const formatRunDetailCost = (costUsd: number): string => `$${costUsd.toFixed(4)}`;

export const getRunDetailStatusLabel = (
  status: AgentRunDetailStatus,
  labels: AgentRunDetailLabels,
): string => {
  const map: Record<AgentRunDetailStatus, string> = {
    running: labels.statusRunning,
    succeeded: labels.statusSucceeded,
    partial_failed: labels.statusPartialFailed,
    failed: labels.statusFailed,
  };
  return map[status];
};

export const getRunDetailSpanKindLabel = (
  kind: AgentRunSpanKind,
  labels: AgentRunDetailLabels,
): string => {
  const map: Record<AgentRunSpanKind, string> = {
    thinking: labels.kindThinking,
    tool_call: labels.kindToolCall,
    sub_agent: labels.kindSubAgent,
    failure: labels.kindFailure,
  };
  return map[kind];
};

export const getRunDetailKindCssVar = (kind: AgentRunSpanKind): string => {
  const map: Record<AgentRunSpanKind, string> = {
    thinking: "var(--ui-primary)",
    tool_call: "var(--ui-success)",
    sub_agent: "var(--ui-warning)",
    failure: "var(--ui-destructive)",
  };
  return map[kind];
};

export const countRunDetailSpanKinds = (
  spans: readonly AgentRunSpan[],
): Record<AgentRunSpanFilter, number> => {
  const counts: Record<AgentRunSpanFilter, number> = {
    all: spans.length,
    thinking: 0,
    tool_call: 0,
    sub_agent: 0,
    failure: 0,
  };
  for (const span of spans) {
    counts[span.kind] += 1;
  }
  return counts;
};

export const filterRunDetailSpans = (
  spans: readonly AgentRunSpan[],
  filter: AgentRunSpanFilter,
): readonly AgentRunSpan[] => {
  const sorted = filter === "all" ? [...spans] : spans.filter((span) => span.kind === filter);
  sorted.sort((a, b) => a.startMs - b.startMs);
  return sorted;
};

export const computeRunDetailTotalMs = (
  spans: readonly AgentRunSpan[],
  explicitTotalMs: number,
): number => {
  let maxEnd = explicitTotalMs;
  for (const span of spans) {
    const end = span.startMs + span.durationMs;
    if (end > maxEnd) maxEnd = end;
  }
  return Math.max(1, maxEnd);
};

export const computeRunDetailTicks = (totalMs: number): readonly { pct: number; ms: number }[] => [
  { pct: 0, ms: 0 },
  { pct: 25, ms: Math.round(totalMs * 0.25) },
  { pct: 50, ms: Math.round(totalMs * 0.5) },
  { pct: 75, ms: Math.round(totalMs * 0.75) },
  { pct: 100, ms: Math.round(totalMs) },
];

export const computeSpanBarGeometry = (span: AgentRunSpan, totalMs: number) => {
  const safeTotal = Math.max(1, totalMs);
  const leftPct = Math.min(96, Math.max(0, (span.startMs / safeTotal) * 100));
  const rawWidth = (span.durationMs / safeTotal) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(3, rawWidth));
  return { leftPct, widthPct };
};

export const computeSpanKindDistribution = (spans: readonly AgentRunSpan[]) => {
  const totals: Record<AgentRunSpanKind, number> = {
    thinking: 0,
    tool_call: 0,
    sub_agent: 0,
    failure: 0,
  };
  let sum = 0;
  for (const span of spans) {
    totals[span.kind] += Math.max(0, span.durationMs);
    sum += Math.max(0, span.durationMs);
  }
  const safeSum = Math.max(1, sum);
  let cursor = 0;
  return RUN_DETAIL_SPAN_KINDS.map((kind) => {
    const width = (totals[kind] / safeSum) * 100;
    const segment = { kind, x: cursor, width, durationMs: totals[kind] };
    cursor += width;
    return segment;
  });
};

export const useRunDetailControlledState = <T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

export const stripAgentRunDetailProps = (
  props: AgentRunDetailScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _sd,
    kindFilter: _kf,
    defaultKindFilter: _dkf,
    onKindFilterChange: _okfc,
    selectedSpanId: _ssi,
    defaultSelectedSpanId: _dssi,
    onSelectSpan: _oss,
    onRetrySpan: _ors,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
