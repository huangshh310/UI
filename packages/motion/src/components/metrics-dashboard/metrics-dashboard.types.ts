import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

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
