"use client";

/**
 * AiChatRevenueScreen 营收预测置信区间图与分析视角容器。
 */
import { BarChart3, LineChart, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import {
  computeForecastChartGeometry,
  REVENUE_CHART_H,
  REVENUE_CHART_W,
  type ForecastPointCoord,
} from "./ai-chat-revenue-screen.a-model.js";
import { RevenueRegionBreakdown } from "./ai-chat-revenue-screen.b-region.js";
import { RevenueYoyChart } from "./ai-chat-revenue-screen.b-yoy.js";
import type {
  AiChatRevenueScreenLabels,
  RevenueAnalysisView,
  RevenueForecastPoint,
  RevenueRegionItem,
  RevenueYoyPoint,
} from "./ai-chat-revenue-screen.types.js";
import {
  revenueHairlineCardClass,
  revenueTabButtonClass,
} from "./ai-chat-revenue-screen.variants.js";

interface ForecastLegendProps {
  last?: RevenueForecastPoint;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}

const ForecastLegendBar = ({ last, labels, formatValue }: ForecastLegendProps) => (
  <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-muted-foreground">
    <div className="flex flex-wrap items-center gap-3.5">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 rounded-full bg-signal" />
        {labels.actualSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-0.5 w-3.5 border-t border-dashed border-signal" />
        {labels.projectedSeries}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden="true" className="h-2.5 w-3 rounded-xs bg-signal/15" />
        {labels.confidenceBand}
      </span>
    </div>
    {last && (
      <span className="rounded-lg bg-secondary/70 px-2.5 py-1 text-[11.5px] font-medium text-foreground tabular-nums">
        {last.period}: {formatValue(last.low)} – {formatValue(last.high)}
      </span>
    )}
  </div>
);

const ForecastTicks = ({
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

const ForecastPointNodes = ({ points }: { points: readonly ForecastPointCoord[] }) => (
  <>
    {points.map((coord) => (
      <g key={coord.point.id}>
        <circle
          cx={coord.x}
          cy={coord.actualY ?? coord.projectedY}
          r={3.2}
          fill={coord.actualY !== undefined ? "var(--ui-signal)" : "var(--ui-card)"}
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
    ))}
  </>
);

interface ForecastChartSvgProps {
  geo: ReturnType<typeof computeForecastChartGeometry>;
  ariaLabel: string;
  formatValue: (v: number) => string;
}

const ForecastChartSvg = ({ geo, ariaLabel, formatValue }: ForecastChartSvgProps) => (
  <figure aria-label={ariaLabel} className="m-0">
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${REVENUE_CHART_W} ${REVENUE_CHART_H}`}
      className="h-44 w-full overflow-visible"
    >
      <ForecastTicks ticks={geo.ticks} formatValue={formatValue} />
      {geo.bandPolygon && (
        <polygon points={geo.bandPolygon} fill="var(--ui-signal)" fillOpacity={0.14} />
      )}
      {geo.targetY !== undefined && (
        <line
          x1={44}
          x2={REVENUE_CHART_W - 18}
          y1={geo.targetY}
          y2={geo.targetY}
          stroke="var(--ui-success)"
          strokeWidth={1.25}
          strokeDasharray="3 3"
        />
      )}
      <path
        d={geo.projectedPath}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth={2}
        strokeDasharray="5 4"
      />
      {geo.actualPath && (
        <path
          d={geo.actualPath}
          fill="none"
          stroke="var(--ui-signal)"
          strokeWidth={2.25}
          strokeLinecap="round"
        />
      )}
      <ForecastPointNodes points={geo.points} />
    </svg>
  </figure>
);

const RevenueForecastChart = ({
  series,
  target,
  labels,
  formatValue,
}: {
  series: readonly RevenueForecastPoint[];
  target?: number;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
}) => {
  const geo = useMemo(() => computeForecastChartGeometry(series, target), [series, target]);
  return (
    <div data-slot="revenue-forecast-chart" className="flex flex-col gap-3">
      <ForecastLegendBar
        last={series[series.length - 1]}
        labels={labels}
        formatValue={formatValue}
      />
      <ForecastChartSvg geo={geo} ariaLabel={labels.forecastChartLabel} formatValue={formatValue} />
      {target !== undefined && (
        <div className="flex items-center justify-end gap-1.5 text-[11px] text-success tabular-nums">
          <span aria-hidden="true" className="h-0.5 w-3 border-t border-dashed border-success" />
          <span>
            {labels.targetLine} {formatValue(target)}
          </span>
        </div>
      )}
    </div>
  );
};

interface ViewTabsProps {
  activeView: RevenueAnalysisView;
  labels: AiChatRevenueScreenLabels;
  onViewChange: (view: RevenueAnalysisView) => void;
}

const AnalyticsViewTabs = ({ activeView, labels, onViewChange }: ViewTabsProps) => (
  <div
    role="tablist"
    aria-label={labels.viewTabsLabel}
    className="inline-flex w-fit flex-wrap items-center gap-0.5 rounded-lg bg-secondary/80 p-0.5"
  >
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "yoy"}
      onClick={() => onViewChange("yoy")}
      className={revenueTabButtonClass}
    >
      <LineChart aria-hidden="true" className="size-3.5" />
      <span>{labels.yoyTab}</span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "region"}
      onClick={() => onViewChange("region")}
      className={revenueTabButtonClass}
    >
      <BarChart3 aria-hidden="true" className="size-3.5" />
      <span>{labels.regionTab}</span>
    </button>
    <button
      type="button"
      role="tab"
      aria-selected={activeView === "forecast"}
      onClick={() => onViewChange("forecast")}
      className={revenueTabButtonClass}
    >
      <TrendingUp aria-hidden="true" className="size-3.5" />
      <span>{labels.forecastTab}</span>
    </button>
  </div>
);

export interface RevenueAnalyticsCardProps {
  activeView: RevenueAnalysisView;
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  selectedRegionId: string;
  labels: AiChatRevenueScreenLabels;
  formatValue: (v: number) => string;
  onViewChange: (view: RevenueAnalysisView) => void;
  onSelectRegion: (region: RevenueRegionItem) => void;
  onSelectPoint?: (point: RevenueYoyPoint) => void;
}

export const RevenueAnalyticsCard = (p: RevenueAnalyticsCardProps) => (
  <div
    data-slot="revenue-analytics-card"
    className={`${revenueHairlineCardClass} flex flex-col gap-3.5 p-4`}
  >
    <AnalyticsViewTabs activeView={p.activeView} labels={p.labels} onViewChange={p.onViewChange} />
    {p.activeView === "yoy" && (
      <RevenueYoyChart
        series={p.yoySeries}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectPoint={p.onSelectPoint}
      />
    )}
    {p.activeView === "region" && (
      <RevenueRegionBreakdown
        regions={p.regions}
        selectedRegionId={p.selectedRegionId}
        labels={p.labels}
        formatValue={p.formatValue}
        onSelectRegion={p.onSelectRegion}
      />
    )}
    {p.activeView === "forecast" && (
      <RevenueForecastChart
        series={p.forecastSeries}
        target={p.forecastTarget}
        labels={p.labels}
        formatValue={p.formatValue}
      />
    )}
  </div>
);
