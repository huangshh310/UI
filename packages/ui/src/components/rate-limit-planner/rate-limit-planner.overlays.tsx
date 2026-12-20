"use client";

import {
  DAY_MINUTES,
  type DayLoadProfile,
  evaluateRunLoadAt,
  formatClockMinutes,
  fromWindowRel,
  type HoverContributor,
  SAMPLE_STEP,
} from "./rate-limit-planner.math.js";
import { CHART_HEIGHT } from "./rate-limit-planner.svg.js";
import type { RateLimitCheckpoint, RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

function computeHoverBreakdown(
  profile: DayLoadProfile,
  hoverRel: number,
  startHour: number,
): HoverContributor[] {
  const items: Array<{ id: string; name: string; color: string; rate: number }> = [];
  let sum = 0;
  for (const layout of profile.runLayouts) {
    const rate = evaluateRunLoadAt(layout.run, hoverRel, startHour, profile.metric);
    if (rate < 0.5) continue;
    sum += rate;
    items.push({ id: layout.run.id, name: layout.run.name, color: layout.color, rate });
  }
  if (sum <= 0) return [];
  const sorted: HoverContributor[] = [];
  for (const item of items) {
    const sharePct = Math.round((item.rate / sum) * 100);
    if (sharePct < 1) continue;
    let idx = 0;
    while (idx < sorted.length && sorted[idx]!.rate >= item.rate) idx += 1;
    sorted.splice(idx, 0, { ...item, sharePct });
  }
  return sorted.slice(0, 4);
}

function TooltipContributors({
  contributors,
  formatValue,
}: {
  contributors: readonly HoverContributor[];
  formatValue: (value: number) => string;
}) {
  if (contributors.length === 0) return null;
  return (
    <div className="mt-1 grid gap-0.5 border-t border-white/15 pt-1 text-[10.5px]">
      {contributors.map((item) => (
        <div key={item.id} className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 truncate">
            <i className="inline-block size-1.5 rounded-full" style={{ background: item.color }} />
            <span className="max-w-[96px] truncate">{item.name}</span>
          </span>
          <span className="opacity-80">
            {formatValue(item.rate)} · {item.sharePct}%
          </span>
        </div>
      ))}
    </div>
  );
}

interface TooltipProps {
  profile: DayLoadProfile;
  startHour: number;
  hoverRel: number;
  width: number;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function ChartHoverTooltip({
  profile,
  startHour,
  hoverRel,
  width,
  labels,
  formatValue,
}: TooltipProps) {
  const idx = Math.min(profile.total.length - 1, Math.max(0, Math.round(hoverRel / SAMPLE_STEP)));
  const rate = profile.total[idx] ?? 0;
  const excess = rate - (profile.limitSeries[idx] ?? profile.baseLimit);
  const hoverX = (hoverRel / DAY_MINUTES) * width;
  const hoverY = Math.min(
    CHART_HEIGHT - 24,
    Math.max(24, CHART_HEIGHT - (rate / profile.maxY) * CHART_HEIGHT),
  );
  const contributors = computeHoverBreakdown(profile, hoverRel, startHour);
  const inBlackout = profile.blackoutSpans.some(
    (b) => hoverRel >= b.startRel && hoverRel <= b.endRel,
  );

  return (
    <div
      data-slot="rate-limit-planner-tip"
      data-side={hoverX > width * 0.64 ? "left" : undefined}
      style={{ left: `${hoverX}px`, top: `${hoverY}px` }}
    >
      <div className="flex items-center justify-between gap-3 font-medium">
        <span>
          {formatClockMinutes(fromWindowRel(hoverRel, startHour))} · {formatValue(rate)}{" "}
          {labels.metricShortUnits[profile.metric]}
        </span>
        {excess > 0 && (
          <span style={{ color: "var(--ui-destructive)" }}>+{formatValue(excess)}</span>
        )}
        {excess <= 0 && inBlackout && <span className="opacity-70">{labels.blackoutShort}</span>}
      </div>
      <TooltipContributors contributors={contributors} formatValue={formatValue} />
    </div>
  );
}

function NowFlag({
  startHour,
  nowRel,
  peakPct,
  peakNearTop,
  labels,
}: {
  startHour: number;
  nowRel: number | null;
  peakPct: number;
  peakNearTop: boolean;
  labels: RateLimitPlannerLabels;
}) {
  if (nowRel === null) return null;
  const pct = (nowRel / DAY_MINUTES) * 100;
  const quiet = peakNearTop && Math.abs(peakPct - pct) < 16;
  return (
    <span
      data-slot="rate-limit-planner-flag"
      data-now="true"
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${pct}%` }}
    >
      {labels.nowFlag(formatClockMinutes(fromWindowRel(nowRel, startHour)))}
    </span>
  );
}

function CheckpointFlag({
  checkpoint,
  cpRel,
  peakPct,
  peakNearTop,
}: {
  checkpoint?: RateLimitCheckpoint;
  cpRel: number | null;
  peakPct: number;
  peakNearTop: boolean;
}) {
  if (!checkpoint || cpRel === null) return null;
  const pct = (cpRel / DAY_MINUTES) * 100;
  const quiet = peakNearTop && Math.abs(peakPct - pct) < 18;
  return (
    <span
      data-slot="rate-limit-planner-flag"
      data-side={cpRel > DAY_MINUTES * 0.65 ? "left" : undefined}
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${pct}%` }}
    >
      {checkpoint.label} {formatClockMinutes(checkpoint.at)}
    </span>
  );
}

function ChartPeakPill({
  profile,
  startHour,
  quiet,
  labels,
  formatValue,
}: {
  profile: DayLoadProfile;
  startHour: number;
  quiet: boolean;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  if (profile.peakValue <= 0) return null;
  const peakPct = (profile.peakRel / DAY_MINUTES) * 100;
  const peakY = CHART_HEIGHT - (profile.peakValue / profile.maxY) * CHART_HEIGHT;
  return (
    <span
      data-slot="rate-limit-planner-peak"
      data-over={profile.status === "over" ? "true" : undefined}
      data-side={peakPct > 82 ? "left" : undefined}
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${peakPct}%`, top: `${peakY}px` }}
    >
      <i />
      <b>
        {labels.peakFlag(
          formatValue(profile.peakValue),
          formatClockMinutes(fromWindowRel(profile.peakRel, startHour)),
        )}
      </b>
    </span>
  );
}

export interface ChartPlotOverlaysProps {
  profile: DayLoadProfile;
  startHour: number;
  nowRel: number | null;
  cpRel: number | null;
  checkpoint?: RateLimitCheckpoint;
  hoverRel: number | null;
  width: number;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

export function ChartPlotOverlays(props: ChartPlotOverlaysProps) {
  const { profile, startHour, nowRel, cpRel, checkpoint, hoverRel, width, labels, formatValue } =
    props;
  const peakPct = (profile.peakRel / DAY_MINUTES) * 100;
  const peakY = CHART_HEIGHT - (profile.peakValue / profile.maxY) * CHART_HEIGHT;
  const peakNearTop = profile.peakValue > 0 && peakY < 26;
  const quietPeak = hoverRel !== null && Math.abs(hoverRel - profile.peakRel) < 210;
  return (
    <>
      <NowFlag
        startHour={startHour}
        nowRel={nowRel}
        peakPct={peakPct}
        peakNearTop={peakNearTop}
        labels={labels}
      />
      <CheckpointFlag
        checkpoint={checkpoint}
        cpRel={cpRel}
        peakPct={peakPct}
        peakNearTop={peakNearTop}
      />
      <ChartPeakPill
        profile={profile}
        startHour={startHour}
        quiet={quietPeak}
        labels={labels}
        formatValue={formatValue}
      />
      {hoverRel !== null && (
        <ChartHoverTooltip
          profile={profile}
          startHour={startHour}
          hoverRel={hoverRel}
          width={width}
          labels={labels}
          formatValue={formatValue}
        />
      )}
    </>
  );
}
