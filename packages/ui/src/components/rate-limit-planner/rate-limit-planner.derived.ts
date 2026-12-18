import type { MetricTabSummary, PoolTabSummary } from "./rate-limit-planner.controls.js";
import {
  computeDayProfile,
  type DayLoadProfile,
  filterRunsForToday,
} from "./rate-limit-planner.math.js";
import {
  filterRunsByPool,
  listEnabledMetrics,
  METRIC_META,
  resolveMetricBound,
} from "./rate-limit-planner.metrics.js";
import { type ScheduleContext, spreadOutRuns } from "./rate-limit-planner.schedule.js";
import type {
  PlannedRun,
  RateLimitMetric,
  RateLimitPlannerProps,
} from "./rate-limit-planner.types.js";
import { buildPlannerVerdict, type VerdictInfo } from "./rate-limit-planner.verdict.js";

export type PreviewMode = null | "spread" | "fix" | "pool";

function computePoolTabs(
  props: RateLimitPlannerProps,
  todayRuns: readonly PlannedRun[],
  activeMetric: RateLimitMetric,
  startHour: number,
  capacityScale: number,
): PoolTabSummary[] {
  return (props.pools ?? []).map((pool) => {
    const pRuns = filterRunsByPool(todayRuns, props.pools, pool.id);
    const prof = computeDayProfile({
      runs: pRuns,
      selectedId: null,
      limit: pool.limit,
      buffer: pool.buffer ?? props.buffer ?? 0.8,
      startHour,
      now: props.now,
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
  props: RateLimitPlannerProps,
  activeRuns: readonly PlannedRun[],
  poolLimit: number,
  poolBuffer: number,
  startHour: number,
  capacityScale: number,
): MetricTabSummary[] {
  return listEnabledMetrics(props.metrics).map((metric) => {
    const bound = resolveMetricBound(metric, poolLimit, poolBuffer, props.metrics);
    const prof = computeDayProfile({
      runs: activeRuns,
      selectedId: null,
      limit: bound.limit,
      buffer: bound.buffer,
      startHour,
      now: props.now,
      metric,
      limitSchedule: props.limitSchedule,
      capacityScale,
    });
    return { metric, label: METRIC_META[metric].label, over: prof.status === "over" };
  });
}

function computePreviewProfile(
  previewMode: PreviewMode,
  activeRuns: readonly PlannedRun[],
  verdict: VerdictInfo,
  selectedId: string | null,
  ctx: ScheduleContext,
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
  });
}

export interface PlannerDerivedInput {
  props: RateLimitPlannerProps;
  allRuns: readonly PlannedRun[];
  today: "weekdays" | "weekend";
  activeMetric: RateLimitMetric;
  activePoolId: string | null;
  capacityScale: number;
  internalSel: string | null;
  previewMode: PreviewMode;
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

function resolvePoolLimitBuffer(props: RateLimitPlannerProps, activePoolId: string | null) {
  const pool = props.pools?.find((p) => p.id === activePoolId);
  return {
    poolLimit: pool?.limit ?? props.limit,
    poolBuffer: pool?.buffer ?? props.buffer ?? 0.8,
  };
}

function resolveActiveSlice(input: PlannerDerivedInput) {
  const { props, allRuns, today, activeMetric, activePoolId, capacityScale, internalSel } = input;
  const startHour = props.startHour ?? 6;
  const todayRuns = filterRunsForToday(allRuns, today);
  const activeRuns = filterRunsByPool(todayRuns, props.pools, activePoolId);
  const { poolLimit, poolBuffer } = resolvePoolLimitBuffer(props, activePoolId);
  const bound = resolveMetricBound(activeMetric, poolLimit, poolBuffer, props.metrics);
  const selectedId = resolveSelectedId(props.selected, internalSel, activeRuns);
  const ctx: ScheduleContext = {
    limit: bound.limit,
    buffer: bound.buffer,
    startHour,
    now: props.now,
    metric: activeMetric,
    metrics: props.metrics,
    limitSchedule: props.limitSchedule,
    blackoutWindows: props.blackoutWindows,
    capacityScale,
  };
  return { startHour, todayRuns, activeRuns, poolLimit, poolBuffer, bound, selectedId, ctx };
}

export function computePlannerDerived(input: PlannerDerivedInput) {
  const s = resolveActiveSlice(input);
  const { props, activeMetric, activePoolId, capacityScale, previewMode } = input;
  const profile = computeDayProfile({
    runs: s.activeRuns,
    selectedId: s.selectedId,
    limit: s.bound.limit,
    buffer: s.bound.buffer,
    startHour: s.startHour,
    now: props.now,
    actual: props.actual,
    metric: activeMetric,
    limitSchedule: props.limitSchedule,
    blackoutWindows: props.blackoutWindows,
    capacityScale,
  });
  const verdict = buildPlannerVerdict({
    runs: s.activeRuns,
    allTodayRuns: s.todayRuns,
    profile,
    selectedId: s.selectedId,
    pools: props.pools,
    activePoolId,
    checkpoint: props.checkpoint,
    ctx: s.ctx,
  });
  const previewProfile = computePreviewProfile(
    previewMode,
    s.activeRuns,
    verdict,
    s.selectedId,
    s.ctx,
  );
  const tabs = {
    poolTabs: computePoolTabs(props, s.todayRuns, activeMetric, s.startHour, capacityScale),
    metricTabs: computeMetricTabs(
      props,
      s.activeRuns,
      s.poolLimit,
      s.poolBuffer,
      s.startHour,
      capacityScale,
    ),
  };
  return { ...s, buffer: s.bound.buffer, profile, verdict, previewProfile, tabs };
}
