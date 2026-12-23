"use client";

import { useMemo, useState } from "react";
import {
  ANALYTICS_TREND_H,
  ANALYTICS_TREND_W,
  computeAnalyticsPointDelta,
  computeAnalyticsTrendGeometry,
  formatAnalyticsCurrency,
  formatAnalyticsDelta,
  resolveAnalyticsDirection,
  type AnalyticsTrendPointCoord,
} from "./analytics-screen.a-model.js";
import type { AnalyticsScreenLabels, AnalyticsWeeklyPoint } from "./analytics-screen.types.js";
import {
  analyticsCardClass,
  analyticsDeltaBadgeVariants,
  analyticsTrendPillVariants,
} from "./analytics-screen.variants.js";

const AnalyticsTrendTicks = ({
  ticks,
  formatValue,
}: {
  ticks: readonly { value: number; y: number }[];
  formatValue?: (val: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={52}
          x2={ANALYTICS_TREND_W - 20}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={46}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatAnalyticsCurrency(tick.value, formatValue)}
        </text>
      </g>
    ))}
  </>
);

const AnalyticsTrendNodes = ({
  points,
  activeId,
}: {
  points: readonly AnalyticsTrendPointCoord[];
  activeId?: string;
}) => (
  <>
    {points.map((coord) => {
      const focused = coord.point.id === activeId;
      return (
        <g key={coord.point.id}>
          <circle
            cx={coord.x}
            cy={coord.y}
            r={focused ? 4.5 : 3}
            fill={focused ? "var(--ui-primary)" : "var(--ui-card)"}
            stroke="var(--ui-primary)"
            strokeWidth={2}
          />
          <text
            x={coord.x}
            y={ANALYTICS_TREND_H - 8}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {coord.point.week}
          </text>
        </g>
      );
    })}
  </>
);

const AnalyticsTrendSvg = ({
  geo,
  activeId,
  ariaLabel,
  formatValue,
}: {
  geo: {
    points: readonly AnalyticsTrendPointCoord[];
    ticks: readonly { value: number; y: number }[];
    currentPath: string;
    previousPath: string;
    areaPath: string;
  };
  activeId?: string;
  ariaLabel: string;
  formatValue?: (val: number) => string;
}) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${ANALYTICS_TREND_W} ${ANALYTICS_TREND_H}`}
      className="h-52 w-full overflow-visible"
    >
      <AnalyticsTrendTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-primary)" fillOpacity={0.07} />}
      {geo.previousPath && (
        <path
          d={geo.previousPath}
          fill="none"
          stroke="var(--ui-muted-foreground)"
          strokeOpacity={0.7}
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      )}
      {geo.currentPath && (
        <path
          d={geo.currentPath}
          fill="none"
          stroke="var(--ui-primary)"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <AnalyticsTrendNodes points={geo.points} activeId={activeId} />
    </svg>
  </figure>
);

const AnalyticsTrendFocusBadge = ({
  activePoint,
  labels,
  formatValue,
}: {
  activePoint: AnalyticsWeeklyPoint;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => {
  const delta = computeAnalyticsPointDelta(activePoint.revenue, activePoint.previousRevenue);
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-md bg-secondary/55 px-2 py-1 font-mono text-[11px] tabular-nums">
      <span className="font-sans text-muted-foreground">
        {labels.focusedWeekPrefix} {activePoint.week}
      </span>
      <span className="font-semibold text-foreground">
        {formatAnalyticsCurrency(activePoint.revenue, formatValue)}
      </span>
      {activePoint.previousRevenue !== undefined && (
        <span className="text-muted-foreground">
          / {formatAnalyticsCurrency(activePoint.previousRevenue, formatValue)}
        </span>
      )}
      {delta !== null && (
        <span
          className={analyticsDeltaBadgeVariants({ direction: resolveAnalyticsDirection(delta) })}
        >
          {formatAnalyticsDelta(delta)}
        </span>
      )}
    </div>
  );
};

const AnalyticsTrendSummaryBar = ({
  activePoint,
  hasPrevious,
  labels,
  formatValue,
}: {
  activePoint: AnalyticsWeeklyPoint | null;
  hasPrevious: boolean;
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
    <div className="flex items-center gap-3.5 text-[11.5px] text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-primary" />
        {labels.currentSeriesLabel}
      </span>
      {hasPrevious && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-0.5 w-3.5 border-t border-dashed border-border" />
          {labels.previousSeriesLabel}
        </span>
      )}
    </div>
    {activePoint && (
      <AnalyticsTrendFocusBadge
        activePoint={activePoint}
        labels={labels}
        formatValue={formatValue}
      />
    )}
  </div>
);

export interface AnalyticsWeeklyTrendChartProps {
  series: readonly AnalyticsWeeklyPoint[];
  labels: AnalyticsScreenLabels;
  formatValue?: (val: number) => string;
}

export const AnalyticsWeeklyTrendChart = ({
  series,
  labels,
  formatValue,
}: AnalyticsWeeklyTrendChartProps) => {
  const [focusedId, setFocusedId] = useState<string>(series[series.length - 1]?.id ?? "");
  const geo = useMemo(() => computeAnalyticsTrendGeometry(series), [series]);
  const activePoint =
    series.find((item) => item.id === focusedId) ?? series[series.length - 1] ?? null;
  const hasPrevious = series.some((item) => item.previousRevenue !== undefined);

  return (
    <section data-slot="analytics-weekly-trend" className={analyticsCardClass}>
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 text-[13px] font-semibold text-foreground">{labels.trendHeading}</h2>
        <p className="m-0 text-[11px] text-muted-foreground">{labels.trendSubtitle}</p>
      </div>
      <AnalyticsTrendSummaryBar
        activePoint={activePoint}
        hasPrevious={hasPrevious}
        labels={labels}
        formatValue={formatValue}
      />
      <AnalyticsTrendSvg
        geo={geo}
        activeId={activePoint?.id}
        ariaLabel={labels.trendChartAriaLabel}
        formatValue={formatValue}
      />
      <div className="flex flex-wrap gap-1.5">
        {series.map((point) => (
          <button
            key={point.id}
            type="button"
            aria-pressed={activePoint?.id === point.id}
            onClick={() => setFocusedId(point.id)}
            className={analyticsTrendPillVariants({ active: activePoint?.id === point.id })}
          >
            {point.week}
          </button>
        ))}
      </div>
    </section>
  );
};
