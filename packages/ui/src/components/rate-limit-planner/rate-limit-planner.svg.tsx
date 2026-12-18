"use client";

import { DAY_MINUTES, type DayLoadProfile, SAMPLE_STEP } from "./rate-limit-planner.math.js";

export const CHART_HEIGHT = 131;

function buildLinePath(values: readonly number[], width: number, maxY: number): string {
  if (values.length === 0) return "";
  const parts: string[] = [];
  for (let i = 0; i < values.length; i += 1) {
    const x = ((i * SAMPLE_STEP) / DAY_MINUTES) * width;
    const y = CHART_HEIGHT - (values[i]! / maxY) * CHART_HEIGHT;
    parts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

function buildAreaPath(values: readonly number[], width: number, maxY: number): string {
  const line = buildLinePath(values, width, maxY);
  if (!line) return "";
  const endX = (((values.length - 1) * SAMPLE_STEP) / DAY_MINUTES) * width;
  return `${line} L${endX.toFixed(1)} ${CHART_HEIGHT} L0 ${CHART_HEIGHT} Z`;
}

function buildOverClipPath(limitSeries: readonly number[], width: number, maxY: number): string {
  const line = buildLinePath(limitSeries, width, maxY);
  if (!line) return "";
  return `M0 0 H${width.toFixed(1)} L${width.toFixed(1)} ${(CHART_HEIGHT - ((limitSeries[limitSeries.length - 1] ?? 0) / maxY) * CHART_HEIGHT).toFixed(1)} ${line.replace(/^M/, "L")} Z`;
}

function ChartSvgDefs(props: {
  uid: string;
  width: number;
  nowX: number;
  limitSeries: readonly number[];
  maxY: number;
}) {
  const { uid, width, nowX, limitSeries, maxY } = props;
  const overClip = buildOverClipPath(limitSeries, width, maxY);
  return (
    <defs>
      <linearGradient id={`${uid}-gray`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--rlp-subtle)" />
        <stop offset="1" stopColor="var(--rlp-subtle)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}-sel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="color-mix(in srgb, var(--rlp-accent) 16%, transparent)" />
        <stop offset="1" stopColor="color-mix(in srgb, var(--rlp-accent) 0%, transparent)" />
      </linearGradient>
      <pattern
        id={`${uid}-hatch`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill="var(--rlp-hatch-bg)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--rlp-hatch)" strokeWidth="1.5" />
      </pattern>
      <pattern
        id={`${uid}-blk`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <rect width="6" height="6" fill="var(--rlp-blackout)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--rlp-blackout-line)" strokeWidth="1" />
      </pattern>
      <clipPath id={`${uid}-over`}>
        <path d={overClip} />
      </clipPath>
      <clipPath id={`${uid}-future`}>
        <rect x={nowX} y="-20" width={Math.max(0, width - nowX)} height={CHART_HEIGHT + 40} />
      </clipPath>
    </defs>
  );
}

function ChartGuideLines(props: {
  width: number;
  nowRel: number | null;
  cpRel: number | null;
  hoverRel: number | null;
  nowX: number;
}) {
  const { width, nowRel, cpRel, hoverRel, nowX } = props;
  return (
    <>
      {cpRel !== null && (
        <line
          x1={(cpRel / DAY_MINUTES) * width}
          x2={(cpRel / DAY_MINUTES) * width}
          y1="0"
          y2={CHART_HEIGHT}
          stroke="var(--rlp-hair)"
          strokeDasharray="2 3"
        />
      )}
      {nowRel !== null && (
        <line x1={nowX} x2={nowX} y1="0" y2={CHART_HEIGHT} stroke="var(--rlp-actual)" />
      )}
      {hoverRel !== null && (
        <line
          x1={(hoverRel / DAY_MINUTES) * width}
          x2={(hoverRel / DAY_MINUTES) * width}
          y1="0"
          y2={CHART_HEIGHT}
          stroke="var(--rlp-hair)"
        />
      )}
    </>
  );
}

interface ChartCurvesProps {
  uid: string;
  profile: DayLoadProfile;
  width: number;
  nowRel: number | null;
  previewTotal?: readonly number[] | null;
}

function ChartCurves({ uid, profile, width, nowRel, previewTotal }: ChartCurvesProps) {
  const totalPath = buildLinePath(profile.total, width, profile.maxY);
  const totalArea = buildAreaPath(profile.total, width, profile.maxY);
  const selPath = buildLinePath(profile.selected, width, profile.maxY);
  const selArea = buildAreaPath(profile.selected, width, profile.maxY);
  const actualPath = profile.actualSamples
    ? buildLinePath(profile.actualSamples, width, profile.maxY)
    : "";
  const previewPath = previewTotal ? buildLinePath(previewTotal, width, profile.maxY) : "";
  const futureClip = actualPath ? `url(#${uid}-future)` : undefined;

  return (
    <>
      <path d={totalArea} fill={`url(#${uid}-gray)`} clipPath={futureClip} />
      <path d={selArea} fill={`url(#${uid}-sel)`} />
      <path
        d={totalPath}
        fill="none"
        stroke="var(--rlp-stroke)"
        strokeWidth="1.5"
        strokeDasharray={actualPath || nowRel !== null ? "4 4" : undefined}
        clipPath={futureClip}
      />
      {actualPath && (
        <path d={actualPath} fill="none" stroke="var(--rlp-actual)" strokeWidth="1.6" />
      )}
      <path d={selPath} fill="none" stroke="var(--rlp-accent)" strokeWidth="1.5" />
      <path
        d={totalPath}
        fill="none"
        stroke="var(--rlp-warn)"
        strokeWidth="1.6"
        clipPath={`url(#${uid}-over)`}
      />
      {previewPath && (
        <path
          d={previewPath}
          data-slot="rate-limit-planner-preview-curve"
          fill="none"
          stroke="var(--rlp-preview)"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
      )}
    </>
  );
}

function ChartRegions({
  uid,
  profile,
  width,
  buffer,
}: {
  uid: string;
  profile: DayLoadProfile;
  width: number;
  buffer: number;
}) {
  const limitPath = buildLinePath(profile.limitSeries, width, profile.maxY);
  const bufferPath = buildLinePath(
    profile.limitSeries.map((v) => v * buffer),
    width,
    profile.maxY,
  );
  return (
    <>
      {profile.blackoutSpans.map((b, i) => (
        <rect
          key={`blk-${i}`}
          x={(b.startRel / DAY_MINUTES) * width}
          y="0"
          width={Math.max(2, ((b.endRel - b.startRel) / DAY_MINUTES) * width)}
          height={CHART_HEIGHT}
          fill={`url(#${uid}-blk)`}
        />
      ))}
      <path d={bufferPath} fill="none" stroke="var(--rlp-hair)" strokeDasharray="2 3" />
      {profile.overflowWindows.map((w) => (
        <rect
          key={`${w.startRel}-${w.endRel}`}
          x={(w.startRel / DAY_MINUTES) * width}
          y="0"
          width={Math.max(2, ((w.endRel - w.startRel) / DAY_MINUTES) * width)}
          height={CHART_HEIGHT}
          fill={`url(#${uid}-hatch)`}
        />
      ))}
      <path
        d={limitPath}
        fill="none"
        stroke="var(--rlp-warn)"
        strokeDasharray="3 4"
        opacity="0.65"
      />
    </>
  );
}

interface RateLimitChartSvgProps {
  uid: string;
  profile: DayLoadProfile;
  buffer: number;
  width: number;
  nowRel: number | null;
  cpRel: number | null;
  hoverRel: number | null;
  previewTotal?: readonly number[] | null;
}

export function RateLimitChartSvg(props: RateLimitChartSvgProps) {
  const { uid, profile, buffer, width, nowRel, cpRel, hoverRel, previewTotal } = props;
  const nowX = nowRel !== null ? (nowRel / DAY_MINUTES) * width : 0;

  return (
    <svg viewBox={`0 0 ${width} ${CHART_HEIGHT}`} aria-hidden="true">
      <ChartSvgDefs
        uid={uid}
        width={width}
        nowX={nowX}
        limitSeries={profile.limitSeries}
        maxY={profile.maxY}
      />
      <ChartRegions uid={uid} profile={profile} width={width} buffer={buffer} />
      <ChartCurves
        uid={uid}
        profile={profile}
        width={width}
        nowRel={nowRel}
        previewTotal={previewTotal}
      />
      <ChartGuideLines
        width={width}
        nowRel={nowRel}
        cpRel={cpRel}
        hoverRel={hoverRel}
        nowX={nowX}
      />
    </svg>
  );
}
