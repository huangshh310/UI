/**
 * TraceWaterfall 的纯计算：扁平化、汇总、时间轴刻度范围、条带几何与格式化。
 */
import type { TraceWaterfallSpan } from "./trace-waterfall.types.js";

export interface FlatTraceSpan {
  span: TraceWaterfallSpan;
  depth: number;
  /** 含自身的后代数量，用于折叠后的 +N 徽标 */
  descendants: number;
}

/** 深度优先展开；collapsed 中的跨度仍出现，但其子树隐藏 */
export const flattenSpans = (
  root: TraceWaterfallSpan,
  collapsed?: ReadonlySet<string>,
): FlatTraceSpan[] => {
  const out: FlatTraceSpan[] = [];
  const count = (span: TraceWaterfallSpan): number =>
    1 + (span.children ?? []).reduce((sum, child) => sum + count(child), 0);
  const walk = (span: TraceWaterfallSpan, depth: number) => {
    out.push({ span, depth, descendants: count(span) - 1 });
    if (collapsed?.has(span.id)) return;
    (span.children ?? []).forEach((child) => walk(child, depth + 1));
  };
  walk(root, 0);
  return out;
};

export interface TraceStats {
  cost: number;
  tokensIn: number;
  tokensOut: number;
  llm: number;
  tool: number;
  errors: number;
}

export const collectTraceStats = (root: TraceWaterfallSpan): TraceStats => {
  const stats: TraceStats = { cost: 0, tokensIn: 0, tokensOut: 0, llm: 0, tool: 0, errors: 0 };
  flattenSpans(root).forEach(({ span }) => {
    stats.cost += span.cost ?? 0;
    stats.tokensIn += span.tokensIn ?? 0;
    stats.tokensOut += span.tokensOut ?? 0;
    if (span.kind === "llm") stats.llm += 1;
    if (span.kind === "tool") stats.tool += 1;
    if (span.status === "failed") stats.errors += 1;
  });
  return stats;
};

export interface TraceRange {
  base: number;
  range: number;
  maxEnd: number;
}

const TICK_STEPS = [
  100, 200, 500, 1_000, 2_000, 5_000, 10_000, 15_000, 20_000, 30_000, 60_000, 120_000, 300_000,
  600_000,
];

/** 选一个让刻度落在 3~6 个之间的「好看」步长 */
export const resolveTickStep = (range: number): number => {
  const step = TICK_STEPS.find((candidate) => range / candidate <= 5);
  return step ?? 600_000;
};

export interface TraceAxisTick {
  /** 距时间原点的毫秒数 */
  offset: number;
  /** 在时间轴上的百分比位置 */
  percent: number;
}

/**
 * 汇总时间轴范围：把 maxEnd 向上取整到刻度步长的倍数，保证最右一根网格线恰是整刻度，
 * now 线与最长条带最多延伸到该网格线之前。
 */
export const resolveTraceRange = (
  root: TraceWaterfallSpan,
  now: number | undefined,
  startedAt: number | undefined,
  minRange: number,
): TraceRange => {
  const base = startedAt ?? root.start;
  const maxEnd = flattenSpans(root).reduce((max, { span }) => {
    const end = span.end ?? now ?? span.start;
    return Math.max(max, end);
  }, base);
  const raw = Math.max(minRange, maxEnd - base, 1);
  const step = resolveTickStep(raw);
  const range = Math.ceil(raw / step) * step;
  return { base, range, maxEnd };
};

/** 时间刻度：始终含 0，最后一根位于 range 处 */
export const resolveTraceTicks = (range: TraceRange): TraceAxisTick[] => {
  const step = resolveTickStep(range.range);
  const ticks: TraceAxisTick[] = [];
  for (let offset = 0; offset <= range.range + 0.5; offset += step) {
    ticks.push({ offset, percent: Math.min(100, (offset / range.range) * 100) });
  }
  return ticks;
};

export const resolveSpanBar = (
  span: TraceWaterfallSpan,
  range: TraceRange,
  now: number | undefined,
) => {
  const start = Math.max(0, span.start - range.base);
  const end = Math.max(start, (span.end ?? now ?? span.start) - range.base);
  const left = Math.min(100, (start / range.range) * 100);
  const width = Math.max(0.8, Math.min(100 - left, ((end - start) / range.range) * 100));
  return { left, width };
};

/** now 竖线在时间轴上的百分比位置；now 落在范围外时返回 undefined */
export const resolveNowPercent = (range: TraceRange, now: number | undefined) => {
  if (now === undefined) return undefined;
  const percent = ((now - range.base) / range.range) * 100;
  if (percent < 0 || percent > 100) return undefined;
  return percent;
};

export const findSlowestId = (root: TraceWaterfallSpan): string | undefined => {
  let slowest: { id: string; duration: number } | undefined;
  flattenSpans(root).forEach(({ span }) => {
    if (span.end === undefined) return;
    const duration = span.end - span.start;
    if (!slowest || duration > slowest.duration) slowest = { id: span.id, duration };
  });
  return slowest?.id;
};

/** 与时钟无关的整体汇总：跨度总数、统计与最慢跨度；随数据引用变化才重算 */
export interface TraceSummary {
  totalSpans: number;
  stats: TraceStats;
  slowestId?: string;
}

export const summarizeTrace = (root: TraceWaterfallSpan): TraceSummary => ({
  totalSpans: flattenSpans(root).length,
  stats: collectTraceStats(root),
  slowestId: findSlowestId(root),
});

export const formatTraceDuration = (ms: number): string => {
  if (ms === 0) return "0s";
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(seconds < 10 ? 1 : 0)}s`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes}m ${String(Math.round(seconds % 60)).padStart(2, "0")}s`;
};

export const formatTraceTokens = (tokens: number): string => {
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(1)}k`;
  return `${tokens}`;
};

/** 小于一美分的成本保留三位小数，避免一律显示 $0.00 */
export const formatTraceCost = (cost: number): string =>
  `$${cost.toFixed(cost > 0 && cost < 0.01 ? 3 : 2)}`;

/** 跨度是否携带可展开的详情字段 */
export const hasTraceDetails = (span: TraceWaterfallSpan): boolean =>
  Boolean(
    span.detail || span.model || span.cost !== undefined || span.input || span.output || span.error,
  );
