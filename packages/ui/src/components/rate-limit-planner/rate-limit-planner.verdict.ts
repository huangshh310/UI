import {
  type DayLoadProfile,
  formatClockMinutes,
  fromWindowRel,
  SAMPLE_COUNT,
  SAMPLE_STEP,
  toWindowRel,
} from "./rate-limit-planner.math.js";
import {
  findAlternativePoolForRun,
  findBestSlotForRun,
  priorityRank,
  type ScheduleContext,
} from "./rate-limit-planner.schedule.js";
import type {
  PlannedRun,
  RateLimitCheckpoint,
  RateLimitPlannerLabels,
  RateLimitPool,
} from "./rate-limit-planner.types.js";

export interface VerdictInfo {
  text: string;
  fixRunId: string | null;
  fixStart: number | null;
  altPoolId: string | null;
  altPoolLabel: string | null;
}

function pickOffendingRun(profile: DayLoadProfile, selectedId: string | null): PlannedRun | null {
  const candidates = profile.runLayouts.filter(
    (item) => !item.locked && item.overSlices.length > 0,
  );
  if (candidates.length === 0) return null;
  const sel = candidates.find((item) => item.run.id === selectedId);
  if (sel && sel.run.priority !== "high") return sel.run;
  const lowest = candidates.reduce((best, cur) =>
    priorityRank(cur.run) < priorityRank(best.run) ? cur : best,
  );
  return lowest.run;
}

function buildActualComparison(
  profile: DayLoadProfile,
  labels: RateLimitPlannerLabels,
  formatValue: (value: number) => string,
): string {
  if (!profile.actualSamples || profile.actualSamples.length === 0) return "";
  const lastIdx = profile.actualSamples.length - 1;
  const measured = profile.actualSamples[lastIdx] ?? 0;
  const planned = profile.total[lastIdx] ?? 0;
  const diff = measured - planned;
  const trend =
    Math.abs(diff) < 1500
      ? labels.verdictActualAligned
      : diff > 0
        ? labels.verdictActualHigher
        : labels.verdictActualLower;
  return labels.verdictActualNote(formatValue(measured), trend);
}

function formatSuggestionText(
  name: string,
  overTime: string,
  fixStart: number | null,
  poolLabel: string | null,
  labels: RateLimitPlannerLabels,
): string {
  const parts: string[] = [];
  if (fixStart !== null) parts.push(labels.moveTo(formatClockMinutes(fixStart)));
  if (poolLabel) parts.push(labels.switchPoolTo(poolLabel));
  return labels.verdictSuggestion(name, overTime, parts.join(labels.verdictSuggestionJoin));
}

interface OverflowVerdictArgs {
  runs: readonly PlannedRun[];
  allTodayRuns: readonly PlannedRun[];
  profile: DayLoadProfile;
  selectedId: string | null;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  ctx: ScheduleContext;
  actualNote: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function tryBuildOffenderVerdict(
  offender: PlannedRun,
  overTime: string,
  args: OverflowVerdictArgs,
): VerdictInfo | null {
  const fixStart = findBestSlotForRun(args.runs, offender.id, args.ctx);
  const altPool = findAlternativePoolForRun({
    allTodayRuns: args.allTodayRuns,
    target: offender,
    pools: args.pools,
    activePoolId: args.activePoolId,
    ctx: args.ctx,
  });
  if (fixStart === null && !altPool) return null;
  return {
    text: formatSuggestionText(
      offender.name,
      overTime,
      fixStart,
      altPool?.poolLabel ?? null,
      args.labels,
    ),
    fixRunId: offender.id,
    fixStart,
    altPoolId: altPool?.poolId ?? null,
    altPoolLabel: altPool?.poolLabel ?? null,
  };
}

function buildOverflowVerdict(args: OverflowVerdictArgs): VerdictInfo {
  const { profile, selectedId, ctx, actualNote, labels, formatValue } = args;
  const firstWin = profile.overflowWindows[0];
  const overTime = firstWin
    ? formatClockMinutes(fromWindowRel(firstWin.startRel, ctx.startHour))
    : "";
  const offender = pickOffendingRun(profile, selectedId);
  const suggestion = offender ? tryBuildOffenderVerdict(offender, overTime, args) : null;
  if (suggestion) return suggestion;
  const unit = labels.metricUnits[ctx.metric];
  return {
    text: labels.verdictOverFallback(actualNote, overTime, formatValue(profile.baseLimit), unit),
    fixRunId: null,
    fixStart: null,
    altPoolId: null,
    altPoolLabel: null,
  };
}

export interface PlannerVerdictParams {
  runs: readonly PlannedRun[];
  allTodayRuns: readonly PlannedRun[];
  profile: DayLoadProfile;
  selectedId: string | null;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  checkpoint?: RateLimitCheckpoint;
  ctx: ScheduleContext;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

const EMPTY_VERDICT: VerdictInfo = {
  text: "",
  fixRunId: null,
  fixStart: null,
  altPoolId: null,
  altPoolLabel: null,
};

function buildCheckpointVerdict(
  params: PlannerVerdictParams,
  checkpoint: RateLimitCheckpoint,
  actualNote: string,
  unit: string,
): VerdictInfo {
  const { profile, ctx, labels, formatValue } = params;
  const cpIdx = Math.min(
    SAMPLE_COUNT - 1,
    Math.round(toWindowRel(checkpoint.at, ctx.startHour) / SAMPLE_STEP),
  );
  const cpLoad = profile.total[cpIdx] ?? 0;
  return {
    ...EMPTY_VERDICT,
    text: labels.verdictCheckpoint(
      actualNote,
      Math.round(profile.peakRatio * 100),
      formatClockMinutes(checkpoint.at),
      checkpoint.label,
      formatValue(cpLoad),
      unit,
    ),
  };
}

export function buildPlannerVerdict(params: PlannerVerdictParams): VerdictInfo {
  const { runs, profile, checkpoint, ctx, labels, formatValue } = params;
  if (runs.length === 0) return { ...EMPTY_VERDICT, text: labels.verdictEmpty };
  const actualNote = buildActualComparison(profile, labels, formatValue);
  const unit = labels.metricUnits[ctx.metric];
  if (profile.status === "over") return buildOverflowVerdict({ ...params, actualNote });
  if (checkpoint) return buildCheckpointVerdict(params, checkpoint, actualNote, unit);
  return {
    ...EMPTY_VERDICT,
    text: labels.verdictSafe(
      actualNote,
      formatValue(profile.peakValue),
      unit,
      Math.round(profile.peakRatio * 100),
    ),
  };
}
