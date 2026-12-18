import {
  type DayLoadProfile,
  formatClockMinutes,
  formatRateCompact,
  fromWindowRel,
  SAMPLE_COUNT,
  SAMPLE_STEP,
  toWindowRel,
} from "./rate-limit-planner.math.js";
import { METRIC_META } from "./rate-limit-planner.metrics.js";
import {
  findAlternativePoolForRun,
  findBestSlotForRun,
  priorityRank,
  type ScheduleContext,
} from "./rate-limit-planner.schedule.js";
import type { PlannedRun, RateLimitCheckpoint, RateLimitPool } from "./rate-limit-planner.types.js";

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

function buildActualComparison(profile: DayLoadProfile): string {
  if (!profile.actualSamples || profile.actualSamples.length === 0) return "";
  const lastIdx = profile.actualSamples.length - 1;
  const measured = profile.actualSamples[lastIdx] ?? 0;
  const planned = profile.total[lastIdx] ?? 0;
  const diff = measured - planned;
  const trend = Math.abs(diff) < 1500 ? "与计划基本一致" : diff > 0 ? "高于计划" : "低于计划";
  return `当前实测 ${formatRateCompact(measured)} tokens/min，${trend}。`;
}

function formatSuggestionText(
  name: string,
  overTime: string,
  fixStart: number | null,
  poolLabel: string | null,
): string {
  const parts: string[] = [];
  if (fixStart !== null) parts.push(`移至 ${formatClockMinutes(fixStart)}`);
  if (poolLabel) parts.push(`转至 ${poolLabel}`);
  return `${name} 在 ${overTime} 超出限流上限，${parts.join(" 或 ")} 可平稳运行。`;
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
    text: formatSuggestionText(offender.name, overTime, fixStart, altPool?.poolLabel ?? null),
    fixRunId: offender.id,
    fixStart,
    altPoolId: altPool?.poolId ?? null,
    altPoolLabel: altPool?.poolLabel ?? null,
  };
}

function buildOverflowVerdict(args: OverflowVerdictArgs): VerdictInfo {
  const { profile, selectedId, ctx, actualNote } = args;
  const firstWin = profile.overflowWindows[0];
  const overTime = firstWin
    ? formatClockMinutes(fromWindowRel(firstWin.startRel, ctx.startHour))
    : "";
  const offender = pickOffendingRun(profile, selectedId);
  const suggestion = offender ? tryBuildOffenderVerdict(offender, overTime, args) : null;
  if (suggestion) return suggestion;
  const unit = METRIC_META[ctx.metric].unit;
  return {
    text: `${actualNote}在 ${overTime} 超出 ${formatRateCompact(profile.baseLimit)} ${unit} 上限，可点击“错峰排期”重新分配。`,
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
}

export function buildPlannerVerdict(params: PlannerVerdictParams): VerdictInfo {
  const { runs, allTodayRuns, profile, selectedId, pools, activePoolId, checkpoint, ctx } = params;
  const empty: VerdictInfo = {
    text: "",
    fixRunId: null,
    fixStart: null,
    altPoolId: null,
    altPoolLabel: null,
  };
  if (runs.length === 0) return { ...empty, text: "点击“添加任务”以规划当日速率负载。" };
  const actualNote = buildActualComparison(profile);
  const unit = METRIC_META[ctx.metric].unit;

  if (profile.status === "over") {
    return buildOverflowVerdict({
      runs,
      allTodayRuns,
      profile,
      selectedId,
      pools,
      activePoolId,
      ctx,
      actualNote,
    });
  }
  if (checkpoint) {
    const cpIdx = Math.min(
      SAMPLE_COUNT - 1,
      Math.round(toWindowRel(checkpoint.at, ctx.startHour) / SAMPLE_STEP),
    );
    const cpLoad = profile.total[cpIdx] ?? 0;
    return {
      ...empty,
      text: `${actualNote}全天峰值 ${Math.round(profile.peakRatio * 100)}%，${formatClockMinutes(checkpoint.at)} ${checkpoint.label}时负载约 ${formatRateCompact(cpLoad)} ${unit}。`,
    };
  }
  return {
    ...empty,
    text: `${actualNote}全天峰值 ${formatRateCompact(profile.peakValue)} ${unit}（占上限 ${Math.round(profile.peakRatio * 100)}%），所有任务处于安全裕度内。`,
  };
}
