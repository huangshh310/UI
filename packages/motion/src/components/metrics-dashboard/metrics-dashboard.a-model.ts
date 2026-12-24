import {
  DEFAULT_METRICS_LABELS,
  METRIC_KEYS,
  metricLabel,
  RANGE_KEYS,
  rangeShortLabel,
  rangeSubtitle,
} from "./metrics-dashboard.a-labels.js";
import type {
  MetricsBreakdownItem,
  MetricsDailyPoint,
  MetricsDashboardLabels,
  MetricsKey,
  MetricsRange,
} from "./metrics-dashboard.types.js";

export {
  DEFAULT_METRICS_LABELS,
  METRIC_KEYS,
  metricLabel,
  RANGE_KEYS,
  rangeShortLabel,
  rangeSubtitle,
};

export interface NormalizedDailyPoint {
  date: Date;
  revenue: number;
  orders: number;
  refunded: number;
}

export interface KpiCardModel {
  key: MetricsKey;
  label: string;
  value: number;
  formatted: string;
  deltaLabel?: string;
  direction?: "up" | "down";
  good?: boolean;
}

export interface ChartSeriesPoint {
  date: Date;
  shortDate: string;
  tooltipDate: string;
  current: number;
  previous?: number;
}

export interface ChartSeriesModel {
  points: ChartSeriesPoint[];
  min: number;
  mid: number;
  max: number;
  hasPrevious: boolean;
}

export interface BreakdownRowModel {
  name: string;
  amount: number;
  widthPercent: number;
}

const RANGE_DAYS: Record<MetricsRange, number> = { "7d": 7, "30d": 30, "90d": 90 };

const safeNumber = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export const normalizeDailyPoints = (
  points: readonly MetricsDailyPoint[],
): NormalizedDailyPoint[] =>
  points.map((point) => ({
    date: point.date instanceof Date ? point.date : new Date(point.date),
    revenue: safeNumber(point.revenue),
    orders: safeNumber(point.orders),
    refunded: safeNumber(point.refunded),
  }));

export const slicePeriodPoints = (
  all: readonly NormalizedDailyPoint[],
  range: MetricsRange,
): { current: NormalizedDailyPoint[]; previous: NormalizedDailyPoint[] } => {
  const days = RANGE_DAYS[range];
  const current = all.slice(-days);
  const prevEnd = Math.max(0, all.length - days);
  const prevStart = Math.max(0, prevEnd - days);
  const previous = prevEnd > prevStart ? all.slice(prevStart, prevEnd) : [];
  return { current, previous };
};

const sumMetrics = (rows: readonly NormalizedDailyPoint[]) => {
  let revenue = 0;
  let orders = 0;
  let refunded = 0;
  for (const row of rows) {
    revenue += row.revenue;
    orders += row.orders;
    refunded += row.refunded;
  }
  const aov = orders > 0 ? revenue / orders : 0;
  const refunds = orders > 0 ? (refunded / orders) * 100 : 0;
  return { revenue, orders, aov, refunds };
};

export const formatCurrencyValue = (
  value: number,
  currency: string,
  fractionDigits: number,
): string => {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(fractionDigits)}`;
  }
};

export const formatMetricValue = (metric: MetricsKey, value: number, currency: string): string => {
  if (metric === "revenue") return formatCurrencyValue(value, currency, 0);
  if (metric === "aov") return formatCurrencyValue(value, currency, 2);
  if (metric === "refunds") return `${value.toFixed(1)}%`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(value));
};

export const formatAxisTick = (metric: MetricsKey, value: number, currency: string): string => {
  if (metric === "refunds") return `${Math.round(value)}%`;
  if (metric === "orders") return `${Math.round(value)}`;
  if (metric === "aov") return formatCurrencyValue(value, currency, 0);
  if (value === 0) return formatCurrencyValue(0, currency, 0);
  if (Math.abs(value) >= 1000) {
    const compact = `${Math.round(value / 1000)}K`;
    const sample = formatCurrencyValue(0, currency, 0);
    return sample.replace("0", compact);
  }
  return formatCurrencyValue(value, currency, 0);
};

const formatDelta = (
  key: MetricsKey,
  cur: number,
  prev: number,
  ptsUnit: string,
): { deltaLabel: string; direction: "up" | "down"; good: boolean } | undefined => {
  if (key === "refunds") {
    const diff = cur - prev;
    const direction: "up" | "down" = diff >= 0 ? "up" : "down";
    return {
      deltaLabel: `${Math.abs(diff).toFixed(1)} ${ptsUnit}`,
      direction,
      good: diff <= 0,
    };
  }
  if (prev <= 0) return undefined;
  const pct = ((cur - prev) / prev) * 100;
  const abs = Math.abs(pct);
  const precision = abs < 1 ? 2 : 1;
  return {
    deltaLabel: `${abs.toFixed(precision)}%`,
    direction: pct >= 0 ? "up" : "down",
    good: pct >= 0,
  };
};

export const computeKpiCards = (
  current: readonly NormalizedDailyPoint[],
  previous: readonly NormalizedDailyPoint[],
  currency: string,
  labels: MetricsDashboardLabels,
): KpiCardModel[] => {
  const curTotals = sumMetrics(current);
  const hasPrev = previous.length > 0;
  const prevTotals = hasPrev ? sumMetrics(previous) : undefined;

  return METRIC_KEYS.map((key) => {
    const value = curTotals[key];
    const delta =
      prevTotals !== undefined
        ? formatDelta(key, value, prevTotals[key], labels.ptsUnit)
        : undefined;
    return {
      key,
      label: metricLabel(key, labels),
      value,
      formatted: formatMetricValue(key, value, currency),
      deltaLabel: delta?.deltaLabel,
      direction: delta?.direction,
      good: delta?.good,
    };
  });
};

const bucketDays = (
  rows: readonly NormalizedDailyPoint[],
  bucketSize: number,
): NormalizedDailyPoint[] => {
  if (bucketSize <= 1) return [...rows];
  const buckets: NormalizedDailyPoint[] = [];
  for (let i = 0; i < rows.length; i += bucketSize) {
    const slice = rows.slice(i, i + bucketSize);
    const first = slice[0];
    if (!first) continue;
    const totals = sumMetrics(slice);
    buckets.push({
      date: first.date,
      revenue: totals.revenue,
      orders: totals.orders,
      refunded: slice.reduce((acc, item) => acc + item.refunded, 0),
    });
  }
  return buckets;
};

const extractBucketValue = (row: NormalizedDailyPoint, metric: MetricsKey): number => {
  if (metric === "revenue") return row.revenue;
  if (metric === "orders") return row.orders;
  if (metric === "aov") return row.orders > 0 ? row.revenue / row.orders : 0;
  return row.orders > 0 ? (row.refunded / row.orders) * 100 : 0;
};

const formatShortDate = (date: Date): string => `${date.getMonth() + 1}月${date.getDate()}日`;

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"] as const;
const formatTooltipDate = (date: Date): string =>
  `${date.getMonth() + 1}月${date.getDate()}日 · ${WEEKDAYS[date.getDay()] ?? ""}`;

const computeAxisScale = (
  metric: MetricsKey,
  values: readonly number[],
): { min: number; mid: number; max: number } => {
  const rawMax = Math.max(...values, 0);
  const rawMin = Math.min(...values, rawMax);
  if (metric === "aov") {
    const min = Math.max(0, Math.floor((rawMin - 2) / 5) * 5);
    const max = Math.max(min + 10, Math.ceil((rawMax + 2) / 5) * 5);
    return { min, mid: (min + max) / 2, max };
  }
  if (metric === "refunds") {
    const max = Math.max(4, Math.ceil(rawMax / 2) * 2);
    return { min: 0, mid: max / 2, max };
  }
  const step = rawMax >= 40000 ? 20000 : rawMax >= 10000 ? 4000 : rawMax >= 1000 ? 500 : 50;
  const max = Math.max(step * 2, Math.ceil(rawMax / step) * step);
  return { min: 0, mid: max / 2, max };
};

export const buildChartSeries = (
  current: readonly NormalizedDailyPoint[],
  previous: readonly NormalizedDailyPoint[],
  range: MetricsRange,
  metric: MetricsKey,
): ChartSeriesModel => {
  const bucketSize = range === "90d" ? 3 : 1;
  const curBuckets = bucketDays(current, bucketSize);
  const prevBuckets = bucketDays(previous, bucketSize);
  const hasPrevious = prevBuckets.length > 0;

  const points: ChartSeriesPoint[] = curBuckets.map((row, index) => {
    const prevRow = prevBuckets[index];
    return {
      date: row.date,
      shortDate: formatShortDate(row.date),
      tooltipDate: formatTooltipDate(row.date),
      current: extractBucketValue(row, metric),
      previous: prevRow ? extractBucketValue(prevRow, metric) : undefined,
    };
  });

  const allValues: number[] = [];
  for (const point of points) {
    allValues.push(point.current);
    if (point.previous !== undefined) allValues.push(point.previous);
  }
  const scale = computeAxisScale(metric, allValues);
  return { points, ...scale, hasPrevious };
};

export const computeBreakdownRows = (
  items: readonly MetricsBreakdownItem[] | undefined,
  totalRevenue: number,
): BreakdownRowModel[] => {
  if (!items || items.length === 0) return [];
  const maxShare = Math.max(...items.map((item) => Math.max(0, item.share)), 0);
  return items.map((item) => {
    const safeShare = Math.max(0, item.share);
    return {
      name: item.name,
      amount: Math.round(totalRevenue * safeShare),
      widthPercent: maxShare > 0 ? Math.min(100, (safeShare / maxShare) * 100) : 0,
    };
  });
};
