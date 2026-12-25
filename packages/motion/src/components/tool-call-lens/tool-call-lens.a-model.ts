import {
  buildXTicks,
  clamp,
  clampWindowToDomain,
  DEFAULT_SLOW_AFTER,
  formatWindowSpan,
  resolveDomain,
} from "./tool-call-lens.a-time.js";
import type {
  ToolCallLensClassifiedEvent,
  ToolCallLensData,
  ToolCallLensDerived,
  ToolCallLensEvent,
  ToolCallLensLabels,
  ToolCallLensNote,
  ToolCallLensOutcome,
  ToolCallLensRange,
  ToolCallLensTrend,
  ToolCallLensWindow,
  ToolCallLensWindowSummary,
} from "./tool-call-lens.types.js";

export {
  DEFAULT_RANGE,
  DEFAULT_RANGES,
  LENS_PIXEL_CELLS,
  MIN_WINDOW_RATIO,
  SLIDER_MAX,
  Y_TICKS,
  clamp,
  formatBoundaryTime,
  isTickHiddenByPill,
  latencyToYRatio,
  ratioToTime,
  stepSliderRatio,
  timeToRatio,
} from "./tool-call-lens.a-time.js";

export const normalizeSlowAfter = (slowAfter?: number) =>
  typeof slowAfter === "number" && Number.isFinite(slowAfter) && slowAfter > 0
    ? slowAfter
    : DEFAULT_SLOW_AFTER;

export const isLensDataEmpty = (data?: ToolCallLensData) => !data || data.events.length === 0;

export const classifyOutcome = (ev: ToolCallLensEvent, slowAfter: number): ToolCallLensOutcome => {
  if (ev.outcome === "error" || ev.outcome === "denied" || ev.outcome === "slow") {
    return ev.outcome;
  }
  return ev.latencyMs >= slowAfter ? "slow" : "ok";
};

export const computePercentile = (values: readonly number[], p: number): number | null => {
  if (values.length === 0) return null;
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 编译目标为 ES2022，不含 toSorted 类型声明
  const sorted = [...values].sort((a, b) => a - b);
  const idx = clamp(Math.ceil(p * sorted.length) - 1, 0, sorted.length - 1);
  return Math.round(sorted[idx] ?? 0);
};

const matchBestNote = (
  notes: readonly ToolCallLensNote[] | undefined,
  win: ToolCallLensWindow,
): ToolCallLensNote | null => {
  if (!notes || notes.length === 0) return null;
  let best: ToolCallLensNote | null = null;
  let bestOverlap = 0;
  for (const note of notes) {
    const overlap = Math.min(note.end, win.end) - Math.max(note.start, win.start);
    if (overlap > bestOverlap) {
      bestOverlap = overlap;
      best = note;
    }
  }
  return best;
};

const resolveTrend = (deltaPct: number | null): ToolCallLensTrend | null => {
  if (deltaPct === null) return null;
  if (deltaPct >= 15) return "slower";
  if (deltaPct <= -15) return "faster";
  return "steady";
};

const countOutcomes = (
  events: readonly ToolCallLensClassifiedEvent[],
): Record<ToolCallLensOutcome, number> => {
  const counts: Record<ToolCallLensOutcome, number> = { ok: 0, slow: 0, error: 0, denied: 0 };
  for (const ev of events) counts[ev.outcome] += 1;
  return counts;
};

const resolveExplanation = (
  summary: ToolCallLensWindowSummary,
  notes: readonly ToolCallLensNote[] | undefined,
  labels: ToolCallLensLabels,
  explain?: (summary: ToolCallLensWindowSummary) => string | undefined,
): { text: string; muted: boolean } => {
  const custom = explain?.(summary);
  if (custom) return { text: custom, muted: false };
  if (!summary.window) return { text: labels.plotHint, muted: true };
  const note = matchBestNote(notes, summary.window);
  if (note) return { text: note.text, muted: false };
  if (summary.count === 0) return { text: labels.emptyWindowExplanation, muted: true };
  if (summary.trend === "slower" && summary.p95 !== null) {
    return {
      text: labels.slowWindowExplanation(summary.p95, summary.counts.slow, summary.counts.error),
      muted: false,
    };
  }
  return { text: labels.steadyExplanation, muted: false };
};

const computeBaselineP95 = (
  data: ToolCallLensData | undefined,
  events: readonly ToolCallLensClassifiedEvent[],
  window: ToolCallLensWindow | null,
): number | null => {
  if (data?.baselineP95 !== undefined) return data.baselineP95;
  if (!window) return null;
  const outside = events.filter((ev) => ev.at < window.start || ev.at > window.end);
  const pool = outside.length > 0 ? outside : events;
  return computePercentile(
    pool.map((ev) => ev.latencyMs),
    0.95,
  );
};

const buildSummary = (
  data: ToolCallLensData | undefined,
  events: readonly ToolCallLensClassifiedEvent[],
  window: ToolCallLensWindow | null,
  range: ToolCallLensRange,
  selectedOutcome: ToolCallLensOutcome | null,
): ToolCallLensWindowSummary => {
  const inWindow = window
    ? events.filter((ev) => ev.at >= window.start && ev.at <= window.end)
    : events;
  const scoped = selectedOutcome
    ? inWindow.filter((ev) => ev.outcome === selectedOutcome)
    : inWindow;
  const counts = countOutcomes(inWindow);
  const errorCount = countOutcomes(scoped).error;
  const latencies = scoped.map((ev) => ev.latencyMs);
  const p50 = computePercentile(latencies, 0.5);
  const p95 = computePercentile(latencies, 0.95);
  const baselineP95 = computeBaselineP95(data, events, window);
  const deltaPct =
    window && p95 !== null && baselineP95 && baselineP95 > 0
      ? Math.round(((p95 - baselineP95) / baselineP95) * 100)
      : null;

  return {
    window,
    range,
    selectedOutcome,
    count: scoped.length,
    p50,
    p95,
    baselineP95,
    deltaPct,
    trend: resolveTrend(deltaPct),
    counts,
    errorCount,
    errorRatePct: scoped.length > 0 ? Math.round((errorCount / scoped.length) * 1000) / 10 : 0,
  };
};

export interface DeriveToolCallLensInput {
  data?: ToolCallLensData;
  range: ToolCallLensRange;
  slowAfter: number;
  window: ToolCallLensWindow | null;
  selectedOutcome: ToolCallLensOutcome | null;
  labels: ToolCallLensLabels;
  explain?: (summary: ToolCallLensWindowSummary) => string | undefined;
}

export const deriveToolCallLens = ({
  data,
  range,
  slowAfter,
  window: rawWindow,
  selectedOutcome,
  labels,
  explain,
}: DeriveToolCallLensInput): ToolCallLensDerived => {
  const domain = resolveDomain(data, range);
  const window = clampWindowToDomain(rawWindow, domain);
  const events: ToolCallLensClassifiedEvent[] = (data?.events ?? []).map((ev) => ({
    id: ev.id,
    at: ev.at,
    latencyMs: ev.latencyMs,
    outcome: classifyOutcome(ev, slowAfter),
    tool: ev.tool,
  }));
  const summary = buildSummary(data, events, window, range, selectedOutcome);
  const explanation = resolveExplanation(summary, data?.notes, labels, explain);

  return {
    domain,
    events,
    window,
    windowLabel: window ? formatWindowSpan(window, range) : null,
    hasDenied: events.some((ev) => ev.outcome === "denied"),
    summary,
    explanation: explanation.text,
    explanationMuted: explanation.muted,
    xTicks: buildXTicks(domain, range),
  };
};
