import { DataState, resolveDataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { type ComponentProps, useId } from "react";
import { MetricsHeaderBar } from "./metrics-dashboard.b-header.js";
import { MetricsKpiGrid } from "./metrics-dashboard.c-kpis.js";
import { MetricsTrendChart } from "./metrics-dashboard.d-chart.js";
import { MetricsBreakdownLists } from "./metrics-dashboard.e-lists.js";
import { useMetricsDashboardState } from "./metrics-dashboard.f-state.js";
import type {
  MetricsDashboardData,
  MetricsDashboardProps,
  MetricsDashboardStyleVariant,
} from "./metrics-dashboard.types.js";
import { metricsRootClass, metricsSurfaceCardClass } from "./metrics-dashboard.variants.js";

const pickSectionAttrs = (
  props: MetricsDashboardProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    title: _t,
    site: _si,
    currency: _c,
    points: _p,
    products: _pr,
    channels: _ch,
    defaultRange: _dr,
    range: _rg,
    defaultMetric: _dm,
    metric: _mt,
    defaultChartKind: _dk,
    defaultCompare: _dc,
    labels: _lb,
    onRangeChange: _orc,
    onMetricChange: _omc,
    onExport: _oe,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function MetricsBodySurface({
  s,
  variant,
  chartPanelId,
}: {
  s: ReturnType<typeof useMetricsDashboardState>;
  variant: MetricsDashboardStyleVariant;
  chartPanelId: string;
}) {
  const chart = (
    <MetricsTrendChart
      panelId={chartPanelId}
      series={s.series}
      metric={s.metric}
      range={s.range}
      chartKind={s.chartKind}
      compare={s.compare}
      currency={s.currency}
      variant={variant}
      labels={s.labels}
      onChartKindChange={s.setChartKind}
      onCompareChange={s.setCompare}
    />
  );
  const lists = (
    <MetricsBreakdownLists
      products={s.productRows}
      channels={s.channelRows}
      currency={s.currency}
      variant={variant}
      labels={s.labels}
    />
  );
  if (variant === "classic") {
    return (
      <div className={metricsSurfaceCardClass(variant)}>
        {chart}
        {lists}
      </div>
    );
  }
  return (
    <>
      <div className={metricsSurfaceCardClass(variant)}>{chart}</div>
      {lists}
    </>
  );
}

function MetricsDashboardBody({
  s,
  variant,
  chartPanelId,
}: {
  s: ReturnType<typeof useMetricsDashboardState>;
  variant: MetricsDashboardStyleVariant;
  chartPanelId: string;
}) {
  return (
    <div className="flex flex-col gap-3">
      <MetricsHeaderBar
        title={s.title}
        site={s.site}
        range={s.range}
        variant={variant}
        labels={s.labels}
        exported={s.exported}
        onRangeChange={s.handleRangeChange}
        onExport={s.handleExport}
      />
      <MetricsKpiGrid
        cards={s.kpiCards}
        activeMetric={s.metric}
        currency={s.currency}
        variant={variant}
        labels={s.labels}
        chartPanelId={chartPanelId}
        onSelectMetric={s.handleMetricChange}
      />
      <MetricsBodySurface s={s} variant={variant} chartPanelId={chartPanelId} />
    </div>
  );
}

export function MetricsDashboard<TSource = MetricsDashboardData>(
  props: MetricsDashboardProps<TSource>,
) {
  const chartPanelId = useId();
  const variant = props.variant ?? "clean";
  const s = useMetricsDashboardState(props);

  return (
    <section
      aria-label={s.labels.regionLabel}
      className={cn(metricsRootClass(variant), props.className)}
      {...pickSectionAttrs(props as MetricsDashboardProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, s.empty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        skeletonRows={4}
        className="w-full"
      >
        <MetricsDashboardBody s={s} variant={variant} chartPanelId={chartPanelId} />
      </DataState>
    </section>
  );
}
