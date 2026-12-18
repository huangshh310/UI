import {
  buildLimitSeries,
  DAY_MINUTES,
  normalizeBlackoutWindows,
  type RelativeSpan,
  resolveRunPeakForMetric,
  resolveRunStartBounds,
  safeNumber,
  SAMPLE_COUNT,
  SAMPLE_STEP,
  toWindowRel,
} from "./rate-limit-planner.metrics.js";
import type {
  PlannedRun,
  RateLimitBlackoutWindow,
  RateLimitMetric,
  RateLimitScheduleSegment,
} from "./rate-limit-planner.types.js";

export {
  DAY_MINUTES,
  formatClockMinutes,
  formatRateCompact,
  formatTokensCompact,
  fromWindowRel,
  SAMPLE_COUNT,
  SAMPLE_STEP,
  safeNumber,
  toWindowRel,
} from "./rate-limit-planner.metrics.js";

const RUN_PALETTE = ["#0190fe", "#a651f0", "#13b3a0", "#ee3e9e", "#f28a2e", "#5fc88a"];

export interface OverflowWindow {
  startRel: number;
  endRel: number;
}

export interface BarOverSlice {
  leftPct: number;
  widthPct: number;
}

export interface ComputedRunLayout {
  run: PlannedRun;
  color: string;
  relStart: number;
  span: number;
  leftPct: number;
  widthPct: number;
  running: boolean;
  pinned: boolean;
  locked: boolean;
  windowBounds: { leftPct: number; widthPct: number } | null;
  overSlices: BarOverSlice[];
}

export interface HoverContributor {
  id: string;
  name: string;
  color: string;
  rate: number;
  sharePct: number;
}

export interface DayLoadProfile {
  metric: RateLimitMetric;
  total: number[];
  selected: number[];
  limitSeries: number[];
  baseLimit: number;
  actualSamples: number[] | null;
  blackoutSpans: RelativeSpan[];
  peakValue: number;
  peakRel: number;
  peakRatio: number;
  avgUtilization: number;
  maxY: number;
  totalTokens: number;
  overflowWindows: OverflowWindow[];
  status: "ok" | "close" | "over";
  runLayouts: ComputedRunLayout[];
}

export function resolveRunColor(run: PlannedRun, index: number): string {
  return run.color ?? RUN_PALETTE[index % RUN_PALETTE.length] ?? "#0190fe";
}

export function computeRunSpan(run: PlannedRun): number {
  const rise = safeNumber(run.rise, 30, 1);
  const halfLife = safeNumber(run.halfLife, 45, 5);
  return Math.min(DAY_MINUTES - 30, Math.max(45, Math.round(rise + halfLife * 2.2)));
}

export function evaluateRunLoadAt(
  run: PlannedRun,
  relMinute: number,
  startHour: number,
  metric: RateLimitMetric = "tpm",
): number {
  const peak = resolveRunPeakForMetric(run, metric);
  const rise = safeNumber(run.rise, 30, 1);
  const halfLife = safeNumber(run.halfLife, 45, 5);
  const relStart = toWindowRel(run.start, startHour);
  const dt = relMinute - relStart;
  if (dt <= 0) return 0;
  if (dt <= rise) return peak * (0.5 - 0.5 * Math.cos((Math.PI * dt) / rise));
  return peak * 0.5 ** ((dt - rise) / halfLife);
}

export function filterRunsForToday(
  runs: readonly PlannedRun[],
  today: "weekdays" | "weekend",
): PlannedRun[] {
  return runs.filter((run) => !run.days || run.days === "daily" || run.days === today);
}

function collectOverflowWindows(
  total: readonly number[],
  limitSeries: readonly number[],
): OverflowWindow[] {
  const windows: OverflowWindow[] = [];
  let start: number | null = null;
  for (let i = 0; i < total.length; i += 1) {
    const over = total[i]! > (limitSeries[i] ?? 1);
    if (over && start === null) start = i * SAMPLE_STEP;
    else if (!over && start !== null) {
      windows.push({ startRel: start, endRel: i * SAMPLE_STEP });
      start = null;
    }
  }
  if (start !== null) windows.push({ startRel: start, endRel: DAY_MINUTES });
  return windows;
}

function computeBarOverSlices(
  relStart: number,
  span: number,
  windows: readonly OverflowWindow[],
): BarOverSlice[] {
  const relEnd = relStart + span;
  const slices: BarOverSlice[] = [];
  for (const win of windows) {
    const left = Math.max(relStart, win.startRel);
    const right = Math.min(relEnd, win.endRel);
    if (right <= left) continue;
    slices.push({
      leftPct: ((left - relStart) / span) * 100,
      widthPct: ((right - left) / span) * 100,
    });
  }
  return slices;
}

function sampleActualSeries(
  actual: readonly number[] | undefined,
  nowRel: number | null,
): number[] | null {
  if (!actual || actual.length === 0) return null;
  const endRel = nowRel ?? Math.min(DAY_MINUTES, actual.length);
  const count = Math.max(2, Math.min(SAMPLE_COUNT, Math.floor(endRel / SAMPLE_STEP) + 1));
  const perMinute = actual.length >= endRel && endRel > 0;
  return Array.from({ length: count }, (_, i) => {
    if (perMinute) return safeNumber(actual[Math.min(actual.length - 1, i * SAMPLE_STEP)], 0, 0);
    const pos = count > 1 ? (i / (count - 1)) * (actual.length - 1) : 0;
    const lo = Math.floor(pos);
    const hi = Math.min(actual.length - 1, Math.ceil(pos));
    const v0 = safeNumber(actual[lo], 0, 0);
    const v1 = safeNumber(actual[hi], 0, 0);
    return v0 + (v1 - v0) * (pos - lo);
  });
}

function accumulateDaySeries(
  runs: readonly PlannedRun[],
  selectedId: string | null,
  startHour: number,
  metric: RateLimitMetric,
  limitSeries: readonly number[],
) {
  const total = Array.from({ length: SAMPLE_COUNT }, () => 0);
  const selected = Array.from({ length: SAMPLE_COUNT }, () => 0);
  let totalTokens = 0;
  let peakValue = 0;
  let peakRel = 0;
  let peakRatio = 0;
  let utilSum = 0;

  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const minute = i * SAMPLE_STEP;
    let sum = 0;
    let tokenSum = 0;
    for (const run of runs) {
      const val = evaluateRunLoadAt(run, minute, startHour, metric);
      sum += val;
      if (run.id === selectedId) selected[i] = val;
      tokenSum += metric === "tpm" ? val : evaluateRunLoadAt(run, minute, startHour, "tpm");
    }
    total[i] = sum;
    if (i < SAMPLE_COUNT - 1) totalTokens += tokenSum * SAMPLE_STEP;
    const ratio = sum / Math.max(1, limitSeries[i] ?? 1);
    utilSum += ratio;
    if (sum > peakValue) {
      peakValue = sum;
      peakRel = minute;
    }
    if (ratio > peakRatio) peakRatio = ratio;
  }
  return {
    total,
    selected,
    totalTokens,
    peakValue,
    peakRel,
    peakRatio,
    avgUtilization: utilSum / SAMPLE_COUNT,
  };
}

function buildRunLayouts(args: {
  runs: readonly PlannedRun[];
  startHour: number;
  nowRel: number | null;
  overflowWindows: readonly OverflowWindow[];
}): ComputedRunLayout[] {
  const { runs, startHour, nowRel, overflowWindows } = args;
  return runs.map((run, idx) => {
    const relStart = toWindowRel(run.start, startHour);
    const span = Math.max(20, Math.min(computeRunSpan(run), DAY_MINUTES - relStart));
    const running = nowRel !== null && relStart < nowRel;
    const pinned = Boolean(run.pinned);
    const bounds = resolveRunStartBounds(run, startHour, 0, DAY_MINUTES);
    const windowBounds = bounds.hasWindow
      ? {
          leftPct: (bounds.min / DAY_MINUTES) * 100,
          widthPct: ((bounds.max - bounds.min) / DAY_MINUTES) * 100,
        }
      : null;
    return {
      run,
      color: resolveRunColor(run, idx),
      relStart,
      span,
      leftPct: (relStart / DAY_MINUTES) * 100,
      widthPct: (span / DAY_MINUTES) * 100,
      running,
      pinned,
      locked: running || pinned,
      windowBounds,
      overSlices: computeBarOverSlices(relStart, span, overflowWindows),
    };
  });
}

export interface DayProfileParams {
  runs: readonly PlannedRun[];
  selectedId: string | null;
  limit: number;
  buffer: number;
  startHour: number;
  now?: number;
  actual?: readonly number[];
  metric?: RateLimitMetric;
  limitSchedule?: readonly RateLimitScheduleSegment[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  capacityScale?: number;
}

export function computeDayProfile(params: DayProfileParams): DayLoadProfile {
  const metric = params.metric ?? "tpm";
  const baseLimit = safeNumber(params.limit, 100_000, 1);
  const buffer = Math.min(1, Math.max(0.1, safeNumber(params.buffer, 0.8, 0.1)));
  const limitSeries = buildLimitSeries(
    baseLimit,
    metric === "tpm" ? params.limitSchedule : undefined,
    params.startHour,
    params.capacityScale ?? 1,
  );
  const nowRel = params.now !== undefined ? toWindowRel(params.now, params.startHour) : null;
  const series = accumulateDaySeries(
    params.runs,
    params.selectedId,
    params.startHour,
    metric,
    limitSeries,
  );
  const overflowWindows = collectOverflowWindows(series.total, limitSeries);
  const actualSamples = metric === "tpm" ? sampleActualSeries(params.actual, nowRel) : null;
  const maxLimit = Math.max(...limitSeries, baseLimit);
  const maxActual = actualSamples ? Math.max(...actualSamples, 0) : 0;
  const maxY = Math.max(maxLimit * 1.28, series.peakValue * 1.14, maxActual * 1.14);
  const status = overflowWindows.length > 0 ? "over" : series.peakRatio > buffer ? "close" : "ok";
  const blackoutSpans = normalizeBlackoutWindows(params.blackoutWindows, params.startHour);
  const runLayouts = buildRunLayouts({
    runs: params.runs,
    startHour: params.startHour,
    nowRel,
    overflowWindows,
  });

  return {
    metric,
    ...series,
    limitSeries,
    baseLimit: Math.round(baseLimit * safeNumber(params.capacityScale, 1, 0.25)),
    actualSamples,
    blackoutSpans,
    maxY,
    overflowWindows,
    status,
    runLayouts,
  };
}
