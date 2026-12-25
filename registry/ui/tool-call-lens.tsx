// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { AlertCircle, ArrowLeftRight, Ban, CheckCircle2, Clock, X } from "lucide-react";
import { useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const TLN_BAR_COLORS: Record<ToolCallLensOutcome, { active: string; muted: string }> = {
  ok: { active: "#ee93bb", muted: "#f8d6e5" },
  slow: { active: "#df3f8e", muted: "#f3bdd8" },
  error: { active: "#8c1450", muted: "#dcb1c5" },
  denied: { active: "#a3a3ab", muted: "#ececee" },
};

const RANGE_LABELS: Record<ToolCallLensRange, string> = {
  "24h": "近 24 小时全部时段",
  "7d": "近 7 天全部时段",
  "30d": "近 30 天全部时段",
};

export const DEFAULT_TOOL_CALL_LENS_LABELS: ToolCallLensLabels = {
  loading: "正在加载工具调用透视",
  empty: "暂无工具调用记录",
  error: "工具调用透视加载失败",
  retry: "重试",
  regionLabel: "工具调用延迟透视面板",
  defaultTitle: "工具调用透视",
  defaultSubtitle: "客户支持智能体",
  rangeLegend: "统计时间范围",
  outcomeLegend: "按调用结果筛选",
  p95Label: "p95",
  fullRangeSpan: (range) => RANGE_LABELS[range],
  slowerBadge: (pct) => `↗ 慢 ${pct}%`,
  fasterBadge: (pct) => `↘ 快 ${pct}%`,
  steadyBadge: "与往常持平",
  windowStartLabel: "时间窗起点",
  windowEndLabel: "时间窗终点",
  clearWindowLabel: "清除时间窗",
  plotHint: "拖拽图上任意时段即可透视延迟分布与异常原因",
  steadyExplanation: "该时段工具调用表现平稳，未检测到异常延迟尖峰",
  emptyWindowExplanation: "所选时段内暂无工具调用记录",
  slowWindowExplanation: (p95, slowCount, errorCount) =>
    `该时段 p95 延迟升至 ${p95}ms，包含 ${slowCount} 次偏慢调用与 ${errorCount} 次异常`,
  outcomeOk: "正常",
  outcomeSlow: "偏慢",
  outcomeError: "异常",
  outcomeDenied: "已拒绝",
  callsMetric: "调用次数",
  p50Metric: "p50",
  errorsMetric: "错误数",
  unitMs: "ms",
};

export const tlnRootClass = (surface: ToolCallLensSurface, className?: string) =>
  cn(
    "@container/tln relative box-border w-full max-w-[728px] min-w-0 rounded-xl bg-card font-sans text-card-foreground antialiased [&_*]:box-border",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_2px_10px_-4px_rgba(0,0,0,0.08)]",
    className,
  );

export const tlnRangeBtnClass = (active: boolean) =>
  cn(
    "inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2 text-xs leading-4 tabular-nums transition-colors duration-(--ui-duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
    active
      ? "bg-secondary font-medium text-foreground"
      : "bg-transparent font-normal text-muted-foreground hover:text-foreground",
  );

export const tlnTrendBadgeClass = (trend: ToolCallLensTrend) => {
  const base =
    "inline-flex items-center rounded-md px-2 py-0.5 text-xs leading-4 font-medium tabular-nums";
  if (trend === "slower") {
    return cn(
      base,
      "bg-[color-mix(in_srgb,var(--ui-palette-pink)_12%,transparent)] text-commit-release",
    );
  }
  if (trend === "faster") {
    return cn(base, "bg-success-soft text-success");
  }
  return cn(base, "bg-secondary text-muted-foreground");
};

const OUTCOME_TONES: Record<ToolCallLensOutcome, { base: string; selected: string }> = {
  ok: {
    base: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_10%,transparent)] text-commit-release border-transparent",
    selected: "border-commit-release/50 ring-1 ring-commit-release/30",
  },
  slow: {
    base: "bg-[color-mix(in_srgb,var(--ui-palette-pink)_16%,transparent)] text-commit-release border-transparent",
    selected: "border-commit-release/60 ring-1 ring-commit-release/35",
  },
  error: {
    base: "bg-destructive-soft text-destructive border-transparent",
    selected: "border-destructive/50 ring-1 ring-destructive/30",
  },
  denied: {
    base: "bg-secondary text-muted-foreground border-transparent",
    selected: "border-border-strong ring-1 ring-border-strong",
  },
};

export const tlnOutcomeChipClass = (
  outcome: ToolCallLensOutcome,
  active: boolean,
  dimmed: boolean,
) =>
  cn(
    "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 text-xs leading-4 font-medium tabular-nums transition-[opacity,border-color,box-shadow] duration-(--ui-duration-fast) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 motion-reduce:transition-none",
    OUTCOME_TONES[outcome].base,
    active && OUTCOME_TONES[outcome].selected,
    dimmed && "opacity-45 hover:opacity-80",
  );

export const TLN_CLS = {
  content: "flex flex-col gap-3 p-4",
  header: "flex h-7 items-center justify-between gap-2",
  titleGroup: "flex min-w-0 items-center gap-2",
  divider: "h-3.5 w-px shrink-0 bg-border @max-[420px]/tln:hidden",
  fieldset: "m-0 min-w-0 border-0 p-0",
  explainBar:
    "flex min-h-[34px] items-center gap-2 rounded-lg border border-border/60 bg-card px-3 py-1.5 text-xs leading-5",
  summaryGrid: "grid grid-cols-3 gap-2 @max-[420px]/tln:grid-cols-1",
  summaryCard: "rounded-lg border border-border/60 bg-card px-3 py-2.5",
  summaryTerm: "flex items-center gap-1.5 text-[11px] leading-4 text-muted-foreground",
  summaryValue:
    "mt-1.5 flex items-baseline gap-1 text-base leading-5 font-semibold text-foreground tabular-nums",
  windowPill:
    "pointer-events-auto absolute top-0 inline-flex h-6 -translate-x-1/2 items-center gap-1.5 rounded-md bg-signal px-2 text-[11px] leading-4 font-medium whitespace-nowrap text-signal-foreground shadow-xs",
  clearBtn:
    "inline-flex size-4 cursor-pointer items-center justify-center rounded-xs text-signal-foreground/85 transition-colors hover:bg-signal-foreground/15 hover:text-signal-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-foreground motion-reduce:transition-none",
  rangeSlider:
    "sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-1 focus-visible:z-20 focus-visible:h-5 focus-visible:w-28 focus-visible:rounded focus-visible:bg-card focus-visible:px-1 focus-visible:ring-2 focus-visible:ring-ring",
} as const;

const OWNED_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,range,defaultRange,onRangeChange,slowAfter,explain,labels,className".split(
    ",",
  ),
);

export const pickDataStateProps = (props: ToolCallLensProps<unknown>) => ({
  error: props.error,
  onRetry: props.onRetry,
  loadingState: props.loadingState,
  emptyState: props.emptyState,
  errorState: props.errorState,
});

export const omitToolCallLensProps = (
  props: ToolCallLensProps<unknown>,
): Omit<ComponentProps<"div">, "children"> => {
  const attrs: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (!OWNED_KEYS.has(key)) attrs[key] = value;
  }
  return attrs as Omit<ComponentProps<"div">, "children">;
};
export type ToolCallLensSurface = "clean" | "classic";
export type ToolCallLensRange = "24h" | "7d" | "30d";
export type ToolCallLensOutcome = "ok" | "slow" | "error" | "denied";
export type ToolCallLensTrend = "slower" | "faster" | "steady";

export interface ToolCallLensEvent {
  id: string;
  at: number;
  latencyMs: number;
  outcome?: ToolCallLensOutcome;
  tool?: string;
}

export interface ToolCallLensNote {
  id?: string;
  start: number;
  end: number;
  text: string;
}

export interface ToolCallLensWindow {
  start: number;
  end: number;
}

export interface ToolCallLensData {
  title?: string;
  subtitle?: string;
  events: readonly ToolCallLensEvent[];
  domain?: ToolCallLensWindow;
  intro?: ToolCallLensWindow;
  notes?: readonly ToolCallLensNote[];
  ranges?: readonly ToolCallLensRange[];
  baselineP95?: number;
}

export interface ToolCallLensWindowSummary {
  window: ToolCallLensWindow | null;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  count: number;
  p50: number | null;
  p95: number | null;
  baselineP95: number | null;
  deltaPct: number | null;
  trend: ToolCallLensTrend | null;
  counts: Record<ToolCallLensOutcome, number>;
  errorCount: number;
  errorRatePct: number;
}

export interface ToolCallLensLabels extends DataStateLabels {
  regionLabel: string;
  defaultTitle: string;
  defaultSubtitle: string;
  rangeLegend: string;
  outcomeLegend: string;
  p95Label: string;
  fullRangeSpan: (range: ToolCallLensRange) => string;
  slowerBadge: (pct: number) => string;
  fasterBadge: (pct: number) => string;
  steadyBadge: string;
  windowStartLabel: string;
  windowEndLabel: string;
  clearWindowLabel: string;
  plotHint: string;
  steadyExplanation: string;
  emptyWindowExplanation: string;
  slowWindowExplanation: (p95: number, slowCount: number, errorCount: number) => string;
  outcomeOk: string;
  outcomeSlow: string;
  outcomeError: string;
  outcomeDenied: string;
  callsMetric: string;
  p50Metric: string;
  errorsMetric: string;
  unitMs: string;
}

export interface ToolCallLensBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  surface?: ToolCallLensSurface;
  range?: ToolCallLensRange;
  defaultRange?: ToolCallLensRange;
  onRangeChange?: (range: ToolCallLensRange) => void;
  slowAfter?: number;
  explain?: (summary: ToolCallLensWindowSummary) => string | undefined;
  labels?: Partial<ToolCallLensLabels>;
}

export type ToolCallLensProps<TSource = ToolCallLensData> = ToolCallLensBaseProps &
  DataSourceProps<ToolCallLensData, TSource>;

export interface ToolCallLensClassifiedEvent {
  id: string;
  at: number;
  latencyMs: number;
  outcome: ToolCallLensOutcome;
  tool?: string;
}

export interface ToolCallLensTick {
  at: number;
  ratio: number;
  label: string;
}

export interface ToolCallLensDerived {
  domain: ToolCallLensWindow;
  events: readonly ToolCallLensClassifiedEvent[];
  window: ToolCallLensWindow | null;
  windowLabel: string | null;
  hasDenied: boolean;
  summary: ToolCallLensWindowSummary;
  explanation: string;
  explanationMuted: boolean;
  xTicks: readonly ToolCallLensTick[];
}

export interface ToolCallLensViewContext {
  surface: ToolCallLensSurface;
  labels: ToolCallLensLabels;
  reducedMotion: boolean;
}
const normalizeSlowAfter = (slowAfter?: number) =>
  typeof slowAfter === "number" && Number.isFinite(slowAfter) && slowAfter > 0
    ? slowAfter
    : DEFAULT_SLOW_AFTER;

const isLensDataEmpty = (data?: ToolCallLensData) => !data || data.events.length === 0;

const classifyOutcome = (ev: ToolCallLensEvent, slowAfter: number): ToolCallLensOutcome => {
  if (ev.outcome === "error" || ev.outcome === "denied" || ev.outcome === "slow") {
    return ev.outcome;
  }
  return ev.latencyMs >= slowAfter ? "slow" : "ok";
};

const computePercentile = (values: readonly number[], p: number): number | null => {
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

interface DeriveToolCallLensInput {
  data?: ToolCallLensData;
  range: ToolCallLensRange;
  slowAfter: number;
  window: ToolCallLensWindow | null;
  selectedOutcome: ToolCallLensOutcome | null;
  labels: ToolCallLensLabels;
  explain?: (summary: ToolCallLensWindowSummary) => string | undefined;
}

const deriveToolCallLens = ({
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
const DEFAULT_RANGE: ToolCallLensRange = "7d";
const DEFAULT_RANGES: readonly ToolCallLensRange[] = ["24h", "7d", "30d"];
const DEFAULT_SLOW_AFTER = 500;
const MIN_WINDOW_RATIO = 0.04;
const SLIDER_MAX = 1000;
const Y_MIN_MS = 14;
const Y_MAX_MS = 1600;

const Y_TICKS: readonly { ms: number; label: string }[] = [
  { ms: 1000, label: "1s" },
  { ms: 500, label: "500ms" },
  { ms: 250, label: "250ms" },
  { ms: 100, label: "100ms" },
  { ms: 50, label: "50ms" },
  { ms: 25, label: "25ms" },
];

const LENS_PIXEL_CELLS: readonly boolean[] = [
  true,
  true,
  true,
  false,
  false,
  false,
  true,
  false,
  true,
];

const WEEKDAY_NAMES = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
const RANGE_SPAN_MS: Record<ToolCallLensRange, number> = {
  "24h": DAY_MS,
  "7d": 7 * DAY_MS,
  "30d": 30 * DAY_MS,
};

const pad2 = (n: number) => String(n).padStart(2, "0");

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const latencyToYRatio = (latencyMs: number) => {
  const safe = clamp(latencyMs, Y_MIN_MS, Y_MAX_MS);
  return (Math.log(safe) - Math.log(Y_MIN_MS)) / (Math.log(Y_MAX_MS) - Math.log(Y_MIN_MS));
};

const timeToRatio = (at: number, domain: ToolCallLensWindow) => {
  const span = Math.max(1, domain.end - domain.start);
  return clamp((at - domain.start) / span, 0, 1);
};

const ratioToTime = (ratio: number, domain: ToolCallLensWindow) =>
  Math.round(domain.start + clamp(ratio, 0, 1) * (domain.end - domain.start));

const formatBoundaryTime = (at: number, range: ToolCallLensRange): string => {
  const d = new Date(at);
  const hhmm = `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (range === "24h") return hhmm;
  if (range === "7d") return `${WEEKDAY_NAMES[d.getUTCDay()]} ${hhmm}`;
  return `${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())} ${hhmm}`;
};

const formatWindowSpan = (win: ToolCallLensWindow, range: ToolCallLensRange) =>
  `${formatBoundaryTime(win.start, range)} 至 ${formatBoundaryTime(win.end, range)}`;

const formatTickLabel = (at: number, range: ToolCallLensRange): string => {
  const d = new Date(at);
  if (range === "24h") return `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}`;
  if (range === "7d") return WEEKDAY_NAMES[d.getUTCDay()] ?? "";
  return `${pad2(d.getUTCMonth() + 1)}/${pad2(d.getUTCDate())}`;
};

const buildXTicks = (
  domain: ToolCallLensWindow,
  range: ToolCallLensRange,
): readonly ToolCallLensTick[] => {
  const step = range === "24h" ? 4 * HOUR_MS : range === "7d" ? DAY_MS : 6 * DAY_MS;
  const first = Math.ceil(domain.start / step) * step;
  const ticks: ToolCallLensTick[] = [];
  for (let t = first; t < domain.end; t += step) {
    const ratio = timeToRatio(t, domain);
    if (ratio >= 0.04 && ratio <= 0.96) {
      ticks.push({ at: t, ratio, label: formatTickLabel(t, range) });
    }
  }
  return ticks;
};

const isTickHiddenByPill = (
  tickRatio: number,
  window: ToolCallLensWindow | null,
  domain: ToolCallLensWindow,
  pillHalfRatio: number,
) => {
  if (!window) return false;
  const center = (timeToRatio(window.start, domain) + timeToRatio(window.end, domain)) / 2;
  const clampedCenter = clamp(center, pillHalfRatio, 1 - pillHalfRatio);
  return Math.abs(tickRatio - clampedCenter) < pillHalfRatio + 0.03;
};

const resolveDomain = (
  data: ToolCallLensData | undefined,
  range: ToolCallLensRange,
): ToolCallLensWindow => {
  if (data?.domain && data.domain.end > data.domain.start) return data.domain;
  if (!data || data.events.length === 0) return { start: 0, end: RANGE_SPAN_MS[range] };
  let minAt = data.events[0]!.at;
  let maxAt = minAt;
  for (const ev of data.events) {
    if (ev.at < minAt) minAt = ev.at;
    if (ev.at > maxAt) maxAt = ev.at;
  }
  return maxAt > minAt ? { start: minAt, end: maxAt } : { start: minAt, end: minAt + HOUR_MS };
};

const clampWindowToDomain = (
  win: ToolCallLensWindow | null | undefined,
  domain: ToolCallLensWindow,
): ToolCallLensWindow | null => {
  if (!win) return null;
  const start = clamp(Math.min(win.start, win.end), domain.start, domain.end);
  const end = clamp(Math.max(win.start, win.end), domain.start, domain.end);
  return end > start ? { start, end } : null;
};

const stepSliderRatio = (key: string, current: number): number | undefined => {
  if (key === "ArrowLeft") return clamp(current - 0.02, 0, 1);
  if (key === "ArrowRight") return clamp(current + 0.02, 0, 1);
  if (key === "Home") return 0;
  if (key === "End") return 1;
  return undefined;
};
function LensWindowPill({
  center,
  label,
  clearLabel,
  onClearWindow,
}: {
  center: number;
  label: string;
  clearLabel: string;
  onClearWindow: () => void;
}) {
  return (
    <div
      data-slot="tln-window-pill"
      style={{ left: `${center * 100}%` }}
      className={TLN_CLS.windowPill}
    >
      <span>{label}</span>
      <button
        type="button"
        data-slot="tln-window-clear"
        aria-label={clearLabel}
        onClick={onClearWindow}
        className={TLN_CLS.clearBtn}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </div>
  );
}

function LensXAxis({
  derived,
  ctx,
  onClearWindow,
}: {
  derived: ToolCallLensDerived;
  ctx: ToolCallLensViewContext;
  onClearWindow: () => void;
}) {
  const { domain, window: win, windowLabel, xTicks } = derived;
  const half = 0.14;
  const center = win
    ? clamp((timeToRatio(win.start, domain) + timeToRatio(win.end, domain)) / 2, half, 1 - half)
    : 0.5;

  return (
    <div data-slot="tln-x-axis" className="mt-2.5 flex h-6 items-center">
      <div className="w-[44px] shrink-0" aria-hidden="true" />
      <div className="relative h-6 flex-1">
        {xTicks.map((tick) =>
          isTickHiddenByPill(tick.ratio, win, domain, half) ? null : (
            <span
              key={tick.at}
              aria-hidden="true"
              style={{ left: `${tick.ratio * 100}%` }}
              className="pointer-events-none absolute top-1 -translate-x-1/2 text-[11px] leading-4 whitespace-nowrap text-muted-foreground tabular-nums"
            >
              {tick.label}
            </span>
          ),
        )}
        {win && windowLabel ? (
          <LensWindowPill
            center={center}
            label={windowLabel}
            clearLabel={ctx.labels.clearWindowLabel}
            onClearWindow={onClearWindow}
          />
        ) : null}
      </div>
    </div>
  );
}

function LensYAxis() {
  return (
    <div aria-hidden="true" className="relative h-full w-[44px] shrink-0">
      {Y_TICKS.map((tick) => (
        <span
          key={tick.ms}
          style={{ top: `${(1 - latencyToYRatio(tick.ms)) * 100}%` }}
          className="absolute right-2 -translate-y-1/2 text-[10px] leading-none text-muted-foreground tabular-nums"
        >
          {tick.label}
        </span>
      ))}
    </div>
  );
}
const PLOT_HEIGHT = 196;
const BAR_WIDTH = 3;
const BAR_STEP = 4.5;
const BAR_HEIGHT = 8;
const DRAW_ORDER: readonly ToolCallLensOutcome[] = ["denied", "ok", "slow", "error"];

type DragMode = "create" | "move" | "start" | "end";

interface DragSession {
  mode: DragMode;
  anchorRatio: number;
  initStart: number;
  initEnd: number;
}

interface LayerDrawContext {
  ctx: CanvasRenderingContext2D;
  derived: ToolCallLensDerived;
  selectedOutcome: ToolCallLensOutcome | null;
  cols: number;
  dark: boolean;
}

const isEventActive = (
  ev: ToolCallLensClassifiedEvent,
  win: ToolCallLensWindow | null,
  selectedOutcome: ToolCallLensOutcome | null,
) => {
  const inWin = !win || (ev.at >= win.start && ev.at <= win.end);
  return inWin && (!selectedOutcome || ev.outcome === selectedOutcome);
};

const drawOutcomeLayer = (layer: LayerDrawContext, outcome: ToolCallLensOutcome) => {
  const { ctx, derived, selectedOutcome, cols, dark } = layer;
  const colors = TLN_BAR_COLORS[outcome];
  for (const ev of derived.events) {
    if (ev.outcome !== outcome) continue;
    const active = isEventActive(ev, derived.window, selectedOutcome);
    const col = Math.min(cols - 1, Math.floor(timeToRatio(ev.at, derived.domain) * cols));
    const yCenter = PLOT_HEIGHT * (1 - latencyToYRatio(ev.latencyMs));
    const y = clamp(Math.round(yCenter - BAR_HEIGHT / 2), 1, PLOT_HEIGHT - BAR_HEIGHT - 1);
    ctx.globalAlpha = !active && dark ? 0.28 : 1;
    ctx.fillStyle = active ? colors.active : colors.muted;
    ctx.fillRect(Math.round(col * BAR_STEP), y, BAR_WIDTH, BAR_HEIGHT);
  }
};

const drawLensCanvas = (
  canvas: HTMLCanvasElement,
  derived: ToolCallLensDerived,
  selectedOutcome: ToolCallLensOutcome | null,
  width: number,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx || width <= 0) return;

  const dpr = typeof window !== "undefined" ? Math.max(1, window.devicePixelRatio || 1) : 1;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(PLOT_HEIGHT * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, PLOT_HEIGHT);

  const dark =
    typeof window !== "undefined" && window.getComputedStyle(canvas).colorScheme === "dark";
  const layer: LayerDrawContext = {
    ctx,
    derived,
    selectedOutcome,
    cols: Math.max(1, Math.floor(width / BAR_STEP)),
    dark,
  };
  for (const outcome of DRAW_ORDER) drawOutcomeLayer(layer, outcome);
  ctx.globalAlpha = 1;
};

function usePlotWidth({ plotRef }: { plotRef: RefObject<HTMLDivElement | null> }) {
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = plotRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0]?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [plotRef]);
  return width;
}

const computeNextRatios = (session: DragSession, ratio: number): [number, number] => {
  if (session.mode === "create") {
    const low = Math.min(session.anchorRatio, ratio);
    const high = Math.max(session.anchorRatio, ratio);
    return high - low < MIN_WINDOW_RATIO ? [low, clamp(low + MIN_WINDOW_RATIO, 0, 1)] : [low, high];
  }
  if (session.mode === "move") {
    const span = session.initEnd - session.initStart;
    const nextStart = clamp(session.initStart + (ratio - session.anchorRatio), 0, 1 - span);
    return [nextStart, nextStart + span];
  }
  if (session.mode === "start") {
    return [clamp(ratio, 0, session.initEnd - MIN_WINDOW_RATIO), session.initEnd];
  }
  return [session.initStart, clamp(ratio, session.initStart + MIN_WINDOW_RATIO, 1)];
};

function useBrushDrag(
  { plotRef }: { plotRef: RefObject<HTMLDivElement | null> },
  derived: ToolCallLensDerived,
  onWindowChange: (next: ToolCallLensWindow | null) => void,
) {
  const dragRef = useRef<DragSession | null>(null);
  const toRatio = useCallback(
    (clientX: number) => {
      const rect = plotRef.current?.getBoundingClientRect();
      return !rect || rect.width <= 0 ? 0 : clamp((clientX - rect.left) / rect.width, 0, 1);
    },
    [plotRef],
  );
  const startDrag = useCallback(
    (mode: DragMode, event: PointerEvent<HTMLElement>) => {
      event.stopPropagation();
      const ratio = toRatio(event.clientX);
      const win = derived.window;
      dragRef.current = {
        mode,
        anchorRatio: ratio,
        initStart: win ? timeToRatio(win.start, derived.domain) : ratio,
        initEnd: win ? timeToRatio(win.end, derived.domain) : ratio,
      };
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    [derived.domain, derived.window, toRatio],
  );
  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const session = dragRef.current;
      if (!session) return;
      const [s, e] = computeNextRatios(session, toRatio(event.clientX));
      onWindowChange({
        start: ratioToTime(s, derived.domain),
        end: ratioToTime(e, derived.domain),
      });
    },
    [derived.domain, onWindowChange, toRatio],
  );
  const endDrag = useCallback(() => {
    dragRef.current = null;
  }, []);
  return { startDrag, onPointerMove, endDrag };
}
interface EdgeSliderProps {
  slot: string;
  label: string;
  valueText: string;
  ratio: number;
  alignClass: string;
  onChangeRatio: (next: number) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}

function EdgeSlider({
  slot,
  label,
  valueText,
  ratio,
  alignClass,
  onChangeRatio,
  onKeyDown,
}: EdgeSliderProps) {
  return (
    <input
      data-slot={slot}
      type="range"
      min={0}
      max={SLIDER_MAX}
      step={10}
      value={Math.round(ratio * SLIDER_MAX)}
      aria-label={label}
      aria-valuetext={valueText}
      onChange={(e) => onChangeRatio(Number(e.target.value) / SLIDER_MAX)}
      onKeyDown={onKeyDown}
      className={`${TLN_CLS.rangeSlider} ${alignClass}`}
    />
  );
}

const handleEdgeKeyDown = (
  event: KeyboardEvent<HTMLInputElement>,
  currentRatio: number,
  onApply: (nextRatio: number) => void,
  onClear: () => void,
) => {
  if (event.key === "Escape") {
    event.preventDefault();
    onClear();
    return;
  }
  const stepped = stepSliderRatio(event.key, currentRatio);
  if (stepped === undefined) return;
  event.preventDefault();
  onApply(stepped);
};

interface LensBoundarySlidersProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
}

function LensBoundarySliders({ derived, range, ctx, onWindowChange }: LensBoundarySlidersProps) {
  const { domain, window: win } = derived;
  const startRatio = win ? timeToRatio(win.start, domain) : 0;
  const endRatio = win ? timeToRatio(win.end, domain) : 1;

  const updateEdge = (edge: "start" | "end", nextRatio: number) => {
    const s = edge === "start" ? clamp(nextRatio, 0, endRatio - MIN_WINDOW_RATIO) : startRatio;
    const e = edge === "end" ? clamp(nextRatio, startRatio + MIN_WINDOW_RATIO, 1) : endRatio;
    onWindowChange({ start: ratioToTime(s, domain), end: ratioToTime(e, domain) });
  };

  return (
    <>
      <EdgeSlider
        slot="tln-slider-start"
        label={ctx.labels.windowStartLabel}
        valueText={formatBoundaryTime(ratioToTime(startRatio, domain), range)}
        ratio={startRatio}
        alignClass="focus-visible:left-1"
        onChangeRatio={(r) => updateEdge("start", r)}
        onKeyDown={(e) =>
          handleEdgeKeyDown(
            e,
            startRatio,
            (r) => updateEdge("start", r),
            () => onWindowChange(null),
          )
        }
      />
      <EdgeSlider
        slot="tln-slider-end"
        label={ctx.labels.windowEndLabel}
        valueText={formatBoundaryTime(ratioToTime(endRatio, domain), range)}
        ratio={endRatio}
        alignClass="focus-visible:right-1"
        onChangeRatio={(r) => updateEdge("end", r)}
        onKeyDown={(e) =>
          handleEdgeKeyDown(
            e,
            endRatio,
            (r) => updateEdge("end", r),
            () => onWindowChange(null),
          )
        }
      />
    </>
  );
}

function LensBrushOverlay({
  derived,
  startDrag,
}: {
  derived: ToolCallLensDerived;
  startDrag: (mode: DragMode, event: PointerEvent<HTMLElement>) => void;
}) {
  const win = derived.window;
  if (!win) return null;
  const startPct = timeToRatio(win.start, derived.domain) * 100;
  const endPct = timeToRatio(win.end, derived.domain) * 100;
  const handleCls = "absolute inset-y-0 flex w-3 cursor-ew-resize items-center justify-center";
  const thumbCls = "absolute h-[18px] w-2 rounded-full border border-signal bg-card shadow-xs";

  return (
    <div
      data-slot="tln-brush-window"
      style={{ left: `${startPct}%`, width: `${Math.max(0.5, endPct - startPct)}%` }}
      onPointerDown={(e) => startDrag("move", e)}
      className="absolute inset-y-0 cursor-grab bg-palette-blue/10 active:cursor-grabbing"
    >
      <div
        aria-hidden="true"
        onPointerDown={(e) => startDrag("start", e)}
        className={`${handleCls} -left-1.5`}
      >
        <span className="h-full w-px bg-signal" />
        <span className={thumbCls} />
      </div>
      <div
        aria-hidden="true"
        onPointerDown={(e) => startDrag("end", e)}
        className={`${handleCls} -right-1.5`}
      >
        <span className="h-full w-px bg-signal" />
        <span className={thumbCls} />
      </div>
    </div>
  );
}

interface ToolCallLensPlotProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
}

function ToolCallLensPlot({
  derived,
  range,
  selectedOutcome,
  ctx,
  onWindowChange,
}: ToolCallLensPlotProps) {
  const plotRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = usePlotWidth({ plotRef });
  const drag = useBrushDrag({ plotRef }, derived, onWindowChange);

  useEffect(() => {
    if (canvasRef.current) drawLensCanvas(canvasRef.current, derived, selectedOutcome, width);
  }, [derived, selectedOutcome, width]);

  return (
    <div data-slot="tln-chart" className="h-[230px] w-full select-none">
      <div className="flex h-[196px] w-full">
        <LensYAxis />
        <div
          ref={plotRef}
          data-slot="tln-plot-area"
          onPointerDown={(e) => drag.startDrag("create", e)}
          onPointerMove={drag.onPointerMove}
          onPointerUp={drag.endDrag}
          onPointerCancel={drag.endDrag}
          className="relative h-full flex-1 cursor-crosshair touch-none"
        >
          {Y_TICKS.map((tick) => (
            <div
              key={tick.ms}
              aria-hidden="true"
              style={{ top: `${(1 - latencyToYRatio(tick.ms)) * 100}%` }}
              className="pointer-events-none absolute inset-x-0 border-t border-border/70"
            />
          ))}
          <canvas ref={canvasRef} data-slot="tln-canvas" className="block h-full w-full" />
          <LensBrushOverlay derived={derived} startDrag={drag.startDrag} />
          <LensBoundarySliders
            derived={derived}
            range={range}
            ctx={ctx}
            onWindowChange={onWindowChange}
          />
        </div>
      </div>
      <LensXAxis derived={derived} ctx={ctx} onClearWindow={() => onWindowChange(null)} />
    </div>
  );
}
function LensPixelMark() {
  return (
    <span aria-hidden="true" className="grid size-4 shrink-0 grid-cols-3 gap-[1.5px] p-[2px]">
      {LENS_PIXEL_CELLS.map((on, idx) => (
        <span key={idx} className={cn("rounded-[0.5px]", on ? "bg-signal" : "bg-transparent")} />
      ))}
    </span>
  );
}

interface LensHeaderProps {
  title?: string;
  subtitle?: string;
  ranges: readonly ToolCallLensRange[];
  activeRange: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
  onRangeChange: (next: ToolCallLensRange) => void;
}

function LensHeader({ title, subtitle, ranges, activeRange, ctx, onRangeChange }: LensHeaderProps) {
  const { labels } = ctx;
  return (
    <header data-slot="tln-header" className={TLN_CLS.header}>
      <div className={TLN_CLS.titleGroup}>
        <LensPixelMark />
        <h3 className="m-0 truncate text-[13px] leading-5 font-semibold text-foreground">
          {title ?? labels.defaultTitle}
        </h3>
        <span aria-hidden="true" className={TLN_CLS.divider} />
        <span className="truncate text-[13px] leading-5 text-muted-foreground @max-[420px]/tln:hidden">
          {subtitle ?? labels.defaultSubtitle}
        </span>
      </div>
      <fieldset
        data-slot="tln-range-group"
        className={`${TLN_CLS.fieldset} flex shrink-0 items-center gap-0.5`}
      >
        <legend className="sr-only">{labels.rangeLegend}</legend>
        {ranges.map((item) => {
          const active = item === activeRange;
          return (
            <button
              key={item}
              type="button"
              data-slot="tln-range-btn"
              data-range={item}
              aria-pressed={active}
              onClick={() => onRangeChange(item)}
              className={tlnRangeBtnClass(active)}
            >
              {item}
            </button>
          );
        })}
      </fieldset>
    </header>
  );
}

const formatTrendText = (
  trend: ToolCallLensDerived["summary"]["trend"],
  deltaPct: number | null,
  labels: ToolCallLensLabels,
) => {
  if (!trend || deltaPct === null) return null;
  if (trend === "slower") return labels.slowerBadge(deltaPct);
  if (trend === "faster") return labels.fasterBadge(Math.abs(deltaPct));
  return labels.steadyBadge;
};

interface LensHeadlineProps {
  derived: ToolCallLensDerived;
  range: ToolCallLensRange;
  ctx: ToolCallLensViewContext;
}

function LensHeadline({ derived, range, ctx }: LensHeadlineProps) {
  const { labels } = ctx;
  const { summary, windowLabel } = derived;
  const trendText = formatTrendText(summary.trend, summary.deltaPct, labels);
  const subline = windowLabel
    ? `${labels.p95Label} · ${windowLabel}`
    : `${labels.p95Label} · ${labels.fullRangeSpan(range)}`;

  return (
    <div data-slot="tln-headline" className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-baseline gap-2">
        <output
          data-slot="tln-p95"
          className="text-[22px] leading-7 font-medium tracking-tight text-foreground tabular-nums"
        >
          {summary.p95 !== null ? (
            <>
              {summary.p95}
              <span className="ml-0.5 text-xs font-normal text-muted-foreground">
                {labels.unitMs}
              </span>
            </>
          ) : (
            "—"
          )}
        </output>
        {summary.trend && trendText ? (
          <span
            data-slot="tln-trend-badge"
            data-trend={summary.trend}
            className={tlnTrendBadgeClass(summary.trend)}
          >
            {trendText}
          </span>
        ) : null}
      </div>
      <p
        data-slot="tln-subline"
        className="m-0 text-xs leading-4 text-muted-foreground tabular-nums"
      >
        {subline}
      </p>
    </div>
  );
}

function LensExplanationBar({ derived }: { derived: ToolCallLensDerived }) {
  return (
    <div data-slot="tln-explain-bar" className={TLN_CLS.explainBar}>
      <LensPixelMark />
      <output
        data-slot="tln-explanation"
        className={cn(
          "min-w-0 flex-1 truncate sm:whitespace-normal",
          derived.explanationMuted ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {derived.explanation}
      </output>
    </div>
  );
}
interface OutcomeOption {
  kind: ToolCallLensOutcome;
  label: string;
  count: number;
}

const OutcomeIcon = ({ kind }: { kind: ToolCallLensOutcome }) => {
  if (kind === "ok") return <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />;
  if (kind === "slow") return <Clock className="size-3.5 shrink-0" aria-hidden="true" />;
  if (kind === "error") return <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />;
  return <Ban className="size-3.5 shrink-0" aria-hidden="true" />;
};

interface LensOutcomeFiltersProps {
  derived: ToolCallLensDerived;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onToggleOutcome: (kind: ToolCallLensOutcome) => void;
}

function LensOutcomeFilters({
  derived,
  selectedOutcome,
  ctx,
  onToggleOutcome,
}: LensOutcomeFiltersProps) {
  const { labels } = ctx;
  const { counts } = derived.summary;
  const options: OutcomeOption[] = [
    { kind: "ok", label: labels.outcomeOk, count: counts.ok },
    { kind: "slow", label: labels.outcomeSlow, count: counts.slow },
    { kind: "error", label: labels.outcomeError, count: counts.error },
  ];
  if (derived.hasDenied) {
    options.push({ kind: "denied", label: labels.outcomeDenied, count: counts.denied });
  }

  return (
    <fieldset
      data-slot="tln-outcome-group"
      className={`${TLN_CLS.fieldset} flex flex-wrap items-center gap-2`}
    >
      <legend className="sr-only">{labels.outcomeLegend}</legend>
      {options.map((opt) => {
        const active = selectedOutcome === opt.kind;
        const dimmed = selectedOutcome !== null && !active;
        return (
          <button
            key={opt.kind}
            type="button"
            data-slot="tln-outcome-chip"
            data-outcome={opt.kind}
            aria-pressed={active}
            onClick={() => onToggleOutcome(opt.kind)}
            className={tlnOutcomeChipClass(opt.kind, active, dimmed)}
          >
            <OutcomeIcon kind={opt.kind} />
            <span>{opt.label}</span>
            <span className="opacity-80">{opt.count}</span>
          </button>
        );
      })}
    </fieldset>
  );
}

function SummaryTile({
  icon,
  label,
  valueSlot,
  value,
  suffix,
}: {
  icon: ReactNode;
  label: string;
  valueSlot: string;
  value: string | number;
  suffix?: ReactNode;
}) {
  return (
    <div className={TLN_CLS.summaryCard}>
      <dt className={TLN_CLS.summaryTerm}>
        {icon}
        <span>{label}</span>
      </dt>
      <dd className={TLN_CLS.summaryValue}>
        <output data-slot={valueSlot}>{value}</output>
        {suffix}
      </dd>
    </div>
  );
}

function LensSummaryCards({
  derived,
  ctx,
}: {
  derived: ToolCallLensDerived;
  ctx: ToolCallLensViewContext;
}) {
  const { labels } = ctx;
  const { summary } = derived;

  return (
    <dl data-slot="tln-summary" className={TLN_CLS.summaryGrid}>
      <SummaryTile
        icon={<ArrowLeftRight className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.callsMetric}
        valueSlot="tln-stat-calls"
        value={summary.count}
      />
      <SummaryTile
        icon={<Clock className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.p50Metric}
        valueSlot="tln-stat-p50"
        value={summary.p50 !== null ? summary.p50 : "—"}
        suffix={
          summary.p50 !== null ? (
            <span className="text-xs font-normal text-muted-foreground">{labels.unitMs}</span>
          ) : null
        }
      />
      <SummaryTile
        icon={<AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />}
        label={labels.errorsMetric}
        valueSlot="tln-stat-errors"
        value={summary.errorCount}
        suffix={
          <span
            data-slot="tln-stat-error-rate"
            className="text-xs font-normal text-muted-foreground"
          >
            {summary.errorRatePct}%
          </span>
        }
      />
    </dl>
  );
}
function useLensViewContext<TSource>(props: ToolCallLensProps<TSource>): ToolCallLensViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ToolCallLensLabels>(
    () => ({ ...DEFAULT_TOOL_CALL_LENS_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useLensRange<TSource>(props: ToolCallLensProps<TSource>) {
  const { range, defaultRange, onRangeChange } = props;
  const [internal, setInternal] = useState<ToolCallLensRange>(defaultRange ?? DEFAULT_RANGE);
  const controlled = range !== undefined;
  const value = controlled ? range : internal;

  const update = useCallback(
    (next: ToolCallLensRange) => {
      if (!controlled) setInternal(next);
      onRangeChange?.(next);
    },
    [controlled, onRangeChange],
  );

  return { value, update };
}

function useLensSelection(introKey: string, intro?: ToolCallLensWindow) {
  // 通过 introKey 派生初始选区与筛选状态，避免在 useEffect 中同步 setState
  const [winState, setWinState] = useState<{ key: string; win: ToolCallLensWindow | null }>({
    key: introKey,
    win: intro ?? null,
  });
  const [outcomeState, setOutcomeState] = useState<{
    key: string;
    outcome: ToolCallLensOutcome | null;
  }>({ key: introKey, outcome: null });

  const activeWindow = winState.key === introKey ? winState.win : (intro ?? null);
  const selectedOutcome = outcomeState.key === introKey ? outcomeState.outcome : null;

  const setWindow = useCallback(
    (win: ToolCallLensWindow | null) => {
      setWinState({ key: introKey, win });
    },
    [introKey],
  );

  const toggleOutcome = useCallback(
    (kind: ToolCallLensOutcome) => {
      setOutcomeState((prev) => {
        const current = prev.key === introKey ? prev.outcome : null;
        return { key: introKey, outcome: current === kind ? null : kind };
      });
    },
    [introKey],
  );

  return { activeWindow, selectedOutcome, setWindow, toggleOutcome };
}

interface ToolCallLensContentProps {
  data: ToolCallLensData;
  derived: ReturnType<typeof deriveToolCallLens>;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onRangeChange: (next: ToolCallLensRange) => void;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
  onToggleOutcome: (kind: ToolCallLensOutcome) => void;
}

function ToolCallLensContent({
  data,
  derived,
  range,
  selectedOutcome,
  ctx,
  onRangeChange,
  onWindowChange,
  onToggleOutcome,
}: ToolCallLensContentProps) {
  const ranges = data.ranges && data.ranges.length > 0 ? data.ranges : DEFAULT_RANGES;
  return (
    <section aria-label={ctx.labels.regionLabel} className={TLN_CLS.content}>
      <LensHeader
        title={data.title}
        subtitle={data.subtitle}
        ranges={ranges}
        activeRange={range}
        ctx={ctx}
        onRangeChange={onRangeChange}
      />
      <LensHeadline derived={derived} range={range} ctx={ctx} />
      <ToolCallLensPlot
        derived={derived}
        range={range}
        selectedOutcome={selectedOutcome}
        ctx={ctx}
        onWindowChange={onWindowChange}
      />
      <LensExplanationBar derived={derived} />
      <LensOutcomeFilters
        derived={derived}
        selectedOutcome={selectedOutcome}
        ctx={ctx}
        onToggleOutcome={onToggleOutcome}
      />
      <LensSummaryCards derived={derived} ctx={ctx} />
    </section>
  );
}

const buildIntroKey = (range: ToolCallLensRange, intro?: ToolCallLensWindow) =>
  `${range}:${intro?.start ?? ""}:${intro?.end ?? ""}`;

function useDerivedLens(
  data: ToolCallLensData | undefined,
  range: ToolCallLensRange,
  slowAfter: number,
  window: ToolCallLensWindow | null,
  selectedOutcome: ToolCallLensOutcome | null,
  labels: ToolCallLensLabels,
  explain: ToolCallLensProps<unknown>["explain"],
) {
  return useMemo(
    () => deriveToolCallLens({ data, range, slowAfter, window, selectedOutcome, labels, explain }),
    [data, range, slowAfter, window, selectedOutcome, labels, explain],
  );
}

export function ToolCallLens<TSource = ToolCallLensData>(props: ToolCallLensProps<TSource>) {
  const ctx = useLensViewContext(props);
  const rangeState = useLensRange(props);
  const slowAfter = normalizeSlowAfter(props.slowAfter);
  const adapted = useAdaptedData<ToolCallLensData, TSource>(props);
  const status = resolveDataStatus(props.status, isLensDataEmpty(adapted));
  const selection = useLensSelection(
    buildIntroKey(rangeState.value, adapted?.intro),
    adapted?.intro,
  );
  const derived = useDerivedLens(
    adapted,
    rangeState.value,
    slowAfter,
    selection.activeWindow,
    selection.selectedOutcome,
    ctx.labels,
    props.explain,
  );
  const raw = props as ToolCallLensProps<unknown>;

  return (
    <div
      data-slot="tool-call-lens"
      data-surface={ctx.surface}
      data-status={status}
      data-range={rangeState.value}
      aria-busy={status === "loading" || undefined}
      className={tlnRootClass(ctx.surface, props.className)}
      {...omitToolCallLensProps(raw)}
    >
      <DataState status={status} labels={ctx.labels} skeletonRows={4} {...pickDataStateProps(raw)}>
        {adapted ? (
          <ToolCallLensContent
            data={adapted}
            derived={derived}
            range={rangeState.value}
            selectedOutcome={selection.selectedOutcome}
            ctx={ctx}
            onRangeChange={rangeState.update}
            onWindowChange={selection.setWindow}
            onToggleOutcome={selection.toggleOutcome}
          />
        ) : null}
      </DataState>
    </div>
  );
}
