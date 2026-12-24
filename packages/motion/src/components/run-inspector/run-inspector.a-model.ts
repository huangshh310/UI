import type { RunInspectorLabels, RunSpan } from "./run-inspector.types.js";

export const DEFAULT_RUN_INSPECTOR_LABELS: RunInspectorLabels = {
  loading: "正在加载智能体运行轨迹…",
  empty: "暂无可观测的运行记录",
  error: "运行轨迹加载失败",
  retry: "重试",
  regionLabel: "智能体运行观测器",
  wholeRunLabel: "全量运行汇总",
  agentsCount: (count) => `${count} 名智能体`,
  runningCount: (count) => `${count} 运行中`,
  durationLabel: "总耗时",
  costLabel: "总成本",
  tokensLabel: "Token 用量",
  modelCallsLabel: "模型调用",
  toolCallsLabel: "工具调用",
  errorsLabel: "错误数",
  statusRunning: "运行中",
  statusDone: "已完成",
  statusWaiting: "等待中",
  statusFailed: "失败",
  promptPrefix: "提示词",
  argsPrefix: "调用参数",
  moreCalls: (count) => `+${count} 更多`,
  showLess: "收起",
  foldBranchLabel: (count, expanded) =>
    expanded ? `收起 ${count} 个子智能体` : `展开 ${count} 个子智能体`,
};

export interface RunMetricTotals {
  durationMs: number;
  cost: number;
  tokens: number;
  modelCalls: number;
  toolCalls: number;
  errors: number;
}

export const defaultFormatRiCost = (amount: number): string => {
  const safe = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  if (safe === 0) return "$0";
  if (safe < 0.01) return `$${safe.toFixed(3)}`;
  return `$${safe.toFixed(2)}`;
};

export const formatRiDuration = (ms: number): string => {
  const safe = Math.max(0, Number.isFinite(ms) ? ms : 0);
  if (safe < 10_000) return `${(safe / 1000).toFixed(1)}s`;
  const totalSec = Math.round(safe / 1000);
  if (totalSec < 60) return `${totalSec}s`;
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}m ${secs}s`;
};

export const formatRiTokens = (tokens: number): string => {
  const safe = Math.max(0, Math.round(Number.isFinite(tokens) ? tokens : 0));
  if (safe >= 10_000) return `${Math.round(safe / 1000)}k`;
  if (safe >= 1000) return `${(safe / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(safe);
};

export const collectAgents = (roots: readonly RunSpan[]): RunSpan[] => {
  const list: RunSpan[] = [];
  const walk = (node: RunSpan) => {
    if (node.kind === "agent") list.push(node);
    for (const child of node.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return list;
};

export const findAgentSpan = (roots: readonly RunSpan[], id: string | null): RunSpan | null => {
  if (!id) return null;
  return collectAgents(roots).find((agent) => agent.id === id) ?? null;
};

export const splitAgentChildren = (agent: RunSpan) => {
  const calls: RunSpan[] = [];
  const subAgents: RunSpan[] = [];
  for (const child of agent.children ?? []) {
    if (child.kind === "agent") subAgents.push(child);
    else calls.push(child);
  }
  return { calls, subAgents };
};

export const computeRunClock = (roots: readonly RunSpan[], explicitNow?: number): number => {
  if (explicitNow !== undefined) return explicitNow;
  let maxTs = 0;
  const walk = (span: RunSpan) => {
    if (span.start > maxTs) maxTs = span.start;
    if (span.end !== undefined && span.end > maxTs) maxTs = span.end;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  return maxTs;
};

const addSpanToTotals = (span: RunSpan, totals: RunMetricTotals) => {
  totals.cost += span.cost ?? 0;
  totals.tokens += (span.tokensIn ?? 0) + (span.tokensOut ?? 0);
  if (span.kind === "llm") totals.modelCalls += 1;
  if (span.kind === "tool") totals.toolCalls += 1;
  if (span.status === "failed") totals.errors += 1;
};

export const computeScopeMetrics = (roots: readonly RunSpan[], clock: number): RunMetricTotals => {
  const totals: RunMetricTotals = {
    durationMs: 0,
    cost: 0,
    tokens: 0,
    modelCalls: 0,
    toolCalls: 0,
    errors: 0,
  };
  let minStart = Number.POSITIVE_INFINITY;
  let maxEnd = 0;

  const walk = (span: RunSpan) => {
    addSpanToTotals(span, totals);
    if (span.start < minStart) minStart = span.start;
    const endTs = span.end ?? clock;
    if (endTs > maxEnd) maxEnd = endTs;
    for (const child of span.children ?? []) walk(child);
  };
  for (const r of roots) walk(r);
  totals.durationMs = Number.isFinite(minStart) ? Math.max(0, maxEnd - minStart) : 0;
  return totals;
};

export const computeBarRect = (
  call: RunSpan,
  winStart: number,
  winEnd: number,
  clock: number,
): { leftPct: number; widthPct: number } => {
  const span = Math.max(1, winEnd - winStart);
  const startClamped = Math.max(winStart, call.start);
  const endClamped = Math.min(winEnd, call.end ?? clock);
  const leftPct = Math.min(92, Math.max(0, ((startClamped - winStart) / span) * 100));
  const rawWidth = ((Math.max(startClamped, endClamped) - startClamped) / span) * 100;
  const widthPct = Math.min(100 - leftPct, Math.max(8, rawWidth));
  return { leftPct, widthPct };
};
