"use client";

/**
 * AiChatRevenueScreen 周度同比双折线图子部件。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import {
  computeYoyChartGeometry,
  computeYoyPercent,
  REVENUE_CHART_H,
  REVENUE_CHART_W,
  type YoyChartPointCoord,
} from "./ai-chat-revenue-screen.a-model.js";
import type { AiChatRevenueScreenLabels, RevenueYoyPoint } from "./ai-chat-revenue-screen.types.js";

const YoyChartHeader = ({
  activePoint,
  labels,
  formatValue,
}: {
  activePoint: RevenueYoyPoint | null;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
    <div className="flex items-center gap-4 text-muted-foreground">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-signal" />
        {labels.currentSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="h-0.5 w-3.5 border-t border-dashed border-muted-foreground/60"
        />
        {labels.previousSeries}
      </span>
    </div>
    {activePoint && (
      <div className="flex flex-wrap items-center gap-2 rounded-lg bg-secondary/65 px-2.5 py-1 text-[11.5px] tabular-nums">
        <span className="text-muted-foreground">
          {labels.selectedPointPrefix} {activePoint.period}
        </span>
        <span className="font-semibold text-foreground">{formatValue(activePoint.current)}</span>
        <span className="text-muted-foreground">/ {formatValue(activePoint.previous)}</span>
        <span className="font-medium text-success">
          {labels.yoyDeltaLabel} {computeYoyPercent(activePoint.current, activePoint.previous)}
        </span>
      </div>
    )}
  </div>
);

const YoyGridTicks = ({
  ticks,
  formatValue,
}: {
  ticks: readonly { value: number; y: number }[];
  formatValue: (v: number) => string;
}) => (
  <>
    {ticks.map((tick) => (
      <g key={tick.value.toFixed(1)}>
        <line
          x1={44}
          x2={REVENUE_CHART_W - 18}
          y1={tick.y}
          y2={tick.y}
          stroke="var(--ui-border)"
          strokeOpacity={0.65}
          strokeWidth={1}
        />
        <text
          x={38}
          y={tick.y + 3}
          textAnchor="end"
          fill="var(--ui-muted-foreground)"
          fontSize={10}
        >
          {formatValue(tick.value)}
        </text>
      </g>
    ))}
  </>
);

interface YoyChartSvgProps {
  geo: {
    points: readonly YoyChartPointCoord[];
    ticks: readonly { value: number; y: number }[];
    currentPath: string;
    previousPath: string;
    areaPath: string;
  };
  activeId?: string;
  ariaLabel: string;
  formatValue: (v: number) => string;
}

const YoyPointNodes = ({
  points,
  activeId,
}: {
  points: readonly YoyChartPointCoord[];
  activeId?: string;
}) => (
  <>
    {points.map((coord) => {
      const isFocused = activeId === coord.point.id;
      return (
        <g key={coord.point.id}>
          <circle
            cx={coord.x}
            cy={coord.currentY}
            r={isFocused ? 4.5 : 3}
            fill={isFocused ? "var(--ui-signal)" : "var(--ui-card)"}
            stroke="var(--ui-signal)"
            strokeWidth={2}
          />
          <text
            x={coord.x}
            y={REVENUE_CHART_H - 8}
            textAnchor="middle"
            fill="var(--ui-muted-foreground)"
            fontSize={10}
          >
            {coord.point.period}
          </text>
        </g>
      );
    })}
  </>
);

const YoyChartSvg = ({ geo, activeId, ariaLabel, formatValue }: YoyChartSvgProps) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${REVENUE_CHART_W} ${REVENUE_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <YoyGridTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.areaPath && <path d={geo.areaPath} fill="var(--ui-signal)" fillOpacity={0.1} />}
      <path
        d={geo.previousPath}
        fill="none"
        stroke="var(--ui-muted-foreground)"
        strokeOpacity={0.65}
        strokeWidth={1.5}
        strokeDasharray="4 4"
      />
      <path
        d={geo.currentPath}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={2.25}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <YoyPointNodes points={geo.points} activeId={activeId} />
    </svg>
  </figure>
);

const YoyPeriodPills = ({
  series,
  activeId,
  onSelect,
}: {
  series: readonly RevenueYoyPoint[];
  activeId?: string;
  onSelect: (point: RevenueYoyPoint) => void;
}) => (
  <div className="flex flex-wrap gap-1.5">
    {series.map((point) => {
      const active = activeId === point.id;
      return (
        <button
          key={point.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(point)}
          className={cn(
            "box-border cursor-pointer appearance-none rounded-md border-0 px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
            active
              ? "bg-signal/12 text-signal shadow-[0_0_0_0.5px_var(--ui-signal)]"
              : "bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground",
          )}
        >
          {point.period}
        </button>
      );
    })}
  </div>
);

export const RevenueYoyChart = ({
  series,
  labels,
  formatValue,
  onSelectPoint,
}: {
  series: readonly RevenueYoyPoint[];
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}) => {
  const [focusedId, setFocusedId] = useState<string>(series[series.length - 1]?.id ?? "");
  const geo = useMemo(() => computeYoyChartGeometry(series), [series]);
  const activePoint =
    series.find((item) => item.id === focusedId) ?? series[series.length - 1] ?? null;

  const handleSelect = (point: RevenueYoyPoint) => {
    setFocusedId(point.id);
    onSelectPoint?.(point);
  };

  return (
    <div data-slot="revenue-yoy-chart" className="flex flex-col gap-3">
      <YoyChartHeader activePoint={activePoint} labels={labels} formatValue={formatValue} />
      <YoyChartSvg
        geo={geo}
        activeId={activePoint?.id}
        ariaLabel={labels.yoyChartLabel}
        formatValue={formatValue}
      />
      <YoyPeriodPills series={series} activeId={activePoint?.id} onSelect={handleSelect} />
    </div>
  );
};
