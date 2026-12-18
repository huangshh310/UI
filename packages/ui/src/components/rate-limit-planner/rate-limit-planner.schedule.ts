import {
  computeDayProfile,
  DAY_MINUTES,
  evaluateRunLoadAt,
  fromWindowRel,
  SAMPLE_COUNT,
  SAMPLE_STEP,
  toWindowRel,
} from "./rate-limit-planner.math.js";
import {
  buildLimitSeries,
  filterRunsByPool,
  listEnabledMetrics,
  normalizeBlackoutWindows,
  type RelativeSpan,
  resolveMetricBound,
  resolveRunStartBounds,
} from "./rate-limit-planner.metrics.js";
import type {
  PlannedRun,
  RateLimitBlackoutWindow,
  RateLimitMetric,
  RateLimitMetricsConfig,
  RateLimitPool,
  RateLimitScheduleSegment,
} from "./rate-limit-planner.types.js";

export interface ScheduleContext {
  limit: number;
  buffer: number;
  startHour: number;
  now?: number;
  metric: RateLimitMetric;
  metrics?: RateLimitMetricsConfig;
  limitSchedule?: readonly RateLimitScheduleSegment[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  capacityScale: number;
}

interface MetricChannel {
  metric: RateLimitMetric;
  limitSeries: number[];
  baseLoad: number[];
}

function buildChannels(runs: readonly PlannedRun[], ctx: ScheduleContext): MetricChannel[] {
  const enabled = listEnabledMetrics(ctx.metrics);
  return enabled.map((metric) => {
    const bound = resolveMetricBound(metric, ctx.limit, ctx.buffer, ctx.metrics);
    const limitSeries = buildLimitSeries(
      bound.limit,
      metric === "tpm" ? ctx.limitSchedule : undefined,
      ctx.startHour,
      ctx.capacityScale,
    );
    const baseLoad = Array.from({ length: SAMPLE_COUNT }, (_, i) => {
      let sum = 0;
      for (const run of runs) sum += evaluateRunLoadAt(run, i * SAMPLE_STEP, ctx.startHour, metric);
      return sum;
    });
    return { metric, limitSeries, baseLoad };
  });
}

function hitsBlackout(rel: number, span: number, blackouts: readonly RelativeSpan[]): boolean {
  const riseEnd = rel + Math.min(span, 45);
  for (const b of blackouts) {
    if (rel < b.endRel && riseEnd > b.startRel) return true;
  }
  return false;
}

function scoreCandidateSlot(
  probe: PlannedRun,
  channels: readonly MetricChannel[],
  startHour: number,
  inBlackout: boolean,
): { maxRatio: number; cost: number } {
  let maxRatio = 0;
  for (const ch of channels) {
    for (let i = 0; i < SAMPLE_COUNT; i += 1) {
      const val = ch.baseLoad[i]! + evaluateRunLoadAt(probe, i * SAMPLE_STEP, startHour, ch.metric);
      const ratio = val / Math.max(1, ch.limitSeries[i] ?? 1);
      if (ratio > maxRatio) maxRatio = ratio;
    }
  }
  return { maxRatio, cost: maxRatio + (inBlackout ? 10 : 0) };
}

function searchBestRel(
  run: PlannedRun,
  channels: readonly MetricChannel[],
  ctx: ScheduleContext,
  blackouts: readonly RelativeSpan[],
  step: number,
): { rel: number; maxRatio: number } {
  const nowRel = ctx.now !== undefined ? toWindowRel(ctx.now, ctx.startHour) : 0;
  const bounds = resolveRunStartBounds(
    run,
    ctx.startHour,
    Math.ceil(nowRel / step) * step,
    DAY_MINUTES - 90,
  );
  const origRel = toWindowRel(run.start, ctx.startHour);
  let bestRel = bounds.min;
  let bestCost = Infinity;
  let bestRatio = Infinity;

  for (let cand = bounds.min; cand <= bounds.max; cand += step) {
    const probe: PlannedRun = { ...run, start: fromWindowRel(cand, ctx.startHour) };
    const inBlk = hitsBlackout(cand, run.rise ?? 30, blackouts);
    const scored = scoreCandidateSlot(probe, channels, ctx.startHour, inBlk);
    const totalCost = scored.cost + Math.abs(cand - origRel) * 0.00001;
    if (totalCost < bestCost) {
      bestCost = totalCost;
      bestRatio = scored.maxRatio;
      bestRel = cand;
    }
  }
  return { rel: bestRel, maxRatio: bestRatio };
}

function isRunFixed(run: PlannedRun, startHour: number, now?: number): boolean {
  if (run.pinned) return true;
  if (now === undefined) return false;
  return toWindowRel(run.start, startHour) < toWindowRel(now, startHour);
}

export function priorityRank(run: PlannedRun): number {
  if (run.priority === "high") return 2;
  if (run.priority === "low") return 0;
  return 1;
}

function orderMovableRuns(runs: readonly PlannedRun[]): PlannedRun[] {
  const ordered: PlannedRun[] = [];
  for (const run of runs) {
    let idx = 0;
    while (idx < ordered.length) {
      const cur = ordered[idx]!;
      const pDiff = priorityRank(cur) - priorityRank(run);
      if (pDiff < 0 || (pDiff === 0 && cur.peak < run.peak)) break;
      idx += 1;
    }
    ordered.splice(idx, 0, run);
  }
  return ordered;
}

export function findBestSlotForRun(
  runs: readonly PlannedRun[],
  targetId: string,
  ctx: ScheduleContext,
): number | null {
  const target = runs.find((r) => r.id === targetId);
  if (!target || isRunFixed(target, ctx.startHour, ctx.now)) return null;
  const others = runs.filter((r) => r.id !== targetId);
  const channels = buildChannels(others, ctx);
  const blackouts = normalizeBlackoutWindows(ctx.blackoutWindows, ctx.startHour);
  const best = searchBestRel(target, channels, ctx, blackouts, 10);
  return best.maxRatio <= 1 ? fromWindowRel(best.rel, ctx.startHour) : null;
}

export function spreadOutRuns(runs: readonly PlannedRun[], ctx: ScheduleContext): PlannedRun[] {
  const fixed: PlannedRun[] = [];
  const movable: PlannedRun[] = [];
  for (const run of runs) {
    if (isRunFixed(run, ctx.startHour, ctx.now)) fixed.push(run);
    else movable.push(run);
  }
  if (movable.length === 0) return [...runs];

  const placed: PlannedRun[] = [...fixed];
  const blackouts = normalizeBlackoutWindows(ctx.blackoutWindows, ctx.startHour);
  for (const run of orderMovableRuns(movable)) {
    const channels = buildChannels(placed, ctx);
    const best = searchBestRel(run, channels, ctx, blackouts, 15);
    placed.push({ ...run, start: fromWindowRel(best.rel, ctx.startHour) });
  }
  const map = new Map(placed.map((r) => [r.id, r]));
  return runs.map((r) => map.get(r.id) ?? r);
}

export function findAlternativePoolForRun(args: {
  allTodayRuns: readonly PlannedRun[];
  target: PlannedRun;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  ctx: ScheduleContext;
}): { poolId: string; poolLabel: string } | null {
  const { allTodayRuns, target, pools, activePoolId, ctx } = args;
  if (!pools || pools.length < 2 || !activePoolId) return null;
  for (const pool of pools) {
    if (pool.id === activePoolId) continue;
    const poolRuns = [
      ...filterRunsByPool(allTodayRuns, pools, pool.id),
      { ...target, pool: pool.id },
    ];
    const prof = computeDayProfile({
      runs: poolRuns,
      selectedId: null,
      limit: pool.limit,
      buffer: pool.buffer ?? ctx.buffer,
      startHour: ctx.startHour,
      now: ctx.now,
      metric: ctx.metric,
      capacityScale: ctx.capacityScale,
    });
    if (prof.status !== "over") return { poolId: pool.id, poolLabel: pool.label };
  }
  return null;
}
