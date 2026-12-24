import { useId } from "react";
import {
  type ChartSeriesModel,
  type ChartSeriesPoint,
  formatMetricValue,
} from "./metrics-dashboard.a-model.js";
import type { MetricsDashboardLabels, MetricsKey } from "./metrics-dashboard.types.js";

const toSvgY = (value: number, min: number, max: number): number => {
  const span = max - min;
  if (span <= 0) return 100;
  const ratio = Math.min(1, Math.max(0, (value - min) / span));
  return Number((100 - ratio * 100).toFixed(2));
};

const toSvgX = (index: number, count: number): number => {
  if (count <= 1) return 50;
  return Number(((index / (count - 1)) * 100).toFixed(2));
};

const buildPolylinePoints = (
  points: readonly ChartSeriesPoint[],
  min: number,
  max: number,
  selector: (point: ChartSeriesPoint) => number | undefined,
): string => {
  const coords: string[] = [];
  for (let i = 0; i < points.length; i += 1) {
    const point = points[i];
    const val = point ? selector(point) : undefined;
    if (val !== undefined) coords.push(`${toSvgX(i, points.length)},${toSvgY(val, min, max)}`);
  }
  return coords.join(" ");
};

interface AreaCrosshairProps {
  series: ChartSeriesModel;
  compare: boolean;
  activeIndex: number | null;
}

function AreaCrosshair({ series, compare, activeIndex }: AreaCrosshairProps) {
  if (activeIndex === null) return null;
  const activePoint = series.points[activeIndex];
  if (!activePoint) return null;
  const activeX = toSvgX(activeIndex, series.points.length);
  const activeY = toSvgY(activePoint.current, series.min, series.max);
  const prevY =
    compare && activePoint.previous !== undefined
      ? toSvgY(activePoint.previous, series.min, series.max)
      : undefined;

  return (
    <div
      aria-hidden="true"
      style={{ left: `${activeX}%` }}
      className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-border-strong"
    >
      {prevY !== undefined ? (
        <span
          style={{ top: `${prevY}%` }}
          className="absolute left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-card bg-muted-foreground/70"
        />
      ) : null}
      <span
        style={{ top: `${activeY}%` }}
        className="absolute left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card bg-signal shadow-xs"
      />
    </div>
  );
}

export interface AreaSvgPlotProps {
  series: ChartSeriesModel;
  compare: boolean;
  activeIndex: number | null;
}

export function AreaSvgPlot({ series, compare, activeIndex }: AreaSvgPlotProps) {
  const gradId = useId();
  const { points, min, max, hasPrevious } = series;
  const linePts = buildPolylinePoints(points, min, max, (p) => p.current);
  const areaPts = points.length > 0 ? `0,100 ${linePts} 100,100` : "";
  const prevPts =
    compare && hasPrevious ? buildPolylinePoints(points, min, max, (p) => p.previous) : "";

  return (
    <div data-md-chart="area" className="relative h-full w-full">
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="block h-full w-full overflow-visible"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ui-signal)" stopOpacity="0.18" />
            <stop offset="100%" stopColor="var(--ui-signal)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {prevPts ? (
          <polyline
            data-previous="true"
            fill="none"
            stroke="var(--ui-muted-foreground)"
            strokeOpacity="0.45"
            strokeWidth="1.25"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
            points={prevPts}
          />
        ) : null}
        {areaPts ? <polygon fill={`url(#${gradId})`} points={areaPts} /> : null}
        {linePts ? (
          <polyline
            fill="none"
            stroke="var(--ui-signal)"
            strokeWidth="1.5"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            points={linePts}
          />
        ) : null}
      </svg>
      <AreaCrosshair series={series} compare={compare} activeIndex={activeIndex} />
    </div>
  );
}

export interface BarSeriesPlotProps {
  series: ChartSeriesModel;
  compare: boolean;
  activeIndex: number | null;
}

export function BarSeriesPlot({ series, compare, activeIndex }: BarSeriesPlotProps) {
  const { points, min, max, hasPrevious } = series;
  const showPrev = compare && hasPrevious;

  return (
    <div
      data-md-chart="bar"
      className="relative flex h-full w-full items-end gap-[3px] px-0.5 @[520px]:gap-1"
    >
      {points.map((point, index) => {
        const curH = Math.max(2, 100 - toSvgY(point.current, min, max));
        const prevH =
          showPrev && point.previous !== undefined
            ? Math.max(2, 100 - toSvgY(point.previous, min, max))
            : undefined;
        const dimmed = activeIndex !== null && activeIndex !== index;

        return (
          <div
            key={point.shortDate + index}
            data-dim={dimmed ? "true" : undefined}
            className={`flex h-full min-w-0 flex-1 items-end justify-center gap-[2px] transition-opacity duration-150 motion-reduce:transition-none ${
              dimmed ? "opacity-35" : "opacity-100"
            }`}
          >
            {prevH !== undefined ? (
              <span
                style={{ height: `${prevH}%` }}
                className="w-full max-w-[10px] rounded-t-[2px] bg-muted-foreground/30 transition-[height] duration-300 ease-(--ui-ease-standard) motion-reduce:transition-none"
              />
            ) : null}
            <span
              style={{ height: `${curH}%` }}
              className="w-full max-w-[14px] rounded-t-[2px] bg-signal transition-[height] duration-300 ease-(--ui-ease-standard) motion-reduce:transition-none"
            />
          </div>
        );
      })}
    </div>
  );
}

export interface ChartTooltipProps {
  point: ChartSeriesPoint;
  index: number;
  count: number;
  metric: MetricsKey;
  metricName: string;
  currency: string;
  compare: boolean;
  labels: MetricsDashboardLabels;
}

export function ChartTooltip({
  point,
  index,
  count,
  metric,
  metricName,
  currency,
  compare,
  labels,
}: ChartTooltipProps) {
  const xPercent = toSvgX(index, count);
  const side: "left" | "right" = xPercent > 62 ? "left" : "right";

  return (
    <output
      aria-live="polite"
      data-md-tooltip="open"
      data-side={side}
      style={{ left: `${xPercent}%` }}
      className={`pointer-events-none absolute top-2 z-20 block min-w-[156px] rounded-lg bg-popover px-3 py-2 text-xs text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_6px_16px_-4px_rgba(0,0,0,0.12)] ${
        side === "left" ? "-translate-x-[calc(100%+12px)]" : "translate-x-3"
      }`}
    >
      <p className="m-0 mb-1.5 text-[11px] leading-4 text-muted-foreground">{point.tooltipDate}</p>
      <div className="flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
          <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
          {metricName}
        </span>
        <span className="font-medium text-foreground tabular-nums">
          {formatMetricValue(metric, point.current, currency)}
        </span>
      </div>
      {compare && point.previous !== undefined ? (
        <div className="mt-1 flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span
              className="h-0 w-2 border-t border-dashed border-muted-foreground"
              aria-hidden="true"
            />
            {labels.previousPeriodLabel}
          </span>
          <span className="font-medium text-muted-foreground tabular-nums">
            {formatMetricValue(metric, point.previous, currency)}
          </span>
        </div>
      ) : null}
    </output>
  );
}
