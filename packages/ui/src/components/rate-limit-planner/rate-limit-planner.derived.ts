import type { MetricTabSummary, PoolTabSummary } from "./rate-limit-planner.controls.js";
import {
  computeDayProfile,
  type DayLoadProfile,
  filterRunsForToday,
  fromWindowRel,
  toWindowRel,
} from "./rate-limit-planner.math.js";
import {
  filterRunsByPool,
  listEnabledMetrics,
  resolveMetricBound,
} from "./rate-limit-planner.metrics.js";
import { type ScheduleContext, spreadOutRuns } from "./rate-limit-planner.schedule.js";
import type {
  PlannedRun,
  RateLimitMetric,
  RateLimitPlannerData,
  RateLimitPlannerLabels,
} from "./rate-limit-planner.types.js";
import { buildPlannerVerdict, type VerdictInfo } from "./rate-limit-planner.verdict.js";

export type PreviewMode = null | "spread" | "fix" | "pool";

export function allocateNextRunId(runs: readonly PlannedRun[]): string {
  const used = new Set(runs.map((r) => r.id));
  let seq = 1;
  while (used.has(`run-${seq}`)) seq += 1;
  return `run-${seq}`;
}

export function createDefaultRun(
  id: string,
  name: string,
  limit: number,
  startHour: number,
  now: number | undefined,
  poolId: string | null,
): PlannedRun {
  const start =
    now !== undefined
      ? fromWindowRel(toWindowRel(now, startHour), startHour)
      : startHour * 60 + 180;
  return {
    id,
    name,
    start,
    peak: Math.max(10_000, Math.round(limit * 0.5)),
    rise: 30,
    halfLife: 45,
    ...(poolId ? { pool: poolId } : {}),
  };
}

function computePoolTabs(
  plan: RateLimitPlannerData,
  todayRuns: readonly PlannedRun[],
  activeMetric: RateLimitMetric,
  startHour: number,
  capacityScale: number,
): PoolTabSummary[] {
  return (plan.pools ?? []).map((pool) => {
    const pRuns = filterRunsByPool(todayRuns, plan.pools, pool.id);
    const prof = computeDayProfile({
      runs: pRuns,
      selectedId: null,
      limit: pool.limit,
      buffer: pool.buffer ?? plan.buffer ?? 0.8,
      startHour,
      now: plan.now,
      metric: activeMetric,
      capacityScale,
    });
    return {
      id: pool.id,
      label: pool.label,
      peakPct: Math.round(prof.peakRatio * 100),
      over: prof.status === "over",
    };
  });
}

function computeMetricTabs(
  plan: RateLimitPlannerData,
  activeRuns: readonly PlannedRun[],
  poolLimit: number,
  poolBuffer: number,
  startHour: number,
  capacityScale: number,
  labels: RateLimitPlannerLabels,
): MetricTabSummary[] {
  return listEnabledMetrics(plan.metrics).map((metric) => {
    const bound = resolveMetricBound(metric, poolLimit, poolBuffer, plan.metrics);
    const prof = computeDayProfile({
      runs: activeRuns,
      selectedId: null,
      limit: bound.limit,
      buffer: bound.buffer,
      startHour,
      now: plan.now,
      metric,
      limitSchedule: plan.limitSchedule,
      capacityScale,
    });
    return { metric, label: labels.metricLabels[metric], over: prof.status === "over" };
  });
}

function computePreviewProfile(
  previewMode: PreviewMode,
  activeRuns: readonly PlannedRun[],
  verdict: VerdictInfo,
  selectedId: string | null,
  ctx: ScheduleContext,
  palette?: readonly string[],
): DayLoadProfile | null {
  if (!previewMode) return null;
  let nextRuns: PlannedRun[] | null = null;
  if (previewMode === "spread") nextRuns = spreadOutRuns(activeRuns, ctx);
  else if (previewMode === "fix" && verdict.fixRunId && verdict.fixStart !== null) {
    nextRuns = activeRuns.map((r) =>
      r.id === verdict.fixRunId ? { ...r, start: verdict.fixStart! } : r,
    );
  } else if (previewMode === "pool" && verdict.fixRunId) {
    nextRuns = activeRuns.filter((r) => r.id !== verdict.fixRunId);
  }
  if (!nextRuns) return null;
  return computeDayProfile({
    runs: nextRuns,
    selectedId,
    limit: ctx.limit,
    buffer: ctx.buffer,
    startHour: ctx.startHour,
    now: ctx.now,
    metric: ctx.metric,
    limitSchedule: ctx.limitSchedule,
    blackoutWindows: ctx.blackoutWindows,
    capacityScale: ctx.capacityScale,
    palette,
  });
}

export interface PlannerDerivedInput {
  plan: RateLimitPlannerData;
  allRuns: readonly PlannedRun[];
  selected?: string;
  palette?: readonly string[];
  today: "weekdays" | "weekend";
  activeMetric: RateLimitMetric;
  activePoolId: string | null;
  capacityScale: number;
  internalSel: string | null;
  previewMode: PreviewMode;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function resolveSelectedId(
  controlled: string | undefined,
  internal: string | null,
  activeRuns: readonly PlannedRun[],
): string | null {
  if (controlled !== undefined) return controlled;
  if (internal && activeRuns.some((r) => r.id === internal)) return internal;
  return activeRuns[0]?.id ?? null;
}

function resolvePoolLimitBuffer(plan: RateLimitPlannerData, activePoolId: string | null) {
  const pool = plan.pools?.find((p) => p.id === activePoolId);
  return {
    poolLimit: pool?.limit ?? plan.limit,
    poolBuffer: pool?.buffer ?? plan.buffer ?? 0.8,
  };
}

function resolveActiveSlice(input: PlannerDerivedInput) {
  const { plan, allRuns, selected, today, activeMetric, activePoolId, capacityScale, internalSel } =
    input;
  const startHour = plan.startHour ?? 6;
  const todayRuns = filterRunsForToday(allRuns, today);
  const activeRuns = filterRunsByPool(todayRuns, plan.pools, activePoolId);
  const { poolLimit, poolBuffer } = resolvePoolLimitBuffer(plan, activePoolId);
  const bound = resolveMetricBound(activeMetric, poolLimit, poolBuffer, plan.metrics);
  const selectedId = resolveSelectedId(selected, internalSel, activeRuns);
  const ctx: ScheduleContext = {
    limit: bound.limit,
    buffer: bound.buffer,
    startHour,
    now: plan.now,
    metric: activeMetric,
    metrics: plan.metrics,
    limitSchedule: plan.limitSchedule,
    blackoutWindows: plan.blackoutWindows,
    capacityScale,
  };
  return { startHour, todayRuns, activeRuns, poolLimit, poolBuffer, bound, selectedId, ctx };
}

function buildDerivedTabs(input: PlannerDerivedInput, s: ReturnType<typeof resolveActiveSlice>) {
  return {
    poolTabs: computePoolTabs(
      input.plan,
      s.todayRuns,
      input.activeMetric,
      s.startHour,
      input.capacityScale,
    ),
    metricTabs: computeMetricTabs(
      input.plan,
      s.activeRuns,
      s.poolLimit,
      s.poolBuffer,
      s.startHour,
      input.capacityScale,
      input.labels,
    ),
  };
}

function buildActiveProfile(input: PlannerDerivedInput, s: ReturnType<typeof resolveActiveSlice>) {
  return computeDayProfile({
    runs: s.activeRuns,
    selectedId: s.selectedId,
    limit: s.bound.limit,
    buffer: s.bound.buffer,
    startHour: s.startHour,
    now: input.plan.now,
    actual: input.plan.actual,
    metric: input.activeMetric,
    limitSchedule: input.plan.limitSchedule,
    blackoutWindows: input.plan.blackoutWindows,
    capacityScale: input.capacityScale,
    palette: input.palette,
  });
}

export function computePlannerDerived(input: PlannerDerivedInput) {
  const s = resolveActiveSlice(input);
  const profile = buildActiveProfile(input, s);
  const verdict = buildPlannerVerdict({
    runs: s.activeRuns,
    allTodayRuns: s.todayRuns,
    profile,
    selectedId: s.selectedId,
    pools: input.plan.pools,
    activePoolId: input.activePoolId,
    checkpoint: input.plan.checkpoint,
    ctx: s.ctx,
    labels: input.labels,
    formatValue: input.formatValue,
  });
  const previewProfile = computePreviewProfile(
    input.previewMode,
    s.activeRuns,
    verdict,
    s.selectedId,
    s.ctx,
    input.palette,
  );
  return {
    ...s,
    buffer: s.bound.buffer,
    profile,
    verdict,
    previewProfile,
    tabs: buildDerivedTabs(input, s),
  };
}
