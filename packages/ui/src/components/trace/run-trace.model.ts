import type {
  RunTraceCategory,
  RunTraceData,
  RunTraceLabels,
  RunTraceSegment,
  RunTraceSpan,
  RunTraceView,
} from "./run-trace.types.js";

const CATEGORY_ORDER: readonly RunTraceCategory[] = ["waiting", "thinking", "tool", "retry"];

export const DEFAULT_RUN_TRACE_LABELS: RunTraceLabels = {
  region: "运行瀑布图",
  loading: "正在加载运行瀑布图",
  empty: "暂无运行追踪数据",
  error: "运行瀑布图加载失败",
  retry: "重试",
  viewSwitcher: "切换视角",
  storyTab: "Story",
  stepsTab: "Steps",
  whatItDid: "执行过程",
  stepsHeading: "步骤明细",
  waiting: "等待审批",
  thinking: "模型思考",
  tools: "工具调用",
  retries: "失败重试",
  approve: "批准",
  deny: "拒绝",
  approvalCard: "待审批操作",
  timelineList: "步骤时间轴列表",
  waitingHeadline: (label) => `${label}，`,
  pausedSoFar: (duration) => `已暂停 ${duration}。`,
  runningHeadline: (duration) => `已运行 ${duration}，`,
  failedHeadline: (duration) => `${duration} 后失败，`,
  failedAtStep: (story) => `停在${story}。`,
  dominantShare: (share, category, waitingLabel) => {
    const shareText =
      share === "most" ? "大部分时间用于" : share === "half" ? "约一半时间用于" : "主要耗时在";
    const nameMap: Record<RunTraceCategory, string> = {
      waiting: waitingLabel,
      thinking: "模型思考",
      tool: "工具调用",
      retry: "失败重试",
    };
    return `${shareText}${nameMap[category]}。`;
  },
};

export function formatRunDuration(ms: number): string {
  const safe = Math.max(0, Math.round(ms));
  if (safe < 1000) return `${safe}ms`;
  return `${(safe / 1000).toFixed(2)}s`;
}

export function formatRunCost(amount: number, currency: string): string {
  const symbolMap: Record<string, string> = { USD: "$", EUR: "€", CNY: "¥", GBP: "£" };
  const upper = currency.toUpperCase();
  const symbol = Object.hasOwn(symbolMap, upper) ? symbolMap[upper]! : `${upper} `;
  return `${symbol}${amount.toFixed(3)}`;
}

export function formatRunTokens(tokens: number): string {
  const safe = Math.max(0, Math.round(tokens));
  if (safe < 1000) return `${safe} tokens`;
  return `${(safe / 1000).toFixed(1)}k tokens`;
}

export function formatExactTokens(tokens: number): string {
  return `${Math.max(0, Math.round(tokens)).toLocaleString("en-US")} tokens`;
}

export interface CategoryTotals {
  waiting: number;
  thinking: number;
  tool: number;
  retry: number;
}

export interface ComputedRunSpan {
  span: RunTraceSpan;
  segments: RunTraceSegment[];
  durationMs: number;
}

export interface ComputedRunModel {
  totalMs: number;
  playheadMs: number | null;
  totalTokens: number;
  totalCost: number;
  totals: CategoryTotals;
  visibleSpans: ComputedRunSpan[];
  approvalSpan: RunTraceSpan | null;
  failedSpan: RunTraceSpan | null;
  dominantCategory: RunTraceCategory;
  dominantRatio: number;
}

function resolveSpanEnd(span: RunTraceSpan, fallbackEnd: number): number {
  if (typeof span.end === "number") return Math.max(span.start, span.end);
  return Math.max(span.start, fallbackEnd);
}

function resolveSpanSegments(span: RunTraceSpan, endMs: number): RunTraceSegment[] {
  if (span.segments && span.segments.length > 0) return span.segments;
  return [{ start: span.start, end: endMs, category: span.category }];
}

function accumulateTotals(spans: RunTraceSpan[], fallbackEnd: number): CategoryTotals {
  const totals: CategoryTotals = { waiting: 0, thinking: 0, tool: 0, retry: 0 };
  for (const span of spans) {
    if (span.subagent) continue;
    const endMs = resolveSpanEnd(span, fallbackEnd);
    for (const seg of resolveSpanSegments(span, endMs)) {
      totals[seg.category] += Math.max(0, seg.end - seg.start);
    }
  }
  return totals;
}

function findDominantCategory(
  totals: CategoryTotals,
  totalMs: number,
): {
  category: RunTraceCategory;
  ratio: number;
} {
  let best: RunTraceCategory = "thinking";
  let bestValue = -1;
  for (const cat of CATEGORY_ORDER) {
    if (totals[cat] > bestValue) {
      bestValue = totals[cat];
      best = cat;
    }
  }
  return { category: best, ratio: totalMs > 0 ? Math.max(0, bestValue) / totalMs : 0 };
}

function findLastFailedSpan(spans: RunTraceSpan[]): RunTraceSpan | null {
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    if (spans[i]?.status === "failed") return spans[i]!;
  }
  return null;
}

function collectVisibleSpans({
  spans,
  view,
  approvalId,
  fallbackEnd,
}: {
  spans: RunTraceSpan[];
  view: RunTraceView;
  approvalId: string | null;
  fallbackEnd: number;
}): ComputedRunSpan[] {
  const list: ComputedRunSpan[] = [];
  for (const span of spans) {
    if (view === "story" && span.storyHidden) continue;
    if (approvalId && span.id === approvalId) continue;
    const endMs = resolveSpanEnd(span, fallbackEnd);
    list.push({
      span,
      segments: resolveSpanSegments(span, endMs),
      durationMs: Math.max(0, endMs - span.start),
    });
  }
  return list;
}

function resolveRunWindow(data: RunTraceData) {
  const maxSpanEnd = data.spans.reduce((acc, s) => Math.max(acc, s.end ?? s.start), 0);
  const isLive = data.status === "running" || data.status === "waiting";
  const playheadMs = isLive ? (data.nowMs ?? maxSpanEnd) : null;
  const totalMs = Math.max(1, data.durationMs ?? Math.max(maxSpanEnd, playheadMs ?? 0));
  return { playheadMs, totalMs, fallbackEnd: playheadMs ?? totalMs };
}

export function buildRunTraceModel(data: RunTraceData, view: RunTraceView): ComputedRunModel {
  const { playheadMs, totalMs, fallbackEnd } = resolveRunWindow(data);
  const totals = accumulateTotals(data.spans, fallbackEnd);
  const totalTokens = data.spans.reduce((acc, s) => acc + (s.tokens ?? 0), 0);
  const totalCost = data.spans.reduce((acc, s) => acc + (s.cost ?? 0), 0);
  const approvalSpan =
    data.status === "waiting" ? (data.spans.find((s) => s.status === "waiting") ?? null) : null;
  const visibleSpans = collectVisibleSpans({
    spans: data.spans,
    view,
    approvalId: approvalSpan?.id ?? null,
    fallbackEnd,
  });
  const dominant = findDominantCategory(totals, totalMs);

  return {
    totalMs,
    playheadMs,
    totalTokens,
    totalCost,
    totals,
    visibleSpans,
    approvalSpan,
    failedSpan: findLastFailedSpan(data.spans),
    dominantCategory: dominant.category,
    dominantRatio: dominant.ratio,
  };
}
