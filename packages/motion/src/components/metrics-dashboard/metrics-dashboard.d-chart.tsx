import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useState,
} from "react";
import {
  type ChartSeriesModel,
  formatAxisTick,
  formatMetricValue,
  metricLabel,
  rangeSubtitle,
} from "./metrics-dashboard.a-model.js";
import { ChartKindSwitch, ChartLegend, CompareToggle } from "./metrics-dashboard.d-controls.js";
import { AreaSvgPlot, BarSeriesPlot, ChartTooltip } from "./metrics-dashboard.d-plot.js";
import type {
  MetricsChartKind,
  MetricsDashboardLabels,
  MetricsDashboardStyleVariant,
  MetricsKey,
  MetricsRange,
} from "./metrics-dashboard.types.js";

const nextPointIndex = (
  key: string,
  current: number | null,
  total: number,
): number | null | undefined => {
  if (total <= 0) return undefined;
  if (key === "Escape") return null;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  if (key === "ArrowRight") return current === null ? 0 : Math.min(total - 1, current + 1);
  if (key === "ArrowLeft") return current === null ? total - 1 : Math.max(0, current - 1);
  return undefined;
};

const pointerToIndex = (event: ReactPointerEvent<HTMLInputElement>, count: number): number => {
  const rect = event.currentTarget.getBoundingClientRect();
  const ratio =
    rect.width > 0 ? Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)) : 0;
  return Math.round(ratio * Math.max(0, count - 1));
};

function PlotScrubberInput({
  count,
  idx,
  ariaLabel,
  valueText,
  onActiveChange,
}: {
  count: number;
  idx: number | null;
  ariaLabel: string;
  valueText?: string;
  onActiveChange: (next: number | null) => void;
}) {
  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    const next = nextPointIndex(event.key, idx, count);
    if (next === undefined) return;
    event.preventDefault();
    onActiveChange(next);
  };

  return (
    <input
      type="range"
      data-md-plot=""
      min={0}
      max={Math.max(0, count - 1)}
      value={idx ?? 0}
      aria-label={ariaLabel}
      aria-valuetext={valueText}
      onChange={(event) => onActiveChange(Number(event.target.value))}
      onPointerMove={(event) => {
        if (count > 0) onActiveChange(pointerToIndex(event, count));
      }}
      onPointerLeave={() => onActiveChange(null)}
      onBlur={() => onActiveChange(null)}
      onKeyDown={onKeyDown}
      className="absolute inset-0 z-10 m-0 h-full w-full cursor-crosshair appearance-none opacity-0"
    />
  );
}

interface ChartPlotSurfaceProps {
  series: ChartSeriesModel;
  metric: MetricsKey;
  metricName: string;
  ariaLabel: string;
  chartKind: MetricsChartKind;
  compare: boolean;
  currency: string;
  labels: MetricsDashboardLabels;
  idx: number | null;
  onActiveChange: (next: number | null) => void;
}

function ChartPlotSurface(props: ChartPlotSurfaceProps) {
  const { series, metric, metricName, ariaLabel, chartKind, compare, currency, labels, idx } =
    props;
  const count = series.points.length;
  const activePoint = idx !== null ? series.points[idx] : undefined;
  const valueText = activePoint
    ? `${activePoint.tooltipDate} ${formatMetricValue(metric, activePoint.current, currency)}`
    : undefined;

  return (
    <div className="relative h-[168px] w-full rounded-md has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-solid has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring @[460px]:h-[200px]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex flex-col justify-between"
      >
        <span className="h-[0.5px] w-full bg-border/80" />
        <span className="h-[0.5px] w-full bg-border/80" />
        <span className="h-[0.5px] w-full bg-border/80" />
      </div>
      {chartKind === "area" ? (
        <AreaSvgPlot series={series} compare={compare} activeIndex={idx} />
      ) : (
        <BarSeriesPlot series={series} compare={compare} activeIndex={idx} />
      )}
      <PlotScrubberInput
        count={count}
        idx={idx}
        ariaLabel={ariaLabel}
        valueText={valueText}
        onActiveChange={props.onActiveChange}
      />
      {activePoint && idx !== null ? (
        <ChartTooltip
          point={activePoint}
          index={idx}
          count={count}
          metric={metric}
          metricName={metricName}
          currency={currency}
          compare={compare}
          labels={labels}
        />
      ) : null}
    </div>
  );
}

function ChartAxesGrid({
  series,
  metric,
  currency,
  plot,
}: {
  series: ChartSeriesModel;
  metric: MetricsKey;
  currency: string;
  plot: ReactNode;
}) {
  const count = series.points.length;
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-stretch gap-x-3">
      <div className="flex h-[168px] flex-col justify-between text-right text-[11px] leading-none text-muted-foreground tabular-nums select-none @[460px]:h-[200px]">
        <span>{formatAxisTick(metric, series.max, currency)}</span>
        <span>{formatAxisTick(metric, series.mid, currency)}</span>
        <span>{formatAxisTick(metric, series.min, currency)}</span>
      </div>
      {plot}
      <span aria-hidden="true" />
      <div className="mt-2 flex items-center justify-between text-[11px] leading-4 text-muted-foreground tabular-nums select-none">
        <span>{series.points[0]?.shortDate ?? ""}</span>
        <span className="hidden @[320px]:inline">
          {series.points[Math.floor(count / 2)]?.shortDate ?? ""}
        </span>
        <span>{series.points[count - 1]?.shortDate ?? ""}</span>
      </div>
    </div>
  );
}

export interface MetricsTrendChartProps {
  panelId: string;
  series: ChartSeriesModel;
  metric: MetricsKey;
  range: MetricsRange;
  chartKind: MetricsChartKind;
  compare: boolean;
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  onChartKindChange: (next: MetricsChartKind) => void;
  onCompareChange: (next: boolean) => void;
}

function ChartHeaderBar({
  metricName,
  showCompare,
  props,
}: {
  metricName: string;
  showCompare: boolean;
  props: MetricsTrendChartProps;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <ChartLegend
        metricName={metricName}
        variant={props.variant}
        showCompare={showCompare}
        previousLabel={props.labels.previousPeriodLabel}
      />
      <div className="flex items-center gap-3">
        <ChartKindSwitch
          kind={props.chartKind}
          variant={props.variant}
          labels={props.labels}
          onChange={props.onChartKindChange}
        />
        <CompareToggle
          checked={showCompare}
          disabled={!props.series.hasPrevious}
          labels={props.labels}
          onChange={props.onCompareChange}
        />
      </div>
    </div>
  );
}

export function MetricsTrendChart(props: MetricsTrendChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const metricName = metricLabel(props.metric, props.labels);
  const showCompare = props.compare && props.series.hasPrevious;
  const idx = activeIndex !== null && activeIndex < props.series.points.length ? activeIndex : null;

  return (
    <div
      id={props.panelId}
      role="tabpanel"
      className="flex flex-col px-5 pt-4 pb-4 @[520px]:px-6 @[520px]:pt-5"
    >
      <ChartHeaderBar metricName={metricName} showCompare={showCompare} props={props} />
      <ChartAxesGrid
        series={props.series}
        metric={props.metric}
        currency={props.currency}
        plot={
          <ChartPlotSurface
            series={props.series}
            metric={props.metric}
            metricName={metricName}
            ariaLabel={props.labels.chartAriaLabel(
              metricName,
              rangeSubtitle(props.range, props.labels),
            )}
            chartKind={props.chartKind}
            compare={props.compare}
            currency={props.currency}
            labels={props.labels}
            idx={idx}
            onActiveChange={setActiveIndex}
          />
        }
      />
    </div>
  );
}
