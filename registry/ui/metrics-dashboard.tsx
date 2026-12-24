// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Check, Download } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const metricsRootClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "@container relative box-border flex w-full max-w-[900px] min-w-0 flex-col gap-3 text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-3xl bg-secondary/55 p-2 shadow-[0_0_0_0.5px_var(--ui-border)]"
      : "bg-transparent",
  );

export const metricsBarClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "flex flex-wrap items-center justify-between gap-2.5",
    variant === "classic" && "px-2.5 pt-2 pb-1",
  );

export const metricsTitleClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "m-0 text-[15px] leading-6 text-foreground",
    variant === "classic" ? "font-semibold tracking-[-0.01em]" : "font-medium",
  );

export const metricsRangeTrackClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "relative box-border grid w-full grid-cols-3 p-0.5 @[460px]:w-[196px]",
    variant === "classic"
      ? "rounded-[10px] bg-secondary/90 shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
      : "rounded-lg bg-secondary/75",
  );

export const metricsRangeOptionClass = (active: boolean) =>
  cn(
    "relative z-10 box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent px-2 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-8",
    active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
  );

export const metricsExportBtnClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 border-0 bg-card px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-9",
    variant === "classic"
      ? "rounded-[10px] shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "rounded-lg shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)]",
  );

export const metricsKpiCardClass = (variant: MetricsDashboardStyleVariant, active: boolean) =>
  cn(
    "group relative box-border flex min-w-0 flex-col bg-card px-4 py-3.5 text-left transition-shadow duration-(--ui-duration-fast) motion-reduce:transition-none",
    variant === "classic" ? "rounded-2xl" : "rounded-[10px]",
    active
      ? "shadow-[0_0_0_0.5px_var(--ui-border-strong),0_1px_3px_rgba(0,0,0,0.06)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_rgba(0,0,0,0.07)]",
  );

export const metricsKpiValueClass = (active: boolean) =>
  cn(
    "mt-1 text-2xl leading-8 font-medium tracking-[-0.01em] tabular-nums transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
    active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground",
  );

export const metricsDeltaBadgeClass = (good: boolean) =>
  cn(
    "mt-2 inline-flex h-5 w-fit items-center gap-1 rounded-[5px] px-1.5 text-[11px] leading-4 font-medium tabular-nums",
    good ? "bg-success-soft text-success" : "bg-destructive-soft text-destructive",
  );

export const metricsSurfaceCardClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "box-border flex min-w-0 flex-col bg-card",
    variant === "classic"
      ? "rounded-[20px] shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)]"
      : "rounded-[12px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );

export const metricsKindTrackClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "relative box-border grid grid-cols-2 p-0.5",
    variant === "classic"
      ? "rounded-[9px] bg-secondary/90 shadow-[inset_0_0_0_0.5px_var(--ui-border)]"
      : "rounded-lg bg-secondary/75",
  );

export const metricsListUnitClass = (variant: MetricsDashboardStyleVariant) =>
  cn(
    "text-muted-foreground",
    variant === "classic"
      ? "text-xs font-normal"
      : "text-[10px] leading-4 font-medium tracking-[0.05em] uppercase",
  );
export type MetricsDashboardStyleVariant = "clean" | "classic";
export type MetricsRange = "7d" | "30d" | "90d";
export type MetricsKey = "revenue" | "orders" | "aov" | "refunds";
export type MetricsChartKind = "area" | "bar";

export interface MetricsDailyPoint {
  date: Date | string;
  revenue: number;
  orders: number;
  refunded?: number;
}

export interface MetricsBreakdownItem {
  name: string;
  share: number;
}

export interface MetricsDashboardData {
  title?: string;
  site?: string;
  currency?: string;
  points: readonly MetricsDailyPoint[];
  products?: readonly MetricsBreakdownItem[];
  channels?: readonly MetricsBreakdownItem[];
}

export interface MetricsDashboardLabels extends DataStateLabels {
  regionLabel: string;
  periodGroupLabel: string;
  range7d: string;
  range30d: string;
  range90d: string;
  periodSubtitle7d: string;
  periodSubtitle30d: string;
  periodSubtitle90d: string;
  exportAction: string;
  exportedAction: string;
  metricRevenue: string;
  metricOrders: string;
  metricAov: string;
  metricRefunds: string;
  deltaUpSr: string;
  deltaDownSr: string;
  ptsUnit: string;
  chartTypeGroupLabel: string;
  chartTypeArea: string;
  chartTypeBar: string;
  compareFullLabel: string;
  compareShortLabel: string;
  previousPeriodLabel: string;
  chartAriaLabel: (metricLabel: string, periodSubtitle: string) => string;
  productsTitle: string;
  channelsTitle: string;
  breakdownUnitLabel: string;
  emptyListLabel: string;
}

export interface MetricsDashboardBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  variant?: MetricsDashboardStyleVariant;
  title?: string;
  site?: string;
  currency?: string;
  points?: readonly MetricsDailyPoint[];
  products?: readonly MetricsBreakdownItem[];
  channels?: readonly MetricsBreakdownItem[];
  defaultRange?: MetricsRange;
  range?: MetricsRange;
  defaultMetric?: MetricsKey;
  metric?: MetricsKey;
  defaultChartKind?: MetricsChartKind;
  defaultCompare?: boolean;
  labels?: Partial<MetricsDashboardLabels>;
  onRangeChange?: (range: MetricsRange) => void;
  onMetricChange?: (metric: MetricsKey) => void;
  onExport?: (range: MetricsRange, metric: MetricsKey) => void;
}

export type MetricsDashboardProps<TSource = MetricsDashboardData> = MetricsDashboardBaseProps &
  DataSourceProps<MetricsDashboardData, TSource>;
const METRIC_KEYS: readonly MetricsKey[] = ["revenue", "orders", "aov", "refunds"];
const RANGE_KEYS: readonly MetricsRange[] = ["7d", "30d", "90d"];

const DEFAULT_METRICS_LABELS: MetricsDashboardLabels = {
  loading: "正在加载指标数据",
  empty: "暂无指标数据",
  error: "指标数据加载失败",
  retry: "重试",
  regionLabel: "业务指标概览",
  periodGroupLabel: "统计周期",
  range7d: "7 天",
  range30d: "30 天",
  range90d: "90 天",
  periodSubtitle7d: "近 7 天",
  periodSubtitle30d: "近 30 天",
  periodSubtitle90d: "近 90 天",
  exportAction: "导出",
  exportedAction: "已导出",
  metricRevenue: "营业额",
  metricOrders: "订单量",
  metricAov: "客单价",
  metricRefunds: "退款率",
  deltaUpSr: "上升",
  deltaDownSr: "下降",
  ptsUnit: "pts",
  chartTypeGroupLabel: "图表类型",
  chartTypeArea: "面积折线图",
  chartTypeBar: "柱状图",
  compareFullLabel: "对比上一周期",
  compareShortLabel: "对比",
  previousPeriodLabel: "上一周期",
  chartAriaLabel: (metricLabel, periodSubtitle) => `${metricLabel}趋势图（${periodSubtitle}）`,
  productsTitle: "热销商品",
  channelsTitle: "销售渠道",
  breakdownUnitLabel: "营业额",
  emptyListLabel: "暂无明细数据",
};

const rangeSubtitle = (range: MetricsRange, labels: MetricsDashboardLabels): string =>
  range === "7d"
    ? labels.periodSubtitle7d
    : range === "90d"
      ? labels.periodSubtitle90d
      : labels.periodSubtitle30d;

const rangeShortLabel = (range: MetricsRange, labels: MetricsDashboardLabels): string =>
  range === "7d" ? labels.range7d : range === "90d" ? labels.range90d : labels.range30d;

const metricLabel = (metric: MetricsKey, labels: MetricsDashboardLabels): string =>
  metric === "orders"
    ? labels.metricOrders
    : metric === "aov"
      ? labels.metricAov
      : metric === "refunds"
        ? labels.metricRefunds
        : labels.metricRevenue;
export {
  DEFAULT_METRICS_LABELS,
  METRIC_KEYS,
  metricLabel,
  RANGE_KEYS,
  rangeShortLabel,
  rangeSubtitle,
};

interface NormalizedDailyPoint {
  date: Date;
  revenue: number;
  orders: number;
  refunded: number;
}

interface KpiCardModel {
  key: MetricsKey;
  label: string;
  value: number;
  formatted: string;
  deltaLabel?: string;
  direction?: "up" | "down";
  good?: boolean;
}

interface ChartSeriesPoint {
  date: Date;
  shortDate: string;
  tooltipDate: string;
  current: number;
  previous?: number;
}

interface ChartSeriesModel {
  points: ChartSeriesPoint[];
  min: number;
  mid: number;
  max: number;
  hasPrevious: boolean;
}

interface BreakdownRowModel {
  name: string;
  amount: number;
  widthPercent: number;
}

const RANGE_DAYS: Record<MetricsRange, number> = { "7d": 7, "30d": 30, "90d": 90 };

const safeNumber = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

const normalizeDailyPoints = (points: readonly MetricsDailyPoint[]): NormalizedDailyPoint[] =>
  points.map((point) => ({
    date: point.date instanceof Date ? point.date : new Date(point.date),
    revenue: safeNumber(point.revenue),
    orders: safeNumber(point.orders),
    refunded: safeNumber(point.refunded),
  }));

const slicePeriodPoints = (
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

const formatCurrencyValue = (value: number, currency: string, fractionDigits: number): string => {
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

const formatMetricValue = (metric: MetricsKey, value: number, currency: string): string => {
  if (metric === "revenue") return formatCurrencyValue(value, currency, 0);
  if (metric === "aov") return formatCurrencyValue(value, currency, 2);
  if (metric === "refunds") return `${value.toFixed(1)}%`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(Math.round(value));
};

const formatAxisTick = (metric: MetricsKey, value: number, currency: string): string => {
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

const computeKpiCards = (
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

const buildChartSeries = (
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

const computeBreakdownRows = (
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
interface MetricsHeaderBarProps {
  title: string;
  site: string;
  range: MetricsRange;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  exported: boolean;
  onRangeChange: (next: MetricsRange) => void;
  onExport: () => void;
}

function PeriodRangeGroup({
  range,
  variant,
  labels,
  onRangeChange,
}: Pick<MetricsHeaderBarProps, "range" | "variant" | "labels" | "onRangeChange">) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : variant === "classic"
      ? { type: "spring" as const, stiffness: 420, damping: 28 }
      : { duration: 0.34, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <fieldset
      aria-label={labels.periodGroupLabel}
      className={`m-0 border-0 ${metricsRangeTrackClass(variant)}`}
    >
      {RANGE_KEYS.map((key) => {
        const active = range === key;
        return (
          <label key={key} className={metricsRangeOptionClass(active)}>
            <input
              type="radio"
              name={`md-range-${groupId}`}
              value={key}
              checked={active}
              onChange={() => onRangeChange(key)}
              className="peer sr-only"
            />
            {active ? (
              <motion.span
                layoutId={`md-range-thumb-${groupId}`}
                transition={transition}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
              />
            ) : null}
            <span>{rangeShortLabel(key, labels)}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function MetricsHeaderBar(props: MetricsHeaderBarProps) {
  const { title, site, range, variant, labels, exported, onRangeChange, onExport } = props;

  return (
    <header className={metricsBarClass(variant)}>
      <div className="min-w-0">
        <h2 className={metricsTitleClass(variant)}>{title}</h2>
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {site} · {rangeSubtitle(range, labels)}
        </p>
      </div>

      <div className="flex w-full items-center justify-between gap-2 @[460px]:w-auto @[460px]:justify-end">
        <PeriodRangeGroup
          range={range}
          variant={variant}
          labels={labels}
          onRangeChange={onRangeChange}
        />
        <button type="button" onClick={onExport} className={metricsExportBtnClass(variant)}>
          {exported ? (
            <Check className="size-3.5 text-success" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Download
              className="size-3.5 text-muted-foreground"
              strokeWidth={1.6}
              aria-hidden="true"
            />
          )}
          <span aria-live="polite">{exported ? labels.exportedAction : labels.exportAction}</span>
        </button>
      </div>
    </header>
  );
}
interface MetricsKpiGridProps {
  cards: readonly KpiCardModel[];
  activeMetric: MetricsKey;
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  chartPanelId: string;
  onSelectMetric: (metric: MetricsKey) => void;
}

function useAnimatedValue(target: number, reducedMotion: boolean): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    if (reducedMotion || Math.abs(target - startVal) < 0.001) {
      fromRef.current = target;
      return;
    }
    let rafId = 0;
    const startTs = performance.now();
    const duration = 420;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTs) / duration);
      const eased = 1 - (1 - progress) ** 3;
      const next = startVal + (target - startVal) * eased;
      fromRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [reducedMotion, target]);

  return reducedMotion ? target : display;
}

const nextMetricIndex = (key: string, index: number): number | undefined => {
  if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % METRIC_KEYS.length;
  if (key === "ArrowLeft" || key === "ArrowUp") {
    return (index - 1 + METRIC_KEYS.length) % METRIC_KEYS.length;
  }
  if (key === "Home") return 0;
  if (key === "End") return METRIC_KEYS.length - 1;
  return undefined;
};

interface KpiCardItemProps {
  card: KpiCardModel;
  active: boolean;
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  chartPanelId: string;
  reducedMotion: boolean;
  tabRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}

function KpiDeltaBadge({ card, labels }: { card: KpiCardModel; labels: MetricsDashboardLabels }) {
  if (!card.deltaLabel || !card.direction) return null;
  return (
    <span className={metricsDeltaBadgeClass(Boolean(card.good))}>
      <svg aria-hidden="true" viewBox="0 0 8 8" className="size-2 shrink-0 fill-current">
        {card.direction === "up" ? (
          <path d="M4 1.2 7.2 6.6H.8L4 1.2Z" />
        ) : (
          <path d="M4 6.8.8 1.4h6.4L4 6.8Z" />
        )}
      </svg>
      <span className="sr-only">
        {card.direction === "up" ? labels.deltaUpSr : labels.deltaDownSr}
      </span>
      <span>{card.deltaLabel}</span>
    </span>
  );
}

function KpiCardItem(props: KpiCardItemProps) {
  const { card, active, currency, variant, labels, chartPanelId, reducedMotion, tabRef } = props;
  const animated = useAnimatedValue(card.value, reducedMotion);

  return (
    <div
      data-md-kpi={card.key}
      data-dim={active ? undefined : "true"}
      className={metricsKpiCardClass(variant, active)}
    >
      <button
        ref={tabRef}
        type="button"
        role="tab"
        aria-selected={active}
        aria-controls={chartPanelId}
        tabIndex={active ? 0 : -1}
        onClick={props.onSelect}
        onKeyDown={props.onKeyDown}
        className="absolute inset-0 z-10 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="sr-only">{card.label}</span>
      </button>

      <span className="truncate text-[13px] leading-5 text-muted-foreground">{card.label}</span>
      <span className={metricsKpiValueClass(active)}>
        {formatMetricValue(card.key, animated, currency)}
      </span>
      <KpiDeltaBadge card={card} labels={labels} />
    </div>
  );
}

function MetricsKpiGrid({
  cards,
  activeMetric,
  currency,
  variant,
  labels,
  chartPanelId,
  onSelectMetric,
}: MetricsKpiGridProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIdx = nextMetricIndex(event.key, index);
    if (nextIdx === undefined) return;
    event.preventDefault();
    const nextKey = METRIC_KEYS[nextIdx];
    if (!nextKey) return;
    onSelectMetric(nextKey);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={labels.regionLabel}
      className="grid grid-cols-2 gap-3 @[640px]:grid-cols-4"
    >
      {cards.map((card, index) => (
        <KpiCardItem
          key={card.key}
          card={card}
          active={card.key === activeMetric}
          currency={currency}
          variant={variant}
          labels={labels}
          chartPanelId={chartPanelId}
          reducedMotion={reducedMotion}
          tabRef={(el) => {
            tabRefs.current[index] = el;
          }}
          onSelect={() => onSelectMetric(card.key)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        />
      ))}
    </div>
  );
}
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

interface MetricsTrendChartProps {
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

function MetricsTrendChart(props: MetricsTrendChartProps) {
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
const CHART_KINDS: readonly MetricsChartKind[] = ["area", "bar"];

function ChartKindIcon({ item }: { item: MetricsChartKind }) {
  if (item === "area") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className="size-3.5 fill-none stroke-current"
        strokeWidth="1.5"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M2 11.5 6 7l3 2.5 5-5.5" />
        <circle cx="6" cy="7" r="1.2" className="fill-current stroke-none" />
        <circle cx="9" cy="9.5" r="1.2" className="fill-current stroke-none" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
      <rect x="2" y="8" width="2.2" height="5.5" rx="0.6" />
      <rect x="5.4" y="5" width="2.2" height="8.5" rx="0.6" />
      <rect x="8.8" y="6.8" width="2.2" height="6.7" rx="0.6" />
      <rect x="12.2" y="3" width="2.2" height="10.5" rx="0.6" />
    </svg>
  );
}

interface ChartKindSwitchProps {
  kind: MetricsChartKind;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  onChange: (next: MetricsChartKind) => void;
}

function ChartKindSwitch({ kind, variant, labels, onChange }: ChartKindSwitchProps) {
  const groupId = useId();
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.28, ease: [0.32, 0.72, 0.24, 1] as const };

  return (
    <fieldset
      aria-label={labels.chartTypeGroupLabel}
      className={`m-0 border-0 ${metricsKindTrackClass(variant)}`}
    >
      {CHART_KINDS.map((item) => {
        const active = kind === item;
        return (
          <label
            key={item}
            className={`relative z-10 inline-flex size-6 cursor-pointer items-center justify-center rounded-md transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:size-8 ${
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <input
              type="radio"
              name={`md-kind-${groupId}`}
              value={item}
              checked={active}
              aria-label={item === "area" ? labels.chartTypeArea : labels.chartTypeBar}
              onChange={() => onChange(item)}
              className="peer sr-only"
            />
            {active ? (
              <motion.span
                layoutId={`md-kind-thumb-${groupId}`}
                transition={transition}
                className="pointer-events-none absolute inset-0 -z-10 rounded-[5px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.06)] peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-1 peer-focus-visible:outline-ring"
              />
            ) : null}
            <ChartKindIcon item={item} />
          </label>
        );
      })}
    </fieldset>
  );
}

function CompareToggle({
  checked,
  disabled,
  labels,
  onChange,
}: {
  checked: boolean;
  disabled: boolean;
  labels: MetricsDashboardLabels;
  onChange: (next: boolean) => void;
}) {
  return (
    <label
      className={`inline-flex items-center gap-2 text-xs text-muted-foreground select-none ${
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:text-foreground"
      }`}
    >
      <span className="relative inline-flex h-4 w-7 shrink-0 items-center">
        <input
          type="checkbox"
          role="switch"
          aria-checked={checked}
          checked={checked}
          disabled={disabled}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span className="h-4 w-7 rounded-full bg-border transition-colors duration-(--ui-duration-fast) peer-checked:bg-signal peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring motion-reduce:transition-none" />
        <span className="pointer-events-none absolute left-0.5 size-3 rounded-full bg-card shadow-xs transition-transform duration-(--ui-duration-fast) peer-checked:translate-x-3 motion-reduce:transition-none" />
      </span>
      <span className="hidden @[640px]:inline">{labels.compareFullLabel}</span>
      <span className="@[640px]:hidden">{labels.compareShortLabel}</span>
    </label>
  );
}

function ChartLegend({
  metricName,
  variant,
  showCompare,
  previousLabel,
}: {
  metricName: string;
  variant: MetricsDashboardStyleVariant;
  showCompare: boolean;
  previousLabel: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="inline-flex items-center gap-2 text-[13px] font-medium text-foreground">
        {variant === "classic" ? (
          <span className="h-[2.5px] w-3.5 rounded-full bg-signal" aria-hidden="true" />
        ) : (
          <span
            className="size-2 rounded-full border-[1.5px] border-signal bg-transparent"
            aria-hidden="true"
          />
        )}
        {metricName}
      </span>
      {showCompare ? (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span
            className="h-0 w-3 border-t border-dashed border-muted-foreground"
            aria-hidden="true"
          />
          {previousLabel}
        </span>
      ) : null}
    </div>
  );
}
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

interface AreaSvgPlotProps {
  series: ChartSeriesModel;
  compare: boolean;
  activeIndex: number | null;
}

function AreaSvgPlot({ series, compare, activeIndex }: AreaSvgPlotProps) {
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

interface BarSeriesPlotProps {
  series: ChartSeriesModel;
  compare: boolean;
  activeIndex: number | null;
}

function BarSeriesPlot({ series, compare, activeIndex }: BarSeriesPlotProps) {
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

interface ChartTooltipProps {
  point: ChartSeriesPoint;
  index: number;
  count: number;
  metric: MetricsKey;
  metricName: string;
  currency: string;
  compare: boolean;
  labels: MetricsDashboardLabels;
}

function ChartTooltip({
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
interface BreakdownPanelProps {
  title: string;
  rows: readonly BreakdownRowModel[];
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
  embedded: boolean;
}

function BreakdownPanel({ title, rows, currency, variant, labels, embedded }: BreakdownPanelProps) {
  return (
    <div
      className={
        embedded
          ? "flex min-w-0 flex-col px-5 py-4 @[520px]:px-6 @[520px]:py-5"
          : `${metricsSurfaceCardClass(variant)} px-5 py-4`
      }
    >
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="m-0 text-[13px] leading-5 font-medium text-foreground">{title}</h3>
        <span className={metricsListUnitClass(variant)}>{labels.breakdownUnitLabel}</span>
      </div>

      {rows.length === 0 ? (
        <p className="m-0 py-4 text-center text-xs text-muted-foreground">
          {labels.emptyListLabel}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {rows.map((row) => (
            <li
              key={row.name}
              className="relative flex min-h-8 items-center justify-between gap-3 overflow-hidden px-2.5 text-[13px] leading-5 [@media(pointer:coarse)]:min-h-10"
            >
              <span
                aria-hidden="true"
                style={{ width: `${row.widthPercent}%` }}
                className={`pointer-events-none absolute inset-y-0 left-0 bg-signal/8 transition-[width] duration-[600ms] ease-(--ui-ease-standard) motion-reduce:transition-none ${
                  variant === "classic" ? "rounded-lg" : "rounded-[6px]"
                }`}
              />
              <span className="relative z-10 truncate text-foreground">{row.name}</span>
              <span className="relative z-10 shrink-0 font-medium text-foreground tabular-nums">
                {formatCurrencyValue(row.amount, currency, 0)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

interface MetricsBreakdownListsProps {
  products: readonly BreakdownRowModel[];
  channels: readonly BreakdownRowModel[];
  currency: string;
  variant: MetricsDashboardStyleVariant;
  labels: MetricsDashboardLabels;
}

function MetricsBreakdownLists({
  products,
  channels,
  currency,
  variant,
  labels,
}: MetricsBreakdownListsProps) {
  if (variant === "classic") {
    return (
      <div className="grid grid-cols-1 divide-y divide-border border-t border-border @[640px]:grid-cols-2 @[640px]:divide-x @[640px]:divide-y-0">
        <BreakdownPanel
          title={labels.productsTitle}
          rows={products}
          currency={currency}
          variant={variant}
          labels={labels}
          embedded
        />
        <BreakdownPanel
          title={labels.channelsTitle}
          rows={channels}
          currency={currency}
          variant={variant}
          labels={labels}
          embedded
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 @[640px]:grid-cols-2">
      <BreakdownPanel
        title={labels.productsTitle}
        rows={products}
        currency={currency}
        variant={variant}
        labels={labels}
        embedded={false}
      />
      <BreakdownPanel
        title={labels.channelsTitle}
        rows={channels}
        currency={currency}
        variant={variant}
        labels={labels}
        embedded={false}
      />
    </div>
  );
}
const EMPTY_POINTS: readonly MetricsDailyPoint[] = [];

const resolveSourceMeta = <TSource,>(
  props: MetricsDashboardProps<TSource>,
  adapted: MetricsDashboardData | undefined,
) => ({
  currency: props.currency ?? adapted?.currency ?? "USD",
  title: props.title ?? adapted?.title ?? "销售概览",
  site: props.site ?? adapted?.site ?? "北风严选商店",
});

const resolveSourceLists = <TSource,>(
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

function useMetricsDashboardState<TSource>(props: MetricsDashboardProps<TSource>) {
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
