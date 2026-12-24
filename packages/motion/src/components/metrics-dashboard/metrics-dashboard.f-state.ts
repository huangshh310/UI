import { useAdaptedData } from "@matt-ui/ui/data-state";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildChartSeries,
  computeBreakdownRows,
  computeKpiCards,
  DEFAULT_METRICS_LABELS,
  normalizeDailyPoints,
  slicePeriodPoints,
} from "./metrics-dashboard.a-model.js";
import type {
  MetricsChartKind,
  MetricsDailyPoint,
  MetricsDashboardData,
  MetricsDashboardLabels,
  MetricsDashboardProps,
  MetricsKey,
  MetricsRange,
} from "./metrics-dashboard.types.js";

const EMPTY_POINTS: readonly MetricsDailyPoint[] = [];

const resolveSourceMeta = <TSource>(
  props: MetricsDashboardProps<TSource>,
  adapted: MetricsDashboardData | undefined,
) => ({
  currency: props.currency ?? adapted?.currency ?? "USD",
  title: props.title ?? adapted?.title ?? "销售概览",
  site: props.site ?? adapted?.site ?? "北风严选商店",
});

const resolveSourceLists = <TSource>(
  props: MetricsDashboardProps<TSource>,
  adapted: MetricsDashboardData | undefined,
) => ({
  rawPoints: props.points ?? adapted?.points ?? EMPTY_POINTS,
  products: props.products ?? adapted?.products,
  channels: props.channels ?? adapted?.channels,
});

function useDerivedAnalytics(
  rawPoints: readonly MetricsDailyPoint[],
  products: MetricsDashboardData["products"],
  channels: MetricsDashboardData["channels"],
  range: MetricsRange,
  metric: MetricsKey,
  currency: string,
  labels: MetricsDashboardLabels,
) {
  const normalized = useMemo(() => normalizeDailyPoints(rawPoints), [rawPoints]);
  const { current, previous } = useMemo(
    () => slicePeriodPoints(normalized, range),
    [normalized, range],
  );
  const kpiCards = useMemo(
    () => computeKpiCards(current, previous, currency, labels),
    [current, previous, currency, labels],
  );
  const series = useMemo(
    () => buildChartSeries(current, previous, range, metric),
    [current, previous, range, metric],
  );
  const totalRevenue = kpiCards[0]?.value ?? 0;
  const productRows = useMemo(
    () => computeBreakdownRows(products, totalRevenue),
    [products, totalRevenue],
  );
  const channelRows = useMemo(
    () => computeBreakdownRows(channels, totalRevenue),
    [channels, totalRevenue],
  );
  return { empty: normalized.length === 0, kpiCards, series, productRows, channelRows };
}

function useExportConfirm(
  range: MetricsRange,
  metric: MetricsKey,
  onExport?: (range: MetricsRange, metric: MetricsKey) => void,
) {
  const [exported, setExported] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleExport = () => {
    onExport?.(range, metric);
    setExported(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setExported(false), 2200);
  };
  return { exported, handleExport };
}

export function useMetricsDashboardState<TSource>(props: MetricsDashboardProps<TSource>) {
  const adapted = useAdaptedData<MetricsDashboardData, TSource>(props);
  const [innerRange, setInnerRange] = useState<MetricsRange>(props.defaultRange ?? "30d");
  const [innerMetric, setInnerMetric] = useState<MetricsKey>(props.defaultMetric ?? "revenue");
  const [chartKind, setChartKind] = useState<MetricsChartKind>(props.defaultChartKind ?? "area");
  const [compare, setCompare] = useState<boolean>(props.defaultCompare ?? false);

  const range = props.range ?? innerRange;
  const metric = props.metric ?? innerMetric;
  const meta = resolveSourceMeta(props, adapted);
  const lists = resolveSourceLists(props, adapted);
  const labels = useMemo(() => ({ ...DEFAULT_METRICS_LABELS, ...props.labels }), [props.labels]);
  const derived = useDerivedAnalytics(
    lists.rawPoints,
    lists.products,
    lists.channels,
    range,
    metric,
    meta.currency,
    labels,
  );
  const { exported, handleExport } = useExportConfirm(range, metric, props.onExport);

  const handleRangeChange = (next: MetricsRange) => {
    setInnerRange(next);
    props.onRangeChange?.(next);
  };
  const handleMetricChange = (next: MetricsKey) => {
    setInnerMetric(next);
    props.onMetricChange?.(next);
  };

  return {
    ...meta,
    ...derived,
    range,
    metric,
    chartKind,
    compare,
    exported,
    labels,
    setChartKind,
    setCompare,
    handleRangeChange,
    handleMetricChange,
    handleExport,
  };
}
