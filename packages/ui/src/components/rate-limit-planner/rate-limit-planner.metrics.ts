import type {
  PlannedRun,
  RateLimitBlackoutWindow,
  RateLimitMetric,
  RateLimitMetricsConfig,
  RateLimitPool,
  RateLimitScheduleSegment,
} from "./rate-limit-planner.types.js";

export const DAY_MINUTES = 1440;
export const SAMPLE_STEP = 5;
export const SAMPLE_COUNT = DAY_MINUTES / SAMPLE_STEP + 1;

export interface RelativeSpan {
  startRel: number;
  endRel: number;
  label?: string;
}

export function safeNumber(value: number | undefined, fallback: number, min = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, value);
}

export function toWindowRel(minutesAfterMidnight: number, startHour: number): number {
  const origin = startHour * 60;
  const raw = Math.round(safeNumber(minutesAfterMidnight, origin, 0)) - origin;
  return ((raw % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

export function fromWindowRel(rel: number, startHour: number): number {
  const abs = Math.round(startHour * 60 + rel);
  return ((abs % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

export function formatClockMinutes(minutesAfterMidnight: number): string {
  const norm = ((Math.round(minutesAfterMidnight) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hh = String(Math.floor(norm / 60)).padStart(2, "0");
  const mm = String(norm % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function formatRateCompact(rate: number): string {
  const safe = Math.max(0, Math.round(rate));
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1)}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(safe);
}

export function formatTokensCompact(tokens: number): string {
  if (tokens >= 1_000_000) return `${Math.round(tokens / 1_000_000)}M`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}k`;
  return String(Math.round(tokens));
}

export function resolveRunPeakForMetric(run: PlannedRun, metric: RateLimitMetric): number {
  if (metric === "rpm") return safeNumber(run.rpm, Math.max(1, Math.round(run.peak / 1200)), 1);
  if (metric === "concurrency") {
    return safeNumber(run.concurrency, Math.max(1, Math.round(run.peak / 6000)), 1);
  }
  return safeNumber(run.peak, 10_000, 1);
}

export function listEnabledMetrics(config?: RateLimitMetricsConfig): RateLimitMetric[] {
  if (!config) return ["tpm"];
  const keys: RateLimitMetric[] = [];
  if (config.tpm) keys.push("tpm");
  if (config.rpm) keys.push("rpm");
  if (config.concurrency) keys.push("concurrency");
  return keys.length > 0 ? keys : ["tpm"];
}

export function resolveMetricBound(
  metric: RateLimitMetric,
  fallbackLimit: number,
  fallbackBuffer: number,
  config?: RateLimitMetricsConfig,
): { limit: number; buffer: number } {
  const entry = config?.[metric];
  const limit = safeNumber(entry?.limit, fallbackLimit, 1);
  const buffer = Math.min(1, Math.max(0.1, safeNumber(entry?.buffer, fallbackBuffer, 0.1)));
  return { limit, buffer };
}

export function buildLimitSeries(
  baseLimit: number,
  schedule: readonly RateLimitScheduleSegment[] | undefined,
  startHour: number,
  scale = 1,
): number[] {
  const factor = safeNumber(scale, 1, 0.25);
  if (!schedule || schedule.length === 0) {
    const val = Math.round(baseLimit * factor);
    return Array.from({ length: SAMPLE_COUNT }, () => val);
  }
  const points: Array<{ rel: number; limit: number }> = [];
  for (const seg of schedule) {
    const rel = toWindowRel(seg.from, startHour);
    let idx = 0;
    while (idx < points.length && points[idx]!.rel <= rel) idx += 1;
    points.splice(idx, 0, { rel, limit: safeNumber(seg.limit, baseLimit, 1) });
  }
  const initialLimit = points[points.length - 1]?.limit ?? baseLimit;
  return Array.from({ length: SAMPLE_COUNT }, (_, i) => {
    const minute = i * SAMPLE_STEP;
    let current = initialLimit;
    for (const pt of points) {
      if (pt.rel <= minute) current = pt.limit;
    }
    return Math.round(current * factor);
  });
}

export function normalizeBlackoutWindows(
  windows: readonly RateLimitBlackoutWindow[] | undefined,
  startHour: number,
): RelativeSpan[] {
  if (!windows || windows.length === 0) return [];
  const out: RelativeSpan[] = [];
  for (const win of windows) {
    const startRel = toWindowRel(win.start, startHour);
    const endRel = toWindowRel(win.end, startHour);
    if (endRel > startRel) {
      out.push({ startRel, endRel, label: win.label });
    } else if (endRel < startRel) {
      out.push({ startRel, endRel: DAY_MINUTES, label: win.label });
      if (endRel > 0) out.push({ startRel: 0, endRel, label: win.label });
    }
  }
  return out;
}

export function resolveRunStartBounds(
  run: PlannedRun,
  startHour: number,
  minRel: number,
  maxRel = DAY_MINUTES - 60,
): { min: number; max: number; hasWindow: boolean } {
  if (!run.window) return { min: minRel, max: maxRel, hasWindow: false };
  const wStart = toWindowRel(run.window[0], startHour);
  const wEnd = toWindowRel(run.window[1], startHour);
  if (wEnd <= wStart) return { min: minRel, max: maxRel, hasWindow: false };
  const lo = Math.max(minRel, wStart);
  const hi = Math.max(lo, Math.min(maxRel, wEnd));
  return { min: lo, max: hi, hasWindow: true };
}

const RUN_PALETTE = ["#0190fe", "#a651f0", "#13b3a0", "#ee3e9e", "#f28a2e", "#5fc88a"];

export function resolveRunColor(
  run: PlannedRun,
  index: number,
  palette?: readonly string[],
): string {
  const colors = palette && palette.length > 0 ? palette : RUN_PALETTE;
  return run.color ?? colors[index % colors.length] ?? "#0190fe";
}

export function filterRunsByPool(
  runs: readonly PlannedRun[],
  pools: readonly RateLimitPool[] | undefined,
  activePoolId: string | null,
): PlannedRun[] {
  if (!pools || pools.length === 0 || !activePoolId) return [...runs];
  const fallbackPool = pools[0]?.id;
  return runs.filter((run) => (run.pool ?? fallbackPool) === activePoolId);
}
